"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import {
  type ComponentType,
  type Context,
  createContext,
  type ReactNode,
} from "react";

import type { LauncherAppPreferences } from "./app-selection";

export interface ToolsLauncherOptions extends LauncherAppPreferences {
  launcher: ReactNode;
  locale: CountryLanguage;
  user: JwtPayloadType;
  platform: Platform;
  activeCompanyId?: string;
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
