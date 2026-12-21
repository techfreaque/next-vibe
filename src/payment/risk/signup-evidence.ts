import "server-only";

import { and, asc, eq, exists, lte, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { DeviceType } from "next-vibe/identity/lead/enum";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { ipNetworkLookup } from "@/leads/geo/asn/lookup";
import type { IpNetwork } from "@/leads/geo/asn/network-type";
import { growthJourneys, growthVisits } from "@/leads/growth/db";

const signupIp = sql<
  string | null
>`coalesce(nullif(${leads.metadata}->>'signupIp', ''), nullif(${leads.ipAddress}, ''), nullif(${leads.metadata}->>'ipAddress', ''))`;

export async function loadSignupNetwork(
  userId: string,
  lookup: (ip: string | null | undefined) => IpNetwork,
): Promise<IpNetwork> {
  const [signup] = await db
    .select({ ip: signupIp })
    .from(userLeadLinks)
    .innerJoin(leads, eq(leads.id, userLeadLinks.leadId))
    .where(
      and(
        eq(userLeadLinks.userId, userId),
        eq(userLeadLinks.linkReason, "signup"),
      ),
    )
    .orderBy(asc(userLeadLinks.linkedAt), asc(leads.id))
    .limit(1);
  return lookup(signup?.ip);
}

export async function loadScriptSignup(
  userId: string,
  logger: EndpointLogger,
  checkoutIp?: string | null,
): Promise<{ hostingNetwork: boolean } | undefined> {
  const [signup] = await db
    .select({
      ip: signupIp,
      agent: sql<
        string | null
      >`coalesce(nullif(btrim(${leads.userAgent}), ''), nullif(btrim(${leads.metadata}->>'userAgent'), ''))`,
      browser: leads.browser,
      device: growthJourneys.firstDeviceType,
      referrer: growthJourneys.firstReferrerHost,
      visited: exists(
        db
          .select({ id: growthVisits.id })
          .from(growthVisits)
          .where(
            and(
              eq(growthVisits.leadId, leads.id),
              lte(growthVisits.visitedAt, users.createdAt),
            ),
          ),
      ),
      landing: sql<boolean>`coalesce(${growthJourneys.firstLandingPath} is not null and ${growthJourneys.firstTouchAt} <= ${users.createdAt}, false)`,
    })
    .from(userLeadLinks)
    .innerJoin(users, eq(users.id, userLeadLinks.userId))
    .innerJoin(leads, eq(leads.id, userLeadLinks.leadId))
    .leftJoin(growthJourneys, eq(growthJourneys.leadId, leads.id))
    .where(
      and(
        eq(userLeadLinks.userId, userId),
        eq(userLeadLinks.linkReason, "signup"),
      ),
    )
    .orderBy(asc(userLeadLinks.linkedAt), asc(leads.id))
    .limit(1);
  // A signup lead is required. Missing attribution alone is common with
  // tracking protection. Browser metadata is UA-derived, and the signup
  // path can come from the callback supplied by an API client.
  if (!signup || signup.visited || signup.landing || signup.referrer) {
    return undefined;
  }
  const automationAgent =
    signup.device === DeviceType.BOT ||
    /headlesschrome|phantomjs|playwright|puppeteer|python-requests|^curl\//iu.test(
      signup.agent ?? "",
    );
  if (!automationAgent && (signup.agent?.trim() || signup.browser)) {
    return undefined;
  }
  const lookup = await ipNetworkLookup(logger);
  return {
    hostingNetwork: lookup(signup.ip).hosting || lookup(checkoutIp).hosting,
  };
}
