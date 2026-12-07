"use client";

import { type Context, createContext, useContext } from "react";

declare global {
  var __vibeDashboardTemplateContext: Context<boolean> | undefined;
}

export const DashboardTemplateContext =
  (globalThis.__vibeDashboardTemplateContext ??= createContext(false));

export function useDashboardTemplate(): boolean {
  return useContext(DashboardTemplateContext);
}
