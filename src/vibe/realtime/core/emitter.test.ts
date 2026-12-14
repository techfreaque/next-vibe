import { expect, it, mock, spyOn } from "bun:test";

import messagesDefinition from "../../agent/chat/threads/[threadId]/messages/definition";
import { DefaultFolderId } from "../../core/execution-context";
import type { JwtPayloadType } from "../../identity/auth/types";
import type { EndpointLogger } from "../../logger/types";
import { createEndpointEmitter } from "./emitter";
import { clearLocalBroadcast, registerLocalBroadcast } from "./local-broadcast";
import { clearRemoteRelay, registerRemoteRelay } from "./relay-hook";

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
    for (const content of ["hello", " there"]) {
      emit("content-delta", {
        urlPathParams,
        responseData: { messages: [{ id: threadId, content }] },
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
          ...[, init]: Parameters<typeof fetch>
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
    });
    await firstStarted;
    for (const chunk of ["b", "c", "d"]) {
      emit("content-delta", {
        urlPathParams,
        responseData: { messages: [{ id: threadId, content: chunk }] },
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
