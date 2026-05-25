"use client";

import { useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useStore } from "@/lib/store";
import {
  countOps,
  splitByParagraphs,
  wordDiff,
  type DiffSegment,
} from "@/lib/diff/wordDiff";

const PANE_WIDTH = 460;

export function DiffPane() {
  const open = useStore((s) => s.diffPaneOpen);
  const setOpen = useStore((s) => s.setDiffPaneOpen);
  const referenceText = useStore((s) => s.referenceText);
  const draftText = useStore((s) => s.draftText);
  const complete = useStore((s) => s.complete);

  const segments = useMemo(
    () => (referenceText ? wordDiff(referenceText, draftText) : []),
    [referenceText, draftText]
  );
  const paragraphs = useMemo(() => splitByParagraphs(segments), [segments]);
  const { inserted, deleted } = useMemo(() => countOps(segments), [segments]);

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.aside
          key="diff-pane"
          initial={{ width: 0 }}
          animate={{ width: PANE_WIDTH }}
          exit={{ width: 0 }}
          transition={{ type: "spring", stiffness: 280, damping: 32 }}
          className="z-20 shrink-0 overflow-hidden border-l border-zinc-200 bg-white"
        >
          <div className="flex h-full flex-col" style={{ width: PANE_WIDTH }}>
            <header className="flex shrink-0 items-center justify-between border-b border-zinc-200 px-4 py-3">
              <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em]">
                {complete ? (
                  <span className="flex items-center gap-1.5 text-emerald-700">
                    <CheckIcon /> Fully human
                  </span>
                ) : (
                  <span className="text-zinc-500">Diff vs original</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-sm p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
                aria-label="Close diff"
              >
                <CloseIcon />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-5 py-4 text-[14px] leading-[1.7] text-zinc-800">
              {!referenceText.trim() ? (
                <p className="text-zinc-400">
                  Paste your AI draft on the left to start tracking changes.
                </p>
              ) : paragraphs.length === 0 ? (
                <p className="text-zinc-400">No changes yet.</p>
              ) : (
                paragraphs.map((para, i) => (
                  <p key={i} className="mb-3 whitespace-pre-wrap break-words last:mb-0">
                    {para.map((seg, j) => (
                      <DiffSpan key={j} segment={seg} />
                    ))}
                  </p>
                ))
              )}
            </div>

            <footer className="flex shrink-0 items-center justify-between border-t border-zinc-200 px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-zinc-500">
              <span>
                <span className="mr-3 text-rose-700">&minus;{deleted}</span>
                <span className="text-emerald-700">+{inserted}</span>
              </span>
              <span className="text-zinc-400 normal-case tracking-normal">
                Esc to close
              </span>
            </footer>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

function DiffSpan({ segment }: { segment: DiffSegment }) {
  if (segment.op === 0) {
    return <span className="text-zinc-500">{segment.text}</span>;
  }
  if (segment.op === -1) {
    return (
      <span className="rounded-sm bg-rose-100/70 px-0.5 text-rose-800 line-through decoration-rose-700/60">
        {segment.text}
      </span>
    );
  }
  return (
    <span className="rounded-sm bg-emerald-100/70 px-0.5 text-emerald-900">
      {segment.text}
    </span>
  );
}

function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 8.5l3 3 7-7" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <path d="M3 3l8 8M11 3l-8 8" />
    </svg>
  );
}
