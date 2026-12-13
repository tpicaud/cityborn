export type LineBreakSegment = { start: number; text: string };

export function lineBreakSegments(text: string): LineBreakSegment[] {
  return Array.from(
    text.matchAll(/[^ -]+[ -]*|[ -]+/g),
    (match: RegExpExecArray) => ({ start: match.index, text: match[0] }),
  );
}
