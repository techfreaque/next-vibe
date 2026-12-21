import "server-only";

import { and, asc, eq, inArray, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { canonicalSeoLocale } from "next-vibe/core/i18n/core/seo-locales";
import { db } from "next-vibe/database";

import { referralCodes } from "@/referral/db";
import { authPageHref } from "@/user/public/login/callback-url";

import {
  buildCampaignUrl,
  buildShortCampaignUrl,
  normalizeDestinationPath,
  parseShortLinkPath,
} from "./attribution";
import { growthCampaignLinks } from "./db";

interface CampaignLinkForUrl {
  id: string;
  source: string;
  medium: string;
  campaign: string;
  content: string | null;
  term: string | null;
  destinationPath: string;
  refCode: string | null;
}

type ResolvedShortLink =
  | { kind: "campaign"; link: CampaignLinkForUrl; refCode: string }
  | { kind: "referral"; refCode: string };

export async function resolveShortLink(
  code: string,
  linkId: string | null,
): Promise<ResolvedShortLink | null> {
  const matchCode = sql`lower(${growthCampaignLinks.refCode}) = lower(${code})`;
  const [link] = await db
    .select()
    .from(growthCampaignLinks)
    .where(
      linkId ? and(matchCode, eq(growthCampaignLinks.id, linkId)) : matchCode,
    )
    .orderBy(
      sql`${growthCampaignLinks.refCode} = ${code} DESC`,
      asc(growthCampaignLinks.createdAt),
      asc(growthCampaignLinks.id),
    )
    .limit(1);

  if (link?.refCode) {
    return { kind: "campaign", link, refCode: link.refCode };
  }
  if (linkId) {
    return null;
  }

  const [referral] = await db
    .select({ code: referralCodes.code })
    .from(referralCodes)
    .where(
      and(
        sql`lower(${referralCodes.code}) = lower(${code})`,
        eq(referralCodes.isActive, true),
      ),
    )
    .orderBy(sql`${referralCodes.code} = ${code} DESC`, asc(referralCodes.code))
    .limit(1);
  return referral ? { kind: "referral", refCode: referral.code } : null;
}

export function shortLinkDestination(
  resolved: ResolvedShortLink | null,
  destinationOverride: string | null,
): string {
  if (!resolved) {
    return "/";
  }
  const destination = normalizeDestinationPath(
    resolved.kind === "campaign"
      ? resolved.link.destinationPath
      : (destinationOverride ?? "/"),
  );
  return destination && !parseShortLinkPath(destination) ? destination : "/";
}

export function shortLinkAttributionUrl(
  resolved: ResolvedShortLink,
  origin: string,
  destination: string,
  locale: CountryLanguage,
): URL {
  const url =
    resolved.kind === "campaign"
      ? new URL(buildCampaignUrl(origin, resolved.link))
      : new URL("/track", origin);
  url.pathname = `/${locale}/track`;
  url.searchParams.set("ref", resolved.refCode);
  url.searchParams.set("url", destination);
  return url;
}

export function shortLinkRedirectPath(input: {
  refCode: string | undefined;
  destination: string;
  locale: CountryLanguage;
  forSignup: boolean;
  storyHome: boolean;
}): string {
  const { refCode, destination, locale, forSignup, storyHome } = input;
  if (forSignup && refCode) {
    const href = authPageHref(
      locale,
      "signup",
      destination === `/${locale}/user/signup` ? null : destination,
    );
    return `${href}${href.includes("?") ? "&" : "?"}ref=${encodeURIComponent(refCode)}`;
  }
  if (destination === "/") {
    return storyHome ? `/${canonicalSeoLocale(locale)}/story` : `/${locale}`;
  }
  return /^\/[a-z]{2}-[A-Z]{2,6}(?:\/|$)/.test(destination)
    ? destination
    : `/${locale}${destination}`;
}

/** Keep the earliest campaign at /r/<code> and give every later link its own stable ID. */
export async function formatCampaignLinkUrls(
  appUrl: string,
  links: readonly CampaignLinkForUrl[],
): Promise<Map<string, string>> {
  const codes = [
    ...new Set(links.flatMap((link) => (link.refCode ? [link.refCode] : []))),
  ];
  const primary = new Map<string, string>();
  if (codes.length > 0) {
    const rows = await db
      .selectDistinctOn([growthCampaignLinks.refCode], {
        id: growthCampaignLinks.id,
        refCode: growthCampaignLinks.refCode,
      })
      .from(growthCampaignLinks)
      .where(inArray(growthCampaignLinks.refCode, codes))
      .orderBy(
        asc(growthCampaignLinks.refCode),
        asc(growthCampaignLinks.createdAt),
        asc(growthCampaignLinks.id),
      );
    for (const row of rows) {
      if (row.refCode) {
        primary.set(row.refCode, row.id);
      }
    }
  }

  return new Map(
    links.map((link) => [
      link.id,
      (link.refCode
        ? buildShortCampaignUrl(
            appUrl,
            link.refCode,
            primary.get(link.refCode) === link.id ? null : link.id,
          )
        : null) ?? buildCampaignUrl(appUrl, link),
    ]),
  );
}
