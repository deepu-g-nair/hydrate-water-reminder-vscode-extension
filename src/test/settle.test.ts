import { test } from 'node:test';
import * as assert from 'node:assert/strict';
import { Settle, SettleClock, SettleOptions } from '../settle';

const OPTS: SettleOptions = { minMs: 10_000, maxMs: 90_000, tickMs: 500, maxLagMs: 60, calmTicks: 4 };

/** A clock whose timers can be made to fire late, like a busy extension host. */
class FakeClock implements SettleClock {
  t = 0;
  lag = 0;
  private next?: { at: number; fn: () => void };
  now() { return this.t; }
  setTimeout(fn: () => void, ms: number) { this.next = { at: this.t + ms, fn }; return 1; }
  clearTimeout() { this.next = undefined; }
  /** Fire timers until `ms` have passed. */
  run(ms: number) {
    const end = this.t + ms;
    while (this.next && this.next.at + this.lag <= end) {
      const n = this.next; this.next = undefined;
      this.t = n.at + this.lag;
      n.fn();
    }
    this.t = end;
  }
  get pending() { return !!this.next; }
}

test('a quiet start settles after the minimum wait', () => {
  const clock = new FakeClock();
  const s = new Settle(OPTS, clock);
  let called = 0;
  s.onSettled(() => called++);
  clock.run(9_900);
  assert.equal(s.settled, false);
  clock.run(200);
  assert.equal(s.settled, true);
  assert.equal(called, 1);
  assert.equal(clock.pending, false, 'stops checking once settled');
});

test('a busy start waits until the host has been responsive for a while', () => {
  const clock = new FakeClock();
  const s = new Settle(OPTS, clock);
  clock.lag = 400; // other extensions are loading
  clock.run(30_000);
  assert.equal(s.settled, false);
  clock.lag = 5;   // calm now
  clock.run(1_000);
  assert.equal(s.settled, false, 'needs several calm checks in a row');
  clock.run(1_500);
  assert.equal(s.settled, true);
});

test('never waits longer than the maximum', () => {
  const clock = new FakeClock();
  const s = new Settle(OPTS, clock);
  clock.lag = 400;
  clock.run(89_000);
  assert.equal(s.settled, false);
  clock.run(2_000);
  assert.equal(s.settled, true);
});

test('listeners added after settling run immediately; a failing listener does not stop others', () => {
  const clock = new FakeClock();
  const s = new Settle(OPTS, clock);
  let ok = 0;
  s.onSettled(() => { throw new Error('boom'); });
  s.onSettled(() => ok++);
  clock.run(11_000);
  assert.equal(ok, 1);
  s.onSettled(() => ok++);
  assert.equal(ok, 2);
});

test('dispose stops checking and drops listeners', () => {
  const clock = new FakeClock();
  const s = new Settle(OPTS, clock);
  let called = 0;
  s.onSettled(() => called++);
  s.dispose();
  clock.run(100_000);
  assert.equal(called, 0);
  assert.equal(clock.pending, false);
});
