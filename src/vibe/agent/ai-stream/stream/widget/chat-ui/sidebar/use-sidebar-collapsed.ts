/**
 * Sidebar Collapsed State Store
 * Zustand store for the desktop sidebar and the temporary phone overlay.
 *
 * Replaces the previous useState-based hook so that multiple components
 * (SidebarWrapper, TopBar) can share the same collapsed state without context.
 */

"use client";

import type { EndpointLogger } from "next-vibe/logger/types";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { useWindowSize } from "next-vibe/ui/hooks/use-window-size";
import { getLocalItem, setLocalItem } from "next-vibe/ui/lib/storage";
import { useCallback, useEffect } from "react";
import { create } from "zustand";

const STORAGE_KEY = "sidebar-collapsed";
const MOBILE_BREAKPOINT = 930; // px

interface SidebarState {
  desktopCollapsed: boolean;
  mobileCollapsed: boolean;
  initialized: boolean;
  setDesktopCollapsed: (collapsed: boolean, logger: EndpointLogger) => void;
  setMobileCollapsed: (collapsed: boolean) => void;
  initialize: (logger: EndpointLogger) => void;
}

const useSidebarStore = create<SidebarState>((set, get) => ({
  desktopCollapsed: false,
  mobileCollapsed: true,
  initialized: false,

  setDesktopCollapsed: (collapsed, logger): void => {
    set({ desktopCollapsed: collapsed, initialized: true });
    setLocalItem(STORAGE_KEY, String(collapsed), logger);
  },

  setMobileCollapsed: (collapsed): void => {
    set({ mobileCollapsed: collapsed });
  },

  initialize: (logger): void => {
    if (get().initialized) {
      return;
    }
    set({
      initialized: true,
      desktopCollapsed: getLocalItem(STORAGE_KEY, logger) === "true",
    });
  },
}));

export function useIsChatSidebarMobile(): boolean {
  const { width } = useWindowSize();
  return width < MOBILE_BREAKPOINT;
}

export function useSidebarCollapsed(): [boolean, (collapsed: boolean) => void] {
  const isMobile = useIsChatSidebarMobile();
  const collapsed = useSidebarStore((s) =>
    isMobile ? s.mobileCollapsed : s.desktopCollapsed,
  );
  const setDesktopCollapsed = useSidebarStore((s) => s.setDesktopCollapsed);
  const setMobileCollapsed = useSidebarStore((s) => s.setMobileCollapsed);
  const initialize = useSidebarStore((s) => s.initialize);
  const logger = useLogger();

  // Load the desktop preference after hydration. The phone overlay starts
  // closed so an open desktop sidebar cannot cover the composer.
  useEffect(() => {
    initialize(logger);
  }, [initialize, logger]);

  const setCollapsed = useCallback(
    (next: boolean): void => {
      if (isMobile) {
        setMobileCollapsed(next);
      } else {
        setDesktopCollapsed(next, logger);
      }
    },
    [isMobile, logger, setDesktopCollapsed, setMobileCollapsed],
  );

  return [collapsed, setCollapsed];
}
