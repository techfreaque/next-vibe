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

import type { GenerationAttemptRecord } from "../providers/openrouter/generation-attempts";
import { PROVIDER_ATTEMPT_SETTLE_DELAY_MS } from "./constants";
import { providerGenerationAttempts } from "./db";
import {
  createDbGenerationAttemptRecorder,
  settleRefusedJobSoon,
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
      nextLookupAt: Date;
      lookupState: string;
    }
  | undefined
> {
  const [row] = await db
    .select({
      ledgered: providerGenerationAttempts.ledgered,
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
});
