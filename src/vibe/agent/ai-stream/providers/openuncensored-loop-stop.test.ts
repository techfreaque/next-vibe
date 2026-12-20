/**
 * An OpenUncensored attempt our repetition-loop guard stopped settles by the
 * share of output the user got (repetition-billing.ts): nothing delivered
 * (cut while reasoning) is absorbed, a partial answer bills only its share.
 */

import { streamText } from "ai";
import { expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { upstreamCostToCredits } from "../../models/models";
import { AbortReason, StreamAbortError } from "../repository/core/constants";
import {
  createOpenUncensored,
  takeOpenUncensoredCharge,
} from "./openuncensored";

const logger = createEndpointLogger(false, defaultLocale);
const COST_USD = 0.02;

async function stoppedCharge(
  share: number | undefined,
  reason = AbortReason.REPETITION_LOOP,
): Promise<{
  credits: number;
  receiptUsd: number;
  userStoppedCredits: number;
}> {
  const abort = new AbortController();
  const encoder = new TextEncoder();
  const fetchImpl = (
    ...[, init]: Parameters<typeof fetch>
  ): Promise<Response> => {
    const signal = init?.signal;
    return Promise.resolve(
      new Response(
        new ReadableStream<Uint8Array>({
          start(controller): void {
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({
                  choices: [{ index: 0, delta: { content: "Done. Done. " } }],
                  ou: { cost_usd: COST_USD },
                })}\n\n`,
              ),
            );
            signal?.addEventListener(
              "abort",
              () => controller.error(signal.reason),
              { once: true },
            );
          },
        }),
        {
          headers: {
            "content-type": "text/event-stream",
            "x-request-id": "req_loop_fixture",
          },
        },
      ),
    );
  };
  const provider = createOpenUncensored(
    logger,
    Object.assign(fetchImpl, { preconnect: fetch.preconnect }),
  );
  const model = provider.chat("glm-5.3-uncensored");
  const result = streamText({
    model,
    prompt: "fixture",
    abortSignal: abort.signal,
  });
  for await (const part of result.fullStream) {
    if (part.type === "text-delta") {
      const stop = new StreamAbortError(reason);
      stop.repetitionDeliveredShare = share;
      abort.abort(stop);
    }
  }
  const charge = await takeOpenUncensoredCharge(model, "chat-turn");
  const [receipt] = charge?.upstreamCost.providerRequests ?? [];
  return {
    credits: charge?.credits ?? -1,
    receiptUsd: receipt?.usd ?? -1,
    userStoppedCredits: charge?.userStoppedCredits ?? 0,
  };
}

it("absorbs an attempt stopped before any answer text", async () => {
  const { credits } = await stoppedCharge(0);
  expect(credits).toBe(0);
});

it("bills only the delivered share of a partial answer", async () => {
  const full = await stoppedCharge(undefined);
  const half = await stoppedCharge(0.5);
  expect(full.receiptUsd).toBeGreaterThan(0);
  expect(half.receiptUsd).toBe(full.receiptUsd);
  expect(full.credits).toBe(upstreamCostToCredits(full.receiptUsd));
  expect(half.credits).toBe(upstreamCostToCredits(full.receiptUsd * 0.5));
  expect(half.credits).toBeLessThan(full.credits);
});

it("keeps a user-stopped wire charge separate from finished steps", async () => {
  const charge = await stoppedCharge(undefined, AbortReason.USER_CANCELLED);
  expect(charge.credits).toBeGreaterThan(0);
  expect(charge.userStoppedCredits).toBe(charge.credits);
});
