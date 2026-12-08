/**
 * Where to draw the character inside the editor (pure: no VS Code imports).
 *
 * The character is an `::after` decoration on one line of code. VS Code
 * positions it relative to that line, so we pick a line and an offset:
 *
 *  - Normally it stands on the last visible line, its feet on that line's
 *    bottom edge, so it sits at the bottom of the editor.
 *  - When there is not enough room above that line (a short file, or a long
 *    file scrolled past its end) it would be cut off at the top. Then it
 *    hangs down from the top of the editor instead, so it is fully visible.
 *
 * The switch happens in CSS with `min()`, using the `lh` unit (one line
 * height), so no pixel sizes have to be known here.
 *
 * Limits that no extension can work around (VS Code does not report them):
 *  - sideways scrolling: the character stays at the start of the lines;
 *  - the editor's pixel height: in a short file it hangs from the top.
 */

export interface LineRange { start: number; end: number }

export interface LayoutInput {
  /** Visible lines, 0-based, as VS Code reports them (several ranges when code is folded). */
  ranges: readonly LineRange[];
  lineCount: number;
  /** Height of the character image in CSS pixels. */
  stageHeightPx: number;
  /** 'floating' docks to the editor's left edge; 'inline' places it after the line's text. */
  mode: 'floating' | 'inline';
}

export interface Layout {
  /** 0-based line the decoration is attached to (at the end of the line). */
  line: number;
  /** Extra CSS for the decoration (floating mode), or undefined (inline mode). */
  css?: string;
}

export function computeLayout(i: LayoutInput): Layout | undefined {
  const ranges = i.ranges.filter((r) => r.end >= r.start && r.start >= 0);
  if (!ranges.length || i.lineCount < 1) return undefined;
  const last = ranges[ranges.length - 1];
  const lastDocLine = i.lineCount - 1;
  // The bottom line on screen is usually cut in half, so stand on the one above it.
  // The last line of the file is never cut off by the screen edge, so use it as is.
  const line = Math.min(lastDocLine, last.end >= lastDocLine || last.end === last.start ? last.end : last.end - 1);
  if (i.mode === 'inline') return { line };

  // Lines shown from the top of the editor down to and including `line`.
  let above = 0;
  for (const r of ranges) {
    if (r.start > line) break;
    above += Math.min(r.end, line) - r.start + 1;
  }
  // bottom: 0 puts the feet on the line. If the lines above are shorter than the
  // character, move it down so that its top is at the top of the editor.
  const h = Math.round(i.stageHeightPx);
  const bottom = `min(0px, calc(${above} * 1lh - ${h}px))`;
  return {
    line,
    css: `none; position:absolute; left:0; bottom:${bottom}; z-index:5; pointer-events:none;`,
  };
}

/** Same layout? (Then only the anchor line needs updating, not the CSS.) */
export const sameCss = (a: Layout | undefined, b: Layout | undefined) => a?.css === b?.css;
