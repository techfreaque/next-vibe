/**
 * Embedding auto-embed unit tests
 *
 * Tests:
 * - computeEmbeddingHash produces consistent SHA-256 hashes
 * - Same content produces same hash (skip signal)
 * - Different content produces different hash (re-embed signal)
 * - Path change alone produces different hash (move invalidation)
 * - queueEmbedding fires non-blocking (setTimeout 0)
 *
 * Note: embedNode itself is async and calls DB + API - those paths are covered
 * by integration tests (cortex-ai.test.ts). Here we test the hash math and
 * the public surface (computeEmbeddingHash) which is the skip gate.
 */

import { describe, expect, it, vi } from "vitest";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CreditRepository } from "@/credits/repository";

import { ApiProvider } from "../../models/models";
import { CORTEX_CREDIT_FEATURE, CortexCreditFeature } from "../enum";
import * as embeddingService from "./service";
import {
  computeEmbeddingHash,
  EMBEDDING_MODEL,
  embeddingCreditsForCost,
  MIN_EMBEDDING_CREDITS,
} from "./service";

// ── Hash determinism ──────────────────────────────────────────────────────────

describe("computeEmbeddingHash", () => {
  it("is deterministic - same input produces same hash", () => {
    const h1 = computeEmbeddingHash("/memories/identity/name.md", "Max");
    const h2 = computeEmbeddingHash("/memories/identity/name.md", "Max");
    expect(h1).toBe(h2);
  });

  it("produces a 64-char hex string (SHA-256)", () => {
    const hash = computeEmbeddingHash("/some/path.md", "content");
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it("same path + different content → different hash", () => {
    const h1 = computeEmbeddingHash("/path.md", "version 1");
    const h2 = computeEmbeddingHash("/path.md", "version 2");
    expect(h1).not.toBe(h2);
  });

  it("different path + same content → different hash", () => {
    const h1 = computeEmbeddingHash("/memories/a.md", "same content");
    const h2 = computeEmbeddingHash("/memories/b.md", "same content");
    expect(h1).not.toBe(h2);
  });

  it("path change on move invalidates embedding (path affects hash)", () => {
    const originalPath = "/documents/projects/auth.md";
    const movedPath = "/documents/archive/auth.md";
    const content = "Authentication design notes";

    const hashBefore = computeEmbeddingHash(originalPath, content);
    const hashAfter = computeEmbeddingHash(movedPath, content);

    expect(hashBefore).not.toBe(hashAfter);
  });

  it("embeds path + newline + content combined", () => {
    // The embedded text is `${path}\n\n${content}` - verify by checking
    // that path-only and content-only both affect the result
    const pathHash = computeEmbeddingHash("/path.md", "");
    const contentHash = computeEmbeddingHash("", "content");
    const combinedHash = computeEmbeddingHash("/path.md", "content");

    expect(combinedHash).not.toBe(pathHash);
    expect(combinedHash).not.toBe(contentHash);
    expect(pathHash).not.toBe(contentHash);
  });

  it("empty path and empty content still produces a valid hash", () => {
    const hash = computeEmbeddingHash("", "");
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
  });
});

// ── queueEmbedding non-blocking ───────────────────────────────────────────────

describe("queueEmbedding fires non-blocking", () => {
  it("calls setTimeout with 0 delay (fire-and-forget)", async () => {
    // We can't easily mock DB in unit tests, but we can verify the fire-and-forget
    // pattern by checking that queueEmbedding returns void synchronously.
    // The actual embedNode async is best-effort (see integration tests).

    const setTimeoutSpy = vi.spyOn(globalThis, "setTimeout");

    // Lazy import to avoid server-only boundary issues in test runner
    const { queueEmbedding } = await import("./auto-embed");

    queueEmbedding(crypto.randomUUID(), "/memories/test.md", "test content");

    // Should have scheduled a callback with 0 delay
    expect(setTimeoutSpy).toHaveBeenCalledWith(expect.any(Function), 0);

    setTimeoutSpy.mockRestore();
  });
});

describe("deductEmbeddingCredits", () => {
  it("preserves the underlying debit refusal and generation receipt", async () => {
    const deductSpy = vi.spyOn(CreditRepository, "deductCreditsForFeature");
    const { t } = creditsTranslation.scopedT("en-US");
    const logger = createEndpointLogger(false, "en-US");
    const errorSpy = vi.spyOn(logger, "error").mockImplementation(() => undefined);
    deductSpy.mockResolvedValue(
      fail({
        message: t("errors.deductionFailed", { cost: 0.01 }),
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
        cause: fail({
          message: t("errors.deductionFailed", { cost: 0.01 }),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        }),
      }),
    );
    try {
      const { deductEmbeddingCredits } = await import("./auto-embed");
      await deductEmbeddingCredits(
        {
          user: {
            isPublic: false,
            id: "user-1",
            leadId: "lead-1",
            roles: [UserPermissionRole.CUSTOMER],
          },
          locale: "en-US",
          logger,
          toolExecutionContext: rootlessToolExecutionContext(),
        },
        {
          costUsd: 0.00015,
          reportedCostUsd: 0.00015,
          fallbackCostUsd: 0,
          providerJobIds: ["gen-test"],
        },
        ["test-hold"],
        "test-cap",
      );
      expect(errorSpy).toHaveBeenCalledWith(
        "Embedding charge was refused after generation",
        expect.objectContaining({
          errorKey: ErrorResponseTypes.PAYMENT_REQUIRED.errorKey,
          causeKey: ErrorResponseTypes.INTERNAL_ERROR.errorKey,
          causeStatus: ErrorResponseTypes.INTERNAL_ERROR.errorCode,
          credits: embeddingCreditsForCost(0.00015),
          providerJobId: "gen-test",
          providerJobCount: 1,
          walletHoldCount: 1,
          reservedDailyAllowance: true,
        }),
      );
    } finally {
      errorSpy.mockRestore();
      deductSpy.mockRestore();
    }
  });

  it("records OpenRouter attribution and upstream/fallback cost without changing billed credits", async () => {
    const deductSpy = vi
      .spyOn(CreditRepository, "deductCreditsForFeature")
      .mockResolvedValue(success({ deducted: 0.01, charged: 0.01 }));
    try {
      const { deductEmbeddingCredits } = await import("./auto-embed");
      const logger = createEndpointLogger(false, "en-US");
      const user: JwtPayloadType = {
        isPublic: false,
        id: "user-1",
        leadId: "lead-1",
        roles: [UserPermissionRole.CUSTOMER],
      };
      await deductEmbeddingCredits(
        {
          billCredits: true,
          user,
          locale: "en-US",
          logger,
          feature: CortexCreditFeature.WRITE,
          toolExecutionContext: rootlessToolExecutionContext(),
        },
        {
          costUsd: 0.00015,
          reportedCostUsd: 0.00015,
          fallbackCostUsd: 0,
        },
      );
      expect(deductSpy).toHaveBeenCalledTimes(1);
      const call = deductSpy.mock.calls[0];
      expect(call?.[1]).toBe(embeddingCreditsForCost(0.00015));
      expect(call?.[2]).toBe(CORTEX_CREDIT_FEATURE[CortexCreditFeature.WRITE]);
      expect(call?.[6]).toEqual({
        modelId: EMBEDDING_MODEL,
        apiProvider: ApiProvider.OPENROUTER,
      });
      expect(call?.[7]).toEqual({
        upstreamCostUsd: 0.00015,
        fallbackCostUsd: 0,
        upstreamProvider: null,
        billingBasis: "upstream_cost",
      });
    } finally {
      deductSpy.mockRestore();
    }
  });
});

describe("reserveEmbeddingCredits", () => {
  it("holds the text's estimated cost, not only the minimum (prod 12-14 RKgy30)", async () => {
    const reserveSpy = vi
      .spyOn(CreditRepository, "reserveModelRequest")
      .mockResolvedValue(
        success({
          holdId: "hold-big",
          granted: 1,
          spendable: 1,
          reserved: 0,
          available: 1,
        }),
      );
    const capSpy = vi
      .spyOn(CreditRepository, "gateFreeTierCap")
      .mockResolvedValue(success(null));
    try {
      const { reserveEmbeddingCredits } = await import("./auto-embed");
      const { estimatedEmbeddingCredits } = await import("./service");
      const text = "memory ".repeat(400_000);
      const required = estimatedEmbeddingCredits(text);
      expect(required).toBeGreaterThan(MIN_EMBEDDING_CREDITS);
      await reserveEmbeddingCredits(
        {
          billCredits: true,
          user: {
            isPublic: false,
            id: "user-big",
            leadId: "lead-big",
            roles: [UserPermissionRole.CUSTOMER],
          },
          locale: "en-US",
          logger: createEndpointLogger(false, "en-US"),
          feature: CortexCreditFeature.WRITE,
          toolExecutionContext: rootlessToolExecutionContext(),
        },
        text,
      );
      expect(reserveSpy.mock.calls[0]?.[0]).toEqual(
        expect.objectContaining({
          model: EMBEDDING_MODEL,
          apiProvider: ApiProvider.OPENROUTER,
          desired: required,
          minimum: required,
        }),
      );
    } finally {
      capSpy.mockRestore();
      reserveSpy.mockRestore();
    }
  });

  it("bypasses credit lookup when billCredits is not enabled", async () => {
    const reserveSpy = vi.spyOn(CreditRepository, "reserveModelRequest");
    try {
      const { reserveEmbeddingCredits } = await import("./auto-embed");
      const logger = createEndpointLogger(false, "en-US");
      const reservation = await reserveEmbeddingCredits({
        billCredits: false,
        logger,
        toolExecutionContext: rootlessToolExecutionContext(),
      });
      expect(reservation).toEqual({ billed: false });
      expect(reserveSpy).not.toHaveBeenCalled();
    } finally {
      reserveSpy.mockRestore();
    }
  });

  it("holds MIN_EMBEDDING_CREDITS before the upstream embedding and passes the hold to the debit", async () => {
    // Prod Xs-ycU-N7JKmFLrf: a balance check alone let the user's own AI turn
    // drain the wallet before the embedding was charged.
    const grant = {
      holdId: "hold-1",
      granted: MIN_EMBEDDING_CREDITS,
      spendable: 1,
      reserved: 0,
      available: 1,
    };
    const reserveSpy = vi
      .spyOn(CreditRepository, "reserveModelRequest")
      .mockResolvedValueOnce(
        success({ ...grant, holdId: null, granted: 0, available: 0 }),
      )
      .mockResolvedValueOnce(success(grant));
    const capSpy = vi
      .spyOn(CreditRepository, "gateFreeTierCap")
      .mockResolvedValue(success(null));
    const deductSpy = vi
      .spyOn(CreditRepository, "deductCreditsForFeature")
      .mockResolvedValue(
        success({
          deducted: MIN_EMBEDDING_CREDITS,
          charged: MIN_EMBEDDING_CREDITS,
        }),
      );
    try {
      const { deductEmbeddingCredits, reserveEmbeddingCredits } =
        await import("./auto-embed");
      const logger = createEndpointLogger(false, "en-US");
      const user: JwtPayloadType = {
        isPublic: false,
        id: "user-zero",
        leadId: "lead-zero",
        roles: [UserPermissionRole.CUSTOMER],
      };
      const options = {
        billCredits: true,
        user,
        locale: "en-US" as const,
        logger,
        feature: CortexCreditFeature.WRITE,
        toolExecutionContext: rootlessToolExecutionContext(),
      };
      expect(await reserveEmbeddingCredits(options)).toEqual({
        billed: true,
        holdId: null,
      });
      expect(await reserveEmbeddingCredits(options)).toEqual({
        billed: true,
        holdId: "hold-1",
      });
      expect(reserveSpy).toHaveBeenCalledTimes(2);
      expect(reserveSpy.mock.calls[0]?.[0]).toEqual({
        user,
        model: EMBEDDING_MODEL,
        apiProvider: ApiProvider.OPENROUTER,
        desired: MIN_EMBEDDING_CREDITS,
        minimum: MIN_EMBEDDING_CREDITS,
      });

      await deductEmbeddingCredits(
        options,
        { costUsd: 0.00002, reportedCostUsd: 0.00002, fallbackCostUsd: 0 },
        ["hold-1"],
      );
      expect(deductSpy.mock.calls[0]?.[8]).toEqual(["hold-1"]);
    } finally {
      capSpy.mockRestore();
      reserveSpy.mockRestore();
      deductSpy.mockRestore();
    }
  });
});

it("skips user embedding costs before provider dispatch when the daily reservation is denied", async () => {
  const logger = createEndpointLogger(false, "en-US");
  const { t } = creditsTranslation.scopedT("en-US");
  const reserve = vi
    .spyOn(CreditRepository, "reserveModelRequest")
    .mockResolvedValue(
      success({
        holdId: "embedding-hold",
        granted: 1,
        spendable: 1,
        reserved: 0,
        available: 1,
      }),
    );
  const cap = vi.spyOn(CreditRepository, "gateFreeTierCap").mockResolvedValue(
    fail({
      message: t("errors.insufficientCredits", { cost: 1 }),
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    }),
  );
  const release = vi
    .spyOn(CreditRepository, "releaseCreditHolds")
    .mockResolvedValue(undefined);
  const provider = vi.spyOn(embeddingService, "generateEmbeddingWithCost");
  const debit = vi.spyOn(CreditRepository, "deductCreditsForFeature");
  try {
    const { generateBilledEmbedding } = await import("./auto-embed");
    const result = await generateBilledEmbedding("query", {
      billCredits: true,
      user: {
        isPublic: false,
        id: "fixture-user",
        leadId: "fixture-lead",
        roles: [UserPermissionRole.CUSTOMER],
      },
      locale: "en-US",
      logger,
      feature: CortexCreditFeature.SEARCH,
      toolExecutionContext: rootlessToolExecutionContext(),
    });
    expect(result).toBeNull();
    expect(release).toHaveBeenCalledWith(["embedding-hold"], logger);
    expect(provider).not.toHaveBeenCalled();
    expect(debit).not.toHaveBeenCalled();
  } finally {
    debit.mockRestore();
    provider.mockRestore();
    release.mockRestore();
    cap.mockRestore();
    reserve.mockRestore();
  }
});

describe("enqueueBilledEmbedding", () => {
  it("serializes concurrent billed embeddings for the same user so balance checks do not race", async () => {
    const { enqueueBilledEmbedding } = await import("./auto-embed");
    const order: string[] = [];
    let balance = 0.01;
    const billed: string[] = [];

    const run = (label: string, delayMs: number): Promise<void> =>
      enqueueBilledEmbedding("user:burst", async () => {
        order.push(`start:${label}`);
        if (balance < MIN_EMBEDDING_CREDITS) {
          order.push(`skip:${label}`);
          return;
        }
        await new Promise<void>((resolve) => {
          setTimeout(resolve, delayMs);
        });
        balance = Math.max(
          0,
          Number((balance - MIN_EMBEDDING_CREDITS).toFixed(2)),
        );
        billed.push(label);
        order.push(`end:${label}`);
      });

    await Promise.all([run("first", 15), run("second", 1), run("third", 1)]);

    expect(billed).toEqual(["first"]);
    expect(order).toEqual([
      "start:first",
      "end:first",
      "start:second",
      "skip:second",
      "start:third",
      "skip:third",
    ]);
  });
});
