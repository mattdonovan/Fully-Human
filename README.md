# Fully Human

A writing tool for people who use AI drafts as a starting point but want the
published version to be genuinely their own writing.

You paste an AI-generated draft. It lands in the editor as light-grey
scaffolding. You write over it — typing your own words, deleting whole
sections of grey as you go. A diff pane on the right shows exactly what you
changed against the original. When the last grey character is gone, a "Fully
Human" badge appears and the Copy button glows.

There is no AI in this product. No generation, no suggestions, no rewrites.
Just a writing environment with an accountability mechanic built in.

## Status

Early. Working prototype. The core mechanic feels right, but a lot of the
craft work is still ahead — typography, performance on long drafts, mobile,
export formats, edge cases in the diff.

## This is a collaborative project — looking for enthusiasts

I'm building this in the open because the idea is more interesting than the
code, and because I'd rather work on it with people who care about writing
than ship a polished thing alone.

If any of this sounds like you, please open an issue, comment on one, or send
a PR:

- You write a lot — newsletters, essays, posts, docs — and you've felt the
  tension between "AI saved me time" and "this doesn't sound like me."
- You care about typography, the feel of a writing surface, the weight of a
  cursor.
- You enjoy text-processing problems: smarter diffs, better tokenization,
  detecting paraphrase vs. copy without using AI.
- You want to argue with me about what the right mechanic actually is.

There are no "good first issue" gates and no contributor formality. If you
have an idea, open an issue. If you have a fix, send a PR.

## Stack

- [Next.js 16](https://nextjs.org/) (App Router, Turbopack)
- [Tiptap 3](https://tiptap.dev/) + ProseMirror for the editor
- A custom `Reference` mark that styles the pasted AI text as the grey
  scaffold the user writes over
- [diff-match-patch](https://github.com/google/diff-match-patch) for the diff,
  re-encoded to operate at word-token granularity rather than character
- [Zustand](https://github.com/pmndrs/zustand) for state, persisted to
  `localStorage` (no backend, no accounts, no telemetry)
- [framer-motion](https://www.framer.com/motion/) for the diff pane slide
- [Tailwind CSS v4](https://tailwindcss.com/) for styling
- [Radix UI](https://www.radix-ui.com/) for tooltips

## Getting started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`, paste an AI draft into the empty editor, and
start writing over the grey.

## Keyboard shortcuts

- `Cmd/Ctrl + .` — toggle the diff pane
- `Esc` — close the diff pane

## How the diff works (no AI)

The diff is computed on the main thread using a small adapter around
`diff-match-patch`:

1. Tokenize both texts with a Unicode-aware regex that splits into
   `[words | single punctuation | whitespace runs]`.
2. Map every unique token to a single UTF-16 code unit (skipping the
   surrogate range), encoding both inputs as compact strings.
3. Run `diff_main` + `diff_cleanupSemantic` on the encoded strings.
4. Decode the segments back to readable text.
5. Render with paragraph-aware grouping.

This means a change like `# Netflix-Ideas` → `Netflix Ideas` shows as a few
clean token-level operations rather than a wall of character noise. A
sentence rewrite that keeps a few anchor words shows the anchors in context,
with the surrounding old/new phrases as contiguous deletion + insertion
chunks.

There's room to make this smarter without reaching for AI — sentence
alignment, semantic chunking, better tokenization of code blocks and URLs.
Issues welcome.

## License

MIT.
