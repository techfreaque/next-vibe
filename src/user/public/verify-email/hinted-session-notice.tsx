"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX } from "react";

import { useHintedSession } from "../../private/me/hooks";
import { SessionEmailBanner } from "./session-banner";

/**
 * The "confirm your email" notice on pages the server rendered without the
 * visitor's session (static public pages). Same rule as the root layout's
 * sessionNoticeRecipient: an unconfirmed address that is not deferred.
 */
export function HintedSessionNotice({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element | null {
  const session = useHintedSession(locale, true);
  if (!session) {
    return null;
  }
  const { profile, user } = session;
  return profile.emailVerified === false &&
    !profile.emailConfirmationDeferred ? (
    <SessionEmailBanner
      key={user.id + profile.email}
      email={profile.email}
      user={user}
      locale={locale}
    />
  ) : null;
}
