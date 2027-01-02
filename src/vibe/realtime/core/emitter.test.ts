import { expect, it, mock, spyOn } from "bun:test";

import { buildSseMessageRow } from "../../agent/ai-stream/repository/messages/db-writer/sse-row";
import { ChatMessageRole } from "../../agent/chat/enum";
import messagesDefinition from "../../agent/chat/threads/[threadId]/messages/definition";
import { DefaultFolderId } from "../../core/execution-context";
import type { JwtPayloadType } from "../../identity/auth/types";
import type { EndpointLogger } from "../../logger/types";
import { createEndpointEmitter } from "./emitter";
import {
  clearLocalBroadcast,
  expectLocalBroadcast,
  registerLocalBroadcast,
} from "./local-broadcast";
import { clearRemoteRelay, registerRemoteRelay } from "./relay-hook";
import { parseWsClientFrame, parseWsFrame, type WsWireMessage } from "./types";

it("keeps live and replayed tool previews compatible with older pages", () => {
  const { GET } = messagesDefinition;
  const id = "11111111-1111-4111-8111-111111111111";
  const user: JwtPayloadType = {
    isPublic: true,
    leadId: "fixture-lead",
    roles: [],
  };
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info: () => undefined,
    warn: () => undefined,
    error: () => undefined,
    vibe: () => undefined,
  };
  const frames: WsWireMessage[] = [];
  registerLocalBroadcast({
    broadcastToAll: (channel, event, data) => {
      frames.push({ channel, event, data, seq: frames.length + 1 });
    },
    broadcastBatch: () => undefined,
    isChannelLive: () => true,
    closeConnectorSocket: () => undefined,
  });
  try {
    const emit = createEndpointEmitter(GET, logger, user, {
      urlPathParams: { threadId: id },
      requestData: { rootFolderId: DefaultFolderId.INCOGNITO },
    });
    emit("tool-input-preview", {
      clientEventVersion: 2,
      responseData: {
        messages: [
          buildSseMessageRow({ id, threadId: id, role: ChatMessageRole.TOOL }),
        ],
      },
    });
    emit("tool-input-discarded", {
      clientEventVersion: 2,
      responseData: { messages: [{ id }] },
    });
    emit("content-delta", {
      responseData: { messages: [{ id, content: "Hi" }] },
      payload: { offset: 0 },
    });

    const replay = JSON.stringify({ type: "batch", events: frames });
    const first = frames[0];
    // Redis retains only the first 128 bytes of the serialized publish argument.
    const publishPrefix = Buffer.from(
      JSON.stringify({ event: first?.event, data: first?.data }).slice(1),
    ).subarray(0, 128).toString();
    expect(publishPrefix).toContain('"eventName":"tool-input-preview"');
    const olderPage = parseWsFrame(replay);
    const currentPage = parseWsClientFrame(replay);
    expect(olderPage && "events" in olderPage && olderPage.events
      .filter(({ event }) => event === "__event__")
      .map(({ data }) => data.eventName)).toEqual(["content-delta"]);
    expect(currentPage && "events" in currentPage && currentPage.events
      .filter(({ event }) => event === "__event__")
      .map(({ data, seq }) => [data.eventName, seq])).toEqual([
      ["tool-input-preview", 1],
      ["tool-input-discarded", 2],
      ["content-delta", 3],
    ]);
    expect(parseWsClientFrame(JSON.stringify(frames[0]))).toMatchObject({
      event: "__event__",
      data: { eventName: "tool-input-preview" },
      seq: 1,
    });
  } finally {
    clearLocalBroadcast();
  }
});

it("reads chat event declarations once and relays each content delta after local delivery", () => {
  const { GET } = messagesDefinition;
  const declarations = GET.events;
  const originalEvents = Object.getOwnPropertyDescriptor(GET, "events");
  const readDeclarations = mock(() => declarations);
  const threadId = "11111111-1111-4111-8111-111111111111";
  const user: JwtPayloadType = {
    isPublic: false,
    id: "fixture-user",
    leadId: "fixture-lead",
    roles: [],
  };
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info: () => undefined,
    warn: () => undefined,
    error: () => undefined,
    vibe: () => undefined,
  };
  const order: string[] = [];
  registerLocalBroadcast({
    broadcastToAll: (_channel, _event, envelope) => {
      order.push(`local ${envelope.eventName}`);
    },
    broadcastBatch: () => undefined,
    isChannelLive: () => true,
    closeConnectorSocket: () => undefined,
  });
  registerRemoteRelay(({ envelope, syncDomain }) => {
    order.push(`remote ${syncDomain ?? "none"} ${envelope.eventName}`);
  });
  try {
    Object.defineProperty(GET, "events", {
      configurable: true,
      get: readDeclarations,
    });
    const urlPathParams = { threadId };
    const emit = createEndpointEmitter(GET, logger, user, {
      urlPathParams,
      requestData: { rootFolderId: DefaultFolderId.PRIVATE },
    });
    for (const [content, offset] of [
      ["hello", 0],
      [" there", 5],
    ] as const) {
      emit("content-delta", {
        urlPathParams,
        responseData: { messages: [{ id: threadId, content }] },
        payload: { offset },
      });
    }
    expect(order).toEqual([
      "local content-delta",
      "remote threads content-delta",
      "local content-delta",
      "remote threads content-delta",
    ]);
    expect(readDeclarations).toHaveBeenCalledTimes(1);
  } finally {
    clearRemoteRelay();
    clearLocalBroadcast();
    if (originalEvents) {
      Object.defineProperty(GET, "events", originalEvents);
    } else {
      Reflect.deleteProperty(GET, "events");
    }
  }
});

it("coalesces queued cross-process /ws/broadcast bursts into ordered batch POSTs", async () => {
  const { GET } = messagesDefinition;
  const threadId = "22222222-2222-4222-8222-222222222222";
  const user: JwtPayloadType = {
    isPublic: false,
    id: "fixture-user",
    leadId: "fixture-lead",
    roles: [],
  };
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info: () => undefined,
    warn: () => undefined,
    error: () => undefined,
    vibe: () => undefined,
  };
  clearLocalBroadcast();
  clearRemoteRelay();
  const bodies: string[] = [];
  let releaseFirst: (() => void) | undefined;
  const fetchSpy = spyOn(globalThis, "fetch");
  const firstStarted = new Promise<void>((resolve) => {
    // Wait on the first fetch so follow-up emits queue behind it.
    fetchSpy.mockImplementation(
      Object.assign(
        async (
          ...[, init]: [
            input: string | URL | RequestInfo,
            init?: RequestInit,
          ]
        ): Promise<Response> => {
          const body = typeof init?.body === "string" ? init.body : "";
          bodies.push(body);
          if (bodies.length === 1) {
            resolve();
            await new Promise<void>((done) => {
              releaseFirst = done;
            });
          }
          return new Response("ok", { status: 200 });
        },
        { preconnect: globalThis.fetch.preconnect },
      ),
    );
  });
  const published: number[] = [];
  let publishIndex = 0;
  const urlPathParams = { threadId };
  const emit = createEndpointEmitter(GET, logger, user, {
    urlPathParams,
    requestData: { rootFolderId: DefaultFolderId.PRIVATE },
    observePublish: () => {
      const idx = publishIndex++;
      return () => {
        published.push(idx);
      };
    },
  });
  try {
    emit("content-delta", {
      urlPathParams,
      responseData: { messages: [{ id: threadId, content: "a" }] },
      payload: { offset: 0 },
    });
    await firstStarted;
    for (const [index, chunk] of ["b", "c", "d"].entries()) {
      emit("content-delta", {
        urlPathParams,
        responseData: { messages: [{ id: threadId, content: chunk }] },
        payload: { offset: index + 1 },
      });
    }
    releaseFirst?.();
    // Wait until all 4 publish callbacks have fired.
    const deadline = Date.now() + 2000;
    while (published.length < 4 && Date.now() < deadline) {
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 10);
      });
    }
    expect(published).toEqual([0, 1, 2, 3]);
    expect(bodies).toHaveLength(2);
    expect(bodies[0]).not.toContain('"type":"batch"');
    expect(bodies[1]).toContain('"type":"batch"');
    expect(bodies[1]).toContain('"content":"b"');
    expect(bodies[1]).toContain('"content":"c"');
    expect(bodies[1]).toContain('"content":"d"');
  } finally {
    mock.restore();
  }
});

it("posts nothing while this process has yet to open its own proxy", () => {
  const { GET } = messagesDefinition;
  const user: JwtPayloadType = {
    isPublic: true,
    leadId: "fixture-lead",
    roles: [],
  };
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info: () => undefined,
    warn: () => undefined,
    error: () => undefined,
    vibe: () => undefined,
  };
  const fetchSpy = spyOn(globalThis, "fetch");
  const frames: string[] = [];
  expectLocalBroadcast();
  try {
    const emit = createEndpointEmitter(GET, logger, user, {
      urlPathParams: { threadId: "11111111-1111-4111-8111-111111111111" },
      requestData: { rootFolderId: DefaultFolderId.INCOGNITO },
    });
    emit("content-delta", {
      responseData: { messages: [] },
      payload: { offset: 0 },
    });
    expect(fetchSpy).not.toHaveBeenCalled();

    registerLocalBroadcast({
      broadcastToAll: (channel) => {
        frames.push(channel);
      },
      broadcastBatch: () => undefined,
      isChannelLive: () => true,
      closeConnectorSocket: () => undefined,
    });
    emit("content-delta", {
      responseData: { messages: [] },
      payload: { offset: 0 },
    });
    expect(frames).toHaveLength(1);
  } finally {
    clearLocalBroadcast();
    fetchSpy.mockRestore();
  }
});
