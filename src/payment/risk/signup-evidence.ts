import "server-only";

import { and, asc, eq, exists, lte, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { DeviceType } from "next-vibe/identity/lead/enum";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { hostingAsnForIp } from "@/leads/geo/asn/lookup";
import { growthJourneys, growthVisits } from "@/leads/growth/db";

export async function loadScriptSignup(
  userId: string,
  logger: EndpointLogger,
  checkoutIp?: string | null,
): Promise<{ hostingNetwork: boolean } | undefined> {
  const signupIp = sql<
    string | null
  >`coalesce(nullif(${leads.metadata}->>'signupIp', ''), nullif(${leads.ipAddress}, ''), nullif(${leads.metadata}->>'ipAddress', ''))`;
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
  const signupAsn = signup.ip ? await hostingAsnForIp(signup.ip, logger) : null;
  const checkoutAsn =
    signupAsn === null && checkoutIp
      ? await hostingAsnForIp(checkoutIp, logger)
      : null;
  return { hostingNetwork: signupAsn !== null || checkoutAsn !== null };
}
