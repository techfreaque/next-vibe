/**
 * A media job the provider refused after submit gets its cost lookup on the
 * next settle run, even when the recorder's "ended" write lands afterwards
 * (prod 2026-12-09 he2xT44SoB-uVypN: refused xAI videos waited 2 h for
 * their lookup and the hourly drain check called the spend unexplained).
 */

import { afterAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ApiProvider } from "../../models/models";
import type { GenerationAttemptRecord } from "../providers/openrouter/generation-attempts";
import { PROVIDER_ATTEMPT_SETTLE_DELAY_MS } from "./constants";
import { providerGenerationAttempts } from "./db";
import {
  createDbGenerationAttemptRecorder,
  scheduleUnchargedProviderReceipt,
  settleRefusedJobSoon,
  trackOpenRouterFetch,
} from "./recorder";

const logger = createEndpointLogger(false, defaultLocale);
const stamp = Date.now();
const rowIds: string[] = [];

afterAll(async () => {
  for (const id of rowIds) {
    await db
      .delete(providerGenerationAttempts)
      .where(eq(providerGenerationAttempts.id, id));
  }
});

function record(generationId: string): GenerationAttemptRecord {
  const id = crypto.randomUUID();
  rowIds.push(id);
  return {
    id,
    generationId,
    modelId: null,
    providerModel: "x-ai/grok-imagine-video-1.5-lite",
    upstreamProvider: null,
    threadId: null,
    messageId: null,
    attempt: 1,
    httpStatus: 202,
    endedBy: null,
    finishReason: null,
    reportedCostUsd: null,
    startedAt: new Date(),
    endedAt: null,
  };
}

async function readRow(id: string): Promise<
  | {
      ledgered: boolean | null;
      absorptionReason: string | null;
      providerCostUsd: number | null;
      nextLookupAt: Date;
      lookupState: string;
    }
  | undefined
> {
  const [row] = await db
    .select({
      ledgered: providerGenerationAttempts.ledgered,
      absorptionReason: providerGenerationAttempts.absorptionReason,
      providerCostUsd: providerGenerationAttempts.providerCostUsd,
      nextLookupAt: providerGenerationAttempts.nextLookupAt,
      lookupState: providerGenerationAttempts.lookupState,
    })
    .from(providerGenerationAttempts)
    .where(eq(providerGenerationAttempts.id, id));
  return row;
}

describe("settleRefusedJobSoon", () => {
  it("makes a refused job due now and keeps it due after a late ended write", async () => {
    const recorder = createDbGenerationAttemptRecorder(logger);
    const refused = record(`gen-vid-${stamp}-RefusedJob`);
    await recorder.started(refused);
    expect((await readRow(refused.id))?.nextLookupAt.getTime()).toBeGreaterThan(
      Date.now() + PROVIDER_ATTEMPT_SETTLE_DELAY_MS / 2,
    );

    await settleRefusedJobSoon(refused.generationId ?? "", logger);
    // The terminal poll's "ended" write lands after the refusal was handled.
    await recorder.ended({
      ...refused,
      endedBy: "body",
      endedAt: new Date(),
    });

    const row = await readRow(refused.id);
    expect(row?.ledgered).toBe(false);
    expect(row?.lookupState).toBe("pending");
    expect(row?.nextLookupAt.getTime()).toBeLessThanOrEqual(Date.now());
  });

  it("finds an accepted job again that another worker finishes", async () => {
    // The chat hands the job over after submit, so no poll reaches this tracker.
    const jobId = `gen-vid-${stamp}-HandedOver`;
    const submit = trackOpenRouterFetch(
      Object.assign(
        () =>
          Promise.resolve(
            Response.json({ id: jobId, status: "pending" }, { status: 202 }),
          ),
        { preconnect: fetch.preconnect },
      ),
      { logger, modelId: "grok-imagine-video-1.5-lite" },
    );
    await submit("https://openrouter.ai/api/v1/videos", {
      method: "POST",
      body: JSON.stringify({ model: "x-ai/grok-imagine-video-1.5-lite" }),
    });
    const find = async (): Promise<string | undefined> =>
      (
        await db
          .select({ id: providerGenerationAttempts.id })
          .from(providerGenerationAttempts)
          .where(eq(providerGenerationAttempts.generationId, jobId))
      )[0]?.id;
    let stored = await find();
    for (let i = 0; i < 100 && !stored; i++) {
      await Bun.sleep(10);
      stored = await find();
    }
    if (!stored) {
      expect.unreachable("The accepted job's id was not stored");
    }
    rowIds.push(stored);
    expect((await readRow(stored))?.lookupState).toBe("pending");

    await settleRefusedJobSoon(jobId, logger);
    const row = await readRow(stored);
    expect(row?.ledgered).toBe(false);
    expect(row?.nextLookupAt.getTime()).toBeLessThanOrEqual(Date.now());
  });

  it("leaves other attempts on the turn-billing delay", async () => {
    const recorder = createDbGenerationAttemptRecorder(logger);
    const charged = record(`gen-vid-${stamp}-ChargedJob`);
    await recorder.started(charged);
    await recorder.ended({ ...charged, endedBy: "body", endedAt: new Date() });
    const row = await readRow(charged.id);
    expect(row?.ledgered).toBeNull();
    expect(row?.nextLookupAt.getTime()).toBeGreaterThan(
      Date.now() + PROVIDER_ATTEMPT_SETTLE_DELAY_MS / 2,
    );
  });

  it("preserves the looked-up cost when the provider's end record arrives late", async () => {
    const recorder = createDbGenerationAttemptRecorder(logger);
    const cutoff = record(`gen-${stamp}-ReceiptBeforeEnd`);
    await recorder.started(cutoff);
    await db
      .update(providerGenerationAttempts)
      .set({
        providerCostUsd: 0.083734,
        costSource: "generation-lookup",
        lookupState: "settled",
        settledAt: new Date(),
      })
      .where(eq(providerGenerationAttempts.id, cutoff.id));

    await recorder.ended({
      ...cutoff,
      endedBy: "cancelled",
      endedAt: new Date(),
    });

    expect(await readRow(cutoff.id)).toMatchObject({
      lookupState: "settled",
      providerCostUsd: 0.083734,
    });
  });

  it("makes only the confirmed uncharged cutoff due once its attempt lands", async () => {
    const recorder = createDbGenerationAttemptRecorder(logger);
    const cutoff = record(`gen-${stamp}-CutBeforeAnswer`);
    const sameIdOnAnotherProvider = crypto.randomUUID();
    rowIds.push(sameIdOnAnotherProvider);
    const future = new Date(Date.now() + PROVIDER_ATTEMPT_SETTLE_DELAY_MS);
    await db.insert(providerGenerationAttempts).values({
      id: sameIdOnAnotherProvider,
      generationId: cutoff.generationId,
      apiProvider: ApiProvider.NANO_GPT,
      nextLookupAt: future,
      startedAt: cutoff.startedAt,
    });
    const recorded = recorder.started(cutoff).then(() =>
      recorder.ended({ ...cutoff, endedBy: "cancelled", endedAt: new Date() }),
    );
    await scheduleUnchargedProviderReceipt(
      {
        apiProvider: ApiProvider.OPENROUTER,
        generationId: cutoff.generationId ?? "",
        reason: "cut-without-text",
        afterAttemptRecorded: recorded,
      },
      logger,
    );

    expect(await readRow(cutoff.id)).toMatchObject({
      ledgered: false,
      absorptionReason: "cut-without-text",
      lookupState: "pending",
      nextLookupAt: cutoff.startedAt,
    });
    expect(await readRow(sameIdOnAnotherProvider)).toMatchObject({
      ledgered: null,
      nextLookupAt: future,
    });
    await scheduleUnchargedProviderReceipt(
      {
        apiProvider: ApiProvider.NANO_GPT,
        generationId: cutoff.generationId ?? "",
        reason: "cut-without-text",
      },
      logger,
    );
    expect(await readRow(sameIdOnAnotherProvider)).toMatchObject({
      ledgered: false,
      absorptionReason: "cut-without-text",
      nextLookupAt: cutoff.startedAt,
    });
  });
});
