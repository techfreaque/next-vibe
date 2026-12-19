"use client";

/**
 * Footer parts that depend on the visitor. They read the site session (see
 * site-session.tsx), so a static page's footer follows the session resolved
 * on the client; without a provider they use the server's values.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { Link } from "next-vibe/ui/components/link";
import type { JSX, ReactNode } from "react";

import { NewsletterPromoGate } from "@/newsletter/_components/newsletter-promo-gate";
import { NewsletterSubscribeInline } from "@/newsletter/_components/newsletter-subscribe-inline";
import type { StatusGetResponseOutput } from "@/newsletter/status/definition";

import { useSiteIsPublic, useSiteSession } from "./site-session";

export function FooterNewsletterGate({
  locale,
  user,
  initialStatus,
  children,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  initialStatus: StatusGetResponseOutput | undefined;
  children: ReactNode;
}): JSX.Element {
  const session = useSiteSession({
    user,
    userProfile: undefined,
    totalModelCount: 0,
  });
  return (
    <NewsletterPromoGate
      locale={locale}
      user={session.user}
      initialStatus={initialStatus}
    >
      {children}
    </NewsletterPromoGate>
  );
}

export function FooterNewsletterForm({
  locale,
  user,
  userEmail,
  initialStatus,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  userEmail: string | undefined;
  initialStatus: StatusGetResponseOutput | undefined;
}): JSX.Element {
  const session = useSiteSession({
    user,
    userProfile: undefined,
    totalModelCount: 0,
  });
  return (
    <NewsletterSubscribeInline
      locale={locale}
      user={session.user}
      userEmail={
        session.phase === "server" ? userEmail : session.userProfile?.email
      }
      variant="compact"
      initialStatus={initialStatus}
    />
  );
}

/** A link that leads signed-in visitors into the app, guests to the story. */
export function FooterAccountLink({
  isPublic,
  publicHref,
  privateHref,
  className,
  children,
}: {
  isPublic: boolean;
  publicHref: string;
  privateHref: string;
  className: string;
  children: ReactNode;
}): JSX.Element {
  const guest = useSiteIsPublic(isPublic);
  return (
    <Link href={guest ? publicHref : privateHref} className={className}>
      {children}
    </Link>
  );
}
