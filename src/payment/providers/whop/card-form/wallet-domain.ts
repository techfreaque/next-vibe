import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { getWhopAccountId, whopListSchema, whopRequest } from "../api";
import { getWhopCredentials } from "../config";
import { acceptsReturnUrl } from "./urls";

const domainSchema = z.object({
  domain: z.string(),
  apple_pay: z.object({ state: z.string() }).nullish(),
});

const RECHECK_MS = 10 * 60 * 1000;
let known: { host: string; ready: boolean; checkedAt: number } | null = null;

/** Registered domains show the wallets; this one is in `domains`, verified. */
export function hasWallets(
  domains: z.infer<typeof domainSchema>[],
  host: string,
): boolean {
  return domains.some(
    ({ domain, apple_pay: applePay }) =>
      domain === host && applePay?.state === "ready",
  );
}

/**
 * Whether checkouts run on our own page. Half of the card buyers pay with
 * Apple Pay or Google Pay (173 of 332 in two weeks, December 2026), and Whop
 * shows those outside its own site only on a registered domain. Until ours is
 * registered (Whop dashboard, Websites) buyers go to Whop's page. The sandbox
 * has no wallets, so nothing gets lost there.
 */
export async function isCardFormReady(
  returnUrl: string,
  logger: EndpointLogger,
): Promise<boolean> {
  if (!acceptsReturnUrl(returnUrl)) {
    return false;
  }
  if (getWhopCredentials().environment === "sandbox") {
    return true;
  }
  const host = new URL(returnUrl).hostname;
  if (known?.host === host && Date.now() - known.checkedAt < RECHECK_MS) {
    return known.ready;
  }
  const account = await getWhopAccountId();
  const domains = account.ok
    ? await whopRequest({
        method: "GET",
        path: "/domains",
        schema: whopListSchema(domainSchema),
        query: { account_id: account.data, domain: host },
      })
    : account;
  if (!domains.ok) {
    logger.warn("Whop domain state unknown, checkout opens on Whop's page", {
      status: domains.status,
      error: domains.message,
    });
  }
  const ready = domains.ok && hasWallets(domains.data.data, host);
  known = { host, ready, checkedAt: Date.now() };
  return ready;
}
