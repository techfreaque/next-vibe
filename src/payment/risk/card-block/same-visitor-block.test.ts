/**
 * A card block reaches the next accounts of the same browser before a checkout
 * opens: real sign-out, real links, real block decisions. A second account of a
 * normal buyer and an account that only shares an address keep the card.
 */

import { afterEach, expect, it } from "bun:test";
import { inArray } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { leadLeadLinks, leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { sameVisitorAccountIds } from "next-vibe/identity/lead/same-visitor";
import { visitorAfterSignOut } from "next-vibe/identity/lead/sign-out";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";

import { PaymentProvider } from "../../enum";
import { loadRelatedAccountIds } from "../facts";
import { cardPaymentBlockDecisions, cardPaymentBlockReasons } from "./db";
import { checkCardCheckout, setCardPaymentsBlock } from "./state";

const logger = createEndpointLogger(false, defaultLocale);
const userIds: string[] = [];
const leadIds: string[] = [];

afterEach(async () => {
  await db
    .delete(cardPaymentBlockDecisions)
    .where(inArray(cardPaymentBlockDecisions.userId, userIds));
  await db.delete(leads).where(inArray(leads.id, leadIds.splice(0)));
  await db.delete(users).where(inArray(users.id, userIds.splice(0)));
});

async function visitor(): Promise<string> {
  const [lead] = await db
    .insert(leads)
    .values({
      source: LeadSource.WEBSITE,
      status: LeadStatus.WEBSITE_USER,
      businessName: "",
      country: "GLOBAL",
      language: "en",
    })
    .returning({ id: leads.id });
  leadIds.push(lead.id);
  return lead.id;
}

async function account(
  leadId: string,
  linkReason: "signup" | "manual" = "signup",
): Promise<string> {
  const [user] = await db
    .insert(users)
    .values({
      email: `same-visitor-${crypto.randomUUID()}@example.invalid`,
      privateName: "Same visitor",
      publicName: `Name ${crypto.randomUUID()}`,
      password: "fixture",
      locale: defaultLocale,
      emailVerified: true,
    })
    .returning({ id: users.id });
  userIds.push(user.id);
  await db.insert(userLeadLinks).values({ userId: user.id, leadId, linkReason });
  return user.id;
}

/** Sign out of `userId` and sign up again in the same browser. */
async function nextAccount(userId: string): Promise<string> {
  const next = await visitorAfterSignOut(
    { userId, heldLeadIds: [], client: {}, locale: defaultLocale },
    logger,
  );
  if (!next) {
    return expect.unreachable("Expected a new visitor");
  }
  leadIds.push(next.leadId);
  return await account(next.leadId);
}

const block = (userId: string, blocked = true) =>
  setCardPaymentsBlock({
    userId,
    blocked,
    reason: blocked
      ? cardPaymentBlockReasons.cardTesting
      : cardPaymentBlockReasons.refundAppealApproval,
    actorUserId: null,
  });

/** The check every caller without own anchors runs. */
const cardClosed = async (
  userId: string,
  provider:
    | typeof PaymentProvider.WHOP
    | typeof PaymentProvider.NOWPAYMENTS = PaymentProvider.WHOP,
): Promise<boolean> =>
  (await checkCardCheckout(userId, provider, defaultLocale, logger)) !== null;

/** As a checkout a moment later sees it: the database keeps finer times than Date. */
const related = (userId: string) =>
  loadRelatedAccountIds(
    userId,
    new Date(Date.now() + 1000),
    PaymentProvider.WHOP,
    undefined,
    logger,
  );

it("closes the card for every later account of a blocked browser, until the block is lifted", async () => {
  const first = await account(await visitor());
  const second = await nextAccount(first);
  const third = await nextAccount(second);
  expect(await cardClosed(third)).toBe(false);

  await block(first);
  expect(await cardClosed(second)).toBe(true);
  expect(await cardClosed(third)).toBe(true);
  expect(await cardClosed(third, PaymentProvider.NOWPAYMENTS)).toBe(false);
  // The hosted checkout and the hold ask with the anchors they already loaded.
  expect((await related(third)).blockAnchors.sameVisitorUserIds).toContain(
    first,
  );

  // An approved appeal of the later account counts for itself alone.
  await block(third, false);
  expect(await cardClosed(third)).toBe(false);
  expect(await cardClosed(second)).toBe(true);
  await block(first, false);
  expect(await cardClosed(second)).toBe(false);
});

it("gives the second account of a normal buyer no point at all", async () => {
  const first = await account(await visitor());
  const second = await nextAccount(first);
  expect(await cardClosed(second)).toBe(false);
  expect(await related(second)).toMatchObject({
    count: 0,
    strongCount: 0,
    userIds: [],
    strongUserIds: [],
    deviceUserIds: [],
  });
});

it("never carries a block over a shared address or a lead found by its email", async () => {
  const blockedLead = await visitor();
  const blocked = await account(blockedLead);
  await block(blocked);

  const neighbourLead = await visitor();
  const neighbour = await account(neighbourLead);
  const [leadId1, leadId2] = [blockedLead, neighbourLead].toSorted();
  await db
    .insert(leadLeadLinks)
    .values({ leadId1, leadId2, linkReason: "ip_match" });
  const links = await related(neighbour);
  expect(links.userIds).toEqual([blocked]);
  expect(links.blockAnchors).toEqual({
    userIds: [],
    sameVisitorUserIds: [],
    deletedUserRefs: [],
  });
  expect(await cardClosed(neighbour)).toBe(false);

  const sameEmail = await account(blockedLead, "manual");
  expect(await cardClosed(sameEmail)).toBe(false);
});

it("knows only the links that existed at the time it is asked about", async () => {
  const before = new Date(Date.now() - 60_000);
  const first = await account(await visitor());
  const second = await nextAccount(first);
  expect(await sameVisitorAccountIds(second)).toEqual([first]);
  expect(await sameVisitorAccountIds(second, { observedAt: before })).toEqual(
    [],
  );
});
