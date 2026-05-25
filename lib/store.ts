"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { JSONContent } from "@tiptap/react";

export type StoreState = {
  referenceText: string;
  draftText: string;
  draftJson: JSONContent | null;
  referenceRemaining: number;
  complete: boolean;
  diffPaneOpen: boolean;

  captureReference: (text: string) => void;
  setDraft: (input: {
    text: string;
    json: JSONContent;
    referenceRemaining: number;
  }) => void;
  toggleDiffPane: () => void;
  setDiffPaneOpen: (open: boolean) => void;
  reset: () => void;
};

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      referenceText: "",
      draftText: "",
      draftJson: null,
      referenceRemaining: 0,
      complete: false,
      diffPaneOpen: false,

      captureReference: (text) =>
        set({
          referenceText: text,
          referenceRemaining: text.length,
          complete: false,
        }),
      setDraft: ({ text, json, referenceRemaining }) =>
        set((s) => ({
          draftText: text,
          draftJson: json,
          referenceRemaining,
          complete:
            referenceRemaining === 0 &&
            text.trim().length > 0 &&
            s.referenceText.trim().length > 0,
        })),
      toggleDiffPane: () => set((s) => ({ diffPaneOpen: !s.diffPaneOpen })),
      setDiffPaneOpen: (open) => set({ diffPaneOpen: open }),
      reset: () =>
        set({
          referenceText: "",
          draftText: "",
          draftJson: null,
          referenceRemaining: 0,
          complete: false,
          diffPaneOpen: false,
        }),
    }),
    {
      name: "fully-human:v2",
      partialize: (s) => ({
        referenceText: s.referenceText,
        draftText: s.draftText,
        draftJson: s.draftJson,
        referenceRemaining: s.referenceRemaining,
        complete: s.complete,
      }),
    }
  )
);
