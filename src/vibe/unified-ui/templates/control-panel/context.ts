"use client";

import type { SlotTarget } from "next-vibe/ui/components/slot-portal";
import { type Context, createContext, useContext } from "react";

/** One ancestor in the breadcrumb trail: the app list or a parent record. */
export interface ToolTrailItem {
  id: string;
  label: string;
  /** What it is, shown when its name is also the name of the open page. */
  kind?: string;
  onClick?: () => void;
}

export interface ControlPanelPageAction {
  id: string;
  label: string;
  run: () => void;
  disabled?: boolean;
}

/**
 * The host (the /tools shell) provides the ancestors of the open page. The
 * page's control panel renders them left of its own title, so breadcrumbs,
 * primary action, search, pager and view switcher share one row.
 */
export interface ToolTrail {
  items: readonly ToolTrailItem[];
  /** Shell actions belong to the same menu as the tool’s own actions. */
  actions?: readonly ControlPanelPageAction[];
  /** The open page names itself; the host shows it once it is an ancestor. */
  onPageTitle?: (title: string) => void;
  onPageDescription?: (description: string) => void;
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

/** Where the page content sits: lists and boards use the full width, records and actions a centred sheet. */
export type ToolPageWidth = "full" | "sheet";

/** Slot nodes of the page's single control panel. */
export interface ToolPageSlots {
  primary: SlotTarget | null;
  actions: SlotTarget | null;
  center: SlotTarget | null;
  end: SlotTarget | null;
  caption: SlotTarget | null;
  below: SlotTarget | null;
}

/**
 * One frame per /tools page: it owns the only control panel. Templates and
 * widgets render their buttons, search and status into its slots (see
 * `ControlPanel`, `WidgetHeader`), so every page shares one header layout.
 * Nested endpoint pages get `null` and render inline.
 */
export interface ToolPageFrame {
  width: ToolPageWidth;
  title: string;
  /** Record pages name the record; everything else keeps the tool title. */
  record: boolean;
  slots: ToolPageSlots;
  setTitle: (title: string | undefined) => void;
}

declare global {
  var __vibeToolPageFrameContext: Context<ToolPageFrame | null> | undefined;
  var __vibeToolPageNestedContext: Context<boolean> | undefined;
}

export const ToolPageFrameContext = (globalThis.__vibeToolPageFrameContext ??=
  createContext<ToolPageFrame | null>(null));

export function useToolPageFrame(): ToolPageFrame | null {
  return useContext(ToolPageFrameContext);
}

/**
 * True inside a /tools page but below its frame (an embedded endpoint page).
 * Page-level chrome (padding, width, page headers) belongs to the frame, so
 * nested pages render it at section level.
 */
export const ToolPageNestedContext = (globalThis.__vibeToolPageNestedContext ??=
  createContext<boolean>(false));

export function useToolPageNested(): boolean {
  return useContext(ToolPageNestedContext);
}

/** Spacing scale of tool page content: one padding, one sheet width. */
export const toolPageTokens = {
  /** Horizontal + vertical padding of page content, same as the control panel. */
  padding: "px-3 py-3 @3xl/page:px-4",
  /** Centred sheet for records, actions and settings. */
  sheet: "mx-auto w-full max-w-6xl",
  /** Gap between stacked sections. */
  gap: "gap-2 @3xl/page:gap-4",
  /** The one card a record or action form sits on (Odoo's sheet). */
  sheetCard: "rounded-xl border bg-card p-4 @3xl/page:p-6",
} as const;

/**
 * Page chrome a widget root may not set inside a /tools page: width caps,
 * centring and padding (any breakpoint or variant). The frame owns them.
 */
const pageChromeUtility = /^-?(?:mx-auto|max-w-.+|container|p[xytblrse]?-.+)$/;

export function stripPageChrome(className: string | undefined): string {
  return (className ?? "")
    .split(/\s+/)
    .filter((token) => {
      const utility = token.slice(token.lastIndexOf(":") + 1);
      return utility !== "" && !pageChromeUtility.test(utility);
    })
    .join(" ");
}
