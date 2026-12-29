/**
 * KeyedRemoteSignal `ready` / `lost` on the cross-process path.
 *
 * Regression (2026-11-25): `vibe --hermes --thea <tool>` with Hermes dev down
 * blocked forever. The CLI's result subscription could never reach the local
 * hub, nothing reported it, and the WAIT sat on a day-long inline timeout.
 * `lost` now resolves as soon as the hub is unreachable so waiters fail fast.
 */

import { coreClientEnv } from "next-vibe/core/env-client";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import executeDefinition from "../../execute-tool/definition";
import * as wsAuth from "../../identity/auth/ws-auth";
import { serverSystemEnv } from "../../platforms/web/env";
import { WS_SIDECAR_OFFSET } from "../../platforms/web/proxy";
import { getLocalBroadcast } from "../core/local-broadcast";
import { KeyedRemoteSignal, type KeyedSignalLoss } from "./keyed-signal";
import { authenticateWsRequest } from "./ws-channel-auth";

const logger = createEndpointLogger(false, defaultLocale);
const publicUser: JwtPayloadType = {
  isPublic: true,
  leadId: "00000000-0000-4000-8000-0000000000d1",
  roles: [UserPermissionRole.PUBLIC],
};

const ref = {
  endpoint: executeDefinition.POST,
  eventName: "tool-execute-result",
  key: "keyed-signal-test",
};

/** A port nothing listens on: bind, read, release. */
function freePort(): number {
  const server = Bun.serve({ port: 0, fetch: () => new Response("x") });
  const port = server.port ?? 0;
  void server.stop(true);
  return port;
}

/** The app-URL port whose derived hub port is `hubPort`. */
function appPortFor(hubPort: number): number {
  return serverSystemEnv.VIBE_DISABLE_PROXY
    ? hubPort - WS_SIDECAR_OFFSET
    : hubPort;
}

function within<T>(promise: Promise<T>, ms: number): Promise<T | "timeout"> {
  return Promise.race([
    promise,
    new Promise<"timeout">((resolve) => {
      setTimeout(() => resolve("timeout"), ms);
    }),
  ]);
}

describe("KeyedRemoteSignal cross-process ready/lost", () => {
  const originalAppUrl = coreClientEnv.NEXT_PUBLIC_APP_URL;
  beforeEach(() => {
    // The cross-process path only runs outside the hub process.
    expect(getLocalBroadcast()).toBeNull();
  });
  afterEach(() => {
    coreClientEnv.NEXT_PUBLIC_APP_URL = originalAppUrl;
  });

  it("reports hub-unreachable fast when nothing listens on the hub port", async () => {
    const hubPort = freePort();
    coreClientEnv.NEXT_PUBLIC_APP_URL = `http://127.0.0.1:${String(appPortFor(hubPort))}`;
    const sub = KeyedRemoteSignal.subscribe({
      ref,
      user: publicUser,
      parse: () => null,
      logger,
    });
    const startedAt = Date.now();
    const loss = await within(sub.lost, 3000);
    sub.cancel();
    expect(loss).not.toBe("timeout");
    const typed = loss as KeyedSignalLoss;
    expect(typed.reason).toBe("hub-unreachable");
    expect(typed.hubUrl).toBe(`ws://127.0.0.1:${String(hubPort)}/ws`);
    expect(Date.now() - startedAt).toBeLessThan(3000);
    expect(await within(sub.ready, 50)).toBe("timeout");
  });

  it("resolves ready (and never lost) when the hub accepts the socket", async () => {
    const frames: string[] = [];
    const hub = Bun.serve({
      port: 0,
      fetch(req, server) {
        return server.upgrade(req)
          ? undefined
          : new Response("no", { status: 400 });
      },
      websocket: {
        message(_ws, msg) {
          frames.push(String(msg));
        },
      },
    });
    try {
      coreClientEnv.NEXT_PUBLIC_APP_URL = `http://127.0.0.1:${String(appPortFor(hub.port ?? 0))}`;
      const sub = KeyedRemoteSignal.subscribe({
        ref,
        user: publicUser,
        parse: () => null,
        logger,
      });
      expect(await within(sub.ready, 3000)).toBeUndefined();
      expect(await within(sub.lost, 100)).toBe("timeout");
      sub.cancel();
      expect(frames.some((f) => f.includes('"subscribe"'))).toBe(true);
    } finally {
      void hub.stop(true);
    }
  });

  it("proves a guest to the hub instead of only naming its id", async () => {
    const seen = Promise.withResolvers<Request>();
    const hub = Bun.serve({
      port: 0,
      fetch(req, server) {
        seen.resolve(new Request(req.url, { headers: req.headers }));
        return server.upgrade(req)
          ? undefined
          : new Response("no", { status: 400 });
      },
      websocket: { message: () => undefined },
    });
    try {
      coreClientEnv.NEXT_PUBLIC_APP_URL = `http://127.0.0.1:${String(appPortFor(hub.port ?? 0))}`;
      const sub = KeyedRemoteSignal.subscribe({
        ref,
        user: publicUser,
        parse: () => null,
        logger,
      });
      const upgrade = await seen.promise;
      sub.cancel();
      expect(upgrade.url).not.toContain(publicUser.leadId);
      expect(
        await authenticateWsRequest(upgrade, logger, { selfHub: true }),
      ).toEqual({ user: publicUser, source: "ticket" });
    } finally {
      void hub.stop(true);
    }
  });

  it("stops reconnecting a signal after its account becomes inactive", async () => {
    const firstSubscription = Promise.withResolvers();
    let upgrades = 0;
    const hub = Bun.serve({
      port: 0,
      fetch(req, server) {
        upgrades++;
        return upgrades === 1 && server.upgrade(req)
          ? undefined
          : new Response(null, { status: 403 });
      },
      websocket: {
        message(socket) {
          firstSubscription.resolve();
          socket.close(1012, "restart");
        },
      },
    });
    const accountAccess = vi
      .spyOn(wsAuth, "checkWsAccountAccess")
      .mockResolvedValue("inactive");
    coreClientEnv.NEXT_PUBLIC_APP_URL = `http://127.0.0.1:${String(appPortFor(hub.port ?? 0))}`;
    const sub = KeyedRemoteSignal.subscribe({
      ref,
      user: {
        isPublic: false,
        id: "00000000-0000-4000-8000-0000000000d2",
        leadId: publicUser.leadId,
        roles: [UserPermissionRole.CUSTOMER],
      },
      parse: () => null,
      logger,
    });
    try {
      expect(await within(firstSubscription.promise, 3000)).toBeUndefined();
      expect(await within(sub.lost, 3000)).toMatchObject({
        reason: "inactive-account",
      });
      expect(upgrades).toBe(1);
    } finally {
      sub.cancel();
      accountAccess.mockRestore();
      void hub.stop(true);
    }
  });

  it("retains the first and final hub receipts when reconnects run out", async () => {
    const requestIds: (string | null)[] = [];
    const warn = vi.fn<typeof logger.warn>();
    const hub = Bun.serve({
      port: 0,
      fetch(req, server) {
        requestIds.push(new URL(req.url).searchParams.get("requestId"));
        return requestIds.length === 1 && server.upgrade(req)
          ? undefined
          : new Response(null, { status: 503 });
      },
      websocket: {
        message(socket) {
          socket.close(1012, "restart");
        },
      },
    });
    coreClientEnv.NEXT_PUBLIC_APP_URL = `http://127.0.0.1:${String(appPortFor(hub.port ?? 0))}`;
    const sub = KeyedRemoteSignal.subscribe({
      ref,
      user: publicUser,
      parse: () => null,
      logger: { ...logger, warn },
    });
    try {
      expect(await within(sub.lost, 11_000)).toMatchObject({
        reason: "resubscribe-exhausted",
      });
      expect(new Set(requestIds).size).toBe(6);
      expect(warn).toHaveBeenCalledWith(
        "[KeyedRemoteSignal] hub subscription lost - signal can no longer arrive",
        expect.objectContaining({
          occurrenceEvidence: {
            signalEvent: ref.eventName,
            firstHubRequestId: requestIds[0],
            hubRequestId: requestIds[5],
            hubFailurePhase: "handshake",
            hubFailureKind: "http-503",
            hubCloseCode: 1006,
            hubOpenedBeforeLoss: true,
            drainRequested: expect.any(Boolean),
            attempts: 5,
          },
        }),
      );
    } finally {
      sub.cancel();
      void hub.stop(true);
    }
  }, 13_000);

  it("takes the bare id of an older build on this host until bare ids end", async () => {
    // A replaced server or a CLI of another version shares the loopback hub.
    const upgrade = new Request(
      `http://127.0.0.1/ws?leadId=${publicUser.leadId}`,
    );
    expect(
      await authenticateWsRequest(upgrade, logger, { selfHub: true }),
    ).toEqual({ user: publicUser, source: "guest" });
  });

  it("never reports lost after cancel", async () => {
    coreClientEnv.NEXT_PUBLIC_APP_URL = `http://127.0.0.1:${String(appPortFor(freePort()))}`;
    const sub = KeyedRemoteSignal.subscribe({
      ref,
      user: publicUser,
      parse: () => null,
      logger,
    });
    sub.cancel();
    expect(await within(sub.lost, 300)).toBe("timeout");
  });
});
