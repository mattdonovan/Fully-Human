import type { Editor } from "@tiptap/react";

export function getPlainText(editor: Editor | null): string {
  if (!editor) return "";
  // Use ProseMirror's textBetween with paragraph separators so sentence
  // tokenization works across paragraph boundaries.
  const doc = editor.state.doc;
  return doc.textBetween(0, doc.content.size, "\n\n", "\n");
}
