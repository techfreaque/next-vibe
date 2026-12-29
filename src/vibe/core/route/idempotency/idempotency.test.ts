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

import { afterAll, beforeAll, describe, expect, it, spyOn } from "bun:test";
import { and, eq, lt, or } from "drizzle-orm";
import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "next-vibe/agent/ai-stream/testing/e2e-credit-user";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createGenericHandler } from "next-vibe/core/route/handler";
import { success } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import { NextRequest } from "next-vibe/ui/lib/request";

import { getFreeTierCreditRatio } from "next-vibe/agent/models/models";

import { creditTransactions, creditWallets } from "@/credits/db";
import { FEATURE_COSTS } from "@/products/repository-client";

import { AiStreamRepository } from "../../../agent/ai-stream/repository";
import streamDefinitions from "../../../agent/ai-stream/stream/definition";
import { scopedTranslation as streamTranslation } from "../../../agent/ai-stream/stream/i18n";
import { ChatStreamRepository } from "../../../agent/ai-stream/stream/repository";
import runCodeDefinitions from "../../../agent/tools/run-code/definition";
import { IdempotencyCleanupRepository } from "./cleanup/repository";
import {
  IDEMPOTENCY_KEY_HEADER_NAME,
  IDEMPOTENT_ABANDONED_MS,
  IDEMPOTENT_MAX_STORED_ANSWER_CHARS,
  IDEMPOTENT_RETENTION_MS,
} from "./constants";
import { idempotentRequests } from "./db";
import { scopedTranslation } from "./i18n";
import { IdempotentRequestRepository } from "./repository";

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

function keyedRequest(
  key: string | undefined,
  signal?: AbortSignal,
): NextRequest {
  return new NextRequest("https://example.test/api/en-US/keyed", {
    method: "POST",
    headers: key === undefined ? {} : { [IDEMPOTENCY_KEY_HEADER_NAME]: key },
    signal,
  });
}

function call(
  key: string | undefined,
  user: E2ECreditUser["user"] = buyer.user,
  signal?: AbortSignal,
): Parameters<ReturnType<typeof createGenericHandler<CreateApiEndpointAny>>>[0] {
  return {
    data: runCodeDefinitions.POST.examples.requests.csvToXlsx,
    urlPathParams: {},
    locale: defaultLocale,
    logger,
    platform: Platform.NEXT_API,
    user,
    request: keyedRequest(key, signal),
    toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
  };
}

function observeClaimPolls(request: NextRequest, count = 1): {
  waiting: Promise<void>;
  restore: () => void;
} {
  const waiting = Promise.withResolvers<void>();
  const register = request.signal.addEventListener.bind(request.signal);
  let remaining = count;
  const listener = spyOn(request.signal, "addEventListener").mockImplementation(
    (
      type: string,
      callback: EventListenerOrEventListenerObject,
      options?: boolean | AddEventListenerOptions,
    ) => {
      register(type, callback, options);
      if (type === "abort" && --remaining === 0) {
        waiting.resolve();
      }
    },
  );
  return { waiting: waiting.promise, restore: () => listener.mockRestore() };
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
    // This buyer pays from free credits, which are exempt from the price ramp.
    expect(after.at(-1)).toBeCloseTo(
      -FEATURE_COSTS.RUN_CODE * getFreeTierCreditRatio(),
      5,
    );
  });

  it("makes a repeat that arrives while the first runs wait for its answer", async () => {
    let runs = 0;
    const entered = Promise.withResolvers<void>();
    const finish = Promise.withResolvers<void>();
    const handler = createGenericHandler<CreateApiEndpointAny>({
      endpoint,
      handler: async () => {
        runs += 1;
        entered.resolve();
        await finish.promise;
        return success({ ...answer, stdout: "slow run" });
      },
    });
    const before = (await charges()).length;
    const key = crypto.randomUUID();

    const first = handler(call(key));
    const request = keyedRequest(key);
    const polls = observeClaimPolls(request);
    try {
      await entered.promise;
      const repeat = handler({ ...call(key), request });
      await polls.waiting;
      finish.resolve();

      const [firstResult, repeatResult] = await Promise.all([first, repeat]);
      expect(firstResult).toMatchObject({ data: { stdout: "slow run" } });
      expect(repeatResult).toEqual(firstResult);
      expect(runs).toBe(1);
      expect((await charges()).length - before).toBe(1);
    } finally {
      finish.resolve();
      polls.restore();
    }
  });

  it("makes a resend wait through a long first attempt and answers its result with one charge", async () => {
    // Prod pVeMEQnNCDuLoj3E 12-19: a 40 s iOS image generation got a resend
    // with the same key at +25 s. The resend must wait for that run (the
    // endpoint has no deadline) and answer its result, never a second run.
    let runs = 0;
    const entered = Promise.withResolvers<void>();
    const finish = Promise.withResolvers<void>();
    const handler = createGenericHandler<CreateApiEndpointAny>({
      endpoint,
      handler: async () => {
        runs += 1;
        entered.resolve();
        await finish.promise;
        return success({ ...answer, stdout: "long run" });
      },
    });
    const before = (await charges()).length;
    const key = crypto.randomUUID();

    const first = handler(call(key));
    const request = keyedRequest(key);
    const polls = observeClaimPolls(request, 4);
    try {
      await entered.promise;
      const resend = handler({ ...call(key), request });
      // Keep the first attempt open through several real replay polls.
      await polls.waiting;
      finish.resolve();
      const [firstResult, resendResult] = await Promise.all([first, resend]);

      expect(firstResult).toMatchObject({ data: { stdout: "long run" } });
      expect(resendResult).toEqual(firstResult);
      expect(runs).toBe(1);
      expect((await charges()).length - before).toBe(1);
    } finally {
      finish.resolve();
      polls.restore();
    }
  });

  it("runs a resend in place of a first attempt that died without an answer", async () => {
    let runs = 0;
    const handler = createGenericHandler<CreateApiEndpointAny>({
      endpoint,
      handler: () => {
        runs += 1;
        return success({ ...answer, stdout: "takeover run" });
      },
    });
    const key = crypto.randomUUID();
    // A claim still "running" past the abandon bound of an endpoint without
    // a deadline: its process died (deploy, crash) before storing an answer.
    await db.insert(idempotentRequests).values({
      userId: buyer.user.id,
      endpoint: `${keyed.path.join("/")}/${keyed.method}`,
      idempotencyKey: key,
      status: "running",
      createdAt: new Date(Date.now() - IDEMPOTENT_ABANDONED_MS - 60_000),
    });

    const result = await handler(call(key));

    expect(runs).toBe(1);
    expect(result).toMatchObject({ data: { stdout: "takeover run" } });
  });

  it("ends a resend's wait when its caller hangs up, and the next resend replays", async () => {
    let runs = 0;
    const entered = Promise.withResolvers<void>();
    const finish = Promise.withResolvers<void>();
    const handler = createGenericHandler<CreateApiEndpointAny>({
      endpoint,
      handler: async () => {
        runs += 1;
        entered.resolve();
        await finish.promise;
        return success({ ...answer, stdout: "outlived run" });
      },
    });
    const key = crypto.randomUUID();

    const first = handler(call(key));
    const caller = new AbortController();
    const request = keyedRequest(key, caller.signal);
    const polls = observeClaimPolls(request);
    try {
      await entered.promise;
      const leaving = handler({ ...call(key), request });
      await polls.waiting;
      caller.abort();
      const left = await leaving;
      finish.resolve();
      const firstResult = await first;
      const next = await handler(call(key));

      expect(left).toMatchObject({ success: false });
      expect(next).toEqual(firstResult);
      expect(runs).toBe(1);
    } finally {
      caller.abort();
      finish.resolve();
      polls.restore();
    }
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

// Every browser and native write is keyed by default (usesIdempotencyKey):
// no definition flag, the same claim as the paid endpoints above.
const unflagged: CreateApiEndpointAny = runCodeDefinitions.POST;
const ownGuard: typeof runCodeDefinitions.POST = {
  ...runCodeDefinitions.POST,
  idempotencyKey: false,
};

describe("idempotency key by default on every keyed write", () => {
  it("runs a double submit of one action once and answers both", async () => {
    let runs = 0;
    const entered = Promise.withResolvers<void>();
    const finish = Promise.withResolvers<void>();
    const handler = createGenericHandler<CreateApiEndpointAny>({
      endpoint: unflagged,
      handler: async () => {
        runs += 1;
        entered.resolve();
        await finish.promise;
        return success({ ...answer, stdout: `run ${String(runs)}` });
      },
    });
    const key = crypto.randomUUID();

    const initial = handler(call(key));
    const request = keyedRequest(key);
    const polls = observeClaimPolls(request);
    try {
      await entered.promise;
      const repeat = handler({ ...call(key), request });
      await polls.waiting;
      finish.resolve();
      const [first, second] = await Promise.all([initial, repeat]);

      expect(runs).toBe(1);
      expect(first).toMatchObject({ success: true, data: { stdout: "run 1" } });
      expect(second).toEqual(first);
    } finally {
      finish.resolve();
      polls.restore();
    }
  });

  it("answers a resend after a lost response with the first result", async () => {
    let runs = 0;
    const handler = createGenericHandler<CreateApiEndpointAny>({
      endpoint: unflagged,
      handler: () => {
        runs += 1;
        return success({ ...answer, stdout: `run ${String(runs)}` });
      },
    });
    const key = crypto.randomUUID();

    // The first answer is lost on the network; the browser resends the key.
    const lost = await handler(call(key));
    const resend = await handler(call(key));

    expect(runs).toBe(1);
    expect(resend).toEqual(lost);
  });

  it("runs a call without a key every time, as before", async () => {
    let runs = 0;
    const handler = createGenericHandler<CreateApiEndpointAny>({
      endpoint: unflagged,
      handler: () => {
        runs += 1;
        return success(answer);
      },
    });

    const claims = async (): Promise<number> =>
      (
        await db
          .select({ id: idempotentRequests.id })
          .from(idempotentRequests)
          .where(eq(idempotentRequests.userId, buyer.user.id))
      ).length;
    const before = await claims();

    await handler(call(undefined));
    await handler(call(undefined));

    expect(runs).toBe(2);
    expect(await claims()).toBe(before);
  });

  it("never claims an endpoint that keeps its own guard", async () => {
    let runs = 0;
    const handler = createGenericHandler<CreateApiEndpointAny>({
      endpoint: ownGuard,
      handler: () => {
        runs += 1;
        return success(answer);
      },
    });
    const key = crypto.randomUUID();

    await handler(call(key));
    await handler(call(key));

    expect(runs).toBe(2);
    const [row] = await db
      .select({ id: idempotentRequests.id })
      .from(idempotentRequests)
      .where(eq(idempotentRequests.idempotencyKey, key));
    expect(row).toBeUndefined();
  });

  it("answers a repeat of a large answer with already-ran, never a second run", async () => {
    let runs = 0;
    const big = "x".repeat(IDEMPOTENT_MAX_STORED_ANSWER_CHARS + 1);
    const handler = createGenericHandler<CreateApiEndpointAny>({
      endpoint: unflagged,
      handler: () => {
        runs += 1;
        return success({ ...answer, stdout: big });
      },
    });
    const key = crypto.randomUUID();

    const first = await handler(call(key));
    const repeat = await handler(call(key));

    expect(runs).toBe(1);
    expect(first).toMatchObject({ success: true });
    expect(repeat).toMatchObject({
      success: false,
      errorType: { errorKey: "errorTypes.conflict" },
    });
    const [row] = await db
      .select({ response: idempotentRequests.response })
      .from(idempotentRequests)
      .where(eq(idempotentRequests.idempotencyKey, key));
    expect(row?.response).toBeNull();
  });

  it("refuses with a retryable error and does not run when the claim fails", async () => {
    let runs = 0;
    const handler = createGenericHandler<CreateApiEndpointAny>({
      endpoint: unflagged,
      handler: () => {
        runs += 1;
        return success(answer);
      },
    });
    // A claim row whose owner does not exist: the insert fails like a
    // database outage would.
    const ghost = { ...buyer.user, id: crypto.randomUUID() };

    const result = await handler(call(crypto.randomUUID(), ghost));

    expect(runs).toBe(0);
    expect(result).toMatchObject({ success: false, idempotentRetry: true });
  });
});

it("acknowledges concurrent Answer as AI copies with only one stream dispatch", async () => {
  const threadId = crypto.randomUUID();
  const replyId = crypto.randomUUID();
  const dispatch = spyOn(AiStreamRepository, "createAiStream").mockResolvedValue(
    success({ success: true, messageId: replyId, responseThreadId: threadId }),
  );
  try {
    const data = streamDefinitions.POST.requestSchema.parse({
      ...streamDefinitions.POST.examples.requests?.default,
      operation: "answer-as-ai",
      rootFolderId: DefaultFolderId.PRIVATE,
      threadId,
      userMessageId: crypto.randomUUID(),
    });
    const run = () =>
      ChatStreamRepository.start({
        data,
        t: streamTranslation.scopedT(defaultLocale).t,
        locale: defaultLocale,
        logger,
        user: buyer.user,
        toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
      });

    const [first, repeat] = await Promise.all([run(), run()]);
    expect(first).toMatchObject({ success: true, data: { messageId: replyId } });
    expect(repeat).toEqual(first);
    expect(dispatch).toHaveBeenCalledTimes(1);
  } finally {
    dispatch.mockRestore();
  }
});

it("keeps an ambiguous Answer as AI claim instead of dispatching a repeat", async () => {
  const key = crypto.randomUUID();
  await db.insert(idempotentRequests).values({
    userId: buyer.user.id,
    endpoint: "answer-as-ai-fixture",
    idempotencyKey: key,
    status: "running",
    createdAt: new Date(Date.now() - IDEMPOTENT_ABANDONED_MS - 60_000),
  });
  const result = await IdempotentRequestRepository.claim({
    user: buyer.user,
    endpoint: "answer-as-ai-fixture",
    key,
    logger,
    takeover: false,
    runBoundMs: null,
  });
  expect(result).toEqual({ kind: "already-ran" });
});

describe("idempotency claim cleanup", () => {
  it("deletes only expired claims, in batches", async () => {
    const old = new Date(Date.now() - IDEMPOTENT_RETENTION_MS - 60_000);
    const keys = Array.from({ length: 5 }, () => crypto.randomUUID());
    await db.insert(idempotentRequests).values(
      keys.map((key, index) => ({
        userId: buyer.user.id,
        endpoint: "cleanup-test/POST",
        idempotencyKey: key,
        status: "settled" as const,
        response: null,
        createdAt: index < 4 ? old : new Date(),
      })),
    );

    const result = await IdempotencyCleanupRepository.cleanup(
      logger,
      scopedTranslation.scopedT(defaultLocale).t,
      { batchSize: 2, pauseMs: 0 },
    );

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.deleted).toBeGreaterThanOrEqual(4);
      expect(result.data.batches).toBeGreaterThanOrEqual(3);
    }
    const left = await db
      .select({ key: idempotentRequests.idempotencyKey })
      .from(idempotentRequests)
      .where(eq(idempotentRequests.endpoint, "cleanup-test/POST"));
    expect(left.map((row) => row.key)).toEqual([keys[4]]);
  });
});
