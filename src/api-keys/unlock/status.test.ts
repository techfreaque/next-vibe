import { afterEach, beforeEach, expect, it, mock, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { users } from "next-vibe/identity/user/db";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";

import { EmailSendingRepository } from "@/messenger/providers/email/smtp-client/email-sending/repository";

import { API_UNLOCK_ALERT_RECIPIENTS } from "./constants";
import { ApiUnlockHold, ApiUnlockSource } from "./enum";
import { scopedTranslation } from "./i18n";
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
const accepted = {
  result: {
    messageId: "fixture-message",
    accountId: "fixture-account",
    accountName: "Fixture mail",
    accepted: [...API_UNLOCK_ALERT_RECIPIENTS],
    rejected: [],
    response: "250 accepted",
  },
};

beforeEach(async () => {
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
  resetApiUnlockCache();
  await db.delete(users).where(eq(users.id, user.id));
});

it("records an exhausted API cap at info after SMTP accepts the ops alert", async () => {
  const send = spyOn(EmailSendingRepository, "sendEmail").mockResolvedValue(
    success(accepted),
  );
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);

  const now = new Date("2026-12-10T00:00:00Z");
  await Promise.all([
    reportLockedCapReached(user, decision, logger, now),
    reportLockedCapReached(user, decision, logger, now),
  ]);
  resetApiUnlockCache();
  await reportLockedCapReached(user, decision, logger, now);

  expect(send).toHaveBeenCalledTimes(API_UNLOCK_ALERT_RECIPIENTS.length);
  expect(info).toHaveBeenCalledWith(
    "Locked API account reached its /v1 waiting-period allowance",
    expect.objectContaining({ windowCreditsLeft: 0, allowanceRemaining: 0 }),
  );
  expect(warn).not.toHaveBeenCalled();

  await reportLockedCapReached(
    user,
    decision,
    logger,
    new Date("2026-12-11T00:00:00Z"),
  );
  expect(send).toHaveBeenCalledTimes(API_UNLOCK_ALERT_RECIPIENTS.length * 2);
});

it("counts a delivered partial-allowance refusal at info with its remaining credits", async () => {
  const send = spyOn(EmailSendingRepository, "sendEmail").mockResolvedValue(
    success(accepted),
  );
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);

  await reportLockedCapReached(
    user,
    { ...decision, windowCreditsLeft: 5, allowanceRemaining: 5 },
    logger,
  );

  expect(send.mock.calls.map(([mail]) => mail.toEmail)).toEqual([
    ...API_UNLOCK_ALERT_RECIPIENTS,
  ]);
  expect(send).toHaveBeenCalledTimes(2);
  expect(send.mock.calls[0]?.[0].text).toContain(`${t("lockedOpsMail.allowance")}: 5`);
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.API_LOCKED_ALLOWANCE_INSUFFICIENT,
    expect.objectContaining({ windowCreditsLeft: 5, allowanceRemaining: 5 }),
  );
  expect(warn).not.toHaveBeenCalled();
});

it("keeps failed API cap alert delivery at error level", async () => {
  spyOn(EmailSendingRepository, "sendEmail").mockResolvedValue(
    fail({
      message: t("errors.server.title"),
      errorType: ErrorResponseTypes.EMAIL_ERROR,
    }),
  );
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);

  await reportLockedCapReached(user, decision, logger);

  expect(error).toHaveBeenCalledWith(
    "Locked API cap alert mail failed",
    expect.objectContaining({ allowanceRemaining: 0 }),
  );
  expect(info).not.toHaveBeenCalled();
});

it("reports a refund lock once per lock, not as a used-up allowance", async () => {
  const send = spyOn(EmailSendingRepository, "sendEmail").mockResolvedValue(
    success(accepted),
  );
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const refunded = {
    ...decision,
    unlocksAt: null,
    hold: ApiUnlockHold.AWAITING_CARD_PAYMENT,
    holdSince: new Date("2026-12-18T19:03:00Z"),
  };

  await Promise.all([
    reportLockedCapReached(user, refunded, logger),
    reportLockedCapReached(user, refunded, logger),
  ]);
  // A fresh cache and a new day do not erase the existing lock claim.
  resetApiUnlockCache();
  await reportLockedCapReached(
    user,
    refunded,
    logger,
    new Date("2026-12-20T12:00:00Z"),
  );

  expect(send).toHaveBeenCalledTimes(API_UNLOCK_ALERT_RECIPIENTS.length);
  const mail = send.mock.calls[0]?.[0];
  expect(mail?.subject).toStartWith("API locked after a refund or dispute");
  expect(mail?.text).not.toContain("used up");
  expect(info).toHaveBeenCalledWith(
    "Locked API account refused after a refund or dispute",
    expect.objectContaining({ lockedSince: "2026-12-18T19:03:00.000Z" }),
  );
  expect(info).not.toHaveBeenCalledWith(
    "Locked API account reached its /v1 waiting-period allowance",
    expect.anything(),
  );

  // A new refund after a new card payment is a new lock: one more alert.
  await reportLockedCapReached(
    user,
    { ...refunded, holdSince: new Date("2026-12-25T10:00:00Z") },
    logger,
  );
  expect(send).toHaveBeenCalledTimes(API_UNLOCK_ALERT_RECIPIENTS.length * 2);
});
