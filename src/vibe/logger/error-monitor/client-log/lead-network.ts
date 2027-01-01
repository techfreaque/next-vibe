/**
 * Server-side network evidence for browser transport failure reports.
 *
 * 2026-11-30: public leads on /threads/incognito/new lost their tracking and
 * web-vitals POSTs after 8-9 s ("never-sent", WebSocket dead at the same
 * moment). The lead's engagement rows showed why: every request of the lead
 * came from a different IP in a different country (TN -> PK -> BD within
 * 14 s), and the "failed" request still reached the server ~0.2 s after the
 * browser gave up. That is automation routing each request through its own
 * rotating proxy, not our edge. The browser cannot see it; the server can.
 * Only the pattern is stored, never an address.
 */

import "server-only";

import { and, desc, eq, gte } from "drizzle-orm";

import { db } from "../../../database";
import { leadEngagements, leads } from "../../../identity/lead/db";
import { ipSubnetKey } from "../../../identity/lead/ip-key";
import type { LoggerMetadata } from "../../types";
import { MESSAGE_GIVEN_BACK } from "./constants";

/** Engagements this recent describe the reporting page's session. */
export const LEAD_NETWORK_WINDOW_MS = 15 * 60_000;
const MAX_ENGAGEMENTS = 20;

/** Client messages whose cause can be a per-request proxy. */
const NETWORK_FAILURE_MESSAGES = [
  "Endpoint transport failed",
  MESSAGE_GIVEN_BACK,
  "Onboarding tracking write unconfirmed",
  "Lead tracking: failed to record website visit",
] as const;

export type LeadNetworkPattern =
  /** Every recent request from a different network, uploader new as well. */
  | "per-request-rotation"
  /** The uploader's network differs from the lead's first one. */
  | "changed"
  | "stable"
  | "unknown";

export function isNetworkFailureReport(message: string): boolean {
  return NETWORK_FAILURE_MESSAGES.some((prefix) => message.startsWith(prefix));
}

/** Pure classification over subnet keys (IPv4 /24, IPv6 /64). */
export function classifyLeadNetwork(input: {
  uploaderIp: string | null;
  leadIp: string | null;
  recentEngagementIps: readonly string[];
}): {
  leadNetworkPattern: LeadNetworkPattern;
  recentEngagementCount: number;
  recentEngagementNetworkCount: number;
} {
  const uploader = ipSubnetKey(input.uploaderIp);
  const lead = ipSubnetKey(input.leadIp);
  const recent = input.recentEngagementIps
    .map((ip) => ipSubnetKey(ip))
    .filter((key): key is string => key !== null);
  const networks = new Set(recent);
  const base = {
    recentEngagementCount: recent.length,
    recentEngagementNetworkCount: networks.size,
  };
  if (uploader === null || lead === null) {
    return { leadNetworkPattern: "unknown", ...base };
  }
  if (
    recent.length >= 2 &&
    networks.size === recent.length &&
    !networks.has(uploader) &&
    uploader !== lead
  ) {
    return { leadNetworkPattern: "per-request-rotation", ...base };
  }
  return {
    leadNetworkPattern: uploader === lead ? "stable" : "changed",
    ...base,
  };
}

/**
 * Evidence record for one report, or null when the lead or uploader address
 * is unknown. Never fails the log write: a lookup error is reported inline.
 */
export async function leadNetworkEvidence(
  leadId: string | undefined,
  uploaderIp: string | null,
): Promise<Record<string, LoggerMetadata> | null> {
  if (!leadId || !uploaderIp) {
    return null;
  }
  try {
    const [lead] = await db
      .select({ ipAddress: leads.ipAddress, metadata: leads.metadata })
      .from(leads)
      .where(eq(leads.id, leadId))
      .limit(1);
    const since = new Date(Date.now() - LEAD_NETWORK_WINDOW_MS);
    const engagements = await db
      .select({ metadata: leadEngagements.metadata })
      .from(leadEngagements)
      .where(
        and(
          eq(leadEngagements.leadId, leadId),
          gte(leadEngagements.createdAt, since),
        ),
      )
      .orderBy(desc(leadEngagements.createdAt))
      .limit(MAX_ENGAGEMENTS);
    const recentEngagementIps = engagements.flatMap((row) => {
      const ip = row.metadata["ipAddress"];
      return typeof ip === "string" && ip.length > 0 ? [ip] : [];
    });
    // Older leads carry the first address only in metadata
    const metadataIp = lead?.metadata["ipAddress"];
    return classifyLeadNetwork({
      uploaderIp,
      leadIp:
        lead?.ipAddress ||
        (typeof metadataIp === "string" && metadataIp.length > 0
          ? metadataIp
          : null),
      recentEngagementIps,
    });
  } catch {
    return { leadNetworkPattern: "unknown", leadNetworkLookupFailed: true };
  }
}
