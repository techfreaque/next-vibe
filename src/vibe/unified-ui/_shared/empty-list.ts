"use client";

import { type Context, createContext } from "react";

declare global {
  var __vibeEmptyListContext: Context<boolean> | undefined;
}

/**
 * True inside a list without records. The list says so itself, so figures
 * without a value stay silent instead of saying it again.
 */
export const EmptyListContext: Context<boolean> =
  (globalThis.__vibeEmptyListContext ??= createContext(false));
