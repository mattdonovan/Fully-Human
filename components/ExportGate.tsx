"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";

export function ExportGate() {
  const draftText = useStore((s) => s.draftText);
  const complete = useStore((s) => s.complete);
  const [justCopied, setJustCopied] = useState(false);

  const handleCopy = async () => {
    if (!draftText.trim()) return;
    try {
      await navigator.clipboard.writeText(draftText);
      setJustCopied(true);
      window.setTimeout(() => setJustCopied(false), 1400);
    } catch {
      // clipboard may be blocked
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={!draftText.trim()}
      className={`rounded-sm border px-4 py-2 text-xs uppercase tracking-[0.14em] transition-colors disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-50 disabled:text-zinc-400 ${
        complete
          ? "border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700"
          : "border-zinc-300 bg-white text-zinc-700 hover:border-zinc-500"
      }`}
    >
      {justCopied ? "Copied" : "Copy"}
    </button>
  );
}
