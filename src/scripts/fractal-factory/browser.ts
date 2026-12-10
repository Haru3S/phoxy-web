import processorURL from './processor.js?worker&url';
import { library, defaults, type Parameters } from './material';
import type { MathematicalState } from './interpretation';
export interface Telemetry {
  peak: number; rms: number; limiter: number; generation: number; seed: number; pendingSeed: number;
  state: string; voices: number; dropped: number; grains: number; reverses: number; seconds: number; events: number[];
}
export class FactoryAudio {
  context?: AudioContext;
  node?: AudioWorkletNode;
  disposed = false;
  requested = false;
  seed = crypto.getRandomValues(new Uint32Array(1))[0] || 1;
  parameters = { ...defaults };
  frozen = false;
  bypass = false;
  private loading?: Promise<void>;
  constructor(private report: (data: Telemetry) => void, private status: (state: string) => void) {}
  private fail() {
    this.requested = false;
    if (this.node) { this.node.onprocessorerror = null; this.node.disconnect(); this.node.port.close(); this.node = undefined; }
    const context = this.context; this.context = undefined; this.loading = undefined;
    if (context) { context.onstatechange = null; if (context.state !== 'closed') void context.close().catch(() => {}); }
    if (!this.disposed) this.status('failed');
  }
  async enable() {
    if (this.disposed) return;
    this.requested = true;
    try {
      if (!this.context) {
        const context = new AudioContext({ latencyHint: 'playback' }); this.context = context;
        // Resume in the trusted click before asynchronous module loading.
        const resumed = context.resume();
        context.onstatechange = () => { if (!this.disposed) this.status(context.state === 'running' ? this.requested ? this.node ? 'playing' : 'loading' : 'muted' : context.state); };
        this.loading = (async () => {
          await context.audioWorklet.addModule(processorURL);
          if (this.disposed) return;
          const node = new AudioWorkletNode(context, 'fractal-factory', {
            numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2],
            processorOptions: { library, parameters: this.parameters, seed: this.seed },
          });
          this.node = node;
          node.port.onmessage = event => { if (!this.disposed) this.report(event.data); };
          node.onprocessorerror = () => this.fail();
          node.connect(context.destination);
        })();
        await resumed;
      } else await this.context.resume();
      await this.loading;
      if (this.disposed) return;
      this.node?.port.postMessage({ enabled: this.requested, parameters: this.parameters, frozen: this.frozen, bypass: this.bypass });
      this.status(this.requested ? 'playing' : 'muted');
    } catch {
      this.fail();
    }
  }
  mute() { this.requested = false; this.node?.port.postMessage({ enabled: false }); this.status('muted'); }
  configure(parameters: Parameters, frozen = this.frozen, bypass = this.bypass) {
    this.parameters = { ...parameters }; this.frozen = frozen; this.bypass = bypass;
    this.node?.port.postMessage({ parameters, frozen, bypass });
  }
  mathematics(math: MathematicalState) { this.node?.port.postMessage({ math }); }
  reseed() { this.seed = crypto.getRandomValues(new Uint32Array(1))[0] || 1; this.node?.port.postMessage({ seed: this.seed }); }
  async visibility(hidden: boolean) {
    if (!this.context || this.disposed) return;
    try {
      if (hidden) await this.context.suspend();
      else if (this.requested) { await this.context.resume(); this.node?.port.postMessage({ enabled: true }); }
    } catch { if (!this.disposed) this.status('suspended'); }
  }
  dispose() {
    if (this.disposed) return; this.disposed = true; this.requested = false;
    if (this.node) this.node.onprocessorerror = null;
    this.node?.port.postMessage({ dispose: true }); this.node?.disconnect(); this.node?.port.close();
    if (this.context) { this.context.onstatechange = null; if (this.context.state !== 'closed') void this.context.close().catch(() => {}); }
  }
}
