/**
 * Waits until VS Code has finished starting up (pure: no VS Code imports).
 *
 * Right after VS Code opens, other extensions are still loading and the
 * extension host can be busy for several seconds. A reminder shown in that
 * window looks ready, but clicking "I've had a drink!" seems to do nothing
 * until the host catches up. So a reminder that is due at startup waits until:
 *
 *   - at least `minMs` have passed since this extension started, and
 *   - the extension host has been responsive for `calmTicks` checks in a row
 *     (a timer firing no more than `maxLagMs` late),
 *
 * or until `maxMs` have passed, whichever comes first.
 */
export interface SettleClock {
  now(): number;
  setTimeout(fn: () => void, ms: number): unknown;
  clearTimeout(handle: unknown): void;
}

export interface SettleOptions {
  minMs: number;
  maxMs: number;
  tickMs: number;
  maxLagMs: number;
  calmTicks: number;
}

export const SETTLE_DEFAULTS: SettleOptions = { minMs: 10_000, maxMs: 90_000, tickMs: 500, maxLagMs: 60, calmTicks: 4 };

const realClock: SettleClock = {
  now: () => Date.now(),
  setTimeout: (fn, ms) => setTimeout(fn, ms),
  clearTimeout: (h) => clearTimeout(h as ReturnType<typeof setTimeout>),
};

export class Settle {
  private done = false;
  private handle: unknown;
  private calm = 0;
  private readonly start: number;
  private readonly listeners: (() => void)[] = [];

  constructor(private readonly opts: SettleOptions = SETTLE_DEFAULTS, private readonly clock: SettleClock = realClock) {
    this.start = clock.now();
    this.schedule();
  }

  get settled(): boolean { return this.done; }

  /** Run `fn` once settled (immediately if already settled). */
  onSettled(fn: () => void): void {
    if (this.done) fn();
    else this.listeners.push(fn);
  }

  dispose(): void {
    if (this.handle !== undefined) this.clock.clearTimeout(this.handle);
    this.handle = undefined;
    this.listeners.length = 0;
  }

  private schedule(): void {
    const expected = this.clock.now() + this.opts.tickMs;
    this.handle = this.clock.setTimeout(() => this.tick(expected), this.opts.tickMs);
  }

  private tick(expected: number): void {
    this.handle = undefined;
    const now = this.clock.now();
    this.calm = now - expected <= this.opts.maxLagMs ? this.calm + 1 : 0;
    const elapsed = now - this.start;
    if ((elapsed >= this.opts.minMs && this.calm >= this.opts.calmTicks) || elapsed >= this.opts.maxMs) {
      this.done = true;
      const fns = this.listeners.splice(0);
      fns.forEach((fn) => { try { fn(); } catch { /* a failing listener must not stop the others */ } });
      return;
    }
    this.schedule();
  }
}
