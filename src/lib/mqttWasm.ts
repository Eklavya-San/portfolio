export interface MqttBenchResult {
  engine: 'go-wasm' | 'js-fallback';
  isWasmLive: boolean;
  goVersion: string;
  rateK: number;
  messagesProcessed: number;
  emittedMessages: number;
  rawBytes: number;
  compressedBytes: number;
  deltaReductionPct: number;
  ringHead: number;
  ringCapacity: number;
  overwrites: number;
  bufferFillPct: number;
  slotLoads: number[];
  goExecUs: number;
  wasmHeapBytes: number;
  goRamMb: number;
  electronRamMb: number;
  goLatencyMs: number;
  electronLatencyMs: number;
}

export interface MqttCompressedFrame {
  topic: string;
  value: number;
  delta: number;
}

export interface MqttCompressResult {
  engine: 'go-wasm' | 'js-fallback';
  inputCount: number;
  emittedCount: number;
  rawBytes: number;
  compressedBytes: number;
  reductionPct: number;
  execUs: number;
  frames: MqttCompressedFrame[];
}

interface GoConstructor {
  new (): {
    importObject: WebAssembly.Imports;
    run: (instance: WebAssembly.Instance) => Promise<void>;
  };
}

declare global {
  var Go: GoConstructor | undefined;
  var mqttGoReady: boolean | undefined;
  var mqttGoBench: ((rateK: number) => Omit<MqttBenchResult, 'isWasmLive'>) | undefined;
  var mqttGoCompress: ((payload: string) => MqttCompressResult) | undefined;
}

let loadPromise: Promise<boolean> | null = null;

export function isMqttWasmReady(): boolean {
  return (
    typeof globalThis !== 'undefined' &&
    Boolean(globalThis.mqttGoReady && typeof globalThis.mqttGoBench === 'function')
  );
}

function loadScript(src: string): Promise<void> {
  if (typeof document === 'undefined') {
    return Promise.reject(new Error('Document unavailable'));
  }
  const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);
  if (existing) {
    if (typeof globalThis.Go === 'function') {
      return Promise.resolve();
    }
    return new Promise((resolve, reject) => {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error(`Failed to load ${src}`)), {
        once: true,
      });
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(script);
  });
}

async function instantiateWasm(importObject: WebAssembly.Imports): Promise<WebAssembly.WebAssemblyInstantiatedSource> {
  const wasmUrl = '/wasm/mqtt-engine.wasm';
  if (typeof WebAssembly.instantiateStreaming === 'function') {
    try {
      const response = await fetch(wasmUrl);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const contentType = response.headers.get('content-type') ?? '';
      if (contentType.includes('application/wasm')) {
        return await WebAssembly.instantiateStreaming(response, importObject);
      }
      const bytes = await response.arrayBuffer();
      return await WebAssembly.instantiate(bytes, importObject);
    } catch {
      const fallbackResp = await fetch(wasmUrl);
      if (!fallbackResp.ok) {
        throw new Error(`HTTP ${fallbackResp.status}`);
      }
      const bytes = await fallbackResp.arrayBuffer();
      return await WebAssembly.instantiate(bytes, importObject);
    }
  }

  const resp = await fetch(wasmUrl);
  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status}`);
  }
  const bytes = await resp.arrayBuffer();
  return await WebAssembly.instantiate(bytes, importObject);
}

export function loadMqttWasm(): Promise<boolean> {
  if (isMqttWasmReady()) {
    return Promise.resolve(true);
  }
  if (typeof window === 'undefined' || typeof WebAssembly === 'undefined') {
    return Promise.resolve(false);
  }
  if (loadPromise) {
    return loadPromise;
  }

  loadPromise = (async () => {
    try {
      if (typeof globalThis.Go !== 'function') {
        await loadScript('/wasm/wasm_exec.js');
      }
      if (typeof globalThis.Go !== 'function') {
        return false;
      }

      const go = new globalThis.Go();
      const { instance } = await instantiateWasm(go.importObject);

      // go.run resolves only when main() exits; our main() parks on select{}.
      void go.run(instance).catch(() => {
        // Ignore runtime exit errors if page navigates away.
      });

      // Wait briefly for Go's main() to register syscall/js globals.
      for (let i = 0; i < 40; i++) {
        if (isMqttWasmReady()) {
          return true;
        }
        await new Promise((r) => setTimeout(r, 10));
      }
      return isMqttWasmReady();
    } catch {
      loadPromise = null;
      return false;
    }
  })();

  return loadPromise;
}

export function runMqttBenchFallback(rateK: number): MqttBenchResult {
  const clamped = Math.max(1, Math.min(25, Math.round(rateK)));
  const messagesProcessed = clamped * 100;
  const emittedMessages = Math.round(messagesProcessed * 0.34);
  const rawBytes = messagesProcessed * 51;
  const compressedBytes = emittedMessages * 38;
  const goRamMb = Math.round(36 + clamped * 1.92);
  const electronRamMb = Math.round(320 + clamped * 23.2);
  const goLatencyMs = Number((0.35 + clamped * 0.058).toFixed(2));
  const electronLatencyMs = Math.round(12 + clamped * 5.4);
  const bufferFillPct = Math.min(94, Math.round(18 + clamped * 2.8));

  return {
    engine: 'js-fallback',
    isWasmLive: false,
    goVersion: 'go1.27.2',
    rateK: clamped,
    messagesProcessed,
    emittedMessages,
    rawBytes,
    compressedBytes,
    deltaReductionPct: Number((((rawBytes - compressedBytes) / rawBytes) * 100).toFixed(1)),
    ringHead: messagesProcessed % 16,
    ringCapacity: 256,
    overwrites: Math.max(0, messagesProcessed - 256),
    bufferFillPct,
    slotLoads: Array.from({ length: 16 }, () => 85),
    goExecUs: 0,
    wasmHeapBytes: 0,
    goRamMb,
    electronRamMb,
    goLatencyMs,
    electronLatencyMs,
  };
}

export function runMqttBench(rateK: number): MqttBenchResult {
  if (isMqttWasmReady() && globalThis.mqttGoBench) {
    try {
      const res = globalThis.mqttGoBench(rateK);
      return {
        ...res,
        isWasmLive: true,
      };
    } catch {
      // Fall through to deterministic fallback if WASM call fails.
    }
  }
  return runMqttBenchFallback(rateK);
}

export function runMqttCompress(payload: string): MqttCompressResult {
  if (isMqttWasmReady() && globalThis.mqttGoCompress) {
    try {
      return globalThis.mqttGoCompress(payload);
    } catch {
      // Fall through to JS fallback.
    }
  }
  return {
    engine: 'js-fallback',
    inputCount: 0,
    emittedCount: 0,
    rawBytes: 0,
    compressedBytes: 0,
    reductionPct: 0,
    execUs: 0,
    frames: [],
  };
}
