/**
 * What the Cortex dialog and page share: whether the dialog is open, and the
 * open files. Unsaved text outlives a closed dialog and a change of page.
 */

import { create } from "zustand";

import type { OpenFile } from "./workspace/workspace-types";

interface CortexModalStore {
  isOpen: boolean;
  open: () => void;
  setOpen: (open: boolean) => void;
}

export const useCortexModalStore = create<CortexModalStore>((set) => ({
  isOpen: false,
  open: (): void => set({ isOpen: true }),
  setOpen: (open: boolean): void => set({ isOpen: open }),
}));

interface CortexFilesStore {
  files: OpenFile[];
  change: (update: (files: OpenFile[]) => OpenFile[]) => void;
}

export const useCortexFilesStore = create<CortexFilesStore>((set) => ({
  files: [],
  change: (update): void => set(({ files }) => ({ files: update(files) })),
}));
