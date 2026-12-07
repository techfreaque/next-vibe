"use client";

import { type Context, createContext } from "react";

import type { UiKind, UiScope } from "../../../core/definition/ui-metadata";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import type { ToolReadScope } from "./read-scope";

export interface ToolReadCaptionData {
  scope: ToolReadScope;
  kind: UiKind;
  scopeKind: UiScope;
  basis: "read" | "unread" | "draft" | "action-result";
  locale: CountryLanguage;
  updatedAt?: number;
}

declare global {
  var __vibeToolReadCaption: Context<ToolReadCaptionData | null> | undefined;
}

export const ToolReadCaptionContext = (globalThis.__vibeToolReadCaption ??=
  createContext<ToolReadCaptionData | null>(null));
