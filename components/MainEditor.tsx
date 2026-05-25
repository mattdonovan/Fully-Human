"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import type { Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useStore } from "@/lib/store";
import { getPlainText } from "@/lib/editor/plainText";
import {
  ReferenceMark,
  buildReferenceDoc,
} from "@/lib/editor/extensions/ReferenceMark";

const REFERENCE_PASTE_MIN_CHARS = 80;

export function MainEditor() {
  const draftJson = useStore((s) => s.draftJson);
  const referenceText = useStore((s) => s.referenceText);
  const captureReference = useStore((s) => s.captureReference);
  const setDraft = useStore((s) => s.setDraft);

  const referenceRef = useRef(referenceText);
  useEffect(() => {
    referenceRef.current = referenceText;
  }, [referenceText]);

  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2800);
  };

  const editorRef = useRef<Editor | null>(null);
  const setDraftRef = useRef(setDraft);
  useEffect(() => {
    setDraftRef.current = setDraft;
  }, [setDraft]);

  function syncDraft(ed: Editor) {
    const text = getPlainText(ed);
    const remaining = countReferenceChars(ed);
    setDraftRef.current({
      text,
      json: ed.getJSON(),
      referenceRemaining: remaining,
    });
  }

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      ReferenceMark,
      Placeholder.configure({
        placeholder: () =>
          !referenceRef.current.trim()
            ? "Paste your AI draft. It becomes the grey scaffold you write over."
            : "",
      }),
    ],
    content: draftJson ?? undefined,
    editorProps: {
      attributes: {
        class:
          "wb-prose wb-compose focus:outline-none min-h-[60vh]",
        spellcheck: "true",
        autocorrect: "on",
        autocapitalize: "sentences",
      },
      handlePaste: (view, event) => {
        const clipboard = event.clipboardData;
        if (!clipboard) return false;
        const pasted = clipboard.getData("text/plain");
        if (!pasted) return false;

        const refEmpty = !referenceRef.current.trim();
        const isViewEmpty = view.state.doc.textContent.trim().length === 0;
        const isBigPaste = pasted.length >= REFERENCE_PASTE_MIN_CHARS;

        if (refEmpty && isViewEmpty && isBigPaste) {
          captureReference(pasted);
          queueMicrotask(() => {
            const ed = editorRef.current;
            if (ed) {
              ed.commands.setContent(buildReferenceDoc(pasted));
              ed.commands.setTextSelection(0);
              syncDraft(ed);
            }
          });
          showToast("Reference saved. Write over the grey.");
          return true;
        }
        return false;
      },
    },
    onUpdate: ({ editor }) => {
      syncDraft(editor);
    },
    onCreate: ({ editor }) => {
      editorRef.current = editor;
      syncDraft(editor);
    },
    immediatelyRender: false,
  });

  useEffect(() => {
    editorRef.current = editor;
  }, [editor]);

  return (
    <div className="relative mx-auto w-full max-w-2xl px-8 py-12">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none fixed left-1/2 top-20 z-50 -translate-x-1/2 rounded-full bg-zinc-900 px-4 py-2 text-[12px] text-zinc-100 shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
      <EditorContent editor={editor} />
    </div>
  );
}

function countReferenceChars(editor: Editor): number {
  let count = 0;
  editor.state.doc.descendants((node) => {
    if (!node.isText || !node.text) return;
    const hasRefMark = node.marks.some((m) => m.type.name === "reference");
    if (hasRefMark) count += node.text.length;
  });
  return count;
}
