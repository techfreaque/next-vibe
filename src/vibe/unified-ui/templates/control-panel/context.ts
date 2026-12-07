"use client";

import { type Context, createContext, type ReactNode, useContext } from "react";

/** One ancestor in the breadcrumb trail: the app list or a parent record. */
export interface ToolTrailItem {
  id: string;
  label: string;
  onClick?: () => void;
}

/**
 * The host (the /tools shell) provides the ancestors of the open page. The
 * page's control panel renders them left of its own title, so breadcrumbs,
 * primary action, search, pager and view switcher share one row.
 */
export interface ToolTrail {
  items: readonly ToolTrailItem[];
  /** Host buttons for the open page (e.g. pin), shown beside the breadcrumbs. */
  actions?: ReactNode;
}

declare global {
  var __vibeToolTrailContext: Context<ToolTrail | null> | undefined;
}

// Keep the provider and consumers on the same context across Vite HMR.
export const ToolTrailContext = (globalThis.__vibeToolTrailContext ??=
  createContext<ToolTrail | null>(null));

export function useToolTrail(): ToolTrail | null {
  return useContext(ToolTrailContext);
}
