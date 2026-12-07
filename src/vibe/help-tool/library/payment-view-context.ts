"use client";

import { type Context, createContext } from "react";

declare global {
  var __vibeLibraryPaymentViewContext: Context<boolean> | undefined;
}

// The Library owns the applied payment preset. The embedded table owns
// paging, columns and record navigation within that preset.
export const LibraryPaymentViewContext =
  (globalThis.__vibeLibraryPaymentViewContext ??= createContext(false));
