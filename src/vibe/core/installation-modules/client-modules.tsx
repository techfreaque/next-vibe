"use client";

import {
  type Context,
  createContext,
  type JSX,
  type ReactNode,
  useContext,
} from "react";

import type { InstallationModuleId } from "./catalog";

declare global {
  var __vibeDisabledModulesContext:
    | Context<readonly InstallationModuleId[]>
    | undefined;
}

// HMR and lazy SSR chunks can evaluate this module separately from the root.
const DisabledModulesContext = (globalThis.__vibeDisabledModulesContext ??=
  createContext<readonly InstallationModuleId[]>([]));

/** The root layout hands the screens what this installation switched off. */
export function DisabledModulesProvider({
  modules,
  children,
}: {
  modules: readonly InstallationModuleId[];
  children: ReactNode;
}): JSX.Element {
  return (
    <DisabledModulesContext.Provider value={modules}>
      {children}
    </DisabledModulesContext.Provider>
  );
}

/** Hides links and prices of a module. The server decides what may run. */
export function useModuleOn(id: InstallationModuleId): boolean {
  return !useContext(DisabledModulesContext).includes(id);
}

/** The screens' side of `isWebsiteOn`. */
export function useWebsiteOn(): boolean {
  return useModuleOn("website");
}

/** The screens' side of `isCreditSalesOn`. */
export function useCreditSalesOn(): boolean {
  return useModuleOn("creditSales");
}

/** For server components, which cannot ask the hook. */
export function WebsiteOnly({ children }: { children: ReactNode }): ReactNode {
  return useWebsiteOn() ? children : null;
}

/** For server components, which cannot ask the hook. */
export function CreditSalesOnly({
  children,
}: {
  children: ReactNode;
}): ReactNode {
  return useCreditSalesOn() ? children : null;
}
