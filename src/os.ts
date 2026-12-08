/**
 * Sound and system notifications.
 *
 * VS Code has no API for either, so these use tools that ship with each
 * operating system (nothing is bundled or installed):
 *   Windows: powershell.exe      macOS: afplay / osascript      Linux: paplay|aplay / notify-send
 *
 * Text that comes from settings (the reminder message) is never placed in a
 * command line or script. It travels as an environment variable (Windows) or
 * as a separate argument (macOS, Linux), so it cannot be run as code.
 */
import { ChildProcess, spawn } from 'child_process';

export interface Cmd {
  cmd: string;
  args: string[];
  env?: Record<string, string>;
  /** Tried if `cmd` is not installed. */
  fallback?: Cmd;
}

const powershell = (script: string, env: Record<string, string>): Cmd => ({
  cmd: 'powershell.exe',
  // -EncodedCommand takes the script as base64 UTF-16, which avoids every quoting problem.
  args: ['-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-EncodedCommand', Buffer.from(script, 'utf16le').toString('base64')],
  env,
});

const WIN_SOUND = '(New-Object System.Media.SoundPlayer $env:WR_SOUND).PlaySync()';

// A silent toast (the extension plays its own sound). Falls back to a tray balloon
// on systems where the toast API is not available to PowerShell.
const WIN_TOAST = `
$ErrorActionPreference = 'Stop'
try {
  [Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime] | Out-Null
  [Windows.Data.Xml.Dom.XmlDocument, Windows.Data.Xml.Dom.XmlDocument, ContentType = WindowsRuntime] | Out-Null
  $xml = New-Object Windows.Data.Xml.Dom.XmlDocument
  $xml.LoadXml('<toast><visual><binding template="ToastGeneric"><text></text><text></text></binding></visual><audio silent="true"/></toast>')
  $nodes = $xml.GetElementsByTagName('text')
  $nodes.Item(0).AppendChild($xml.CreateTextNode($env:WR_TITLE)) | Out-Null
  $nodes.Item(1).AppendChild($xml.CreateTextNode($env:WR_BODY)) | Out-Null
  $toast = New-Object Windows.UI.Notifications.ToastNotification $xml
  $app = '{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\\WindowsPowerShell\\v1.0\\powershell.exe'
  [Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier($app).Show($toast)
} catch {
  Add-Type -AssemblyName System.Windows.Forms
  Add-Type -AssemblyName System.Drawing
  $icon = New-Object System.Windows.Forms.NotifyIcon
  $icon.Icon = [System.Drawing.SystemIcons]::Information
  $icon.Visible = $true
  $icon.ShowBalloonTip(8000, $env:WR_TITLE, $env:WR_BODY, [System.Windows.Forms.ToolTipIcon]::None)
  Start-Sleep -Seconds 9
  $icon.Dispose()
}`;

/** Command that plays a WAV file, or undefined on an unsupported platform. */
export function soundCommand(platform: string, file: string): Cmd | undefined {
  switch (platform) {
    case 'win32': return powershell(WIN_SOUND, { WR_SOUND: file });
    case 'darwin': return { cmd: 'afplay', args: [file] };
    case 'linux': return { cmd: 'paplay', args: [file], fallback: { cmd: 'aplay', args: ['-q', file] } };
    default: return undefined;
  }
}

/** Command that shows a system notification, or undefined on an unsupported platform. */
export function notifyCommand(platform: string, title: string, body: string): Cmd | undefined {
  switch (platform) {
    case 'win32': return powershell(WIN_TOAST, { WR_TITLE: title, WR_BODY: body });
    case 'darwin': return {
      cmd: 'osascript',
      args: ['-e', 'on run argv', '-e', 'display notification (item 2 of argv) with title (item 1 of argv)', '-e', 'end run', title, body],
    };
    case 'linux': return { cmd: 'notify-send', args: ['-a', 'Hydrate', '--', title, body] };
    default: return undefined;
  }
}

/** Run a command in the background. Never throws; a missing tool is silently skipped. */
export function run(c: Cmd | undefined, spawnFn: typeof spawn = spawn): void {
  if (!c) return;
  try {
    const child = spawnFn(c.cmd, c.args, { env: { ...process.env, ...c.env }, stdio: 'ignore', windowsHide: true });
    child.on('error', () => run(c.fallback, spawnFn));
    child.unref();
  } catch {
    run(c.fallback, spawnFn);
  }
}

/**
 * Plays sounds without a start-up delay.
 *
 * On Windows, starting PowerShell can take a few seconds, so a sound started
 * "on demand" often arrives well after the character. Instead, one hidden
 * PowerShell is started ahead of time (`warm`), loads the sound files, and
 * then plays each one instantly when asked. It exits after a period of quiet.
 *
 * Commands travel over its standard input as plain lines ("load|<path>",
 * "play|<path>"). The script only ever treats them as file paths, never as code.
 * The paths are the extension's own media files.
 *
 * macOS and Linux players start fast, so there each sound is a short-lived process.
 */
export const WIN_PLAYER = `
$ErrorActionPreference = 'SilentlyContinue'
$players = @{}
function Get-Player([string]$path) {
  if (-not $players.ContainsKey($path)) { $p = New-Object System.Media.SoundPlayer $path; $p.Load(); $players[$path] = $p }
  return $players[$path]
}
[Console]::Out.WriteLine('ready')
[Console]::Out.Flush()
while ($true) {
  $line = [Console]::In.ReadLine()
  if ($null -eq $line -or $line -eq 'quit') { break }
  $i = $line.IndexOf('|')
  if ($i -lt 1) { continue }
  $verb = $line.Substring(0, $i)
  $path = $line.Substring($i + 1)
  try { $p = Get-Player $path; if ($verb -eq 'play') { $p.Play() } } catch { }
}`;

export interface SoundPlayerOptions {
  platform?: string;
  spawnFn?: typeof spawn;
  /** The warm player exits after this long without being used. */
  idleMs?: number;
  /** A sound that could not start within this long is skipped: a late sound is worse than none. */
  maxLateMs?: number;
  now?: () => number;
}

export class SoundPlayer {
  private child: ChildProcess | undefined;
  private ready = false;
  private broken = false;
  private queue: { line: string; at: number }[] = [];
  private idle: ReturnType<typeof setTimeout> | undefined;
  private readonly platform: string;
  private readonly spawnFn: typeof spawn;
  private readonly idleMs: number;
  private readonly maxLateMs: number;
  private readonly now: () => number;

  constructor(o: SoundPlayerOptions = {}) {
    this.platform = o.platform ?? process.platform;
    this.spawnFn = o.spawnFn ?? spawn;
    this.idleMs = o.idleMs ?? 10 * 60_000;
    this.maxLateMs = o.maxLateMs ?? 2500;
    this.now = o.now ?? Date.now;
  }

  /** Get ready to play these files without delay (Windows). Cheap to call repeatedly. */
  warm(files: readonly string[]): void {
    if (!this.persistent()) return;
    this.start();
    for (const f of files) this.send(`load|${f}`);
  }

  play(file: string): void {
    if (!this.persistent()) { run(soundCommand(this.platform, file), this.spawnFn); return; }
    this.start();
    this.send(`play|${file}`);
  }

  /** Is the warm player running and ready? */
  get isWarm(): boolean { return !!this.child && this.ready; }

  dispose(): void {
    if (this.idle) clearTimeout(this.idle);
    this.idle = undefined;
    this.stop();
  }

  private persistent(): boolean { return this.platform === 'win32' && !this.broken; }

  private start(): void {
    this.touch();
    if (this.child) return;
    let child: ChildProcess;
    try {
      const c = powershell(WIN_PLAYER, {});
      child = this.spawnFn(c.cmd, c.args, { stdio: ['pipe', 'pipe', 'ignore'], windowsHide: true });
    } catch {
      this.fallBack();
      return;
    }
    this.child = child;
    this.ready = false;
    child.on('error', () => { if (this.child === child) this.fallBack(); });
    child.on('exit', () => { if (this.child === child) { this.child = undefined; this.ready = false; } });
    child.stdin?.on('error', () => { /* the player went away; the next call starts a new one */ });
    let buffered = '';
    child.stdout?.on('data', (chunk: Buffer | string) => {
      if (this.ready || this.child !== child) return;
      buffered += chunk.toString();
      if (!/ready\r?\n/.test(buffered)) return;
      this.ready = true;
      const now = this.now();
      const queued = this.queue.splice(0);
      for (const q of queued) {
        if (q.line.startsWith('play|') && now - q.at > this.maxLateMs) continue; // too late now
        this.write(q.line);
      }
    });
    child.unref?.();
    (child.stdout as unknown as { unref?: () => void } | null)?.unref?.();
    (child.stdin as unknown as { unref?: () => void } | null)?.unref?.();
  }

  private send(line: string): void {
    if (this.ready) this.write(line);
    else if (this.child) this.queue.push({ line, at: this.now() });
    else if (line.startsWith('play|')) run(soundCommand(this.platform, line.slice(5)), this.spawnFn); // fell back
  }

  private write(line: string): void {
    try { this.child?.stdin?.write(line + '\n'); } catch { /* ignored: see stdin error handler */ }
  }

  private touch(): void {
    if (this.idle) clearTimeout(this.idle);
    this.idle = setTimeout(() => this.stop(), this.idleMs);
    (this.idle as unknown as { unref?: () => void }).unref?.();
  }

  private stop(): void {
    const child = this.child;
    this.child = undefined;
    this.ready = false;
    this.queue = [];
    if (!child) return;
    try { child.stdin?.end('quit\n'); } catch { /* already gone */ }
    setTimeout(() => { try { child.kill(); } catch { /* already gone */ } }, 2000).unref?.();
  }

  /** PowerShell could not be started: play each sound with a one-off process instead. */
  private fallBack(): void {
    const queued = this.queue.splice(0);
    this.child = undefined;
    this.ready = false;
    this.broken = true;
    for (const q of queued) if (q.line.startsWith('play|') && this.now() - q.at <= this.maxLateMs) run(soundCommand(this.platform, q.line.slice(5)), this.spawnFn);
  }
}

export const notify = (title: string, body: string) => run(notifyCommand(process.platform, title, body));
