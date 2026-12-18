/**
 * Server-side "automated client" evidence for browser error reports.
 *
 * Prod UKPfGQ4O2Dx4ztjM (2026-12-18, script loads that were never sent):
 * the reporting tab claimed Windows Chrome 135 (23 releases behind the
 * current Chrome), from a cloud network. The same User-Agent created 566
 * guest leads in 7 days from 436 cloud addresses (Alibaba Cloud, Tencent
 * Aceville, BytePlus), 260 of them without an Accept-Language header, with
 * 0 signups and engagements on 2. A real browser auto-updates and a real
 * visitor rarely browses from a data centre; a fleet does both. The browser
 * cannot see this, the server can. The report keeps its level; the row
 * names the client. Only the pattern and the network's ASN are stored,
 * never an address.
 */

import type { LoggerMetadata } from "../../types";

/** Chrome 131 shipped 2024-11-12; Chrome ships a major every 4 weeks. */
const CHROME_131_RELEASED_AT = Date.UTC(2024, 10, 12);
const CHROME_RELEASE_INTERVAL_MS = 28 * 24 * 60 * 60 * 1000;
/** About six months: auto-update has long replaced a version this old. */
const STALE_CHROME_MAJORS = 6;

/** The newest stable Chrome major at `now` (release-train estimate). */
export function currentChromeMajor(now: number): number {
  return (
    131 +
    Math.max(
      0,
      Math.floor((now - CHROME_131_RELEASED_AT) / CHROME_RELEASE_INTERVAL_MS),
    )
  );
}

/** Chrome major the User-Agent claims, or null (Firefox, Safari, apps). */
export function claimedChromeMajor(userAgent: string | null): number | null {
  const major = /\bChrome\/(\d+)\./.exec(userAgent ?? "")?.[1];
  return major ? Number(major) : null;
}

export function classifyAutomatedClient(input: {
  hostingAsn: number | null;
  userAgent: string | null;
  acceptLanguage: string | null;
  now: number;
}): Record<string, LoggerMetadata> | null {
  // Only a cloud network makes the rest meaningful: a stale browser at home
  // is an old device, not a fleet.
  if (input.hostingAsn === null) {
    return null;
  }
  const signals = ["hosting-network"];
  const chrome = claimedChromeMajor(input.userAgent);
  const majorsBehind =
    chrome === null ? null : currentChromeMajor(input.now) - chrome;
  if (majorsBehind !== null && majorsBehind > STALE_CHROME_MAJORS) {
    signals.push("stale-browser");
  }
  // Every browser sends Accept-Language with its requests.
  if (input.userAgent?.startsWith("Mozilla/5.0") && !input.acceptLanguage) {
    signals.push("no-accept-language");
  }
  return {
    automatedClient: signals.length > 1,
    automatedClientSignals: signals.join(","),
    uploaderHostingAsn: input.hostingAsn,
    claimedChromeMajorsBehind: majorsBehind,
  };
}
