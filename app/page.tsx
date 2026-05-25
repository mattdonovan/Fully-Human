"use client";

import { useEffect } from "react";
import { MainEditor } from "@/components/MainEditor";
import { ExportGate } from "@/components/ExportGate";
import { DiffPane } from "@/components/DiffPane";
import { FullyHumanBadge } from "@/components/FullyHumanBadge";
import { useStore } from "@/lib/store";

export default function Home() {
  const diffPaneOpen = useStore((s) => s.diffPaneOpen);
  const toggleDiffPane = useStore((s) => s.toggleDiffPane);
  const setDiffPaneOpen = useStore((s) => s.setDiffPaneOpen);
  const reset = useStore((s) => s.reset);
  const referenceText = useStore((s) => s.referenceText);
  const complete = useStore((s) => s.complete);
  const hasReference = referenceText.trim().length > 0;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === ".") {
        e.preventDefault();
        toggleDiffPane();
      } else if (e.key === "Escape" && diffPaneOpen) {
        setDiffPaneOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleDiffPane, setDiffPaneOpen, diffPaneOpen]);

  return (
    <div className="flex h-dvh w-screen flex-col overflow-hidden">
      <header className="z-20 flex shrink-0 items-center justify-between border-b border-zinc-200/60 bg-white/70 px-6 py-3 backdrop-blur">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium tracking-tight">Fully Human</span>
          <FullyHumanBadge />
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleDiffPane}
            disabled={!hasReference}
            className={`rounded-sm border px-2 py-1 text-[11px] uppercase tracking-[0.14em] transition-colors disabled:cursor-not-allowed disabled:border-transparent disabled:text-zinc-300 ${
              diffPaneOpen
                ? "border-zinc-400 bg-zinc-100 text-zinc-800"
                : "border-transparent text-zinc-500 hover:border-zinc-300"
            } ${complete && !diffPaneOpen ? "text-emerald-700" : ""}`}
            title="Toggle diff pane (Cmd+.)"
          >
            Diff
          </button>
          <button
            type="button"
            onClick={() => {
              if (confirm("Clear the draft and reference? This cannot be undone.")) {
                reset();
              }
            }}
            className="rounded-sm border border-transparent px-2 py-1 text-[11px] uppercase tracking-[0.14em] text-zinc-500 hover:border-zinc-300"
          >
            Reset
          </button>
          <ExportGate />
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <main className="relative flex-1 overflow-y-auto">
          <MainEditor />
        </main>
        <DiffPane />
      </div>
    </div>
  );
}
