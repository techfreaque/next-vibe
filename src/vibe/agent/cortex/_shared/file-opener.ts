"use client";

import { createContext, useContext } from "react";

interface FileOpener {
  /** Shows a file in place. */
  open: (path: string) => void;
  /** The name the lists show, where they know more than the path. */
  nameOf: (path: string) => string | undefined;
  /** Whether the file is deleted, and the way to where it lies then. */
  isGone: (path: string) => boolean;
  openTrash: () => void;
  /** Where a list of changes has room beside it: the version shown there. */
  compared?: string;
  compare?: (revisionId: string) => void;
}

/**
 * Set inside the Cortex interface, where a link to a file shows it in place.
 * Without it such a link leads to the page.
 */
const FileOpenerContext = createContext<FileOpener | null>(null);

export const FileOpenerProvider = FileOpenerContext.Provider;

export function useFileOpener(): FileOpener | null {
  return useContext(FileOpenerContext);
}
