import { Mark, mergeAttributes } from "@tiptap/core";
import type { JSONContent } from "@tiptap/react";

// Marks a span of text as belonging to the original AI reference.
// inclusive: false means typing at the edges produces unmarked (user) text,
// which is exactly what we want \u2014 the user "writes around" the grey.
export const ReferenceMark = Mark.create({
  name: "reference",
  inclusive: false,
  spanning: true,

  parseHTML() {
    return [{ tag: "span[data-reference]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-reference": "true",
        class: "fh-ref",
      }),
      0,
    ];
  },
});

// Build a Tiptap JSON doc where every paragraph of `text` is wrapped with
// the reference mark applied to its text nodes.
export function buildReferenceDoc(text: string): JSONContent {
  const paragraphs: JSONContent[] = text.split(/\n{2,}/).map((para) => {
    const normalized = para.replace(/\n/g, " ").trim();
    if (!normalized) return { type: "paragraph" };
    return {
      type: "paragraph",
      content: [
        {
          type: "text",
          text: normalized,
          marks: [{ type: "reference" }],
        },
      ],
    };
  });
  return { type: "doc", content: paragraphs };
}
