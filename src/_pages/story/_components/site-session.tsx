"use client";

/**
 * Visitor session for the site chrome (navbar, footer) of public pages.
 *
 * Static/ISR public pages are rendered once for everyone as a leadless guest,
 * so the server cannot hand the chrome a session. The provider resolves it on
 * the client instead: the readable session hint (middleware/document-hints.ts)
 * marks <html data-signed-in> before first paint, so the signed-in chrome is
 * already visible, and /me fills in the account data after hydration.
 * Dynamic renders that know the visitor pass it in and nothing is fetched.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import type { StandardUserType } from "next-vibe/identity/user/types";
import {
  type Context,
  createContext,
  type JSX,
  type ReactNode,
  useContext,
} from "react";

import { useHintedSession } from "@/user/private/me/hooks";

/** What the chrome shows of the account. */
export type SiteUserProfile = Pick<StandardUserType, "email" | "privateName">;

/**
 * - server: the render knew the visitor (dynamic page); props are final
 * - unknown: static render, client session not resolved yet; the chrome shows
 *   both variants and CSS keyed on <html data-signed-in> picks one
 * - guest / signed-in: resolved on the client
 */
export type SiteSessionPhase = "server" | "unknown" | "guest" | "signed-in";

export interface SiteSession {
  phase: SiteSessionPhase;
  user: JwtPayloadType;
  userProfile: SiteUserProfile | undefined;
  totalModelCount: number;
}

declare global {
  var __vibeSiteSessionContext: Context<SiteSession | null> | undefined;
}

// HMR-stable context (see logger-provider.tsx).
const SiteSessionContext: Context<SiteSession | null> =
  (globalThis.__vibeSiteSessionContext ??= createContext<SiteSession | null>(
    null,
  ));

/** Hide while the visitor is (hinted) signed in. */
export const HIDE_WHEN_SIGNED_IN = "[:root[data-signed-in]_&]:hidden";
/** Hide unless the visitor is (hinted) signed in. */
export const SHOW_WHEN_SIGNED_IN = "[:root:not([data-signed-in])_&]:hidden";

export function SiteSessionProvider({
  locale,
  user,
  userProfile,
  totalModelCount,
  adminModelCount,
  resolveOnClient,
  children,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  userProfile: SiteUserProfile | undefined;
  totalModelCount: number;
  /** Model count an admin sees, used once a client session is an admin. */
  adminModelCount: number;
  /** The server rendered without the visitor (static/ISR page). */
  resolveOnClient: boolean;
  children: ReactNode;
}): JSX.Element {
  const session = useHintedSession(locale, resolveOnClient);
  let value: SiteSession;
  if (!resolveOnClient) {
    value = { phase: "server", user, userProfile, totalModelCount };
  } else if (session === undefined) {
    value = { phase: "unknown", user, userProfile, totalModelCount };
  } else if (session === null) {
    value = { phase: "guest", user, userProfile, totalModelCount };
  } else {
    value = {
      phase: "signed-in",
      user: session.user,
      userProfile: {
        email: session.profile.email,
        privateName: session.profile.privateName,
      },
      totalModelCount: session.user.roles.includes(UserRole.ADMIN)
        ? adminModelCount
        : totalModelCount,
    };
  }
  return (
    <SiteSessionContext.Provider value={value}>
      {children}
    </SiteSessionContext.Provider>
  );
}

/**
 * The resolved site session, or the given server values where the chrome is
 * rendered without a SiteSessionProvider (account/subscription layouts).
 */
export function useSiteSession(
  fallback: Omit<SiteSession, "phase">,
): SiteSession {
  return useContext(SiteSessionContext) ?? { phase: "server", ...fallback };
}

/**
 * Server-translated text that names the model count: an admin's client
 * session sees the admin count (static pages render the guest count).
 */
export function SiteModelCountText({
  text,
  adminText,
}: {
  text: string;
  adminText: string | undefined;
}): JSX.Element {
  const context = useContext(SiteSessionContext);
  const admin =
    context?.phase === "signed-in" &&
    !context.user.isPublic &&
    context.user.roles.includes(UserRole.ADMIN);
  return <>{admin && adminText !== undefined ? adminText : text}</>;
}

/** Model count for client chrome: the session's, else the server's. */
export function useSiteModelCount(fallbackCount: number): number {
  return useContext(SiteSessionContext)?.totalModelCount ?? fallbackCount;
}

/** Whether the chrome treats the visitor as a guest (session, else server). */
export function useSiteIsPublic(fallbackIsPublic: boolean): boolean {
  const context = useContext(SiteSessionContext);
  return context ? context.user.isPublic : fallbackIsPublic;
}
