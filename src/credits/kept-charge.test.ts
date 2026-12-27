/**
 * A delivered answer whose debit meets a database failure is charged once the
 * database answers, exactly once, also when the failed debit had committed.
 * Requires the dev DB, like the other credits repository tests.
 */

import "server-only";

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { and, eq } from "drizzle-orm";
import { ChatModelId } from "next-vibe/agent/ai-stream/models";
import { createDbGenerationAttemptRecorder } from "next-vibe/agent/ai-stream/provider-costs/recorder";
import { providerGenerationAttempts } from "next-vibe/agent/ai-stream/provider-costs/db";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { replayKeptWrites } from "next-vibe/database/kept-writes";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { creditTransactions } from "./db";
import { CreditFeature, CreditTransactionType } from "./enum";
import { scopedTranslation as creditsScopedTranslation } from "./i18n";
import { KEPT_CHARGE_MAX_AGE_MS, keepCharge } from "./kept-charge";
import { CreditRepository } from "./repository";
import { CreditUsageChannel } from "./usage-channel";
import { runWithCreditUsageChannel } from "./usage-channel-context";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = creditsScopedTranslation.scopedT(defaultLocale);
const model = ChatModelId.GPT_5_MINI;
const directory = mkdtempSync(join(tmpdir(), "kept-charge-"));
const previousDirectory = process.env["VIBE_ERROR_SPOOL_DIR"];

const outage = (): Error =>
  new Error("timeout exceeded when trying to connect");

describe("charges kept through a database failure", () => {
  let spender: TestUser;

  beforeAll(async () => {
    process.env["VIBE_ERROR_SPOOL_DIR"] = directory;
    const created = await createTestUser(
      `kept-charge-${String(Date.now())}@example.com`,
    );
    expect(created.success).toBe(true);
    if (created.success) {
      spender = created.data;
    }
  });

  afterAll(async () => {
    if (previousDirectory === undefined) {
      delete process.env["VIBE_ERROR_SPOOL_DIR"];
    } else {
      process.env["VIBE_ERROR_SPOOL_DIR"] = previousDirectory;
    }
    rmSync(directory, { recursive: true, force: true });
    await deleteTestUser(spender.user.id);
  });

  const rowsOf = (
    id: string,
  ): Promise<(typeof creditTransactions.$inferSelect)[]> =>
    db
      .select()
      .from(creditTransactions)
      .where(
        and(
          eq(creditTransactions.messageId, id),
          eq(creditTransactions.type, CreditTransactionType.USAGE),
        ),
      );

  const charge = (
    id: string,
    attemptedSince?: Date,
  ): ReturnType<typeof CreditRepository.deductCreditsForModelUsage> =>
    runWithCreditUsageChannel({ channel: CreditUsageChannel.WEB }, () =>
      CreditRepository.deductCreditsForModelUsage(
        spender.user,
        0.5,
        model,
        logger,
        t,
        defaultLocale,
        undefined,
        undefined,
        { cachedInputTokens: 7, cacheWriteTokens: 0 },
        { providerJobId: `job-${id}` },
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        { id, attemptedSince },
      ),
    );

  // A deploy replaces the container; the file stays on the volume. Runs first:
  // this process opens the file only after the other one is gone.
  it("books a charge whose process was killed right after keeping it", async () => {
    const id = crypto.randomUUID();
    const deliveredAt = new Date(Date.now() - 60_000);
    const payload = JSON.stringify({
      charge: {
        user: spender.user,
        locale: defaultLocale,
        cost: 0.5,
        modelId: model,
      },
      usage: { attribution: { channel: CreditUsageChannel.WEB } },
    });
    const child = Bun.spawn(
      [
        process.execPath,
        "--conditions=react-server",
        "--preload",
        "./src/vibe/agent/ai-stream/testing/setup-tests.ts",
        "-e",
        `const { keepWrite } = await import("./src/vibe/database/kept-writes");
         const { createEndpointLogger } = await import("./src/vibe/logger/server");
         const kept = keepWrite("credit-charge", process.env.KEPT_ID, process.env.KEPT_PAYLOAD, createEndpointLogger(false, "en-GLOBAL"), new Date(Number(process.env.KEPT_AT)));
         if (kept) process.kill(process.pid, "SIGKILL");
         process.exit(3);`,
      ],
      {
        env: {
          ...process.env,
          KEPT_ID: id,
          KEPT_PAYLOAD: payload,
          KEPT_AT: String(deliveredAt.getTime()),
        },
        stderr: "inherit",
      },
    );
    await child.exited;
    expect(child.signalCode).toBe("SIGKILL");

    await replayKeptWrites(logger);
    const rows = await rowsOf(id);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.createdAt.getTime()).toBe(deliveredAt.getTime());
    expect(rows[0]?.metadata).toHaveProperty("bookedLateAt");
  });

  it("reports a charge older than a day with its amount and books nothing", async () => {
    const id = crypto.randomUUID();
    keepCharge(
      id,
      { user: spender.user, locale: defaultLocale, cost: 0.5, modelId: model },
      logger,
      new Date(Date.now() - KEPT_CHARGE_MAX_AGE_MS - 60_000),
    );
    const error = vi.spyOn(logger, "error");
    try {
      await replayKeptWrites(logger);
      await replayKeptWrites(logger);
      expect(error.mock.calls).toEqual([
        [
          "Delivered usage never charged: the ledger was away too long",
          expect.objectContaining({ chargeId: id, credits: 0.5 }),
        ],
      ]);
    } finally {
      error.mockRestore();
    }
    expect(await rowsOf(id)).toHaveLength(0);
  });

  it("debits once the database answers, with the original attribution", async () => {
    const id = crypto.randomUUID();
    let failedAt = 0;
    const down = vi.spyOn(db, "transaction").mockRejectedValue(outage());
    try {
      const refused = await charge(id);
      expect(refused.success).toBe(false);
      failedAt = Date.now();
      // Still away: the charge stays.
      await replayKeptWrites(logger);
    } finally {
      down.mockRestore();
    }
    expect(await rowsOf(id)).toHaveLength(0);

    await replayKeptWrites(logger);
    const rows = await rowsOf(id);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      modelId: model,
      providerJobId: `job-${id}`,
      metadata: {
        channel: CreditUsageChannel.WEB,
        cachedInputTokens: 7,
        bookedLateAt: expect.any(String),
      },
    });
    expect(rows[0]?.createdAt.getTime()).toBeLessThanOrEqual(failedAt);

    await replayKeptWrites(logger);
    expect(await rowsOf(id)).toHaveLength(1);
  });

  it("does not debit again when the failed attempt had committed", async () => {
    const id = crypto.randomUUID();
    const transaction = db.transaction.bind(db);
    const lost = vi
      .spyOn(db, "transaction")
      .mockImplementation(async (run, config) => {
        const result = await transaction(run, config);
        // The debit commits, its answer gets lost; other transactions work.
        return (await rowsOf(id)).length > 0
          ? Promise.reject(outage())
          : result;
      });
    const since = new Date();
    try {
      expect((await charge(id)).success).toBe(false);
    } finally {
      lost.mockRestore();
    }
    expect(await rowsOf(id)).toHaveLength(1);

    // The chat's second attempt and the later replay both find the debit.
    const again = await charge(id, since);
    expect(again).toMatchObject({ success: true, data: { replayed: true } });
    await replayKeptWrites(logger);
    expect(await rowsOf(id)).toHaveLength(1);
  });

  it("keeps speech that already played, and nothing the reader never got", async () => {
    const id = crypto.randomUUID();
    const speak = (
      delivered?: { id: string },
    ): ReturnType<typeof CreditRepository.deductCreditsForTTS> =>
      CreditRepository.deductCreditsForTTS(
        spender.user,
        0.25,
        logger,
        defaultLocale,
        t,
        undefined,
        undefined,
        undefined,
        undefined,
        delivered,
      );
    const down = vi.spyOn(db, "transaction").mockRejectedValue(outage());
    try {
      expect((await speak({ id })).success).toBe(false);
      expect((await speak()).success).toBe(false);
    } finally {
      down.mockRestore();
    }
    await replayKeptWrites(logger);
    const rows = await rowsOf(id);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.feature).toBe(CreditFeature.TEXT_TO_SPEECH);
    // The undelivered one left nothing behind in this user's wallet.
    expect(
      await db.$count(
        creditTransactions,
        and(
          eq(creditTransactions.walletId, rows[0]?.walletId ?? ""),
          eq(creditTransactions.feature, CreditFeature.TEXT_TO_SPEECH),
        ),
      ),
    ).toBe(1);
  });

  it("writes a provider cost row later and never over a finished one", async () => {
    const id = crypto.randomUUID();
    const startedAt = new Date();
    const record = {
      id,
      generationId: `gen-${id}`,
      modelId: model,
      providerModel: "test/model",
      upstreamProvider: null,
      threadId: null,
      messageId: null,
      attempt: 1,
      httpStatus: 200,
      endedBy: null,
      finishReason: null,
      reportedCostUsd: null,
      startedAt,
      endedAt: null,
    };
    const recorder = createDbGenerationAttemptRecorder(logger);
    const read = async (): Promise<
      typeof providerGenerationAttempts.$inferSelect | undefined
    > =>
      (
        await db
          .select()
          .from(providerGenerationAttempts)
          .where(eq(providerGenerationAttempts.id, id))
      )[0];
    try {
      const down = vi.spyOn(db, "insert").mockImplementationOnce(() => {
        // eslint-disable-next-line oxlint-plugin-restricted/restricted-syntax -- simulates the driver's failure
        throw outage();
      });
      await recorder.started(record);
      down.mockRestore();
      expect(await read()).toBeUndefined();

      await recorder.ended({
        ...record,
        endedBy: "body",
        reportedCostUsd: 0.25,
        endedAt: new Date(),
      });
      await replayKeptWrites(logger);
      expect(await read()).toMatchObject({
        endedBy: "body",
        providerCostUsd: 0.25,
      });
    } finally {
      await db
        .delete(providerGenerationAttempts)
        .where(eq(providerGenerationAttempts.id, id));
    }
  });
});
