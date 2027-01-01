import "server-only";

import { isPrivateAddress } from "next-vibe/core/utils/ssrf-guard";
import {
  appRanFor,
  markUnopenedSignup,
} from "next-vibe/identity/lead/app-seen";

import { readPublicCapRule } from "@/credits/public-cap/rule";

/**
 * Hourly codes for all visitors together for whom our app never ran. Outside
 * attacks there were never this many in an hour (prod, 2026-11-15 to 12-31).
 */
export const MAX_UNOPENED_SENDS = 8;

/** The reason a refused reservation names (pending.ts). */
export const UNOPENED_LIMIT = "unopened-hourly";

/**
 * The shared hourly budget for a visitor who never ran our app, otherwise none.
 * Without a public address it is our own command line or a job.
 */
export async function unopenedSignupBudget(
  leadId: string,
  ip: string | null,
): Promise<[scope: string, budget: number][]> {
  if (!ip || isPrivateAddress(ip) || (await appRanFor(leadId))) {
    return [];
  }
  // The wave rule needs the mark whatever rule the shared pool runs on.
  await markUnopenedSignup(leadId);
  return (await readPublicCapRule()) === "plan"
    ? [["unopened:all", MAX_UNOPENED_SENDS]]
    : [];
}
