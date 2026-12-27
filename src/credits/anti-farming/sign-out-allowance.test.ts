/**
 * Signing out hands the browser a new visitor (identity/lead). It continues on
 * the account's allowance, used credits included: signing out again and again
 * never adds a credit.
 */
import { eq, inArray } from "drizzle-orm";
import { ChatModelId } from "next-vibe/agent/ai-stream/models";
import { getFreeTierCreditRatio } from "next-vibe/agent/models/models";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type {
  JwtPayloadType,
  JwtPrivatePayloadType,
  JWTPublicPayloadType,
} from "next-vibe/identity/auth/types";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { scopedTranslation as leadsTranslation } from "next-vibe/identity/lead/i18n";
import { ipPoolKey } from "next-vibe/identity/lead/ip-key";
import { REFUSED_VISITOR_ID_METADATA_KEY } from "next-vibe/identity/lead/ip-link-eligibility";
import { ensureGuestIpLinks } from "next-vibe/identity/lead/middleware-ops";
import { LeadsRepository } from "next-vibe/identity/lead/repository";
import { visitorAfterSignOut } from "next-vibe/identity/lead/sign-out";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { sessions } from "next-vibe/identity/session/db";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { afterEach, expect, it, vi } from "vitest";

import { creditPacks, creditWallets } from "../db";
import { CreditPackType } from "../enum";
import { scopedTranslation } from "../i18n";
import { PublicCapRepository } from "../public-cap/repository";
import { CreditRepository } from "../repository";
import { creditValidator } from "../validator";
import { freePoolClaims } from "./db";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const { t: leadsT } = leadsTranslation.scopedT(defaultLocale);
const leadIds: string[] = [];
const userIds: string[] = [];

afterEach(async () => {
  vi.restoreAllMocks();
  await db
    .delete(freePoolClaims)
    .where(
      inArray(freePoolClaims.poolKey, [
        ...leadIds.map((id) => `lead:${id}`),
        ...userIds.map((id) => `user:${id}`),
      ]),
    );
  // Wallets outlive their owner: remove them first.
  await db.delete(creditWallets).where(inArray(creditWallets.leadId, leadIds));
  await db.delete(creditWallets).where(inArray(creditWallets.userId, userIds));
  await db.delete(leads).where(inArray(leads.id, leadIds.splice(0)));
  await db.delete(users).where(inArray(users.id, userIds.splice(0)));
});

/** One browser on a network of this test alone. */
function browser(): { ip: string; ua: string } {
  const [a, b] = crypto.getRandomValues(new Uint16Array(2));
  return {
    ip: `2001:db8:${a.toString(16)}:${b.toString(16)}::1`,
    ua: crypto.randomUUID(),
  };
}

async function visitor(
  { ip, ua }: { ip: string; ua: string },
  metadata: Record<string, boolean> = {},
) {
  const [lead] = await db
    .insert(leads)
    .values({
      source: LeadSource.WEBSITE,
      status: LeadStatus.WEBSITE_USER,
      ipAddress: ip,
      userAgent: ua,
      businessName: "",
      country: "GLOBAL",
      language: "en",
      metadata: { ...metadata, ipAddress: ip, ipKey: ipPoolKey(ip) },
    })
    .returning({ id: leads.id });
  leadIds.push(lead.id);
  return lead.id;
}

async function account(leadId: string): Promise<string> {
  const [user] = await db
    .insert(users)
    .values({
      email: `sign-out-${crypto.randomUUID()}@example.invalid`,
      privateName: "Sign out",
      publicName: `Name ${crypto.randomUUID()}`,
      password: "fixture",
      locale: defaultLocale,
      emailVerified: true,
    })
    .returning({ id: users.id });
  userIds.push(user.id);
  await db
    .insert(userLeadLinks)
    .values({ userId: user.id, leadId, linkReason: "signup" });
  return user.id;
}

const guest = (leadId: string): JWTPublicPayloadType => ({
  isPublic: true,
  leadId,
  roles: [UserPermissionRole.PUBLIC],
});
const signedIn = (id: string, leadId: string): JwtPrivatePayloadType => ({
  isPublic: false,
  id,
  leadId,
  roles: [UserPermissionRole.CUSTOMER],
});

async function left(caller: JwtPayloadType): Promise<number> {
  const balance = await CreditRepository.getBalance(
    caller,
    logger,
    t,
    defaultLocale,
  );
  return balance.success ? balance.data.free : expect.unreachable();
}

async function spend(caller: JwtPayloadType, free: number): Promise<void> {
  const charge = await CreditRepository.deductCreditsForModelUsage(
    caller,
    free / getFreeTierCreditRatio(),
    ChatModelId.GPT_5_MINI,
    logger,
    t,
    defaultLocale,
  );
  expect(charge.success).toBe(true);
}

/** Whether a request at this price may start. */
async function mayStart(leadId: string, cost: number): Promise<boolean> {
  const check = await creditValidator.validateLeadCredits(
    leadId,
    ChatModelId.GPT_5_MINI,
    cost,
    logger,
    t,
    defaultLocale,
    undefined,
  );
  return check.success && check.data.canUseModel;
}

/** The visitor this browser goes on as after signing out. */
async function signOut(
  device: { ip: string; ua: string },
  userId: string,
): Promise<string> {
  const next = await visitorAfterSignOut(
    {
      userId,
      heldLeadIds: [],
      client: { ipAddress: device.ip, userAgent: device.ua },
      locale: defaultLocale,
    },
    logger,
  );
  if (!next) {
    return expect.unreachable("Expected a new visitor");
  }
  leadIds.push(next.leadId);
  return next.leadId;
}

it("ten sign-outs in a row add no credit, and what a guest uses counts for the account", async () => {
  vi.spyOn(PublicCapRepository, "incrementSpend").mockResolvedValue(undefined);
  const device = browser();
  const first = await visitor(device);
  const userId = await account(first);
  const owner = signedIn(userId, first);
  const allowance = await left(owner);
  expect(allowance).toBeGreaterThan(12);
  await spend(owner, 2);
  let expected = allowance - 2;
  for (let round = 0; round < 10; round++) {
    const next = guest(await signOut(device, userId));
    expect(await left(next)).toBeCloseTo(expected, 5);
    // The check before a request reads the same rest, no more and no less.
    const listed = expected / getFreeTierCreditRatio();
    expect(await mayStart(next.leadId, listed - 0.1)).toBe(true);
    expect(await mayStart(next.leadId, listed + 0.1)).toBe(false);
    await spend(next, 1);
    expected -= 1;
    expect(await left(next)).toBeCloseTo(expected, 5);
    expect(await left(owner)).toBeCloseTo(expected, 5);
  }
}, 120_000);

/** A visitor made because its old id was refused, on this network. */
async function refusedVisitor(device: {
  ip: string;
  ua: string;
}): Promise<string> {
  const leadId = await visitor(device, {
    [REFUSED_VISITOR_ID_METADATA_KEY]: true,
  });
  await ensureGuestIpLinks(leadId, logger);
  return leadId;
}

it("a visitor whose old id was refused gets nothing until it signs in", async () => {
  vi.spyOn(PublicCapRepository, "incrementSpend").mockResolvedValue(undefined);
  const device = browser();
  const first = await visitor(device);
  const userId = await account(first);
  const owner = signedIn(userId, first);
  await spend(owner, 2);
  const after = await signOut(device, userId);
  const refused = await refusedVisitor(device);
  const rest = await left(owner);
  expect(await left(guest(refused))).toBe(0);
  expect(await mayStart(refused, 1)).toBe(false);
  // Its network and the visitor it named keep theirs.
  expect(await left(guest(after))).toBeCloseTo(rest, 5);
  expect(await mayStart(after, 1)).toBe(true);
  // Signing in is the way on: the account's own rest.
  await db
    .insert(userLeadLinks)
    .values({ userId, leadId: refused, linkReason: "login" });
  expect(await left(signedIn(userId, refused))).toBeCloseTo(rest, 5);
}, 120_000);

it("a refused visitor neither takes from nor uses the guests on its network", async () => {
  const device = browser();
  const refused = await refusedVisitor(device);
  expect(await left(guest(refused))).toBe(0);
  const neighbour = await visitor({ ...device, ua: crypto.randomUUID() });
  await ensureGuestIpLinks(neighbour, logger);
  const own = await left(guest(neighbour));
  expect(own).toBeGreaterThan(0);
  const secondRefused = await refusedVisitor(device);
  expect(await left(guest(secondRefused))).toBe(0);
  expect(await mayStart(secondRefused, 1)).toBe(false);
  expect(await left(guest(neighbour))).toBeCloseTo(own, 5);
  // The nightly pass over the network leaves them apart as well.
  const pairs = await LeadsRepository.findLeadPairsByIp(1, logger, leadsT);
  if (!pairs.success) {
    return expect.unreachable("Expected the pairs of the network");
  }
  const paired = new Set(
    pairs.data.flatMap(({ leadId1, leadId2 }) => [leadId1, leadId2]),
  );
  expect(paired.has(refused)).toBe(false);
  expect(paired.has(secondRefused)).toBe(false);
}, 120_000);

it("a signed-out visitor is shown and charged free credits only", async () => {
  vi.spyOn(PublicCapRepository, "incrementSpend").mockResolvedValue(undefined);
  const device = browser();
  const first = await visitor(device);
  const userId = await account(first);
  const owner = signedIn(userId, first);
  const free = await left(owner);
  const [wallet] = await db
    .update(creditWallets)
    .set({ balance: 500 })
    .where(eq(creditWallets.userId, userId))
    .returning({ id: creditWallets.id });
  await db.insert(creditPacks).values({
    walletId: wallet.id,
    originalAmount: 500,
    remaining: 500,
    type: CreditPackType.PERMANENT,
  });
  const read = (caller: JwtPayloadType) =>
    CreditRepository.getBalance(caller, logger, t, defaultLocale);
  const ownerBalance = await read(owner);
  expect(ownerBalance.success && ownerBalance.data.total).toBeCloseTo(
    free + 500,
    5,
  );

  const next = guest(await signOut(device, userId));
  const listed = free / getFreeTierCreditRatio();
  const identity = await db
    .select({ email: users.email, name: users.publicName })
    .from(users)
    .where(eq(users.id, userId));
  const secrets = [userId, first, wallet.id, identity[0].email, identity[0].name];
  const tellsNothing = (answer: string): void => {
    for (const secret of secrets) {
      expect(answer).not.toContain(secret);
    }
  };

  // Shown: the free rest.
  const shown = await read(next);
  tellsNothing(JSON.stringify(shown));
  if (!shown.success) {
    return expect.unreachable("Expected a balance");
  }
  expect(shown.data.total).toBeCloseTo(free, 5);
  expect(shown.data).toMatchObject({
    expiring: 0,
    permanent: 0,
    earned: 0,
    expiresAt: null,
  });

  // Checked and reserved: the free rest.
  expect(await mayStart(next.leadId, listed + 1)).toBe(false);
  const held = await CreditRepository.reserveModelRequest(
    {
      user: next,
      model: ChatModelId.GPT_5_MINI,
      apiProvider: undefined,
      desired: listed + 1,
      minimum: listed + 1,
    },
    logger,
    t,
    defaultLocale,
  );
  expect(held.success && Boolean(held.data.holdId)).toBe(false);
  tellsNothing(JSON.stringify(held));

  // Charged: the free rest.
  const charge = await CreditRepository.deductCreditsForModelUsage(
    next,
    listed + 50,
    ChatModelId.GPT_5_MINI,
    logger,
    t,
    defaultLocale,
  );
  tellsNothing(JSON.stringify(charge));
  expect(await left(next)).toBeCloseTo(0, 5);
  tellsNothing(JSON.stringify(await read(next)));
  const [paid] = await db
    .select({ left: creditPacks.remaining, balance: creditWallets.balance })
    .from(creditPacks)
    .innerJoin(creditWallets, eq(creditWallets.id, creditPacks.walletId))
    .where(eq(creditPacks.walletId, wallet.id));
  expect(paid).toEqual({ left: 500, balance: 500 });
}, 120_000);

it("every signed-in caller uses the account's paid credits, also after its session ended", async () => {
  const device = browser();
  const first = await visitor(device);
  const userId = await account(first);
  const free = await left(signedIn(userId, first));
  const [{ id: walletId }] = await db
    .update(creditWallets)
    .set({ balance: 500 })
    .where(eq(creditWallets.userId, userId))
    .returning({ id: creditWallets.id });
  await db.insert(creditPacks).values({
    walletId,
    originalAmount: 500,
    remaining: 500,
    type: CreditPackType.PERMANENT,
  });
  await db.insert(sessions).values({
    userId,
    token: crypto.randomUUID(),
    expiresAt: new Date(Date.now() + 60_000),
  });
  const callers = [
    signedIn(userId, first),
    // Background work and connected instances know the account only.
    { ...signedIn(userId, userId), roles: [] },
    // A device that is not linked to the account yet.
    signedIn(userId, await visitor(browser())),
  ];
  const cost = free / getFreeTierCreditRatio() + 20;
  const hold = (user: (typeof callers)[number]) =>
    CreditRepository.reserveModelRequest(
      {
        user,
        model: ChatModelId.GPT_5_MINI,
        apiProvider: undefined,
        desired: cost,
        minimum: cost,
      },
      logger,
      t,
      defaultLocale,
    );
  const paidLeft = async (): Promise<number> => {
    const [pack] = await db
      .select({ left: creditPacks.remaining })
      .from(creditPacks)
      .where(eq(creditPacks.walletId, walletId));
    return pack.left;
  };
  // The answer starts signed in; its session ends before the charge.
  const started = await hold(callers[0]);
  if (!started.success || !started.data.holdId) {
    return expect.unreachable("Expected a reservation");
  }
  await db.delete(sessions).where(eq(sessions.userId, userId));
  const settled = await CreditRepository.deductCreditsForModelUsage(
    callers[0],
    cost,
    ChatModelId.GPT_5_MINI,
    logger,
    t,
    defaultLocale,
    undefined,
    undefined,
    undefined,
    undefined,
    [started.data.holdId],
  );
  expect(settled.success).toBe(true);
  expect(await paidLeft()).toBeCloseTo(480, 5);

  let expected = 480;
  for (const caller of callers) {
    const reserved = await hold(caller);
    if (!reserved.success || !reserved.data.holdId) {
      return expect.unreachable("Expected a reservation");
    }
    await CreditRepository.releaseCreditHolds([reserved.data.holdId], logger);
    const charge = await CreditRepository.deductCreditsForModelUsage(
      caller,
      10,
      ChatModelId.GPT_5_MINI,
      logger,
      t,
      defaultLocale,
    );
    expect(charge.success).toBe(true);
    expected -= 10;
    expect(await paidLeft()).toBeCloseTo(expected, 5);
  }
}, 120_000);

it("a second account in the same browser never sees or uses the first one's paid credits", async () => {
  const device = browser();
  const first = await visitor(device);
  const userId = await account(first);
  await left(signedIn(userId, first));
  const [wallet] = await db
    .update(creditWallets)
    .set({ balance: 500 })
    .where(eq(creditWallets.userId, userId))
    .returning({ id: creditWallets.id });
  await db.insert(creditPacks).values({
    walletId: wallet.id,
    originalAmount: 500,
    remaining: 500,
    type: CreditPackType.PERMANENT,
  });
  const next = await signOut(device, userId);
  const second = signedIn(await account(next), next);
  const balance = await CreditRepository.getBalance(
    second,
    logger,
    t,
    defaultLocale,
  );
  expect(balance.success && balance.data.permanent).toBe(0);
  await CreditRepository.deductCreditsForModelUsage(
    second,
    400,
    ChatModelId.GPT_5_MINI,
    logger,
    t,
    defaultLocale,
  );
  const [pack] = await db
    .select({ left: creditPacks.remaining })
    .from(creditPacks)
    .where(eq(creditPacks.walletId, wallet.id));
  expect(pack.left).toBe(500);
}, 120_000);
