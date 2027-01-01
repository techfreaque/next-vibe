import { afterEach, beforeEach, expect, it, mock, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { users } from "next-vibe/identity/user/db";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";

import { alertCaseEvents, alertCases } from "@/messenger/alert-cases/db";
import { AlertKind } from "@/messenger/alert-cases/enum";
import { scopedTranslation } from "@/messenger/alert-cases/i18n";
import type { PlatformMailInput } from "@/messenger/system-mailbox/platform-send";
import { AlertCasesRepository } from "@/messenger/alert-cases/repository";

import { ApiUnlockHold, ApiUnlockSource } from "./enum";
import { reportLockedCapReached, resetApiUnlockCache } from "./status";

const { t } = scopedTranslation.scopedT(defaultLocale);
const logger = createEndpointLogger(false, defaultLocale);
const user: JwtPrivatePayloadType = {
  id: crypto.randomUUID(),
  isPublic: false,
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.CUSTOMER],
};
const decision = {
  unlocked: false,
  source: ApiUnlockSource.LOCKED,
  unlocksAt: new Date("2026-12-10T12:00:00Z"),
  cardWaitDays: 14,
  hold: null,
  holdSince: null,
  windowCreditsLeft: 0,
  allowanceRemaining: 0,
  trustedCreditsLeft: 0,
} satisfies Parameters<typeof reportLockedCapReached>[1];
const realDeps = AlertCasesRepository.deps;
const send = mock(async (mail: PlatformMailInput) => ({
  ok: mail.subject !== "",
  detail: "sent",
}));
/** The mails about this account: a check also sends what others left waiting. */
const mails = (): PlatformMailInput[] =>
  send.mock.calls
    .map(([mail]) => mail)
    .filter(({ text }) => text?.includes(user.id.slice(0, 8)));
const events = async (): Promise<number> =>
  (
    await db
      .select({ id: alertCaseEvents.id })
      .from(alertCaseEvents)
      .innerJoin(alertCases, eq(alertCases.id, alertCaseEvents.caseId))
      .where(eq(alertCases.caseKey, user.id))
  ).length;

beforeEach(async () => {
  send.mockClear();
  AlertCasesRepository.deps = { mails: () => true, send };
  await db.insert(users).values({
    id: user.id,
    email: `api-alert-${user.id}@example-test.invalid`,
    password: "unusable-test-password",
    privateName: "Alert test",
    publicName: "Alert test",
    locale: defaultLocale,
  });
});

afterEach(async () => {
  mock.restore();
  AlertCasesRepository.deps = realDeps;
  await db.delete(alertCases).where(eq(alertCases.caseKey, user.id));
  resetApiUnlockCache();
  await db.delete(users).where(eq(users.id, user.id));
});

it("shows a used-up allowance in the app once a day and mails nobody", async () => {
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const now = new Date();
  await Promise.all([
    reportLockedCapReached(user, decision, logger, now),
    reportLockedCapReached(user, decision, logger, now),
  ]);
  resetApiUnlockCache();
  await reportLockedCapReached(user, decision, logger, now);
  await AlertCasesRepository.check(logger, t, now);

  expect(mails()).toEqual([]);
  expect(await events()).toBe(1);
  expect(
    info.mock.calls.filter(
      ([message]) =>
        message ===
        "Locked API account reached its /v1 waiting-period allowance",
    ),
  ).toHaveLength(1);
  const list = await AlertCasesRepository.list(
    { kind: AlertKind.API_ACCESS, limit: 50 },
    defaultLocale,
    logger,
    t,
  );
  const shown =
    list.success &&
    list.data.cases.find(({ details }) =>
      details.some(({ value }) => value === user.id.slice(0, 8)),
    );
  expect(shown).toMatchObject({
    subject: "API cap reached by a locked account",
    steps: [{ command: expect.stringContaining(user.id) }],
  });
});

it("counts a partial-allowance refusal with its remaining credits", async () => {
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  await reportLockedCapReached(
    user,
    { ...decision, windowCreditsLeft: 5, allowanceRemaining: 5 },
    logger,
  );
  expect(await events()).toBe(1);
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.API_LOCKED_ALLOWANCE_INSUFFICIENT,
    expect.objectContaining({ windowCreditsLeft: 5, allowanceRemaining: 5 }),
  );
});

it("reports a refund lock once per lock, not as a used-up allowance", async () => {
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const refunded = {
    ...decision,
    unlocksAt: null,
    hold: ApiUnlockHold.AWAITING_CARD_PAYMENT,
    holdSince: new Date("2026-12-18T19:03:00Z"),
  };
  const refusals = (): number =>
    info.mock.calls.filter(
      ([message]) =>
        message === "Locked API account refused after a refund or dispute",
    ).length;
  await Promise.all([
    reportLockedCapReached(user, refunded, logger),
    reportLockedCapReached(user, refunded, logger),
  ]);
  resetApiUnlockCache();
  // A new day is the same lock.
  await reportLockedCapReached(
    user,
    refunded,
    logger,
    new Date(Date.now() + 2 * 86_400_000),
  );
  expect(refusals()).toBe(1);
  expect(info).not.toHaveBeenCalledWith(
    "Locked API account reached its /v1 waiting-period allowance",
    expect.anything(),
  );
  // A new refund after a new card payment is a new lock.
  await reportLockedCapReached(
    user,
    { ...refunded, holdSince: new Date("2026-12-25T10:00:00Z") },
    logger,
  );
  expect(refusals()).toBe(2);
  expect(mails()).toEqual([]);
});
