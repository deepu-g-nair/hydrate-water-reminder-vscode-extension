import { test } from 'node:test';
import * as assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { Cmd, notifyCommand, run, soundCommand } from '../os';

const NASTY = `"; Remove-Item C:\\ -Recurse; $(calc) \`whoami\` ' && rm -rf ~ #`;
const decode = (c: Cmd) => Buffer.from(c.args[c.args.indexOf('-EncodedCommand') + 1], 'base64').toString('utf16le');

test('windows: text from settings travels as environment variables, never inside the script', () => {
  const c = notifyCommand('win32', 'Title 💧', NASTY)!;
  assert.equal(c.cmd, 'powershell.exe');
  assert.deepEqual(c.env, { WR_TITLE: 'Title 💧', WR_BODY: NASTY });
  const script = decode(c);
  assert.ok(script.includes('$env:WR_BODY') && script.includes('$env:WR_TITLE'));
  assert.ok(!script.includes('Remove-Item') && !c.args.join(' ').includes('Remove-Item'));
  assert.ok(script.includes('silent="true"'), 'the toast is silent; the extension plays its own sound');
});

test('windows: the sound file path is passed as an environment variable', () => {
  const file = `C:\\Users\\O'Brien & Co\\ext\\media\\in.wav`;
  const c = soundCommand('win32', file)!;
  assert.deepEqual(c.env, { WR_SOUND: file });
  assert.ok(decode(c).includes('$env:WR_SOUND') && !decode(c).includes("O'Brien"));
  assert.ok(c.args.includes('-NoProfile') && c.args.includes('-NonInteractive'));
});

test('macOS: title and body are separate arguments read by the script', () => {
  const c = notifyCommand('darwin', 'T', NASTY)!;
  assert.equal(c.cmd, 'osascript');
  assert.deepEqual(c.args.slice(-2), ['T', NASTY]);
  const script = c.args.slice(0, -2).join(' ');
  assert.ok(script.includes('item 2 of argv') && !script.includes('rm -rf'));
  assert.deepEqual(soundCommand('darwin', '/x/in.wav'), { cmd: 'afplay', args: ['/x/in.wav'] });
});

test('linux: notify-send with "--" so a message can never be read as an option; sound has a fallback', () => {
  const c = notifyCommand('linux', 'T', '--help')!;
  assert.deepEqual(c.args.slice(-3), ['--', 'T', '--help']);
  const s = soundCommand('linux', '/x/in.wav')!;
  assert.equal(s.cmd, 'paplay');
  assert.equal(s.fallback?.cmd, 'aplay');
});

test('unsupported platforms do nothing', () => {
  assert.equal(soundCommand('aix', '/x'), undefined);
  assert.equal(notifyCommand('aix', 't', 'b'), undefined);
  assert.doesNotThrow(() => run(undefined));
});

test('run: a missing tool falls back, and failures never throw', () => {
  const started: string[] = [];
  const fakeSpawn = ((cmd: string) => {
    started.push(cmd);
    const child = Object.assign(new EventEmitter(), { unref() {} });
    if (cmd === 'paplay') queueMicrotask(() => child.emit('error', new Error('ENOENT')));
    return child;
  }) as never;
  run(soundCommand('linux', '/x/in.wav'), fakeSpawn);
  return new Promise<void>((resolve) => setImmediate(() => {
    assert.deepEqual(started, ['paplay', 'aplay']);
    const throwing = (() => { throw new Error('spawn blocked'); }) as never;
    assert.doesNotThrow(() => run({ cmd: 'x', args: [] }, throwing));
    resolve();
  }));
});

test('run: passes the extra environment and hides the window', () => {
  let opts: { env?: Record<string, string>; windowsHide?: boolean; stdio?: string } = {};
  const fakeSpawn = ((_c: string, _a: string[], o: typeof opts) => { opts = o; return Object.assign(new EventEmitter(), { unref() {} }); }) as never;
  run({ cmd: 'x', args: [], env: { WR_BODY: 'hello' } }, fakeSpawn);
  assert.equal(opts.env?.WR_BODY, 'hello');
  assert.equal(opts.windowsHide, true);
  assert.equal(opts.stdio, 'ignore');
});

// ---- warm sound player -------------------------------------------------------------------
import { PassThrough } from 'node:stream';
import { SoundPlayer, WIN_PLAYER } from '../os';

/** A fake PowerShell: records what it was sent and can announce "ready". */
function fakePowerShell() {
  const spawned: { cmd: string; args: string[] }[] = [];
  const children: (EventEmitter & { stdin: PassThrough; stdout: PassThrough; sent: string[]; killed: boolean; kill(): void; unref(): void })[] = [];
  const spawnFn = ((cmd: string, args: string[]) => {
    spawned.push({ cmd, args });
    const child = Object.assign(new EventEmitter(), { stdin: new PassThrough(), stdout: new PassThrough(), sent: [] as string[], killed: false, kill() { this.killed = true; }, unref() {} });
    child.stdin.on('data', (d: Buffer) => child.sent.push(...d.toString().split('\n').filter(Boolean)));
    children.push(child);
    return child;
  }) as never;
  return { spawned, children, spawnFn };
}
const tick = () => new Promise((r) => setImmediate(r));

test('windows: one warm PowerShell is reused; sounds play the moment it is ready', async () => {
  const ps = fakePowerShell();
  const player = new SoundPlayer({ platform: 'win32', spawnFn: ps.spawnFn });
  player.warm(['C:\\x\\warm-in.wav']);
  player.play('C:\\x\\warm-in.wav');
  assert.equal(ps.spawned.length, 1);
  await tick();
  assert.deepEqual(ps.children[0].sent, [], 'nothing is sent before it says ready');
  ps.children[0].stdout.write('ready\r\n');
  await tick();
  assert.deepEqual(ps.children[0].sent, ['load|C:\\x\\warm-in.wav', 'play|C:\\x\\warm-in.wav']);
  player.play('C:\\x\\warm-in.wav');
  player.warm(['C:\\x\\warm-in.wav']);
  await tick();
  assert.equal(ps.spawned.length, 1, 'no new process per sound');
  assert.equal(ps.children[0].sent.at(-2), 'play|C:\\x\\warm-in.wav');
  player.dispose();
  await tick();
  assert.equal(ps.children[0].sent.at(-1), 'quit');
});

test('windows: a sound that would arrive late is skipped, a file load is not', async () => {
  let now = 0;
  const ps = fakePowerShell();
  const player = new SoundPlayer({ platform: 'win32', spawnFn: ps.spawnFn, now: () => now, maxLateMs: 2500 });
  player.play('C:\\x\\a.wav');
  player.warm(['C:\\x\\b.wav']);
  now = 4000; // PowerShell took 4 seconds to start
  ps.children[0].stdout.write('ready\n');
  await tick();
  assert.deepEqual(ps.children[0].sent, ['load|C:\\x\\b.wav']);
  player.dispose();
});

test('windows: the player script reads commands as file paths only', () => {
  assert.ok(WIN_PLAYER.includes('[Console]::In.ReadLine()'));
  assert.ok(!/Invoke-Expression|iex\b|\$ExecutionContext|& \$/.test(WIN_PLAYER), 'nothing received is ever run as code');
  const ps = fakePowerShell();
  new SoundPlayer({ platform: 'win32', spawnFn: ps.spawnFn }).warm(['x']);
  const script = Buffer.from(ps.spawned[0].args[ps.spawned[0].args.indexOf('-EncodedCommand') + 1], 'base64').toString('utf16le');
  assert.equal(script, WIN_PLAYER);
});

test('windows: if PowerShell cannot start, each sound falls back to a one-off process', async () => {
  const ps = fakePowerShell();
  const player = new SoundPlayer({ platform: 'win32', spawnFn: ps.spawnFn });
  player.play('C:\\x\\a.wav');
  ps.children[0].emit('error', new Error('ENOENT'));
  await tick();
  assert.equal(ps.spawned.length, 2, 'the queued sound was played another way');
  assert.ok(Buffer.from(ps.spawned[1].args.at(-1)!, 'base64').toString('utf16le').includes('PlaySync'));
  player.play('C:\\x\\a.wav');
  assert.equal(ps.spawned.length, 3);
  player.dispose();
});

test('windows: after the player exits, the next sound starts a fresh one', async () => {
  const ps = fakePowerShell();
  const player = new SoundPlayer({ platform: 'win32', spawnFn: ps.spawnFn });
  player.warm(['a']);
  ps.children[0].emit('exit', 0);
  player.play('a');
  assert.equal(ps.spawned.length, 2);
  player.dispose();
});

test('macOS and Linux: each sound is a short-lived player, and warm does nothing', () => {
  for (const platform of ['darwin', 'linux']) {
    const ps = fakePowerShell();
    const player = new SoundPlayer({ platform, spawnFn: ps.spawnFn });
    player.warm(['/x/a.wav']);
    assert.equal(ps.spawned.length, 0);
    player.play('/x/a.wav');
    assert.equal(ps.spawned[0].cmd, platform === 'darwin' ? 'afplay' : 'paplay');
    player.dispose();
  }
});
