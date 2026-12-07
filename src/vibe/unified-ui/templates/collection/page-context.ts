"use client";

import { type Context, createContext, useContext } from "react";

declare global {
  var __vibeCollectionPageContext: Context<boolean> | undefined;
}

// The renderer and lazy widgets can load separate evaluations of the module.
export const CollectionPageContext = (globalThis.__vibeCollectionPageContext ??=
  createContext(false));

export function useCollectionPage(): boolean {
  return useContext(CollectionPageContext);
}
