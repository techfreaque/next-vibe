"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import {
  type ComponentType,
  type Context,
  createContext,
  type JSX,
  type ReactNode,
} from "react";

import type { LauncherAppPreferences } from "./app-selection";

/** What a guide may add to the start page around the apps. */
export interface ToolsLauncherSlots {
  /** A plain line above everything else. */
  notice?: ReactNode;
  /** A quiet link beside "Choose your apps" at the end of the page. */
  setup?: ReactNode;
}

export interface ToolsLauncherOptions extends LauncherAppPreferences {
  launcher: (slots?: ToolsLauncherSlots) => JSX.Element;
  locale: CountryLanguage;
  user: JwtPayloadType;
  platform: Platform;
  onCompanyScope: (companyId?: string) => void;
}

interface ToolsLauncherExtension {
  Component: ComponentType<ToolsLauncherOptions>;
  available: boolean;
  companyId?: string;
  onCompanyScope: ToolsLauncherOptions["onCompanyScope"];
}

declare global {
  var __vibeToolsLauncherContext:
    | Context<ToolsLauncherExtension | null>
    | undefined;
}

export const ToolsLauncherContext = (globalThis.__vibeToolsLauncherContext ??=
  createContext<ToolsLauncherExtension | null>(null));
