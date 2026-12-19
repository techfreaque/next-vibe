"use client";

import {
  type Context,
  createContext,
  type JSX,
  type ReactNode,
  useContext,
} from "react";

import type { StatusGetResponseOutput } from "@/newsletter/status/definition";

interface LayoutNewsletterStatus {
  status: StatusGetResponseOutput | undefined;
  /** `status` is the guest default of a page rendered once for everyone
   *  (static/ISR): render it, then read the visitor's own status. */
  verifyOnClient: boolean;
}

declare global {
  var __vibeNewsletterLayoutStatusContext:
    | Context<LayoutNewsletterStatus>
    | undefined;
}

// HMR-stable context (see logger-provider.tsx): a re-evaluated module must not
// mint a new context while the mounted provider still holds the old one.
const NewsletterStatusContext: Context<LayoutNewsletterStatus> =
  (globalThis.__vibeNewsletterLayoutStatusContext ??=
    createContext<LayoutNewsletterStatus>({
      status: undefined,
      verifyOnClient: false,
    }));

/**
 * Hands the visitor's own newsletter status (loaded by the page layout on the
 * server) to every newsletter prompt below it, so widgets that render before
 * the footer (profile hub) start in the right state instead of a skeleton.
 */
export function NewsletterStatusProvider({
  status,
  verifyOnClient = false,
  children,
}: {
  status: StatusGetResponseOutput | undefined;
  verifyOnClient?: boolean;
  children: ReactNode;
}): JSX.Element {
  return (
    <NewsletterStatusContext.Provider value={{ status, verifyOnClient }}>
      {children}
    </NewsletterStatusContext.Provider>
  );
}

/** Server-loaded own status from the nearest layout, if any. */
export function useLayoutNewsletterStatus():
  | StatusGetResponseOutput
  | undefined {
  return useContext(NewsletterStatusContext).status;
}

/** True when the layout status is only the static guest default. */
export function useLayoutNewsletterStatusNeedsVerify(): boolean {
  return useContext(NewsletterStatusContext).verifyOnClient;
}
