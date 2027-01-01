"use client";

import { Link } from "next-vibe/ui/components/link";
import type { JSX, ReactNode } from "react";

import { useSiteIsPublic } from "./site-session";

/** The new incognito chat of any locale, with or without prefill. */
const INCOGNITO_CHAT = /^(\/[^/]+\/threads\/)incognito(\/new(?:[?#]|$))/;

/**
 * Link of a story page that may lead into a new chat: a signed-in visitor
 * starts a private one. Static pages render for a guest, so the incognito
 * address is what guests and search engines get, without a redirect.
 */
export function StartChatLink({
  href,
  ...props
}: {
  href: string;
  className?: string;
  children?: ReactNode;
  onClick?: () => void;
}): JSX.Element {
  const guest = useSiteIsPublic(true);
  return (
    <Link
      {...props}
      href={guest ? href : href.replace(INCOGNITO_CHAT, "$1private$2")}
    />
  );
}
