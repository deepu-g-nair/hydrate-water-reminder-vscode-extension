import { test } from 'node:test';
import * as assert from 'node:assert/strict';
import { DEFAULTS } from '../config';
import { ReminderTimer, TimerSnapshot } from '../timer';

// presenter.ts needs the `vscode` module, which only exists inside VS Code: stand in the few parts it uses.
let decorationsOpen = 0;
const event = () => ({ dispose() { /* nothing to release */ } });
const editor = {
  document: { uri: { scheme: 'file' }, lineCount: 50, lineAt: () => ({ range: { end: {} } }) },
  visibleRanges: [{ start: { line: 0 }, end: { line: 40 } }],
  setDecorations() { /* not drawn */ },
};
const fakeVscode = {
  window: {
    activeTextEditor: editor, visibleTextEditors: [editor], activeColorTheme: { kind: 2 },
    createTextEditorDecorationType: () => { decorationsOpen++; return { dispose() { decorationsOpen--; } }; },
    onDidChangeTextEditorVisibleRanges: event, onDidChangeActiveTextEditor: event, onDidChangeVisibleTextEditors: event,
  },
  workspace: { onDidChangeTextDocument: event },
  ColorThemeKind: { Dark: 2, HighContrast: 3 },
  DecorationRangeBehavior: { ClosedClosed: 1 },
  Range: class { /* position is not checked here */ },
  Uri: { parse: (s: string) => s },
};
// eslint-disable-next-line @typescript-eslint/no-require-imports
const Module = require('node:module');
const load = Module._load;
Module._load = function (request: string, ...rest: unknown[]) {
  return request === 'vscode' ? fakeVscode : load.call(this, request, ...rest);
};
const { Presenter } = require('../presenter') as typeof import('../presenter');
Module._load = load;

/** A due reminder on screen, wired to the timer the way extension.ts does it. */
function dueReminder() {
  let now = 1_000_000;
  let fire: (() => void) | undefined;
  let saved: TimerSnapshot | undefined;
  const timer: ReminderTimer = new ReminderTimer(
    { now: () => now, setTimeout: (fn) => (fire = fn), clearTimeout: () => { fire = undefined; } },
    () => { /* shown below */ },
    () => { saved = timer.snapshot(); },
  );
  const presenter = new Presenter({
    onEnd: (fromTimer) => { if (fromTimer) timer.finished(); },
    onVisibility: () => { /* status bar */ },
    onAnswer: (_kind, fromTimer) => { if (fromTimer) timer.finished(); },
    sound: () => { /* silent */ },
  });
  timer.start(30 * 60_000);
  now += 30 * 60_000;
  fire!();
  assert.equal(timer.state, 'due');
  assert.equal(presenter.show({ ...DEFAULTS, sound: false }, { fromTimer: true }), true);
  return { timer, presenter, saved: () => saved! };
}

test('closing or reloading the window does not count as answering the reminder', () => {
  const { timer, presenter, saved } = dueReminder();
  presenter.dispose();
  timer.dispose();
  assert.equal(saved().state, 'due', 'the saved countdown must still say a reminder is due');
  assert.equal(decorationsOpen, 0, 'the character is removed');
});

test('answering, then closing the window, keeps the new countdown', () => {
  for (const answer of ['acknowledge', 'dismiss'] as const) {
    const { timer, presenter, saved } = dueReminder();
    presenter[answer]();
    presenter.dispose();
    timer.dispose();
    assert.equal(saved().state, 'running');
    assert.equal(decorationsOpen, 0);
  }
});
