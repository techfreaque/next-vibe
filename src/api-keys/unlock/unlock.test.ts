/**
 * API unlock rules (card fraud, 2026-12-04): pure decisions for every case,
 * then the real chain on the real DB: payment records -> status -> /v1 gate
 * (402 api_unlock_required at the daily cap) -> ID check upload -> admin
 * decision. Inference runs through a fake runner; review mails go to the
 * test mail sink; mailbox deletion is stubbed.
 */

import { eq, inArray } from "drizzle-orm";
import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "next-vibe/agent/ai-stream/testing/e2e-credit-user";
import { getEnvAvailability } from "next-vibe/agent/env-availability";
import { isUncensoredContent } from "next-vibe/agent/models/uncensored-consent/constants";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";

import { paymentTransactions } from "@/payment/db";
import {
  CheckoutMode,
  PaymentProvider,
  PaymentStatus,
} from "@/payment/enum";

import { V1ChatCompletionsRepository } from "../../v1/chat/completions/repository";
import { scopedTranslation as v1ScopedTranslation } from "../../v1/i18n";
import type { InferenceRunner } from "../../v1/shared/inference";
import { listUserChatModels } from "../../v1/shared/models";
import { mockV1Providers } from "../../v1/test-providers";
import { ApiKeyAuth } from "../auth";
import apiKeysEndpoints from "../definition";
import { resetRateLimit } from "../keys";
import { recordKeySpend } from "../spend";
import { apiUnlockVerifications } from "./db";
import unlockEndpoints from "./definition";
import {
  ApiUnlockSource,
  ApiVerificationDecision,
  ApiVerificationRejectReason,
  ApiVerificationStatus,
  IdDocumentType,
} from "./enum";
import { ApiUnlockRepository, decodeUpload, sniffUpload } from "./repository";
import { scopedTranslation } from "./i18n";
import { type ApiUnlockFacts, decideApiUnlock } from "./rules";
import {
  apiUnlockConfig,
  getApiUnlockStatus,
  resetApiUnlockCache,
} from "./status";

const DAY = 86_400_000;
const NOW = new Date("2026-12-04T12:00:00Z");
const CONFIG = { cardWaitDays: 7, lockedDailyCredits: 200 };

function facts(overrides: Partial<ApiUnlockFacts>): ApiUnlockFacts {
  return {
    isAdmin: false,
    firstCardPaymentAt: null,
    hasCardRefundOrDispute: false,
    latestVerification: null,
    trustedCredits: 0,
    apiSpentTotal: 0,
    apiSpentToday: 0,
    ...overrides,
  };
}

describe("unlock rules", () => {
  it("card, new account: locked until the waiting period ends, daily cap left", () => {
    const first = new Date(NOW.getTime() - 2 * DAY);
    const decision = decideApiUnlock(
      facts({ firstCardPaymentAt: first, apiSpentToday: 50 }),
      CONFIG,
      NOW,
    );
    expect(decision.unlocked).toBe(false);
    if (decision.unlocked) {
      return;
    }
    expect(decision.unlocksAt?.getTime()).toBe(first.getTime() + 7 * DAY);
    expect(decision.dailyCapLeft).toBe(150);
    expect(decision.remainingToday).toBe(150);
  });

  it("card, old account (grandfathered): unlocked by the waiting period", () => {
    expect(
      decideApiUnlock(
        facts({ firstCardPaymentAt: new Date(NOW.getTime() - 30 * DAY) }),
        CONFIG,
        NOW,
      ),
    ).toEqual({ unlocked: true, source: ApiUnlockSource.WAITING_PERIOD });
  });

  it("crypto only or gifted only (no card payment): unlocked at once", () => {
    expect(
      decideApiUnlock(facts({ trustedCredits: 1000 }), CONFIG, NOW),
    ).toEqual({ unlocked: true, source: ApiUnlockSource.NO_CARD_PAYMENT });
  });

  it("card plus crypto/gifted credits: trusted credits stay usable in full", () => {
    const decision = decideApiUnlock(
      facts({
        firstCardPaymentAt: NOW,
        trustedCredits: 1000,
        apiSpentTotal: 300,
        apiSpentToday: 200,
      }),
      CONFIG,
      NOW,
    );
    expect(decision.unlocked).toBe(false);
    if (!decision.unlocked) {
      expect(decision.dailyCapLeft).toBe(0);
      expect(decision.trustedCreditsLeft).toBe(700);
      expect(decision.remainingToday).toBe(700);
    }
  });

  it("approved ID check: unlocked even right after the first card payment", () => {
    expect(
      decideApiUnlock(
        facts({
          firstCardPaymentAt: NOW,
          latestVerification: ApiVerificationStatus.APPROVED,
        }),
        CONFIG,
        NOW,
      ),
    ).toEqual({ unlocked: true, source: ApiUnlockSource.VERIFIED });
  });

  it("rejected ID check: the waiting period no longer unlocks the account", () => {
    const decision = decideApiUnlock(
      facts({
        firstCardPaymentAt: new Date(NOW.getTime() - 30 * DAY),
        latestVerification: ApiVerificationStatus.REJECTED,
      }),
      CONFIG,
      NOW,
    );
    expect(decision.unlocked).toBe(false);
    if (!decision.unlocked) {
      expect(decision.unlocksAt).toBeNull();
    }
  });

  it("refund or dispute on a card payment: only an ID check unlocks", () => {
    const decision = decideApiUnlock(
      facts({
        firstCardPaymentAt: new Date(NOW.getTime() - 30 * DAY),
        hasCardRefundOrDispute: true,
      }),
      CONFIG,
      NOW,
    );
    expect(decision.unlocked).toBe(false);
    if (!decision.unlocked) {
      expect(decision.unlocksAt).toBeNull();
    }
  });

  it("admins are never limited", () => {
    expect(
      decideApiUnlock(facts({ isAdmin: true, firstCardPaymentAt: NOW }), CONFIG, NOW),
    ).toEqual({ unlocked: true, source: ApiUnlockSource.ADMIN });
  });
});

describe("upload checks", () => {
  const png = Buffer.from(
    "89504e470d0a1a0a0000000d4948445200000001000000010806000000",
    "hex",
  );
  it("recognizes files by content, not by name", () => {
    expect(sniffUpload(png, true)?.mime).toBe("image/png");
    expect(sniffUpload(Buffer.from("%PDF-1.7 ..."), true)?.mime).toBe(
      "application/pdf",
    );
    expect(sniffUpload(Buffer.from("%PDF-1.7 ..."), false)).toBeNull();
    expect(sniffUpload(Buffer.from("<html>"), true)).toBeNull();
  });
  it("decodes base64 and data URLs, rejects empty input", () => {
    expect(decodeUpload(png.toString("base64"))?.equals(png)).toBe(true);
    expect(
      decodeUpload(`data:image/png;base64,${png.toString("base64")}`)?.equals(
        png,
      ),
    ).toBe(true);
    expect(decodeUpload("")).toBeNull();
  });
});

const logger = createEndpointLogger(false, defaultLocale);
const { t: v1T } = v1ScopedTranslation.scopedT(defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const errorBody = z.object({
  error: z.object({ code: z.string().nullable(), message: z.string() }),
});
const PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGD4DwABBAEAwS2OUAAAAABJRU5ErkJggg==";

const fakeRunner: InferenceRunner = {
  generate: () =>
    Promise.resolve({
      text: "ok",
      toolCalls: [],
      parts: [{ type: "text", text: "ok" }],
      finishReason: "stop",
      usage: {
        inputTokens: 200,
        outputTokens: 20,
        cachedInputTokens: 0,
        reasoningTokens: 0,
      },
    }),
  async *stream() {
    yield { type: "text", text: "ok" };
    yield {
      type: "finish",
      finishReason: "stop",
      usage: {
        inputTokens: 200,
        outputTokens: 20,
        cachedInputTokens: 0,
        reasoningTokens: 0,
      },
    };
  },
};

async function complete(bearer: string, model: string): Promise<Response> {
  const body = { model, messages: [{ role: "user" as const, content: "hi" }] };
  const request = new Request(
    "http://localhost/api/en-US/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${bearer}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );
  const auth = await ApiKeyAuth.authenticateRequest(
    request,
    defaultLocale,
    logger,
  );
  if (!auth?.success || auth.data.isPublic) {
    throw new Error("key did not authenticate");
  }
  const out = await V1ChatCompletionsRepository.complete({
    data: body,
    user: auth.data,
    locale: defaultLocale,
    logger,
    request,
    t: v1T,
    toolExecutionContext: rootlessToolExecutionContext(),
    runner: fakeRunner,
  });
  return out.response;
}

describe("unlock chain on the real DB", () => {
  let cardNew: E2ECreditUser;
  let cardOld: E2ECreditUser;
  let crypto: E2ECreditUser;
  let rejected: E2ECreditUser;
  let modelId = "";
  const paymentIds: string[] = [];
  let restoreProviders: (() => void) | undefined;

  async function addPayment(
    user: JwtPrivatePayloadType,
    provider: (typeof PaymentProvider)[keyof typeof PaymentProvider],
    createdAt: Date,
  ): Promise<void> {
    const [row] = await db
      .insert(paymentTransactions)
      .values({
        userId: user.id,
        amount: "20.00",
        currency: "USD",
        status: PaymentStatus.SUCCEEDED,
        provider,
        mode: CheckoutMode.PAYMENT,
        createdAt,
        updatedAt: createdAt,
      })
      .returning({ id: paymentTransactions.id });
    if (row) {
      paymentIds.push(row.id);
    }
    resetApiUnlockCache(user.id);
  }

  async function createKey(user: JwtPrivatePayloadType): Promise<{
    id: string;
    key: string;
  }> {
    const res = await sendTestRequest({
      endpoint: apiKeysEndpoints.POST,
      data: { name: "unlock test" },
      user,
      toolExecutionContext: undefined,
    });
    expect(res.success, JSON.stringify(res)).toBe(true);
    return res.success
      ? { id: res.data.id, key: res.data.key }
      : { id: "", key: "" };
  }

  beforeAll(async () => {
    restoreProviders = mockV1Providers({ uncensoredAI: true });
    cardNew = await createE2ECreditUser("api-unlock-card-new", 2000);
    cardOld = await createE2ECreditUser("api-unlock-card-old", 500);
    crypto = await createE2ECreditUser("api-unlock-crypto", 500);
    rejected = await createE2ECreditUser("api-unlock-rejected", 500);
    await addPayment(cardNew.user, PaymentProvider.WHOP, new Date());
    await addPayment(
      cardOld.user,
      PaymentProvider.WHOP,
      new Date(Date.now() - 30 * DAY),
    );
    await addPayment(crypto.user, PaymentProvider.NOWPAYMENTS, new Date());
    await addPayment(rejected.user, PaymentProvider.WHOP, new Date());
    const models = listUserChatModels(cardNew.user, await getEnvAvailability());
    modelId = models.find((m) => !isUncensoredContent(m.content))?.id ?? "";
  }, 90_000);

  afterAll(async () => {
    restoreProviders?.();
    resetRateLimit();
    resetApiUnlockCache();
    if (paymentIds.length > 0) {
      await db
        .delete(paymentTransactions)
        .where(inArray(paymentTransactions.id, paymentIds));
    }
    await cardNew?.remove();
    await cardOld?.remove();
    await crypto?.remove();
    await rejected?.remove();
  }, 90_000);

  it("status: new card buyer is limited, old card buyer and crypto buyer are not", async () => {
    const fresh = await getApiUnlockStatus(cardNew.user);
    expect(fresh.unlocked).toBe(false);
    expect(fresh.source).toBe(ApiUnlockSource.LOCKED);
    expect(fresh.dailyCap).toBe(apiUnlockConfig().lockedDailyCredits);
    expect(fresh.unlocksAt).not.toBeNull();
    expect((await getApiUnlockStatus(cardOld.user)).source).toBe(
      ApiUnlockSource.WAITING_PERIOD,
    );
    expect((await getApiUnlockStatus(crypto.user)).source).toBe(
      ApiUnlockSource.NO_CARD_PAYMENT,
    );
  });

  it("the API keys list carries the unlock status", async () => {
    const list = await sendTestRequest({
      endpoint: apiKeysEndpoints.GET,
      user: cardNew.user,
      toolExecutionContext: undefined,
    });
    expect(list.success).toBe(true);
    if (list.success) {
      expect(list.data.apiUnlock.unlocked).toBe(false);
    }
  });

  it("a locked account answers 402 api_unlock_required at the daily cap, works below it", async () => {
    expect(modelId).not.toBe("");
    const { id, key } = await createKey(cardNew.user);
    expect((await complete(key, modelId)).status).toBe(200);
    await recordKeySpend(id, apiUnlockConfig().lockedDailyCredits, logger);
    const blocked = await complete(key, modelId);
    expect(blocked.status).toBe(402);
    const body = errorBody.parse(await blocked.json());
    expect(body.error.code).toBe("api_unlock_required");
    expect(body.error.message).toContain(
      `http://localhost/${defaultLocale}/user/api-keys`,
    );
  });

  it("ID check: upload, no duplicate while pending, approval unlocks the API", async () => {
    const sent = await sendTestRequest({
      endpoint: unlockEndpoints.POST,
      data: {
        documentType: IdDocumentType.PASSPORT,
        document: PNG_BASE64,
        consent: true,
      },
      user: cardNew.user,
      toolExecutionContext: undefined,
    });
    expect(sent.success, JSON.stringify(sent)).toBe(true);
    if (!sent.success) {
      return;
    }
    expect(sent.data.verificationStatus).toBe(ApiVerificationStatus.PENDING);
    const [stored] = await db
      .select()
      .from(apiUnlockVerifications)
      .where(eq(apiUnlockVerifications.id, sent.data.verificationId));
    // Only the hash and the mail handle are stored, never the image.
    expect(stored?.documentSha256).toMatch(/^[0-9a-f]{64}$/);
    expect(stored?.reviewMailId).toBeTruthy();

    const again = await sendTestRequest({
      endpoint: unlockEndpoints.POST,
      data: {
        documentType: IdDocumentType.PASSPORT,
        document: PNG_BASE64,
        consent: true,
      },
      user: cardNew.user,
      toolExecutionContext: undefined,
    });
    expect(again.success).toBe(false);

    const deleted: string[] = [];
    const decided = await ApiUnlockRepository.decide(
      await resolveTestAdminUser(),
      {
        verificationId: sent.data.verificationId,
        decision: ApiVerificationDecision.APPROVE,
      },
      logger,
      undefined,
      t,
      (messageId) => {
        deleted.push(messageId);
        return Promise.resolve(true);
      },
    );
    expect(decided.success).toBe(true);
    if (decided.success) {
      expect(decided.data.status).toBe(ApiVerificationStatus.APPROVED);
      expect(decided.data.documentDeleted).toBe(true);
    }
    expect(deleted).toEqual([stored?.reviewMailId]);
    const [after] = await db
      .select()
      .from(apiUnlockVerifications)
      .where(eq(apiUnlockVerifications.id, sent.data.verificationId));
    expect(after?.reviewMailId).toBeNull();
    expect(after?.documentDeletedAt).not.toBeNull();

    const status = await getApiUnlockStatus(cardNew.user);
    expect(status.source).toBe(ApiUnlockSource.VERIFIED);
    // The daily cap is spent, but a verified account is not limited.
    const keys = await sendTestRequest({
      endpoint: apiKeysEndpoints.POST,
      data: { name: "after approval" },
      user: cardNew.user,
      toolExecutionContext: undefined,
    });
    expect(keys.success).toBe(true);
    if (keys.success) {
      expect((await complete(keys.data.key, modelId)).status).toBe(200);
    }
  });

  it("an already unlocked account cannot send an ID check", async () => {
    const res = await sendTestRequest({
      endpoint: unlockEndpoints.POST,
      data: {
        documentType: IdDocumentType.ID_CARD,
        document: PNG_BASE64,
        consent: true,
      },
      user: cardOld.user,
      toolExecutionContext: undefined,
    });
    expect(res.success).toBe(false);
  });

  it("a rejection keeps the account limited, without automatic unlock", async () => {
    const sent = await sendTestRequest({
      endpoint: unlockEndpoints.POST,
      data: {
        documentType: IdDocumentType.DRIVING_LICENCE,
        document: PNG_BASE64,
        consent: true,
      },
      user: rejected.user,
      toolExecutionContext: undefined,
    });
    expect(sent.success, JSON.stringify(sent)).toBe(true);
    if (!sent.success) {
      return;
    }
    const noReason = await ApiUnlockRepository.decide(
      await resolveTestAdminUser(),
      {
        verificationId: sent.data.verificationId,
        decision: ApiVerificationDecision.REJECT,
      },
      logger,
      undefined,
      t,
      () => Promise.resolve(true),
    );
    expect(noReason.success).toBe(false);
    const decided = await ApiUnlockRepository.decide(
      await resolveTestAdminUser(),
      {
        verificationId: sent.data.verificationId,
        decision: ApiVerificationDecision.REJECT,
        rejectReason: ApiVerificationRejectReason.NAME_MISMATCH,
      },
      logger,
      undefined,
      t,
      () => Promise.resolve(true),
    );
    expect(decided.success).toBe(true);
    const status = await getApiUnlockStatus(rejected.user);
    expect(status.unlocked).toBe(false);
    expect(status.unlocksAt).toBeNull();
    expect(status.verification?.rejectReason).toBe(
      ApiVerificationRejectReason.NAME_MISMATCH,
    );
    // Deciding twice is refused.
    const twice = await ApiUnlockRepository.decide(
      await resolveTestAdminUser(),
      {
        verificationId: sent.data.verificationId,
        decision: ApiVerificationDecision.APPROVE,
      },
      logger,
      undefined,
      t,
      () => Promise.resolve(true),
    );
    expect(twice.success).toBe(false);
  });
});
