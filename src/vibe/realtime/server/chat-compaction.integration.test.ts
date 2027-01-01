import { afterAll, beforeAll, expect, it, spyOn } from "bun:test";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { AUTH_TOKEN_COOKIE_NAME, LEAD_ID_COOKIE_NAME } from "@/env/constants";

import {
  type CompactionHubRequest,
  compactionNoticeChannel,
  COMPACTION_HUB_PATH,
  COMPACTION_NOTICE_EVENT,
} from "../../agent/ai-stream/compaction/compaction-notice";
import { createCompactionDecision } from "../../agent/ai-stream/repository/compacting/notice";
import { createE2ECreditUser } from "../../agent/ai-stream/testing/e2e-credit-user";
import { cortexNodes } from "../../agent/cortex/db";
import * as cortexEmbeddings from "../../agent/cortex/embeddings/auto-embed";
import { rootlessToolExecutionContext } from "../../core/execution-context";
import { db } from "../../database";
import { defaultLocale } from "../../core/i18n/core/config";
import { createEndpointLogger } from "../../logger/server";
import { createTestSessionToken } from "../../tooling/testing/e2e/auth";
import {
  signCompactionRequest,
  COMPACTION_PROOF_HEADER,
} from "./chat-compaction-auth";
import * as hubAddress from "./keyed-signal";
import { startWebSocketServer, type WebSocketServerHandle } from "./server";
import { signWsTicket } from "./ws-ticket";

const subscribed = z.object({
  type: z.literal("subscribed"),
  channel: z.string(),
});
const noticeEvent = z.object({
  event: z.literal(COMPACTION_NOTICE_EVENT),
  data: z.object({ payload: z.record(z.string(), z.json()) }),
});

const logger = createEndpointLogger(false, defaultLocale);
let hub: WebSocketServerHandle | undefined;
let port = 0;
const fixture = { userId: "", leadId: "", token: "" };
let buyer: Awaited<ReturnType<typeof createE2ECreditUser>>;

beforeAll(async () => {
  buyer = await createE2ECreditUser("compaction-wire", 0);
  const session = await createTestSessionToken(buyer.user);
  expect(session.success).toBe(true);
  fixture.userId = buyer.user.id;
  fixture.leadId = buyer.user.leadId;
  fixture.token = session.success ? session.data : "";
  const probe = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch: () => new Response(null),
  });
  port = probe.port ?? 0;
  await probe.stop();
  hub = startWebSocketServer({ hostname: "127.0.0.1", port, logger });
}, 90_000);

afterAll(async () => {
  hub?.stop();
  await buyer?.remove();
});

const socketHeaders = (): Record<string, string> => ({
  Cookie: `${LEAD_ID_COOKIE_NAME}=${fixture.leadId}; ${AUTH_TOKEN_COOKIE_NAME}=${fixture.token}`,
});

function rpc(
  message: CompactionHubRequest,
  signal?: AbortSignal,
): Promise<Response> {
  const body = JSON.stringify(message);
  return fetch(`http://127.0.0.1:${port}${COMPACTION_HUB_PATH}`, {
    method: "POST",
    body,
    headers: { [COMPACTION_PROOF_HEADER]: signCompactionRequest(body) },
    signal,
  });
}

async function connect(channel: string, ticket?: string) {
  const query = ticket ? `?ticket=${encodeURIComponent(ticket)}` : "";
  const opened = Promise.withResolvers<void>();
  const ready = Promise.withResolvers<void>();
  const frames: Array<z.infer<typeof noticeEvent>["data"]["payload"]> = [];
  let receive = Promise.withResolvers<void>();
  const socket: WebSocket = Reflect.construct(WebSocket, [
    `ws://127.0.0.1:${port}/ws${query}`,
    { headers: ticket ? {} : socketHeaders() },
  ]);
  socket.addEventListener("open", () => opened.resolve());
  socket.addEventListener("message", (event) => {
    if (typeof event.data !== "string") {
      return;
    }
    const message = JSON.parse(event.data);
    const ack = subscribed.safeParse(message);
    if (ack.success && ack.data.channel === channel) {
      ready.resolve();
    }
    const noticeFrame = noticeEvent.safeParse(message);
    if (noticeFrame.success) {
      frames.push(noticeFrame.data.data.payload);
      receive.resolve();
    }
  });
  await opened.promise;
  socket.send(
    JSON.stringify({
      type: "subscribe",
      channel,
      replay: true,
      locale: defaultLocale,
    }),
  );
  await ready.promise;
  return {
    close: () => socket.close(),
    next: async () => {
      while (frames.length === 0) {
        await receive.promise;
        receive = Promise.withResolvers<void>();
      }
      return frames.shift();
    },
  };
}

it("shares the pending choice with a reloaded tab and the native ticket transport", async () => {
  const threadId = crypto.randomUUID();
  const channel = compactionNoticeChannel(fixture.userId, threadId);
  const body = {
    type: "wait",
    userId: fixture.userId,
    threadId,
    notice: {
      id: crypto.randomUUID(),
      threshold: 24_000,
      skillId: null,
      favoriteId: null,
    },
  } satisfies CompactionHubRequest;
  const abort = new AbortController();
  const first = await connect(channel);
  const { ticket } = await signWsTicket(buyer.user);
  const native = await connect(channel, ticket);
  try {
    const waiting = await rpc(body, abort.signal);
    expect(await first.next()).toEqual({ notice: body.notice });
    expect(await native.next()).toEqual({ notice: body.notice });
    first.close();
    const reloaded = await connect(channel);
    try {
      expect(await reloaded.next()).toEqual({ notice: body.notice });
      expect(
        (
          await rpc({
            type: "choose",
            userId: fixture.userId,
            threadId,
            id: body.notice.id,
            choice: "save",
          })
        ).status,
      ).toBe(204);
      expect(await waiting.json()).toBe("save");
    } finally {
      reloaded.close();
    }
  } finally {
    first.close();
    native.close();
    abort.abort();
  }
}, 120_000);

it("continues after the sole chat tab closes and skips a closed chat entirely", async () => {
  const threadId = crypto.randomUUID();
  const channel = compactionNoticeChannel(fixture.userId, threadId);
  const body = {
    type: "wait",
    userId: fixture.userId,
    threadId,
    notice: {
      id: crypto.randomUUID(),
      threshold: 24_000,
      skillId: null,
      favoriteId: null,
    },
  } satisfies CompactionHubRequest;
  expect(await (await rpc(body)).json()).toBe("shorten");
  const tab = await connect(channel);
  const abort = new AbortController();
  try {
    const waiting = await rpc(body, abort.signal);
    expect(await tab.next()).toEqual({ notice: body.notice });
    tab.close();
    expect(await waiting.json()).toBe("shorten");
  } finally {
    tab.close();
    abort.abort();
  }
}, 30_000);

it("writes the selected working state into the owner's Cortex", async () => {
  const threadId = crypto.randomUUID();
  const compactionId = crypto.randomUUID();
  const channel = compactionNoticeChannel(fixture.userId, threadId);
  const tab = await connect(channel);
  const abort = new AbortController();
  const hubUrl = spyOn(hubAddress, "localHubHttpUrl").mockImplementation(
    (path) => `http://127.0.0.1:${port}${path}`,
  );
  const embedding = spyOn(
    cortexEmbeddings,
    "queueEmbedding",
  ).mockImplementation(() => undefined);
  try {
    const decide = createCompactionDecision({
      user: buyer.user,
      locale: defaultLocale,
      logger,
      threadId,
      signal: abort.signal,
      context: rootlessToolExecutionContext(),
    });
    const waiting = decide(24_000);
    const payload = await tab.next();
    const seen = z
      .object({ notice: z.object({ id: z.uuid() }) })
      .parse(payload);
    await rpc({
      type: "choose",
      userId: fixture.userId,
      threadId,
      id: seen.notice.id,
      choice: "save",
    });
    const save = await waiting;
    const state =
      "The harbor scene starts at dusk. Next: update the scene notes.";
    expect(await save?.(compactionId, state)).toBe(true);
    const [saved] = await db
      .select({ content: cortexNodes.content })
      .from(cortexNodes)
      .where(
        and(
          eq(cortexNodes.userId, fixture.userId),
          eq(
            cortexNodes.path,
            `/documents/chat-state/${threadId}/${compactionId}.md`,
          ),
        ),
      );
    expect(saved?.content).toBe(state);
  } finally {
    tab.close();
    abort.abort();
    embedding.mockRestore();
    hubUrl.mockRestore();
  }
}, 30_000);
