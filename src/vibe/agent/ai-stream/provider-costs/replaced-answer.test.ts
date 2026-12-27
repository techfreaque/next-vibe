/**
 * The abort of a run marks the provider request it cut: only an answer a new
 * run replaced gets the reason, and the settle task never matches it to a
 * charge for earlier steps of the same message.
 */

import { afterAll, describe, expect, it } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { ChatModelId } from "next-vibe/agent/ai-stream/models";
import { ApiProvider } from "next-vibe/agent/models/models";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";

import { AbortReason, StreamAbortError } from "../repository/core/constants";
import { providerGenerationAttempts } from "./db";
import { recordNanoGptRequestEnd } from "./nano-gpt-receipts";
import { createDbGenerationAttemptRecorder } from "./recorder";
import { replacedAnswerReason } from "./replaced-answer";

const logger = createEndpointLogger(false, defaultLocale);
const rowIds: string[] = [];

afterAll(async () => {
  if (rowIds.length > 0) {
    await db
      .delete(providerGenerationAttempts)
      .where(inArray(providerGenerationAttempts.id, rowIds));
  }
});

function abortedBy(reason: AbortReason): AbortSignal {
  const controller = new AbortController();
  controller.abort(new StreamAbortError(reason));
  return controller.signal;
}

async function stored(
  id: string,
): Promise<{ reason: string | null; ledgered: boolean | null } | undefined> {
  const [row] = await db
    .select({
      reason: providerGenerationAttempts.absorptionReason,
      ledgered: providerGenerationAttempts.ledgered,
    })
    .from(providerGenerationAttempts)
    .where(eq(providerGenerationAttempts.id, id));
  return row;
}

describe("requests of a replaced answer", () => {
  it("names only a cut request of a replaced run", () => {
    const replaced = abortedBy(AbortReason.SUPERSEDED);
    expect(replacedAnswerReason(replaced, "cancelled")).toBe("answer-replaced");
    expect(replacedAnswerReason(replaced, "body")).toBeUndefined();
    expect(
      replacedAnswerReason(abortedBy(AbortReason.USER_CANCELLED), "cancelled"),
    ).toBeUndefined();
    expect(
      replacedAnswerReason(new AbortController().signal, "cancelled"),
    ).toBeUndefined();
    expect(replacedAnswerReason(undefined, "cancelled")).toBeUndefined();
  });

  it.each([
    [AbortReason.SUPERSEDED, "answer-replaced", false],
    [AbortReason.USER_CANCELLED, null, null],
  ] as const)(
    "marks an OpenRouter request stored before the run ended (%s)",
    async (reason, expected, ledgered) => {
      const id = crypto.randomUUID();
      rowIds.push(id);
      const controller = new AbortController();
      const recorder = createDbGenerationAttemptRecorder(
        logger,
        undefined,
        controller.signal,
      );
      const record = {
        id,
        generationId: `gen-replaced-${id}`,
        modelId: ChatModelId.CLAUDE_SONNET_5_5,
        providerModel: "anthropic/claude-sonnet-5.5",
        httpStatus: 200,
        startedAt: new Date(),
        endedAt: null,
        endedBy: null,
        reportedCostUsd: null,
        finishReason: null,
        upstreamProvider: null,
        attempt: 1,
        threadId: null,
        messageId: null,
      };
      await recorder.started(record);
      expect(await stored(id)).toEqual({ reason: null, ledgered: null });
      controller.abort(new StreamAbortError(reason));
      await recorder.ended({
        ...record,
        endedAt: new Date(),
        endedBy: "cancelled",
      });
      expect(await stored(id)).toEqual({ reason: expected, ledgered });
    },
  );

  it("marks a NanoGPT request when its body is closed", async () => {
    const id = crypto.randomUUID();
    rowIds.push(id);
    const generationId = `req_replaced-${id}`;
    await db.insert(providerGenerationAttempts).values({
      id,
      apiProvider: ApiProvider.NANO_GPT,
      generationId,
      startedAt: new Date(),
      lookupState: "pending",
    });
    await recordNanoGptRequestEnd(
      generationId,
      { endedBy: "cancelled", finishReason: null },
      new Date(),
      logger,
      "answer-replaced",
    );
    expect(await stored(id)).toEqual({
      reason: "answer-replaced",
      ledgered: false,
    });
  });
});
