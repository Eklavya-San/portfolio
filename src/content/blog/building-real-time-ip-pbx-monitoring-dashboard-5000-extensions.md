---
title: "Building a Real-Time IP PBX Monitoring Dashboard for 5,000 SIP Extensions (Without a Physical PBX)"
description: "Architecture deep-dive into a real-time IP PBX NOC monitor for 5,000 virtual SIP extensions: hexagonal adapters, idempotent event queuing, MongoDB TTL retention, and reconnect-safe Socket.IO sync."
pubDate: 2026-12-25
category: "architecture"
tags: ["nodejs", "socketio", "mongodb", "typescript", "telemetry", "distributed-systems"]
draft: false
---

Live Demo: [pbx-monitor.claudya.in](https://pbx-monitor.claudya.in/) | Source: [Eklavya-San/IP_PBX_Live_Monitoring_Dashboard](https://github.com/Eklavya-San/IP_PBX_Live_Monitoring_Dashboard)

Building a Network Operations Center (NOC) dashboard for an IP PBX fleet gets tricky once you stop assuming events arrive cleanly, in order, and one at a time. A single trunk flap or core restart can emit duplicate disconnect notices, stale registration callbacks, and hanging call records in the same second—while operators watch the same console across multiple browser tabs.

The harder engineering problem is building and stress-testing that control plane when you do not have a rack of physical SIP handsets or a live Asterisk cluster sitting on your desk.

> **Simulation Scope Notice**
> This project is a **control-plane event simulator**. It models registration lifecycles, expiry, call state transitions, outage waves, persistence, and live UI fan-out for up to **5,000 virtual SIP extensions**. It **does not** open 5,000 live UDP/TCP SIP sockets or carry RTP voice media streams.

Here is how the ingestion pipeline, hexagonal adapter boundary, persistence layer, and reconnect-safe React 19 UI fit together.

---

## 1. Architecture Overview

Every state mutation enters through one path: an event producer emits a canonical `EventEnvelope` through `PbxAdapter` into `EventService`. Reads come from O(1) in-memory maps (`ExtensionService`, `CallService`, `DashboardService`), durable history lives in MongoDB 7 (with automatic in-memory fallback), and live deltas fan out over Socket.IO.

```text
PhoneSimulator (100-5,000 virtual extensions, 7 scenarios)
        |
        v
SimulatorAdapter (implements PbxAdapter)
        |
        v
EventService (promise queue + Zod + eventId dedupe + order guard)
  |---> In-Memory Maps (ExtensionService, CallService, DashboardService)
  |---> PersistenceRepository (MongoRepository / MemoryRepository fallback)
  |---> SocketManager (Socket.IO broadcast, live counts attached)
                  |
                  v
         React 19 + Zustand NOC UI (5 views, bounded client caches)
                  ^
                  |
         REST API (/api/*) ---> hydrateAll() on mount & reconnect
```

Keeping operational state in memory maps behind the serialized event queue avoids database round-trips on the hot path for sorting, filtering, counting, and random sampling, while MongoDB handles restart-safe event/call logs with TTL retention.

---

## 2. Hexagonal `PbxAdapter` Boundary

The backend core—`EventService`, `ExtensionService`, `CallService`, `DashboardService`, REST routes, and `SocketManager`—never imports `PhoneSimulator`. Its sole dependency is `PbxAdapter` in `backend/src/adapters/pbx.interface.ts`:

```ts
import type { EventEnvelope } from '../types/index.js';

export type PbxEventListener = (event: EventEnvelope) => void | Promise<void>;

export interface PbxAdapter {
  readonly adapterType: 'simulator' | 'asterisk-ami' | 'freeswitch-esl';
  readonly name: string;
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  onEvent(listener: PbxEventListener): () => void;
  publish(event: EventEnvelope): Promise<void>;
  isConnected(): boolean;
}
```

Swapping in a live telephony server means writing one adapter class and replacing `new SimulatorAdapter()` in `backend/src/server.ts`:

- **Asterisk AMI (TCP port `5038`)**: authenticate with `Action: Login` and map `PeerStatus`, `Newchannel`/`Newstate`, and `Hangup` into `EventEnvelope`.
- **FreeSWITCH ESL (TCP port `8021`)**: subscribe to `sofia::register`, `sofia::unregister`, `sofia::expire`, `CHANNEL_CREATE`, `CHANNEL_ANSWER`, and `CHANNEL_HANGUP_COMPLETE`.

Zero changes are required in `EventService`, MongoDB persistence, REST controllers, Socket.IO broadcasting, or the React frontend.

---

## 3. Canonical `EventEnvelope`, Serialized Queue, and Edge Cases

All producers emit one normalized schema (validated with Zod via `eventEnvelopeSchema` in `backend/src/modules/events/event.service.ts`):

```ts
export type EventType =
  | 'REGISTERED'
  | 'UNREGISTERED'
  | 'REGISTRATION_EXPIRED'
  | 'CALL_STARTED'
  | 'CALL_CONNECTED'
  | 'CALL_ENDED'
  | 'PBX_DISCONNECTED'
  | 'PBX_RECOVERED';

export interface EventEnvelope<T = Record<string, unknown>> {
  eventId: string;
  eventType: EventType;
  timestamp: string; // ISO-8601
  sequence: number;
  source: 'simulator' | 'asterisk-ami' | 'freeswitch-esl' | 'manual';
  extension?: string;
  severity: 'info' | 'warning' | 'critical';
  message: string;
  data: T;
}
```

### Serialized Promise Queue

Even in single-threaded Node.js, async `await repo.upsertExtension(...)` calls interleave. Without serialization, two overlapping events for the same extension can read stale state and race on alerts or call cleanup. `EventService.processEvent()` chains every incoming event onto a single promise tail:

```ts
processEvent(raw: unknown): Promise<ProcessEventResult> {
  const run = this.queue.then(() => this.processEventInternal(raw));
  this.queue = run.catch(() => {});
  return run;
}
```

Attaching `.catch(() => {})` only to the stored tail ensures one unexpected rejection never poisons future events, while the caller still receives the real promise result.

### Idempotency and Out-of-Order Guards

Inside `processEventInternal()`:

1. **Deduplication (`MAX_DEDUPE_IDS = 50_000`)**: `seenIds` (`Set`) paired with `seenOrder` (`string[]`) drops any repeated `eventId` with `{ accepted: false, reason: 'DUPLICATE' }` and increments `deduplicatedEvents`. Alerts are never duplicated and no Socket.IO event is re-emitted.
2. **Monotonic order guard (`lastEventAt` + `lastEventSequence`)**: for `REGISTERED`, `UNREGISTERED`, and `REGISTRATION_EXPIRED`, older timestamps—or equal timestamps with a lower sequence—are rejected with `OUT_OF_ORDER`:

```ts
const currentMs = Date.parse(current.lastEventAt);
if (
  eventMs < currentMs ||
  (eventMs === currentMs && event.sequence < current.lastEventSequence)
) {
  this.outOfOrderDropped++;
  return { accepted: false, reason: 'OUT_OF_ORDER', eventId: event.eventId };
}
```

### Subtle Race & Edge Cases Verified by Tests

Five failure modes caught during development are locked down directly in `event-pipeline.test.ts` and `services.test.ts`:

- **Do not poison `seenIds` on premature `CALL_CONNECTED`**: `rememberEventId(event.eventId)` executes only *after* the handler `switch` succeeds. If `CALL_CONNECTED` arrives before `CALL_STARTED`, it returns `INVALID` without recording `eventId`, so a retry after `CALL_STARTED` succeeds instead of being falsely dropped as `DUPLICATE`. Invalid `direction` values also fall back safely to `'internal'`.
- **Equal-timestamp tie-breaking**: when two registration events share the exact ISO timestamp, the lower `sequence` number is rejected as `OUT_OF_ORDER`.
- **Preserving `previousStatus` during PBX outage**: `ExtensionService.markAllOutage()` snapshots `ext.previousStatus = ext.status` whenever `ext.status !== 'unknown'` before flipping the fleet to `unknown`. When `previousStatus` clears on recovery, `MongoRepository` explicitly deletes/`$unset`s it so stale outage state never lingers in MongoDB.
- **Distinct child `eventId` on outage `call:ended`**: when `PBX_DISCONNECTED` tears down active calls, each synthetic `CALL_ENDED` event gets its own `randomUUID()` `eventId` plus `parentEventId: event.eventId` (both top-level and inside `data`). Reusing the outage's `eventId` would collide in idempotency checks and event logs.
- **Suppressing alert storms on recovery**: restoring an extension whose `previousStatus` was `unregistered` emits `UNREGISTERED` with `data.suppressAlert = true`, preserving its pre-outage offline state without firing false disconnect alerts during recovery.

---

## 4. Scaling from 500 to 5,000 Extensions (`39c6e01`)

`README.md` and the default `SIM_TOTAL_PHONES=500` in `env.ts` / `docker-compose.yml` still reflect the initial 500-extension baseline. Commit `39c6e01` raised the runtime cap across `env.ts`, `generateSeedExtensions()`, `extension.routes.ts`, and simulator controls to **5,000 extensions** (`100`–`5000`, numbering `1001`–`6000`).

Making 5,000 extensions feel instant required four concrete changes:

1. **Server-side 50-row pagination with numeric IP sorting**: `GET /api/extensions` defaults to `limit=50` (clamped `1`–`5000`), yielding 100 pages at max scale. Sorting by IP converts octets via `ipToNumeric()` (`acc * 256 + octet`) so `192.168.2.1` sorts ahead of `192.168.10.1`.
2. **Chunked 500-doc `bulkWrite` batches**: replacing 5,000 extensions in one giant bulk command risks bloated payloads and stalls. `MongoRepository.replaceExtensions()` splits writes into `BATCH_SIZE = 500` chunks with `{ ordered: false }`, then prunes removed IDs with `deleteMany({ extension: { $nin: ids } })`.
3. **Partial Fisher-Yates sampling**: instead of sorting or shuffling the entire extension array to pick random callers or failure victims, `ExtensionService.sampleByStatus()` runs a partial Fisher-Yates pass over matching records for unbiased O(limit) selection. In `network_failure`, drop bursts are capped at `200` (`Math.min(200, Math.max(10, Math.round(totalPhones * 0.08)))`).
4. **Live fleet `counts` on every Socket.IO delta**: the frontend no longer caches all 5,000 extensions in Zustand. `extensionsById` only tracks the visible table page and open detail drawer, while `EventService.emitEnvelope()` attaches `counts: this.extensions.getCounts()` directly inside every broadcast payload so overview KPIs stay exact in O(1) client memory. The dedupe window also expanded from `10_000` to `50_000` IDs in the same commit.

---

## 5. Dual Persistence & Configurable TTL Retention

Monitoring tools accumulate event and call history continuously. `MongoRepository` implements `PersistenceRepository` with configurable retention via `RETENTION_DAYS` (default `7`, clamped `1`–`365` in `backend/src/config/env.ts`).

On startup, `ensureRetentionIndexes()` handles two real-world operational cases for both `EventModel` and `CallModel`:

```ts
async ensureRetentionIndexes(retentionDays: number): Promise<void> {
  const expireAfterSeconds = Math.max(1, Math.round(retentionDays)) * 86_400;
  const now = new Date();
  for (const model of [EventModel, CallModel]) {
    // Backfill legacy documents created before TTL tracking existed
    await model.collection.updateMany(
      { createdAt: { $exists: false } },
      { $set: { createdAt: now } }
    );
    try {
      await model.collection.createIndex(
        { createdAt: 1 },
        { name: 'createdAt_ttl', expireAfterSeconds }
      );
    } catch (err: unknown) {
      const code = (err as { code?: number } | null)?.code;
      if (code === 85 || code === 86) {
        await mongoose.connection.db?.command({
          collMod: model.collection.name,
          index: { name: 'createdAt_ttl', expireAfterSeconds },
        });
      } else {
        throw err;
      }
    }
  }
}
```

- **Legacy backfill**: documents inserted before TTL tracking existed receive `createdAt` so the index can expire them rather than leaving orphans forever.
- **In-place `collMod` on code `85` / `86`**: changing `RETENTION_DAYS` across restarts triggers MongoDB `IndexOptionsConflict` (`85`) or `IndexKeySpecsConflict` (`86`), which is resolved automatically via `collMod`.
- **Idempotent event writes**: `appendEvent()` uses `$setOnInsert` with `upsert: true` and ignores duplicate-key error `11000`.
- **Automatic `MemoryRepository` fallback**: if MongoDB fails to connect within `MONGO_CONNECT_TIMEOUT_MS` (default `2500` ms), `server.ts` falls back seamlessly to `MemoryRepository` (`MAX_EVENTS = 2500`, `MAX_CALLS = 1000`) and reports `storageMode: "memory"` in `/healthz` and `/api/pbx/health`.

---

## 6. Multi-Tab Socket.IO Sync & Reconnect Recovery

Browser tabs drop WebSocket connections during deploys, laptop sleeps, and proxy resets. The client socket in `frontend/src/services/socket.ts` stays persistent with bounded backoff:

```ts
export function getSocket(): Socket {
  if (!instance) {
    instance = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 800,
      reconnectionDelayMax: 4000,
    });
  }
  return instance;
}
```

Three guards inside `App.tsx` and `usePbxStore.ts` keep multiple tabs consistent without drifting:

- **Reconnect resync with stale-response fencing**: on mount and every subsequent `connect` event, the UI calls `hydrateAll()` against the REST API to reconcile missed deltas. A monotonic `hydrateVersion` counter discards any slower in-flight snapshot that resolves after a newer one.
- **Ended-call resurrection guard**: `recentlyEndedCallIds` (bounded to `MAX_ENDED_CALL_IDS = 500`) prevents a delayed `call:updated` event from putting an already-terminated call back into `activeCallsById`.
- **Bounded client ring buffers & broadcast parity**: `events` caps at `250`, `alerts` at `150`, and `trend` at `48` points, while `alert:created`, `alert:acknowledged` (single or `{ all: true, acknowledgedAt }`), `simulator:state`, and `simulator:reset` keep all open tabs aligned.

---

## 7. Verification & Deployment Stack

The backend ships with **20 Vitest tests across 4 suites** covering the invariants above:

| Suite | Tests | Coverage |
| :--- | :---: | :--- |
| `event-pipeline.test.ts` | 7 | `eventId` dedupe, timestamp/sequence order guards, premature `CALL_CONNECTED` retry safety, outage `parentEventId`, `suppressAlert` |
| `services.test.ts` | 7 | 500 & 5,000 extension seeding, numeric IP sorting, 100-page pagination, partial Fisher-Yates sampling, `previousStatus` restore, call lifecycle |
| `api-integration.test.ts` | 3 | Dashboard/extension/call/event/health endpoints, manual disconnect/reconnect + alert ack, input validation & `?status=ended` filtering |
| `simulator.test.ts` | 3 | Strict `PbxAdapter` event routing, `network_failure` bursts, progressive outage recovery |

For deployment, `docker-compose.yml` wires three containers with healthchecks: **MongoDB 7** (`mongosh` ping, `mongo_data` volume), the **Node.js backend** (`fetch('http://127.0.0.1:4000/healthz')`, `RETENTION_DAYS: 7`), and the **React 19 frontend served by Nginx** on port `8080`.

---

## Takeaway

You do not need 5,000 physical phones—or a fragile mock UI—to engineer a production-shaped PBX monitoring plane. Draw a strict `PbxAdapter` boundary, serialize mutations behind idempotent and monotonic-order guards, bound both server batches and client caches, handle TTL index drift explicitly, and treat WebSocket reconnects as REST resync triggers.
