import { join } from "node:path";

import { spyOn } from "bun:test";
import { and, eq, like, lt } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { REMOTE_TOOL_CONFIRMED_HEADER } from "next-vibe/execute-tool/constants";
import executeDefinition from "next-vibe/execute-tool/definition";
import { POST as executeTool } from "next-vibe/execute-tool/route";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import remoteBridgeDefinition from "next-vibe/realtime/remote-event-bridge/definition";
import { POST as receiveRemoteEvent } from "next-vibe/realtime/remote-event-bridge/route";
import {
  instanceIdentities,
  remoteConnections,
} from "next-vibe/remote-connection/db";
import { RemoteConnectionRepository } from "next-vibe/remote-connection/repository";
import { type RemoteToolCapability } from "next-vibe/remote-connection/schema";
import syncDefinition from "next-vibe/remote-connection/sync/definition";
import { POST as syncRemote } from "next-vibe/remote-connection/sync/route";
import { createTestSessionToken } from "next-vibe/tooling/testing/e2e/auth";
import { NextRequest } from "next-vibe/ui/lib/request";
import { z } from "zod";

import { CAPABILITIES_VERSION } from "@/generated/remote-capabilities/version";

import { CORTEX_MKDIR_ALIAS } from "../../../../cortex/constants";
import { FETCH_URL_ALIAS } from "../../../../tools/fetch-url-content/constants";
import { gatewayWalletSnapshot } from "./gateway-wallet.fixture";

export const GATEWAY_CALLER = "gateway-caller";
export const GATEWAY_PEER = "gateway-peer";
export const syncScope = {
  memories: false,
  documents: false,
  skills: false,
  favorites: false,
  threads: false,
};

const executePath = `/api/${defaultLocale}/${executeDefinition.POST.path.join("/")}`;
const bridgePath = `/api/${defaultLocale}/${remoteBridgeDefinition.POST.path.join("/")}`;
const syncPath = `/api/${defaultLocale}/${syncDefinition.POST.path.join("/")}`;
const dispatchBody = z.object({
  toolName: z.string(),
  input: z
    .object({
      payload: z.object({ envelope: z.object({ eventName: z.string() }) }),
    })
    .optional()
    .catch(undefined),
});

interface Delivery {
  destination: "caller" | "peer";
  tool: string;
  event?: string;
  confirmed: boolean;
}

export const peerConfig = z.object({
  caller: z.object({
    id: z.string(),
    leadId: z.string(),
    token: z.string(),
    url: z.string(),
  }),
  path: z.string(),
  delayWrite: z.boolean(),
  paidFetch: z.boolean().optional(),
});

export const peerSnapshot = z.object({
  events: z.array(z.string()),
  writes: z.array(z.string()),
  directories: z.array(z.object({ owner: z.string().nullable() })),
  taskOwner: z.string().nullable(),
  history: z.json().nullable(),
  wallet: gatewayWalletSnapshot.optional(),
});
const peerReady = z.object({
  event: z.literal("ready"),
  id: z.string(),
  leadId: z.string(),
  token: z.string(),
  url: z.string(),
});
const peerReply = z.object({
  event: z.literal("snapshot"),
  requestId: z.string(),
  value: peerSnapshot,
});
type PeerSnapshot = z.infer<typeof peerSnapshot>;

interface GatewayReplayWire {
  deliveries: Delivery[];
  unexpected: string[];
  failures: string[];
  drain: () => Promise<void>;
  setPeerOrigin: (origin: string) => void;
  receive: (request: Request) => Promise<Response>;
  restore: () => void;
}

interface GatewayFixturePeer {
  userId: string;
  read: (taskId?: string) => Promise<PeerSnapshot>;
  release: () => void;
  close: () => Promise<void>;
}
export const peerCommand = z.discriminatedUnion("action", [
  z.object({ action: z.literal("release") }),
  z.object({
    action: z.literal("snapshot"),
    requestId: z.string(),
    taskId: z.string().optional(),
  }),
]);

export async function dispatchGatewayWire(
  request: Request,
  observe?: (request: Request, body: string) => void,
): Promise<Response> {
  const { url, method, headers, signal } = request;
  if (method !== "POST") {
    return new Response(null, { status: 404 });
  }
  // Buffer exactly once. A Bun server request's native body is a single reader,
  // and a second read through a NextRequest wrapping its consumed clone can stall.
  const body = await request.text();
  observe?.(request, body);
  const next = new NextRequest(url, { method, headers, signal, body });
  const params = Promise.resolve({ locale: defaultLocale });
  if (next.nextUrl.pathname === executePath) {
    return await executeTool(next, { params });
  }
  if (next.nextUrl.pathname === bridgePath) {
    return await receiveRemoteEvent(next, { params });
  }
  if (next.nextUrl.pathname === syncPath) {
    return await syncRemote(next, { params });
  }
  return new Response(null, { status: 404 });
}

// A wire tap and network allowlist. Both actors process normal authenticated
// application requests and run their own dispatcher against separate databases.
export function replayGatewayWire(): GatewayReplayWire {
  const deliveries: Delivery[] = [];
  const unexpected: string[] = [];
  const failures: string[] = [];
  const inFlight = new Set<Promise<Response>>();
  const realFetch = globalThis.fetch;
  let peerOrigin: string | undefined;
  const track = (
    request: Request,
    response: Promise<Response>,
  ): Promise<Response> => {
    const path = new URL(request.url).pathname;
    inFlight.add(response);
    void response.then(
      (settled): boolean => {
        if (!settled.ok) {
          failures.push(
            `${request.method} ${path} returned HTTP ${settled.status}`,
          );
        }
        return inFlight.delete(response);
      },
      (error: Error): boolean => {
        failures.push(`${request.method} ${path} failed: ${error.message}`);
        return inFlight.delete(response);
      },
    );
    return response;
  };
  const record = (
    request: Request,
    body: string,
    destination: Delivery["destination"],
  ): void => {
    if (new URL(request.url).pathname !== executePath) {
      return;
    }
    const dispatch = dispatchBody.parse(JSON.parse(body));
    deliveries.push({
      destination,
      tool: dispatch.toolName,
      event: dispatch.input?.payload.envelope.eventName,
      confirmed: request.headers.get(REMOTE_TOOL_CONFIRMED_HEADER) === "1",
    });
  };
  const replay = spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(
      async (
        input: Parameters<typeof fetch>[0],
        init?: Parameters<typeof fetch>[1],
      ): Promise<Response> => {
        const request = new Request(input, init);
        const { origin, pathname } = new URL(request.url);
        if (origin === peerOrigin && request.method === "POST") {
          const body = await request.text();
          record(request, body, "peer");
          return await track(
            request,
            realFetch(request.url, {
              method: request.method,
              headers: request.headers,
              signal: request.signal,
              body,
              redirect: "error",
            }),
          );
        }
        unexpected.push(`${request.method} ${origin}${pathname}`);
        return Promise.reject(new Error("Unrecorded gateway replay request"));
      },
      realFetch,
    ),
  );
  return {
    deliveries,
    unexpected,
    failures,
    drain: async (): Promise<void> => {
      while (inFlight.size > 0) {
        await Promise.allSettled(inFlight);
      }
    },
    setPeerOrigin: (origin: string): void => {
      peerOrigin = origin;
    },
    receive: (request: Request): Promise<Response> =>
      track(
        request,
        dispatchGatewayWire(request, (source, body) =>
          record(source, body, "caller"),
        ),
      ),
    restore: (): void => {
      replay.mockRestore();
    },
  };
}

export async function connectGatewayFixture(opts: {
  caller: JwtPrivatePayloadType;
  path: string;
  delayWrite: boolean;
  paidFetch?: boolean;
  wire: GatewayReplayWire;
}): Promise<GatewayFixturePeer> {
  const { caller, path, delayWrite, paidFetch, wire } = opts;
  const callerToken = await createTestSessionToken(caller);
  if (!callerToken.success) {
    return Promise.reject(new Error("Could not create fixture caller session"));
  }
  const callerServer = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch: wire.receive,
  });
  const ready = Promise.withResolvers<z.infer<typeof peerReady>>();
  const replies = new Map<
    string,
    ReturnType<typeof Promise.withResolvers<PeerSnapshot>>
  >();
  const child = Bun.spawn(
    [
      process.execPath,
      // The peer is a test process too: it needs the same request guard.
      "--preload",
      join(import.meta.dir, "../../../testing/setup-tests.ts"),
      join(import.meta.dir, "gateway-remote-peer.fixture.ts"),
    ],
    {
      env: {
        ...process.env,
        DATABASE_URL: "postgres://postgres@127.0.0.1:1/gateway_fixture",
        WS_PUBSUB_TYPE: "local",
        VIBE_GATEWAY_PEER_CONFIG: JSON.stringify({
          caller: {
            id: caller.id,
            leadId: caller.leadId,
            token: callerToken.data,
            url: callerServer.url.origin,
          },
          path,
          delayWrite,
          paidFetch,
        }),
      },
      stdout: "inherit",
      stderr: "inherit",
      ipc(message) {
        const peer = peerReady.safeParse(message);
        if (peer.success) {
          ready.resolve(peer.data);
        }
        const snapshot = peerReply.safeParse(message);
        if (snapshot.success) {
          const { requestId, value } = snapshot.data;
          replies.get(requestId)?.resolve(value);
          replies.delete(requestId);
        }
      },
    },
  );
  void child.exited.then((code): undefined => {
    const error = new Error(`Gateway peer exited (${code})`);
    ready.reject(error);
    for (const pending of replies.values()) {
      pending.reject(error);
    }
    replies.clear();
    return undefined;
  });
  const close = async (): Promise<void> => {
    child.kill();
    await child.exited;
    await callerServer.stop(true);
  };
  try {
    const peer = await ready.promise;
    wire.setPeerOrigin(peer.url);
    const capabilities: RemoteToolCapability[] = [
      {
        toolName: CORTEX_MKDIR_ALIAS,
        title: "Create directory",
        description: "Create a Cortex directory",
        aliases: [CORTEX_MKDIR_ALIAS],
        fields: {},
        executionMode: "via-execute-route",
        isAsync: true,
        instanceId: GATEWAY_PEER,
      },
    ];
    if (paidFetch) {
      capabilities.push({
        toolName: FETCH_URL_ALIAS,
        title: "Fetch URL content",
        description: "Fetch the synthetic test page",
        aliases: [FETCH_URL_ALIAS],
        fields: {},
        executionMode: "via-execute-route",
        isAsync: true,
        instanceId: GATEWAY_PEER,
      });
    }
    // An aborted run leaves its peer behind, and the connector keeps calling it.
    await db
      .delete(remoteConnections)
      .where(
        and(
          eq(remoteConnections.instanceId, GATEWAY_PEER),
          like(remoteConnections.remoteUrl, "http://127.0.0.1:%"),
          lt(remoteConnections.createdAt, new Date(Date.now() - 3_600_000)),
        ),
      );
    await db
      .insert(instanceIdentities)
      .values({ userId: caller.id, instanceId: GATEWAY_CALLER });
    await db.insert(remoteConnections).values({
      userId: caller.id,
      instanceId: GATEWAY_PEER,
      remoteUserId: peer.id,
      remoteUrl: peer.url,
      token: RemoteConnectionRepository.encryptToken(peer.token),
      leadId: peer.leadId,
      syncScope,
      capabilities,
      capabilitiesVersion: CAPABILITIES_VERSION,
      sentCapabilitiesVersion: CAPABILITIES_VERSION,
    });
    return {
      userId: peer.id,
      read: (taskId?: string): Promise<PeerSnapshot> => {
        const requestId = crypto.randomUUID();
        const reply = Promise.withResolvers<PeerSnapshot>();
        replies.set(requestId, reply);
        child.send({ action: "snapshot", taskId, requestId });
        return reply.promise;
      },
      release: (): void => child.send({ action: "release" }),
      close,
    };
  } catch (error) {
    await close();
    return Promise.reject(error);
  }
}
