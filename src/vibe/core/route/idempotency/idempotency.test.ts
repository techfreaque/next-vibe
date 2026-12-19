/**
 * One user action on an `idempotencyKey` endpoint runs and bills once.
 *
 * prod a_YdKZQAtIFQSIjI (2026-12-19): an iOS image generation POST was lost
 * on the network before it reached us, and a resend could have started (and
 * charged) a second generation. callApi now sends one key per action on every
 * attempt; the generic handler claims it (unique owner + endpoint + key) and
 * answers a repeat with the first attempt's result. Real DB, real wallet.
 */

import "server-only";

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq, lt, or } from "drizzle-orm";
import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "next-vibe/agent/ai-stream/testing/e2e-credit-user";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createGenericHandler } from "next-vibe/core/route/handler";
import { success } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import { NextRequest } from "next-vibe/ui/lib/request";

import { creditTransactions, creditWallets } from "@/credits/db";
import { FEATURE_COSTS } from "@/products/repository-client";

import runCodeDefinitions from "../../../agent/run-code/definition";
import { IDEMPOTENCY_KEY_HEADER_NAME } from "./constants";
import { idempotentRequests } from "./db";

// A priced POST, keyed like the media endpoints (the handler is a stub, so
// no sandbox runs).
// Typed as the concrete endpoint: a spread object is checked structurally
// against CreateApiEndpointAny and never matches; the concrete type does.
const keyed: typeof runCodeDefinitions.POST = {
  ...runCodeDefinitions.POST,
  idempotencyKey: true,
};
const endpoint: CreateApiEndpointAny = keyed;
const answer = runCodeDefinitions.POST.examples.responses.csvToXlsx;

const logger: EndpointLogger = {
  isDebugEnabled: false,
  debug: () => undefined,
  error: () => undefined,
  info: () => undefined,
  warn: () => undefined,
  vibe: () => undefined,
};

let buyer: E2ECreditUser;
beforeAll(async () => {
  buyer = await createE2ECreditUser("idempotency", 100);
});
afterAll(async () => {
  await db
    .delete(idempotentRequests)
    .where(eq(idempotentRequests.userId, buyer.user.id));
  await buyer.remove();
});

function keyedRequest(key: string | undefined): NextRequest {
  return new NextRequest("https://example.test/api/en-US/keyed", {
    method: "POST",
    headers: key === undefined ? {} : { [IDEMPOTENCY_KEY_HEADER_NAME]: key },
  });
}

function call(key: string | undefined): Parameters<
  ReturnType<typeof createGenericHandler<CreateApiEndpointAny>>
>[0] {
  return {
    data: runCodeDefinitions.POST.examples.requests.csvToXlsx,
    urlPathParams: {},
    locale: defaultLocale,
    logger,
    platform: Platform.NEXT_API,
    user: buyer.user,
    request: keyedRequest(key),
    toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
  };
}

async function charges(): Promise<number[]> {
  const rows = await db
    .select({ amount: creditTransactions.amount })
    .from(creditTransactions)
    .innerJoin(creditWallets, eq(creditWallets.id, creditTransactions.walletId))
    .where(
      and(
        // Free credits sit on the lead's wallet, purchased ones on the user's.
        or(
          eq(creditWallets.userId, buyer.user.id),
          eq(creditWallets.leadId, buyer.user.leadId),
        ),
        lt(creditTransactions.amount, 0),
      ),
    );
  return rows.map((row) => row.amount);
}

describe("idempotency key: one run and one charge per user action", () => {
  it("answers a repeat of the same key from the first run without a second charge", async () => {
    let runs = 0;
    const handler = createGenericHandler<CreateApiEndpointAny>({
      endpoint,
      handler: () => {
        runs += 1;
        return success({ ...answer, stdout: `run ${String(runs)}` });
      },
    });
    const before = (await charges()).length;
    const key = crypto.randomUUID();

    const first = await handler(call(key));
    const repeat = await handler(call(key));

    expect(first).toMatchObject({ success: true, data: { stdout: "run 1" } });
    expect(repeat).toEqual(first);
    expect(runs).toBe(1);
    const after = await charges();
    expect(after.length - before).toBe(1);
    expect(after.at(-1)).toBe(-FEATURE_COSTS.RUN_CODE);
  });

  it("makes a repeat that arrives while the first runs wait for its answer", async () => {
    let runs = 0;
    let finish: () => void = () => undefined;
    const gate = new Promise<void>((resolve) => {
      finish = resolve;
    });
    const handler = createGenericHandler<CreateApiEndpointAny>({
      endpoint,
      handler: async () => {
        runs += 1;
        await gate;
        return success({ ...answer, stdout: "slow run" });
      },
    });
    const before = (await charges()).length;
    const key = crypto.randomUUID();

    const first = handler(call(key));
    // Let the first attempt claim the key before the repeat arrives.
    await new Promise((resolve) => setTimeout(resolve, 200));
    const repeat = handler(call(key));
    await new Promise((resolve) => setTimeout(resolve, 200));
    finish();

    const [firstResult, repeatResult] = await Promise.all([first, repeat]);
    expect(firstResult).toMatchObject({ data: { stdout: "slow run" } });
    expect(repeatResult).toEqual(firstResult);
    expect(runs).toBe(1);
    expect((await charges()).length - before).toBe(1);
  });

  it("runs and bills a new key, and requests without a key, every time", async () => {
    let runs = 0;
    const handler = createGenericHandler<CreateApiEndpointAny>({
      endpoint,
      handler: () => {
        runs += 1;
        return success(answer);
      },
    });
    const before = (await charges()).length;

    await handler(call(crypto.randomUUID()));
    await handler(call(crypto.randomUUID()));
    await handler(call(undefined));

    expect(runs).toBe(3);
    expect((await charges()).length - before).toBe(3);
  });
});
