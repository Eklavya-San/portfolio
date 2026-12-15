---
title: "Cutting MongoDB IoT Storage 70% with Zero-Loss Archive DR"
description: "How we replaced 1 Hz continuous telemetry writes with on-change state aggregation and watermarked replica-set archive DR to cut MongoDB storage 70% with zero data loss."
pubDate: 2026-11-18
category: "architecture"
tags: ["mongodb", "iot", "time-series", "disaster-recovery", "distributed-systems"]
draft: false
---

Factory-floor telemetry systems rarely fail because of exotic consensus bugs. They fail because a CNC cell emits 120 sensor registers at 1 Hz, 24 hours a day, and someone decides to `insertOne` every tick into MongoDB.

At 100 machines, that is **8.64 million documents per day**—and roughly **75% of those documents are identical** to the previous second because a spindle sitting idle, or holding steady RPM during a long roughing pass, does not change state every 1,000 ms.

Left unchecked, continuous-polling storage breaks three things at once:
1. **WiredTiger cache thrashing:** Working-set indexes (`{ machineId: 1, ts: -1 }`) outgrow RAM, turning OEE dashboard queries into disk-bound scans.
2. **Oplog compression collapse:** High-frequency identical documents inflate primary-to-secondary replication lag during shift changes.
3. **Fragile Disaster Recovery (DR):** Naive `mongodump` cron jobs leave multi-hour RPO windows, while blind MongoDB TTL indexes silently delete unarchived telemetry if the cold-storage sink stalls.

Here is how we re-architected the ingestion and DR pipeline to **cut MongoDB storage by 70%** while guaranteeing **zero data loss (`RPO = 0`)** across primary failures and archive runs.

---

## 1. The Storage Problem: Polling ≠ Information

A PLC or Fanuc FOCAS adapter polls registers on a fixed clock (typically 500 ms–1,000 ms). Storing the raw poll stream conflates *sampling rate* with *state transitions*.

### On-Change Aggregation with Bounded Heartbeats

Instead of writing every sample, the ingestion worker maintains an in-memory `lastEmitted` state vector per `machineId` and applies two rules:

1. **Discrete registers** (`cycleState`, `alarmCode`, `toolNumber`, `programName`): emit immediately on exact inequality.
2. **Analog registers** (`spindleLoad`, `coolantTemp`, `vibrationRms`): emit only when `|current - lastEmitted| >= deadband` (e.g., `±0.5%` load or `±0.2°C`).
3. **Bounded heartbeat (`maxSilence = 60s`):** If no register crosses its threshold within 60 seconds, emit a compact heartbeat frame. This guarantees downstream OEE calculators can distinguish *"machine held steady for 10 minutes"* from *"edge gateway lost power."*

```go
type Sample struct {
    MachineID string
    TS        int64
    State     string
    LoadPct   float64
    AlarmCode int
}

type FilterState struct {
    Last      Sample
    LastEmit  int64
    Deadband  float64
    Heartbeat int64 // 60_000 ms
}

func (f *FilterState) ShouldEmit(curr Sample) (bool, string) {
    if f.LastEmit == 0 {
        return true, "init"
    }
    if curr.State != f.Last.State || curr.AlarmCode != f.Last.AlarmCode {
        return true, "discrete_change"
    }
    if math.Abs(curr.LoadPct-f.Last.LoadPct) >= f.Deadband {
        return true, "analog_deadband"
    }
    if curr.TS-f.LastEmit >= f.Heartbeat {
        return true, "heartbeat"
    }
    return false, ""
}
```

### Hourly Bucket Documents Over Flat Ticks

Even after filtering out redundant ticks, storing one BSON document per change wastes ~60–90 bytes of per-document overhead (`_id`, field names, WiredTiger record header). We switched to **pre-aggregated hourly bucket documents** keyed by `(machineId, hourBucket)`:

```json
{
  "_id": "cnc-04_2026-11-18T14",
  "machineId": "cnc-04",
  "hourBucket": "2026-11-18T14:00:00Z",
  "count": 412,
  "samples": [
    { "t": 1763474400, "s": "RUN", "l": 64.2, "a": 0, "r": "init" }
  ]
}
```

With `$push` + `$inc` updates capped at 1,800 samples per bucket (splitting into `part: N` on overflow to keep documents well below 16 MB and avoid excessive BSON reallocation), a machine that previously generated **86,400 documents/day** now generates **24 bucket documents/day** with ~70% fewer total sample entries.

| Metric | Before (1 Hz Flat Docs) | After (On-Change + Buckets) | Delta |
| :--- | :--- | :--- | :--- |
| Daily docs / 100 machines | ~8.64M docs | ~2,400 bucket docs | **-99.97% doc count** |
| Compressed WiredTiger footprint | 1.00× baseline | 0.29× baseline | **-70%+ storage** |
| Index RAM footprint (`_id` + time) | Grew linearly with ticks | Bounded to bucket keys | **Fits in cache** |

---

## 2. Zero-Loss Disaster Recovery: Never Trust a Blind TTL

Cutting hot storage only solves half the problem. Industrial compliance and traceability require retaining telemetry for months or years, while keeping hot MongoDB fast.

The classic mistake is attaching a MongoDB TTL index (`expireAfterSeconds: 2592000`) to hot collections and running a separate nightly archive script. **If the archive job fails for 48 hours over a weekend, the TTL reaper silently deletes unarchived production history.**

### Two-Phase Watermark Archival

We eliminated blind TTLs entirely and replaced them with a **monotonic watermark protocol** backed by a 3-node MongoDB Replica Set (`w: "majority"`, `j: true` on all writes):

1. **Durable Ingestion:** Edge gateways buffer locally in SQLite/WAL on network partition and only `ACK` an offset after MongoDB returns `w: "majority"` commit confirmation.
2. **Closed-Bucket Streaming Export:** An archiver worker queries closed hour buckets (`hourBucket < currentHour - 2h`) in ascending order, serializes each batch into Zstandard-compressed Parquet/BSON segments, and computes a SHA-256 checksum.
3. **Atomic Manifest Commit:** The segment + checksum manifest is written to cold object storage (S3-compatible / on-prem NAS), and the archiver advances a durable `archive_watermark` document in MongoDB **only after** the object-storage `PUT` returns `200 OK` and a `HEAD` check verifies byte length and ETag/SHA-256.
4. **Watermark-Gated Purge:** A separate reaper deletes hot buckets **strictly where `hourBucket <= archive_watermark.verifiedHour`**.

```
[Edge WAL] --(w:majority)--> [MongoDB Primary] ---> [Secondary x2]
                                    |
                          (closed hourBucket)
                                    v
                            [Archiver Worker]
                                    |
                     1. Write .parquet.zst + SHA256
                     2. Verify HEAD + checksum
                     3. Advance archive_watermark
                                    v
                            [Object Storage]
                                    ^
                     (only delete <= watermark)
                                    |
                             [Reaper Job]
```

### Why This Guarantees `RPO = 0`

- **Primary node crash:** `w: "majority"` ensures committed telemetry survives single-node loss; secondaries elect a new primary with zero committed writes lost.
- **Object storage outage:** The archiver stalls, `archive_watermark` stops advancing, and the reaper becomes a no-op. Hot MongoDB absorbs the backlog until storage recovers—never dropping a single bucket.
- **Corrupted archive segment:** Checksum mismatch aborts watermark advancement before the hot copy can be reaped.

---

## 3. Operational Invariants We Verified

Before calling the migration done, we tested three failure drills against staging:

1. **Simulated Network Partition at the Edge:** Disconnected the gateway from the broker for 4 hours; verified local WAL buffered and replayed in-order with idempotent bucket upserts (`$addToSet` / monotonic timestamp guard) and zero duplicate alarms.
2. **Primary Step-Down Under Load:** Forced `rs.stepDown(60)` during peak shift-change ingestion; verified `w: "majority"` clients retried cleanly with zero lost state transitions.
3. **Cold Sink Blackhole:** Blocked object-storage egress for 24 hours; verified the reaper deleted `0` documents and caught up automatically once egress was restored.

---

## Takeaway

Most time-series storage and DR pain disappears when you stop treating a database like a dumb `1 Hz` tape recorder. Filter noise at the edge with explicit heartbeats, pack transitions into bounded buckets, and never let a TTL clock delete data faster than your archive watermark can prove it is safe.
