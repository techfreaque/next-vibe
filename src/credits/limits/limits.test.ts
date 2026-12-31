/**
 * Limits per day, week and month on the real ledger: which one applies, which
 * one stops, that calls arriving together cannot pass it, and the request for
 * a higher one. Runs on PostgreSQL.
 */
import "next-vibe/tooling/testing/env";

import { render } from "@react-email/render";
import { mock } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { ChatModelId } from "next-vibe/agent/ai-stream/models";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { userRoles } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { EmailSendingRepository } from "@/messenger/providers/email/smtp-client/email-sending/repository";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { creditHolds, creditTransactions, creditWallets } from "../db";
import { CreditTransactionType } from "../enum";
import { scopedTranslation as creditsTranslation } from "../i18n";
import { CreditRepository } from "../repository";
import { creditLimitRequests, creditLimits } from "./db";
import { LimitMode, LimitRequestStatus, LimitSource, LimitWindow } from "./enum";
import { scopedTranslation } from "./i18n";
import { limitRefusal, readLimits } from "./policy";
import { CreditLimitsRepository } from "./repository";
import type { LimitSettings } from "./settings";

const logger = createEndpointLogger(false, defaultLocale);
const creditsT = creditsTranslation.scopedT(defaultLocale).t;
const { t } = scopedTranslation.scopedT(defaultLocale);
const model = ChatModelId.GPT_5_MINI;
const stamp = Date.now();
const mails = vi
  .spyOn(EmailSendingRepository, "sendEmail")
  .mockImplementation(async () =>
    success({
      result: {
        messageId: "test",
        accountId: "test",
        accountName: "test",
        accepted: [],
        rejected: [],
        response: "",
      },
    }),
  );

/** What a person reads in the mail that went to this address. */
async function mailTo(email: string): Promise<string> {
  const mail = mails.mock.calls
    .map(([sent]) => sent)
    .find(({ toEmail }) => toEmail === email);
  return mail ? `${mail.subject} ${await render(mail.jsx)}` : "";
}

let member: TestUser;
let admin: TestUser;

async function person(name: string): Promise<TestUser> {
  const created = await createTestUser(`limits-${name}-${stamp}@example.com`);
  if (!created.success) {
    return expect.unreachable("test user");
  }
  return created.data;
}

/**
 * What holds for the whole installation, only inside this test. The shared
 * rows stay as they are: the database belongs to the running dev server.
 */
const untouched: LimitSettings = {
  mode: LimitMode.ASK,
  savedTimeZone: null,
  timeZone: "UTC",
  defaults: { day: null, week: null, month: null },
  locked: false,
};
let settings = untouched;
mock.module("./settings", () => ({
  readLimitMode: async (): Promise<LimitSettings["mode"]> => settings.mode,
  readLimitSettings: async (): Promise<LimitSettings> => settings,
}));

function setDefaults(defaults: Partial<LimitSettings["defaults"]>): void {
  settings = {
    ...settings,
    defaults: { ...settings.defaults, ...defaults },
  };
}

const setOwn = (
  data: Parameters<typeof CreditLimitsRepository.changeUserLimits>[1],
): ReturnType<typeof CreditLimitsRepository.changeUserLimits> =>
  CreditLimitsRepository.changeUserLimits(
    member.user.id,
    data,
    admin.user,
    logger,
    t,
  );

/** Usage on the ledger, at a moment of choice. */
async function used(amount: number, createdAt = new Date()): Promise<void> {
  const pool = await CreditRepository.getUserPool(
    member.user.id,
    logger,
    creditsT,
    defaultLocale,
  );
  expect(pool.success).toBe(true);
  const [wallet] = await db
    .select({ id: creditWallets.id })
    .from(creditWallets)
    .where(eq(creditWallets.userId, member.user.id));
  await db.insert(creditTransactions).values({
    walletId: wallet?.id ?? expect.unreachable("wallet"),
    spendingUserId: member.user.id,
    amount: -amount,
    balanceAfter: 0,
    type: CreditTransactionType.USAGE,
    createdAt,
  });
}

const reserve = (
  amount: number,
  who: TestUser = member,
): ReturnType<typeof CreditRepository.reserveModelRequest> =>
  CreditRepository.reserveModelRequest(
    {
      user: who.user,
      apiProvider: undefined,
      model,
      desired: amount,
      minimum: amount,
    },
    logger,
    creditsT,
    defaultLocale,
  );

const debit = (
  amount: number,
  holds: string[] = [],
): ReturnType<typeof CreditRepository.deductCreditsForModelUsage> =>
  CreditRepository.deductCreditsForModelUsage(
    member.user,
    amount,
    model,
    logger,
    creditsT,
    defaultLocale,
    undefined,
    undefined,
    undefined,
    undefined,
    holds,
  );

const refusal = (needed = 1): ReturnType<typeof limitRefusal> =>
  limitRefusal(member.user.id, needed, defaultLocale);

beforeAll(async () => {
  member = await person("member");
  admin = await person("admin");
  await db
    .insert(userRoles)
    .values({ userId: admin.user.id, role: UserPermissionRole.ADMIN })
    .onConflictDoNothing();
});

beforeEach(() => {
  mails.mockClear();
  settings = untouched;
});

afterEach(async () => {
  // Only what this test person left. Everything else is somebody's data.
  await db
    .delete(creditHolds)
    .where(eq(creditHolds.spendingUserId, member.user.id));
  await db
    .delete(creditLimitRequests)
    .where(eq(creditLimitRequests.userId, member.user.id));
  await db.delete(creditLimits).where(eq(creditLimits.userId, member.user.id));
  await db
    .delete(creditTransactions)
    .where(eq(creditTransactions.spendingUserId, member.user.id));
});

afterAll(async () => {
  mails.mockRestore();
  await deleteTestUser(member.user.id);
  await deleteTestUser(admin.user.id);
});

describe("which limit applies", () => {
  it("falls back to the default of each period on its own", async () => {
    setDefaults({ day: 10, week: 50, month: null });
    await setOwn({ week: 80, monthSource: LimitSource.OWN, month: 200 });
    const limits = await readLimits(
      member.user.id,
      new Date(),
      settings,
    );
    expect(
      limits.map(({ window, source, amount }) => [window, source, amount]),
    ).toEqual([
      [LimitWindow.DAY, LimitSource.DEFAULT, 10],
      [LimitWindow.WEEK, LimitSource.OWN, 80],
      [LimitWindow.MONTH, LimitSource.OWN, 200],
    ]);
  });

  it("knows 'no limit' for one period of one person", async () => {
    setDefaults({ day: 10, week: 50 });
    await used(20);
    expect((await refusal())?.message).toContain("daily limit of 10");
    await setOwn({ daySource: LimitSource.NONE });
    expect(await refusal()).toBeNull();
    // Back to the default takes the person's value away again.
    await setOwn({ daySource: LimitSource.DEFAULT });
    expect((await refusal())?.message).toContain("daily limit of 10");
  });

  it("limits nobody without a limit", async () => {
    await used(5000);
    expect(await refusal(1000)).toBeNull();
  });
});

describe("the first limit reached stops", () => {
  it("names the period, the reset and the way to ask", async () => {
    settings = { ...settings, timeZone: "Europe/Berlin" };
    setDefaults({ day: 100, week: 30 });
    await used(30);
    const stopped = await refusal();
    expect(stopped).toMatchObject({
      success: false,
      errorType: { errorCode: 402, errorKey: "errorTypes.spend_limit_reached" },
    });
    expect(stopped?.message).toContain("weekly limit of 30 credits is used up");
    expect(stopped?.message).toContain("00:00 (Europe/Berlin)");
    expect(stopped?.message).toContain("/user/limits");
  });

  it("names the one that starts again last when several are used up", async () => {
    setDefaults({ day: 10, week: 1000, month: 10 });
    await used(10);
    expect((await refusal())?.message).toContain("monthly limit of 10");
  });

  it("says what is missing when the rest is too small", async () => {
    setDefaults({ day: 10 });
    await used(8);
    expect(await refusal(2)).toBeNull();
    expect((await refusal(3))?.message).toContain(
      "needs at least 3 credits. Your daily limit of 10 credits has 2 left",
    );
  });

  it("counts only the running period", async () => {
    setDefaults({ day: 10 });
    await used(10, new Date(Date.now() - 49 * 3_600_000));
    expect(await refusal(10)).toBeNull();
  });

  it("sends people to an administrator where credits are sold", async () => {
    settings = { ...settings, mode: LimitMode.BUY };
    setDefaults({ day: 10 });
    await used(10);
    const stopped = await refusal();
    expect(stopped?.message).toContain("An administrator can raise your limit.");
    expect(stopped?.message).not.toContain("/user/limits");
  });
});

describe("spending", () => {
  it("lets no parallel calls pass the limit together", async () => {
    setDefaults({ day: 10 });
    const answers = await Promise.all(
      Array.from({ length: 8 }, () => reserve(4)),
    );
    expect(answers.filter(({ success: ok }) => ok)).toHaveLength(2);
    for (const answer of answers) {
      if (!answer.success) {
        expect(answer.errorType.errorKey).toBe(
          "errorTypes.spend_limit_reached",
        );
      }
    }
  });

  it("charges a running answer in full and refuses the next one", async () => {
    setDefaults({ day: 10 });
    const grant = await reserve(6);
    if (!grant.success || !grant.data.holdId) {
      return expect.unreachable("the first answer starts");
    }
    // The administrator lowers the limit while the answer runs.
    await setOwn({ day: 3 });
    expect(await debit(9, [grant.data.holdId])).toMatchObject({
      success: true,
      data: { deducted: 9 },
    });
    expect(await reserve(1)).toMatchObject({
      success: false,
      errorType: { errorKey: "errorTypes.spend_limit_reached" },
    });
  });

  it("needs no wallet balance and leaves the wallets alone", async () => {
    const walletsBefore = await db
      .select({ id: creditWallets.id, balance: creditWallets.balance })
      .from(creditWallets)
      .where(eq(creditWallets.userId, member.user.id));
    expect(await reserve(5000)).toMatchObject({ success: true });
    expect(await debit(5000)).toMatchObject({
      success: true,
      data: { deducted: 5000 },
    });
    expect(
      await db
        .select({ id: creditWallets.id, balance: creditWallets.balance })
        .from(creditWallets)
        .where(
          inArray(
            creditWallets.id,
            walletsBefore.map(({ id }) => id),
          ),
        ),
    ).toEqual(walletsBefore);
  });

  it("shows the rest of the tightest limit as the balance", async () => {
    setDefaults({ day: 100, month: 120 });
    await used(40);
    const shown = await CreditRepository.getCreditBalanceForUser(
      member.user,
      defaultLocale,
      logger,
      creditsT,
    );
    expect(shown).toMatchObject({
      success: true,
      data: { total: 60, capacity: 100, free: 0 },
    });
  });
});

describe("asking for more", () => {
  const ask = (
    amount: number,
    window: (typeof LimitWindow)["DAY" | "WEEK" | "MONTH"] = LimitWindow.DAY,
  ): ReturnType<typeof CreditLimitsRepository.requestLimit> =>
    CreditLimitsRepository.requestLimit(
      { window, amount, reason: "A report for the council" },
      member.user,
      logger,
      defaultLocale,
      t,
    );

  it("mails every administrator the person, the usage and the link", async () => {
    setDefaults({ day: 10, week: 40 });
    await used(7);
    expect(await ask(50)).toMatchObject({
      success: true,
      data: { request: { amount: 50, status: LimitRequestStatus.OPEN } },
    });
    const sent = await mailTo(admin.email);
    expect(sent).toContain("A report for the council");
    expect(sent).toContain(member.user.id);
    expect(sent).toContain("user-credit-limits");
  });

  it("keeps one open request per person, also for two at once", async () => {
    setDefaults({ day: 10 });
    const both = await Promise.all([ask(20), ask(30)]);
    expect(both.filter(({ success: ok }) => ok)).toHaveLength(1);
    expect(both.find(({ success: ok }) => !ok)).toMatchObject({
      errorType: { errorCode: 409 },
    });
  });

  it("refuses less than the current limit and a period without one", async () => {
    setDefaults({ day: 10 });
    expect((await ask(10)).success).toBe(false);
    expect((await ask(500, LimitWindow.MONTH)).success).toBe(false);
  });

  it("sets the limit and tells the person when an administrator agrees", async () => {
    setDefaults({ day: 10 });
    await used(10);
    const asked = await ask(50);
    if (!asked.success) {
      return expect.unreachable("request");
    }
    mails.mockClear();
    const decided = await setOwn({
      day: 40,
      requestId: asked.data.request.id,
      decision: LimitRequestStatus.APPROVED,
      note: "Good luck",
    });
    expect(decided).toMatchObject({ success: true, data: { request: null } });
    expect(await refusal(30)).toBeNull();
    expect(mails).toHaveBeenCalledTimes(1);
    const sent = await mailTo(member.email);
    expect(sent).toContain("Good luck");
    expect(sent).toContain("40 credits");
    // A second administrator decides too late: nothing changes, no second mail.
    const late = await setOwn({
      day: 5,
      requestId: asked.data.request.id,
      decision: LimitRequestStatus.APPROVED,
    });
    expect(late.success).toBe(false);
    expect(mails).toHaveBeenCalledTimes(1);
    expect(await refusal(30)).toBeNull();
  });

  it("changes nothing when an administrator declines, and allows a new request", async () => {
    setDefaults({ day: 10 });
    const asked = await ask(50);
    if (!asked.success) {
      return expect.unreachable("request");
    }
    mails.mockClear();
    expect(
      await setOwn({
        requestId: asked.data.request.id,
        decision: LimitRequestStatus.DECLINED,
      }),
    ).toMatchObject({ success: true });
    expect(mails).toHaveBeenCalledTimes(1);
    const mine = await CreditLimitsRepository.getMine(member.user);
    expect(mine).toMatchObject({
      data: {
        mode: LimitMode.ASK,
        limits: [{ amount: 10 }, { amount: null }, { amount: null }],
        request: { status: LimitRequestStatus.DECLINED },
      },
    });
    expect((await ask(60)).success).toBe(true);
  });

  it("offers no request where credits are sold", async () => {
    settings = { ...settings, mode: LimitMode.BUY };
    setDefaults({ day: 10 });
    expect(await ask(50)).toMatchObject({
      success: false,
      errorType: { errorCode: 403 },
    });
  });
});
