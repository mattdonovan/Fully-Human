// Word-level diff built on top of diff-match-patch's character diff.
//
// We tokenize both inputs into words, punctuation chars, and whitespace
// runs, map each unique token to a single UTF-16 code unit (skipping the
// surrogate range), run a string diff, and decode the result. The output
// is a list of {op, text} segments where each segment is a concatenation
// of whole tokens \u2014 no intra-word noise.

import DiffMatchPatch from "diff-match-patch";

export type DiffOp = -1 | 0 | 1;
export type DiffSegment = { op: DiffOp; text: string };

// Word chars, single non-word non-space char (punctuation), or run of whitespace.
const TOKEN_RE = /[\p{L}\p{N}_]+(?:'[\p{L}\p{N}_]+)*|\s+|[^\p{L}\p{N}\s_]/gu;

function tokenize(s: string): string[] {
  return s.match(TOKEN_RE) ?? [];
}

// Reserve code point 1 onwards; skip the UTF-16 surrogate range so each
// token maps to exactly one charCodeAt() unit when decoding.
const SURROGATE_START = 0xd800;
const SURROGATE_END = 0xdfff;

function idToCode(id: number): number {
  // id is 0-indexed; add 1 to avoid the null char.
  let code = id + 1;
  if (code >= SURROGATE_START) code += SURROGATE_END - SURROGATE_START + 1;
  return code;
}

function codeToId(code: number): number {
  let id = code - 1;
  if (id >= SURROGATE_START) id -= SURROGATE_END - SURROGATE_START + 1;
  return id;
}

export function wordDiff(before: string, after: string): DiffSegment[] {
  if (!before && !after) return [];

  const beforeTokens = tokenize(before);
  const afterTokens = tokenize(after);

  // Encode both token streams into compact "strings".
  const tokenMap = new Map<string, number>();
  const tokenList: string[] = [];

  const encode = (tokens: string[]): string => {
    const out: number[] = [];
    for (const tok of tokens) {
      let id = tokenMap.get(tok);
      if (id === undefined) {
        id = tokenList.length;
        tokenMap.set(tok, id);
        tokenList.push(tok);
      }
      out.push(idToCode(id));
    }
    return String.fromCharCode(...out);
  };

  const beforeEncoded = encode(beforeTokens);
  const afterEncoded = encode(afterTokens);

  const dmp = new DiffMatchPatch.diff_match_patch();
  dmp.Diff_Timeout = 1.0;
  const raw = dmp.diff_main(beforeEncoded, afterEncoded, false);
  dmp.diff_cleanupSemantic(raw);

  const segments: DiffSegment[] = [];
  for (const [op, encoded] of raw) {
    let decoded = "";
    for (let i = 0; i < encoded.length; i++) {
      decoded += tokenList[codeToId(encoded.charCodeAt(i))];
    }
    if (decoded) segments.push({ op: op as DiffOp, text: decoded });
  }
  return mergeAdjacent(segments);
}

// Sometimes diff_cleanupSemantic produces two adjacent segments with the
// same op \u2014 fold them so the renderer sees a single chunk.
function mergeAdjacent(segments: DiffSegment[]): DiffSegment[] {
  const out: DiffSegment[] = [];
  for (const seg of segments) {
    const last = out[out.length - 1];
    if (last && last.op === seg.op) {
      last.text += seg.text;
    } else {
      out.push({ ...seg });
    }
  }
  return out;
}

// Counts characters per op for header/footer stats.
export function countOps(segments: DiffSegment[]): {
  inserted: number;
  deleted: number;
} {
  let inserted = 0;
  let deleted = 0;
  for (const s of segments) {
    if (s.op === 1) inserted += s.text.length;
    else if (s.op === -1) deleted += s.text.length;
  }
  return { inserted, deleted };
}

// Splits diff output by paragraph boundaries (a `\n\n` inside an equal
// segment becomes a paragraph break). Insertions/deletions never split
// \u2014 they belong wholly to the paragraph that contains them.
export function splitByParagraphs(segments: DiffSegment[]): DiffSegment[][] {
  const paragraphs: DiffSegment[][] = [[]];

  for (const seg of segments) {
    if (seg.op !== 0 || !seg.text.includes("\n\n")) {
      paragraphs[paragraphs.length - 1].push(seg);
      continue;
    }
    // Split the equal text on blank lines, distributing each piece into
    // its own paragraph.
    const pieces = seg.text.split(/\n{2,}/);
    pieces.forEach((piece, i) => {
      if (piece) {
        paragraphs[paragraphs.length - 1].push({ op: 0, text: piece });
      }
      if (i < pieces.length - 1) {
        paragraphs.push([]);
      }
    });
  }

  // Drop empty leading/trailing paragraphs.
  return paragraphs.filter((p) => p.length > 0);
}
