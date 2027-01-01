/**
 * Canceled first, asked after: what the page and the link in the mail may
 * save and see, and what the operators hear.
 */

import { eq } from "drizzle-orm";
import { success } from "next-vibe/core/route/response.schema";
import { drainBackgroundWork } from "next-vibe/core/utils/background-work";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { chatMessages, chatThreads } from "next-vibe/agent/chat/db";
import { ChatMessageRole } from "next-vibe/agent/chat/enum";
import { ChatModelId } from "next-vibe/agent/ai-stream/models";
import { envAvailability } from "next-vibe/agent/availability/env-availability";
import { ImageGenModelId } from "next-vibe/agent/media/image-generation/models";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import {
  creditTransactions,
  creditWallets,
  type UsageRequestType,
} from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { EmailSendingRepository } from "@/messenger/providers/email/smtp-client/email-sending/repository";
import { PaymentProvider } from "@/payment/enum";
import { WhopProvider } from "@/payment/providers/whop/repository";
import { ProductIds } from "@/products/repository-client";
import {
  CANCELLATION_ALERT_RECIPIENTS,
  cancellationAlertConfig,
} from "@/subscription/cancellation";
import { subscriptions } from "@/subscription/db";
import {
  BillingInterval,
  CancellationReason,
  SubscriptionPlan,
  SubscriptionStatus,
} from "@/subscription/enum";
import { SubscriptionRepository } from "@/subscription/repository";

import { subscriptionCancellations } from "./db";
import { cancellationToken } from "./link";
import { ANSWER_TIME_MS, CancellationReportRepository } from "./report/repository";
import { CancellationAnswerRepository } from "./repository";

const logger = createEndpointLogger(false, "en-US");
const LOCALE = "en-US";

// Without a key of a provider there is no cheaper model to name.
const { openRouter } = envAvailability;
beforeAll(() => {
  envAvailability.openRouter = true;
});
afterAll(() => {
  envAvailability.openRouter = openRouter;
});

const guest: JwtPayloadType = {
  leadId: crypto.randomUUID(),
  isPublic: true,
  roles: [UserPermissionRole.PUBLIC],
};

function customer(id: string): JwtPayloadType {
  return {
    id,
    leadId: crypto.randomUUID(),
    isPublic: false,
    roles: [UserPermissionRole.CUSTOMER],
  };
}

function stubMail(): ReturnType<typeof vi.spyOn> {
  vi.spyOn(cancellationAlertConfig, "mailEnabled").mockReturnValue(true);
  vi.spyOn(WhopProvider.prototype, "cancelSubscription").mockResolvedValue(
    success(),
  );
  return vi.spyOn(EmailSendingRepository, "sendEmail").mockResolvedValue(
    success({
      result: {
        success: true,
        messageId: "answer-fixture",
        accountId: crypto.randomUUID(),
        accountName: "fixture",
        accepted: [],
        rejected: [],
        response: "250 OK",
      },
    }),
  );
}

/** A customer who canceled a running Whop plan a moment ago. */
async function withCanceled(
  run: (given: {
    userId: string;
    subscriptionId: string;
    id: string;
  }) => Promise<void>,
): Promise<void> {
  await pgliteReady;
  const created = await createTestUser(
    `cancel-answer-${crypto.randomUUID()}@example.test`,
  );
  if (!created.success) {
    throw new Error(created.message);
  }
  const userId = created.data.user.id;
  try {
    const [plan] = await db
      .insert(subscriptions)
      .values({
        userId,
        planId: SubscriptionPlan.PLUS,
        billingInterval: BillingInterval.MONTHLY,
        productId: ProductIds.SUBSCRIPTION_PLUS,
        status: SubscriptionStatus.ACTIVE,
        provider: PaymentProvider.WHOP,
        providerSubscriptionId: `mem_${crypto.randomUUID()}`,
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 20 * 86_400_000),
      })
      .returning({ id: subscriptions.id });
    const result = await SubscriptionRepository.cancelSubscription(
      { cancelAtPeriodEnd: true },
      userId,
      logger,
      LOCALE,
    );
    expect(result.success).toBe(true);
    expect(await drainBackgroundWork(10_000)).toBe(true);
    const rows = await db
      .select()
      .from(subscriptionCancellations)
      .where(eq(subscriptionCancellations.userId, userId));
    expect(rows).toHaveLength(1);
    const [row] = rows;
    if (!plan || !row) {
      throw new Error("no cancellation");
    }
    await run({ userId, subscriptionId: plan.id, id: row.id });
  } finally {
    await db.delete(subscriptions).where(eq(subscriptions.userId, userId));
    await deleteTestUser(userId);
  }
}

async function rowOf(
  id: string,
): Promise<typeof subscriptionCancellations.$inferSelect> {
  const [row] = await db
    .select()
    .from(subscriptionCancellations)
    .where(eq(subscriptionCancellations.id, id));
  if (!row) {
    throw new Error("cancellation missing");
  }
  return row;
}

/** Runs the report as if the time to answer had passed since now. */
async function report(): Promise<void> {
  const result = await CancellationReportRepository.run(
    logger,
    new Date(Date.now() + ANSWER_TIME_MS + 60_000),
  );
  expect(result.success).toBe(true);
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("the answer to a cancellation", () => {
  it("asks the customer in the one confirmation mail, each reason a signed link", async () => {
    const mail = stubMail();
    await withCanceled(async ({ id }) => {
      expect(mail).toHaveBeenCalledTimes(1);
      const sent = JSON.stringify(mail.mock.calls[0]);
      expect(sent).toContain(`token=${cancellationToken(id)}`);
      expect(sent).toContain("reason=tooExpensive");
    });
  });

  it("saves each tap, and a tap taken back", async () => {
    stubMail();
    await withCanceled(async ({ userId, id, subscriptionId }) => {
      const tap = async (
        reasons: Parameters<typeof CancellationAnswerRepository.save>[0]["reasons"],
      ): Promise<void> => {
        const saved = await CancellationAnswerRepository.save(
          { reasons },
          customer(userId),
          logger,
          LOCALE,
        );
        expect(saved.success).toBe(true);
      };
      await tap([CancellationReason.OTHER]);
      await tap([CancellationReason.OTHER, CancellationReason.PRIVACY]);
      const row = await rowOf(id);
      expect(row.reasons).toEqual([
        CancellationReason.OTHER,
        CancellationReason.PRIVACY,
      ]);
      expect(row.answeredVia).toBe("page");
      const [plan] = await db
        .select({ reason: subscriptions.cancellationReason })
        .from(subscriptions)
        .where(eq(subscriptions.id, subscriptionId));
      expect(plan?.reason).toBe(CancellationReason.PRIVACY);
      await tap([]);
      expect((await rowOf(id)).reasons).toEqual([]);
    });
  });

  it("the mail link works without an account and shows nothing of it", async () => {
    stubMail();
    await withCanceled(async ({ userId, id }) => {
      const [thread] = await db
        .insert(chatThreads)
        .values({
          userId,
          title: "A private title",
          rootFolderId: DefaultFolderId.PRIVATE,
        })
        .returning({ id: chatThreads.id });
      if (!thread) {
        throw new Error("thread missing");
      }
      await db.insert(chatMessages).values({
        threadId: thread.id,
        role: ChatMessageRole.ASSISTANT,
        content: "x",
        isAI: true,
        model: ChatModelId.KIMI_K3_1_PRO_UNCENSORED,
      });
      const answer = {
        reasons: [CancellationReason.REFUSED],
        followUpChoices: [ChatModelId.KIMI_K3_1_PRO_UNCENSORED],
        followUpText: "private words",
        threadId: thread.id,
      };
      await CancellationAnswerRepository.save(
        answer,
        customer(userId),
        logger,
        LOCALE,
      );
      const own = await CancellationAnswerRepository.read(
        {},
        customer(userId),
        logger,
        LOCALE,
      );
      expect(own.success && own.data.cancellation.models[0]?.chats).toEqual([
        { id: thread.id, title: "A private title" },
      ]);

      const link = { id, token: cancellationToken(id) };
      const seen = await CancellationAnswerRepository.read(
        link,
        guest,
        logger,
        LOCALE,
      );
      expect(seen.success).toBe(true);
      const text = JSON.stringify(seen);
      expect(text).not.toContain("private");
      expect(text).not.toContain(thread.id);
      expect(text).not.toContain(ChatModelId.KIMI_K3_1_PRO_UNCENSORED);
      // A tap there keeps the words it cannot see.
      await CancellationAnswerRepository.save(
        {
          ...link,
          reasons: [CancellationReason.REFUSED],
          followUpChoices: [],
        },
        guest,
        logger,
        LOCALE,
      );
      const row = await rowOf(id);
      expect(row.followUpText).toBe("private words");
      expect(row.followUpChoices).toEqual([
        { value: ChatModelId.KIMI_K3_1_PRO_UNCENSORED },
      ]);
      expect(row.answeredVia).toBe("mail");
    });
  });

  it("shows what an answer cost this customer, dearest first, and keeps it", async () => {
    const mail = stubMail();
    await withCanceled(async ({ userId, id }) => {
      const [wallet] = await db
        .select({ id: creditWallets.id })
        .from(creditWallets)
        .where(eq(creditWallets.userId, userId));
      if (!wallet) {
        throw new Error("wallet missing");
      }
      const charge = (
        modelId: ChatModelId | ImageGenModelId,
        credits: number,
        messageId: string,
        requestType?: UsageRequestType,
      ): typeof creditTransactions.$inferInsert => ({
        walletId: wallet.id,
        amount: -credits,
        balanceAfter: 0,
        type: CreditTransactionType.USAGE,
        modelId,
        metadata: {
          cost: credits,
          messageId,
          ...(requestType && { requestType }),
        },
      });
      const kimi = ChatModelId.KIMI_K3_1_PRO_UNCENSORED;
      await db.insert(creditTransactions).values([
        charge(ChatModelId.GLM_5_3_UNCENSORED, 2, "a"),
        // Two wallets shared one answer, and compacting is no answer.
        charge(kimi, 10, "b"),
        charge(kimi, 20, "b"),
        charge(kimi, 8, "c"),
        charge(kimi, 4, "d", "compacting"),
        charge(ImageGenModelId.CHROMA, 2, "e"),
      ]);
      const read = await CancellationAnswerRepository.read(
        {},
        customer(userId),
        logger,
        LOCALE,
      );
      const spent = read.success ? read.data.cancellation.spent : null;
      expect(
        spent?.models.map((model) => [model.id, model.creditsPerAnswer]),
      ).toEqual([
        [kimi, 21],
        [ChatModelId.GLM_5_3_UNCENSORED, 2],
      ]);
      expect([spent?.pictures, spent?.videos]).toEqual([true, false]);
      // In their own numbers, not in the ones of a usual answer.
      const tip = spent?.models[0]?.cheaper;
      expect(tip?.credits).toBeGreaterThan(0.1 * 21);
      expect(tip?.credits).toBeLessThan(0.6 * 21);
      expect(tip?.name).not.toBe(spent?.models[1]?.name);
      await CancellationAnswerRepository.save(
        {
          reasons: [CancellationReason.TOO_EXPENSIVE],
          followUpChoices: [kimi, "plan"],
        },
        customer(userId),
        logger,
        LOCALE,
      );
      expect((await rowOf(id)).followUpChoices).toEqual([
        { value: kimi, credits: 21 },
        { value: "plan" },
      ]);
      mail.mockClear();
      await report();
      expect(JSON.stringify(mail.mock.calls[0])).toContain(
        "~21 credits per answer",
      );
    });
  });

  it("nobody else reaches it: no sign-in, wrong token, foreign account, foreign chat", async () => {
    stubMail();
    await withCanceled(async ({ id }) => {
      for (const [request, user] of [
        [{}, guest],
        [{ id }, guest],
        [{ id, token: "0".repeat(64) }, guest],
        [{ id, token: cancellationToken(crypto.randomUUID()) }, guest],
        [{ id }, customer(crypto.randomUUID())],
      ] as const) {
        const read = await CancellationAnswerRepository.read(
          request,
          user,
          logger,
          LOCALE,
        );
        expect(read.success).toBe(false);
        const saved = await CancellationAnswerRepository.save(
          { ...request, reasons: [CancellationReason.OTHER] },
          user,
          logger,
          LOCALE,
        );
        expect(saved.success).toBe(false);
      }
      expect((await rowOf(id)).reasons).toEqual([]);
    });
  });

  it("the operators hear once with the answer, and again when there is more", async () => {
    const mail = stubMail();
    await withCanceled(async ({ userId }) => {
      mail.mockClear();
      const save = async (words: string): Promise<void> => {
        await CancellationAnswerRepository.save(
          {
            reasons: [CancellationReason.TECHNICAL_ISSUES],
            followUpText: words,
          },
          customer(userId),
          logger,
          LOCALE,
        );
      };
      await save("too slow");
      await CancellationReportRepository.run(logger);
      expect(mail).not.toHaveBeenCalled();
      await report();
      await report();
      const inboxes = CANCELLATION_ALERT_RECIPIENTS.length;
      expect(mail).toHaveBeenCalledTimes(inboxes);
      expect(JSON.stringify(mail.mock.calls[0])).toContain("churn fault");
      // The same tap again is no news.
      await save("too slow");
      await report();
      expect(mail).toHaveBeenCalledTimes(inboxes);
      await save("too slow, 10 minutes");
      await report();
      expect(mail).toHaveBeenCalledTimes(2 * inboxes);
    });
  });

  it("a plan kept after all is no cancellation", async () => {
    const mail = stubMail();
    await withCanceled(async ({ userId, subscriptionId }) => {
      mail.mockClear();
      await CancellationAnswerRepository.close({ subscriptionId });
      await report();
      expect(mail).not.toHaveBeenCalled();
      const read = await CancellationAnswerRepository.read(
        {},
        customer(userId),
        logger,
        LOCALE,
      );
      expect(read.success).toBe(false);
    });
  });
});
