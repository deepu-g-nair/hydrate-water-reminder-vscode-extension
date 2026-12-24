# CLAUDE.md: Hydrate (VS Code extension) project handoff

This file summarises the whole history of the project so work can continue in Claude Code.
Put it at the root of the repository; Claude Code reads `CLAUDE.md` automatically.

Last updated: 2026-12-24. Current version in the code: **0.4.1** (not released yet).

---

## 1. What this is

**Hydrate: Drink Water Reminder & Coding Pet** is a VS Code extension in which a cute animated animal
character appears **inside the code editor** at a set interval to remind the developer to drink
water. The user clicks "I've had a drink!" (status bar) and the character celebrates and leaves.

| Item | Value |
|---|---|
| Display name | `Hydrate: Drink Water Reminder & Coding Pet` from 0.4.1 (0.4.0: "Hydrate: Water Reminder & Coding Pet"; earlier: "Hydrate: Animated Water Reminder") |
| Extension ID | `deepugnair.hydrate-reminder-animated` (the `name` field; never change it) |
| Publisher ID | `deepugnair` (display name "Deepu G Nair") |
| Author | Deepu G Nair |
| Marketplace | https://marketplace.visualstudio.com/items?itemName=deepugnair.hydrate-reminder-animated |
| GitHub | https://github.com/deepu-g-nair/hydrate-water-reminder-vscode-extension (public) |
| License | MIT |
| Engine | `vscode ^1.85.0` |
| Owner's machine | Windows (Command Prompt) and macOS |

The owner is a mobile (React Native) developer, new to VS Code extension publishing. Give
**step-by-step, beginner-friendly instructions** for anything they must do by hand (packaging,
GitHub, Marketplace).

---

## 2. Original requirements (from the project brief)

- Standalone VS Code extension; Windows and macOS (Linux works too). **No Electron, Tauri or
  companion app.** Official extension API only.
- **The animated character is the top priority.** Never replace it with plain notifications or
  static images.
- **Do not inject HTML/CSS into the VS Code workbench DOM, patch VS Code files, or use proposed APIs.**
- Character enters the visible editor area, shows a speech bubble with a friendly reminder,
  stays until answered or a timeout, reacts happily to acknowledgement, exits smoothly.
- Human-like ("little human wearing an animal identity") baby-style characters; several animals;
  easy to add more.
- Configurable entry animations, exit animations, size, speed, interval (15/30/45/60/90 or custom),
  messages, display duration.
- Commands for start/pause/resume/reset/test/preview/change character/change animation/settings.
- Low CPU/memory, cleanup of timers and listeners, restrictive security, no duplicate timers,
  no reminder bursts after sleep, survive window reloads.
- Development in phases, feasibility first (done).

### Decisions and requests made by the owner along the way
- Approved the in-editor decoration approach ("exactly what I wanted").
- **No "enter from right".** Instead an entry **from the bottom**, breaking through the ground like
  a sprouting tree ("sprout"; its exit is "burrow").
- Characters must be **visibly animated** (limbs, posture) while entering and leaving, never a
  static picture sliding. Slide = the character **slipping** into frame on a wet floor.
- Many reminder messages, picked at random, fun/sarcastic/motivational, each must fit the bubble.
- 3D look (achieved as shading, shadows, depth; real 3D is impossible, see §5).
- Random animation style each time by default, with an option to fix one style.
- **No auto-close by default**: the character stays until the user answers (setting `autoClose`).
- Sound on arrival only (**no sound on exit**), five styles, **Warm is the default**. The owner
  disliked the first "retro" chiptune sound; wants modern yet formal.
- System notification when the user is in another application.
- On first install of 0.3.0, **reset all saved settings to the new defaults once**.
- Non-code tabs (extension page, Settings): **keep waiting**; no panel or split-tab fallback
  (owner's explicit choice). Use a code editor visible in another split group if there is one.
- **First message of each day is a welcome** (time-of-day greeting).
- Name change to "Hydrate: Water Reminder & Coding Pet"; puppy mascot icon; **puppy (`dog`) is the
  default character** to match the icon.
- Wants better Marketplace visibility/SEO; references taken from VS Code Pets.

---

## 3. Architecture

All rendering is done with **one `TextEditorDecorationType`** whose `after` attachment is an
**SVG image (data URI)**. All motion is **CSS animation inside the SVG**, so the extension host does
no per-frame work.

```
src/extension.ts          Activation, commands, settings, status bar, timer wiring,
                          welcome message, multi-window sync, startup gate, sound warm-up
src/presenter.ts          Puts the character in an editor: decoration lifecycle, phases,
                          nudges, picks the editor (pickEditor/isCodeEditor), re-anchoring
src/layout.ts             Pure: which line to anchor to and the CSS (vertical placement)
src/render/stage.ts       Pure: builds the self-animating SVG for a phase (animation engine,
                          speech bubble, 3D shading via shade3d, ground/props, keyframes)
src/render/animations.ts  Pure: style names, durations, speed/size tables, pickEntry, resolveExit,
                          idle/nudge timings
src/characters/           One file per animal + rig.ts (shared body) + index.ts (registry)
src/config.ts             Pure: settings model + normalize(), message pools, pickers, welcome logic
src/timer.ts              Pure: ReminderTimer state machine (stopped/running/paused/due)
src/shared.ts             Pure-ish: SharedBus, coordinates several VS Code windows via files
src/os.ts                 Sound (SoundPlayer, warm PowerShell on Windows) + system notifications
src/settle.ts             Pure: waits for VS Code start-up to settle before showing reminders
src/migrate.ts            Pure: one-time reset of saved settings (0.3.0)
src/test/*.test.ts        Unit tests (node:test), 102 tests as of 0.4.1
media/<style>-in.wav      Five generated arrival sounds (no exit sounds)
tools/make-sounds.py      Regenerates the sounds (numpy + scipy)
docs/                     demo.gif, characters.png, icon.svg, DEVELOPMENT.md, FEASIBILITY.md
icon.png                  256x256 icon: puppy peeking over water with a `>_` prompt (source: docs/icon.svg)
```

### Phases of one reminder (presenter)
`enter` (arrive, then idle ~30 s) → `wait` (still picture; a short **nudge** every 30 s and when the
user returns to the window) → `ack` (happy hops + random cheer message, then exit) or `dismiss`
(exit) → gone. Each phase is a **new SVG with a unique nonce** so its animation restarts.

### Key mechanisms
- **Floating placement**: the decoration's `after.textDecoration` value carries extra CSS
  (`none; position:absolute; left:0; bottom:…; z-index:5; pointer-events:none;`). VS Code copies
  this string into a CSS rule verbatim (verified in VS Code's `abstractCodeEditorService.ts`).
  This is the same trick Power Mode uses; undocumented but long-standing. Fallback setting
  `renderMode: "inline"` uses documented properties only.
- **Vertical layout (layout.ts)**: anchor on the last visible line (or the line above the
  half-hidden bottom line), with `bottom: min(0px, calc(N * 1lh - <stageHeight>px))` where N is the
  number of visible lines down to the anchor. Long files: feet on the bottom line. Short files:
  hangs from the top so it's fully visible. Uses the CSS `lh` unit (Chrome 109+, VS Code 1.85 OK).
- **Moving without restarting the animation**: when only the CSS/anchor changes, a new decoration
  type is created with the **same image URI**; Chromium shares the SVG image, so the animation
  continues (verified). Old decoration kept 160 ms to avoid flicker; `cancelTimers` disposes
  leftovers.
- **Editor choice**: active text editor if it's a code editor, else a code editor visible in
  another split group, else wait. Excludes schemes such as `output`, `vscode-notebook-cell*`,
  `vscode-scm`, `comment`, `vscode-chat*`, `debug`.
- **3D look**: `shade3d()` turns every flat `fill="#rrggbb"` into a lit radial gradient; ground
  shadow that reacts to height; head has back/front depth layers (`pb`/`pf`) that slide when it
  looks around; some styles move in depth.
- **Nothing animates forever** (tested): idle loops are finite, then the picture is still.
- **Timer**: next interval starts when the reminder is answered (or auto-closed); stays `due` until
  `finished()`, so sleep/late callbacks give one reminder, not a burst; persists across reloads via
  `globalState` (`waterReminder.timer`).
- **Multiple windows (shared.ts)**: tiny files in `globalStorageUri/bus`: `ack|pause|resume|reset`
  events, a `focus` heartbeat, and `mkdir`-based locks (`claim`). One reminder per user, shown in
  the focused window; answering in one window restarts all countdowns.
- **Background (user in another app)**: one window (claim `notify`) sends a system notification
  and shows the character so it's waiting on return.
- **Startup gate (settle.ts)**: a reminder due at startup waits ≥10 s and until the extension host
  is responsive (4 calm 500 ms ticks, lag ≤60 ms), max 90 s, so the drink button responds.
- **Sound (os.ts `SoundPlayer`)**: on Windows one hidden PowerShell is started ahead of time,
  loads WAVs and plays on `play|<path>` lines over stdin (data only, never evaluated); exits after
  10 min idle; a sound later than 2.5 s is skipped. Warmed after startup settles, ~60 s before a
  reminder is due, and when settings commands open. macOS `afplay`, Linux `paplay`→`aplay`
  one-shot processes.
- **Notifications**: Windows toast via PowerShell (text passed as env vars `WR_TITLE/WR_BODY`,
  falls back to a tray balloon; labelled "Windows PowerShell"); macOS `osascript` with argv
  (labelled "Script Editor"); Linux `notify-send -- title body`.
- **Welcome**: first reminder shown each local day uses `pickWelcome()` (morning/afternoon/
  evening/night + Monday/Friday/weekend extras). Day stored in `globalState`
  `waterReminder.lastWelcomeDay`. Chosen at display time so a skipped reminder doesn't use it up.
  Previews don't consume it; Test Reminder does.
- **One-time settings reset (migrate.ts)**: `SETTINGS_RESET_VERSION = '0.3.0'`, marker key
  `waterReminder.settingsResetFor` (synced via `setKeysForSync`). **Do not change this constant**
  unless a future release deliberately wants another reset.

---

## 4. Current feature set (0.4.0)

**Characters (10):** dog (default), cat, elephant, rabbit, panda, bear, fox, penguin, koala, tiger.
Add one: copy `src/characters/bear.ts`, register in `src/characters/index.ts`, add the id (and
`enumItemLabels` entry) to `waterReminder.character` in `package.json`. All animations work
automatically. Use flat `fill="#rrggbb"` colours; shading is added automatically.

**Entry styles (10):** walk, slide (slip on wet floor), bounce, fall, sprout (from the ground),
roll, balloon, faraway (runs in from the distance), poof (smoke + spin), peek.
**Exit styles:** auto (paired: sprout→burrow, balloon→float, fall/peek→walk, others same name),
walk, slide, bounce, burrow, roll, float, faraway, poof.

**Messages (config.ts):** 40 reminders (`DEFAULT_MESSAGES`), 25 cheers (`ACK_MESSAGES`),
16 welcomes (`WELCOME_MESSAGES`). Every message must fit the bubble: `wrap(text, 32, 3)` gives
≤3 lines with no truncation (tests enforce this; keep ≤90 characters).

**Settings (`waterReminder.*`)**

| Key | Default | Notes |
|---|---|---|
| enabled | true | |
| intervalMinutes | 30 | 1–1440 |
| autoClose | false | false = stays until answered |
| displaySeconds | 20 | only with autoClose |
| character | "dog" | |
| entryAnimation | "random" | or one style |
| exitAnimation | "auto" | |
| randomPool | all 10 entries | |
| size | "medium" | small 0.75, medium 1, large 1.3 |
| speed | "normal" | slow 1.5, normal 1, fast 0.65 |
| messages | [] | custom reminders replace built-ins |
| welcomeMessage | true | |
| sound | true | arrival only |
| soundStyle | "warm" | warm, modern, elegant, water, minimal |
| systemNotification | true | |
| renderMode | "floating" | or "inline" |

`SETTING_KEYS` comes from `DEFAULTS` in config.ts; a test checks it matches `package.json`.

**Commands (14):** start, pause, resume, reset, test, preview, changeCharacter, changeAnimation,
changeSound, setInterval, openSettings, acknowledge, dismiss, menu (status bar 💧 item).
Keybindings: `Ctrl+Alt+D` acknowledge, `Ctrl+Alt+X` dismiss (when `waterReminder.visible`).

**Manifest extras:** `activationEvents: ["onStartupFinished"]`, `extensionKind: ["ui"]`,
untrusted workspaces + virtual workspaces supported, `galleryBanner #1E3A8A dark`, `pricing Free`,
`repository`/`bugs`/`homepage` set, 30 keywords (Marketplace maximum), keyword-rich description. Keywords were chosen on 2026-12-24 from
real Marketplace search ranks: specific terms the extension can rank for, not broad ones like "timer".

---

## 5. Known limitations (verified, not fixable by an extension)

- **Sideways scrolling hides the character**: VS Code gives extensions no horizontal scroll
  information (verified in `mainThreadEditor.ts`; `visibleRanges` are whole lines). Cursor-follow
  was considered and rejected (doesn't help pure scrolling, hides it in other cases). Workaround
  documented: word wrap (`Alt+Z`).
- **No click on the character**: decorations get no pointer events. Actions are status bar
  buttons, shortcuts and commands.
- **Needs a code editor**: nothing can be drawn on webviews/Settings/extension pages.
- **Short files**: we don't know the editor's pixel height, so the character hangs from the top.
- **Real 3D is impossible**: 3D CSS transforms are flattened inside SVG images (tested).
- **Gutter can't host it**: `.margin` has `contain: strict` (clipped).
- **Marketplace icon must be a static PNG**: the animation lives in the README demo GIF.
- Notifications follow OS Do Not Disturb/Focus; labelled with the sending tool's name.
- Locked-down Windows (restricted PowerShell): no sound/notifications, everything else works.

---

## 6. Version history

| Version | Highlights |
|---|---|
| Phase 1 PoC | Feasibility report (`docs/FEASIBILITY.md`) + decoration-based PoC |
| 0.1.0 | First release: timer, settings, 6 characters, walk/slide/bounce/fall/sprout, status bar |
| 0.2.0 | Slide as default, random cheer messages ("Yay!" pool) |
| 0.3.0 | 3D look, 4 new characters, 5 new styles, random style, no auto-close, sounds (5 styles, Warm default), system notifications, multi-window sync, Restricted Mode/remote support, **one-time settings reset** |
| 0.3.1 | Short-file placement fix (lh layout), split-group editors, startup settle gate, skip Output/notebook editors, frozen-leftover fix, word-wrap tip |
| 0.4.0 | Daily welcome, 81 new messages, Windows sound delay fix (warm player), no exit sound, rename to "Hydrate: Water Reminder & Coding Pet", puppy mascot icon, puppy default, SEO README (badges, demo GIF, gallery, FAQ), repo links |
| 0.4.1 (in progress) | Renamed to "Hydrate: Drink Water Reminder & Coding Pet", new keywords and description; New "Waterline" logo; a reminder waiting on screen survives a reload; Buy Me a Coffee banner (`docs/coffee.png`), `sponsor` field and `.github/FUNDING.yml`; safer packaging (`vscode:prepublish`, `.gitignore`, `.vscodeignore`); old files removed |

`CHANGELOG.md` has user-facing notes for every version.

---

## 7. Build, test and release

Requires Node.js (current LTS; **22.12+**; on 22.6 `vsce` fails with `ERR_REQUIRE_ESM`, workaround
`set NODE_OPTIONS=--experimental-require-module`).

```
npm install
npm run compile        # out/ is not committed; vsce also compiles by itself (vscode:prepublish)
npm test               # tsc + node --test "out/test/*.test.js"  (102 tests)
npx vsce package       # → hydrate-reminder-animated-<version>.vsix
```

- devDependencies: `@types/vscode` **pinned to `1.85.0`** (must not exceed `engines.vscode`),
  `@types/node ^20`, `typescript ^5`, `@vscode/vsce ^3`.
- `.vscodeignore` excludes `src/**`, `out/test/**`, `.vscode/**`, `tsconfig.json`, maps,
  `node_modules/**`, `docs/**`, `tools/**`, `.gitignore`, `CLAUDE.md`, `.claude/**`, `*.vsix`. The `.vsix` is ~530 KB.
- README images use **relative paths** (`icon.png`, `docs/demo.gif`, `docs/characters.png`);
  vsce rewrites them to `https://github.com/<repo>/raw/HEAD/...`, so **images must be pushed to
  GitHub before uploading to the Marketplace**.
- Release routine: bump `version` in `package.json` (the Marketplace rejects repeats), add a
  `CHANGELOG.md` entry, build, install the `.vsix` once locally (Install from VSIX…), commit/push
  to GitHub, create a GitHub release with tag `vX.Y.Z` and the `.vsix` attached, then Marketplace
  Manage page → **⋯ → Update** → upload the `.vsix`.
- The owner used to upload to GitHub by drag and drop, which never deletes files. Work now happens in
  a git clone; push with git so that deletions reach GitHub.

### Testing approach used so far (sandbox only, not in the repo)
- Unit tests in `src/test` (in the repo).
- A **simulated VS Code** harness (fake `vscode` module, Node `Module._load` hook) ran the compiled
  extension through scenarios: basics, reset, startup, tabs, welcome, winsound, otherApp,
  otherWindow, answeredElsewhere. Not committed; worth recreating as `src/test/smoke/` or replacing
  with `@vscode/test-electron` integration tests.
- A **Monaco harness** (monaco-editor 0.58 in headless Chromium via Playwright) reproduced VS Code's
  `::after` decoration CSS exactly to verify layout, scrolling and animation continuity, and to
  record `docs/demo.gif`. Not committed.
- **The extension has never been run by me in real VS Code, real Windows audio, or a real macOS
  machine.** The owner has run it on Windows (F5 and installed builds) and reported issues that
  were fixed.

---

## 8. Status at handoff and pending tasks

### Status (checked 2026-12-24)
0.4.0 is live on the Marketplace under the new name, and tagged on GitHub (the GitHub releases have
no `.vsix` attached, although the README points people there). 0.4.1 is in progress; the owner has
more changes to add before it is released.

### Pending / suggested next steps
1. Attach the `.vsix` to the GitHub release for 0.4.1.
2. Suggested GitHub About/topics (owner sets manually): description "Cute animated pet that
   reminds you to drink water in VS Code"; topics `vscode-extension`, `water-reminder`,
   `hydration`, `break-reminder`, `productivity`, `health`, `vscode-pets`, `typescript`.
3. Commit an integration test setup (`@vscode/test-electron`) and/or the smoke harness.
4. Real-device checks still worth doing: Windows sound timing with the warm player, Windows toast,
   macOS sound/notification, two-window behaviour, startup gate timing.
5. Optional ideas raised but not requested: more characters, CI (GitHub Actions) to build/test/
   package on push, Open VSX publishing.

### Bugs fixed during the project (for context)
- 0.4.1: `Presenter.dispose()` ended the session like an answer, so a reload restarted the countdown.
- 0.3.1: character cut off in short files; nothing drawn on non-code tabs; drink button
  unresponsive during VS Code startup; frozen duplicate after switching files.
- 0.4.0: sound arriving seconds late on Windows (PowerShell startup cost).
- Packaging: `ERR_REQUIRE_ESM` with Node 22.6; README relative image needs a repository field;
  extension name `animated-water-reminder` already taken on the Marketplace.

---

## 9. Conventions for future work

- Keep pure logic free of `vscode` imports (config, layout, timer, settle, migrate, render) so it
  stays unit-testable.
- Every new message must pass the bubble-fit test; keep the tone fun, motivating, developer-friendly.
- Never add infinite CSS animations (a test checks for `infinite`).
- Settings: add to `DEFAULTS` + `normalize()` in config.ts **and** `package.json`
  (`contributes.configuration.properties`, with `order`); the migrate test checks they match.
- Text from settings must never be put inside a shell command or script (env vars / argv / stdin
  data only), and SVG text must go through `esc()`.
- Don't touch `SETTINGS_RESET_VERSION`; don't change the extension `name` or `publisher`.
- User-facing writing (README, CHANGELOG, release notes) in plain, friendly English.
