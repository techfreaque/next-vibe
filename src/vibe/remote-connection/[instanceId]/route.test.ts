/**
 * Remote Connection [instanceId] — Unit Tests
 *
 * Tests GET, PATCH, DELETE via sendTestRequest (in-process, no HTTP).
 * Covers auth guards, validation, and response shape.
 * E2E behaviour (WS propagation, remote notify) is covered by
 * route.transport.test.ts (requires hermes dev).
 *
 *   RC-GET1  — GET returns not-connected shape when no row exists
 *   RC-GET2  — GET returns not-connected status when a customer has no row
 *   RC-PAT1  — PATCH rejects non-admin attempt to set admin-only fields
 *   RC-PAT1b — PATCH refuses a customer's re-auth (would dial their remoteUrl)
 *   RC-PAT2  — PATCH with no fields returns updated=true
 *   RC-DEL1  — DELETE returns not-found for unknown instanceId
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { success } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";

import * as remoteExecution from "../../execute-tool/repository/run-endpoint-remote";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import * as connector from "../../realtime/server/connector";
import { sendTestRequest } from "../../tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "../../tooling/testing/testing-suite/test-users";
import { remoteConnections } from "../db";
import { SyncScopeSchema } from "../schema";
import { RemoteTransport } from "../transport";
import definitions from "./definition";

const NONEXISTENT_INSTANCE = "does-not-exist-xyz";

describe("Remote Connection [instanceId]", () => {
  let customerUser: JwtPrivatePayloadType;

  beforeAll(async () => {
    const result = await createTestUser(
      `remote-status-${crypto.randomUUID()}@example.com`,
    );
    if (result.success) {
      customerUser = result.data.user;
    } else {
      expect.unreachable(result.message);
    }
  });

  afterAll(async () => {
    if (customerUser) {
      await deleteTestUser(customerUser.id);
    }
  });

  // ── RC-GET1 ────────────────────────────────────────────────────────────────

  it("RC-GET1: GET returns isConnected=false when no row exists for instance", async () => {
    const result = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: definitions.GET,
      urlPathParams: { instanceId: NONEXISTENT_INSTANCE },
    });

    expect(result.success, "RC-GET1: expected success response").toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.isConnected, "RC-GET1: isConnected must be false").toBe(
      false,
    );
    expect(result.data.remoteUrl, "RC-GET1: remoteUrl must be null").toBeNull();
    expect(result.data.inferenceAccess).toBeNull();
  });

  // ── RC-GET2 ────────────────────────────────────────────────────────────────

  it("RC-GET2: GET returns not-connected status when a customer has no row", async () => {
    const result = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: definitions.GET,
      urlPathParams: { instanceId: NONEXISTENT_INSTANCE },
      user: customerUser,
    });

    expect(result.success, "RC-GET2: customer can read connection status").toBe(
      true,
    );
    if (!result.success) {
      return;
    }
    expect(result.data.isConnected).toBe(false);
    expect(result.data.remoteUrl).toBeNull();
    expect(result.data.inferenceAccess).toBeNull();
  });

  it("reports an inactive saved peer and returns the persisted settings after PATCH", async () => {
    const instanceId = `rc-settings-${crypto.randomUUID().slice(0, 8)}`;
    const syncScope = SyncScopeSchema.parse({});
    const mirror = vi
      .spyOn(remoteExecution, "runEndpointRemote")
      .mockResolvedValue(success({ updated: true }));
    const restart = vi
      .spyOn(connector, "restartConnection")
      .mockResolvedValue(undefined);
    await db.insert(remoteConnections).values({
      userId: customerUser.id,
      instanceId,
      remoteUrl: "http://localhost:3000",
      localUrl: "http://localhost:3000",
      token: "unused",
      leadId: "unused",
      isActive: false,
      isReverseEntry: true,
      syncScope,
    });
    try {
      const current = await sendTestRequest({
        endpoint: definitions.GET,
        urlPathParams: { instanceId },
        user: customerUser,
        toolExecutionContext: undefined,
      });
      expect(current).toMatchObject({
        success: true,
        data: {
          peerInstanceId: instanceId,
          isConnected: false,
          isActive: false,
          syncScope,
        },
      });
      // Exercise the PATCH handler with the same account and admin permissions.
      const savedScope = { ...syncScope, skills: false, threads: false };
      const updated = await sendTestRequest({
        endpoint: definitions.PATCH,
        urlPathParams: { instanceId },
        user: { ...customerUser, roles: [UserPermissionRole.ADMIN] },
        data: { syncScope: savedScope },
        toolExecutionContext: undefined,
      });
      expect(updated).toMatchObject({
        success: true,
        data: {
          updated: true,
          peerUpdated: false,
          settings: { instanceId, syncScope: savedScope },
        },
      });
      expect(mirror).not.toHaveBeenCalled();
      const [row] = await db
        .select({ syncScope: remoteConnections.syncScope })
        .from(remoteConnections)
        .where(
          and(
            eq(remoteConnections.userId, customerUser.id),
            eq(remoteConnections.instanceId, instanceId),
          ),
        );
      expect(row?.syncScope).toEqual(savedScope);

      await db
        .update(remoteConnections)
        .set({ isActive: true })
        .where(
          and(
            eq(remoteConnections.userId, customerUser.id),
            eq(remoteConnections.instanceId, instanceId),
          ),
        );
      const reconnected = await sendTestRequest({
        endpoint: definitions.PATCH,
        urlPathParams: { instanceId },
        user: { ...customerUser, roles: [UserPermissionRole.ADMIN] },
        data: { reconnectNow: true },
        toolExecutionContext: undefined,
      });
      expect(reconnected).toMatchObject({
        success: true,
        data: { updated: true, peerUpdated: true },
      });
      expect(mirror).toHaveBeenCalledWith(
        expect.objectContaining({
          input: expect.objectContaining({
            syncScope: savedScope,
            reconnectNow: true,
          }),
        }),
      );
      expect(restart).toHaveBeenCalledWith(instanceId, customerUser.id);
    } finally {
      mirror.mockRestore();
      restart.mockRestore();
      await db
        .delete(remoteConnections)
        .where(
          and(
            eq(remoteConnections.userId, customerUser.id),
            eq(remoteConnections.instanceId, instanceId),
          ),
        );
    }
  });

  it("signing in again carries the settings saved while signed out", async () => {
    const instanceId = `rc-reauth-${crypto.randomUUID().slice(0, 8)}`;
    const syncScope = { ...SyncScopeSchema.parse({}), skills: false };
    const lead = vi
      .spyOn(RemoteTransport, "fetchLeadId")
      .mockResolvedValue(undefined);
    const direct = vi
      .spyOn(RemoteTransport, "callEndpointDirect")
      .mockImplementation(async ({ definition }) => ({
        response: success(
          definition.path.includes("login")
            ? { token: "unused", leadId: "unused" }
            : { registered: true, transportMode: "direct-http" },
        ),
        status: 200,
        networkError: false,
        networkErrorKind: null,
      }));
    const restart = vi
      .spyOn(connector, "restartConnection")
      .mockResolvedValue(undefined);
    await db.insert(remoteConnections).values({
      userId: customerUser.id,
      instanceId,
      remoteUrl: "http://localhost:3000",
      localUrl: "http://localhost:3000",
      token: "unused",
      leadId: "unused",
      isActive: false,
      transportMode: "reverse-ws",
      syncScope,
    });
    try {
      const result = await sendTestRequest({
        endpoint: definitions.PATCH,
        urlPathParams: { instanceId },
        user: { ...customerUser, roles: [UserPermissionRole.ADMIN] },
        data: { email: "peer@example.com", password: "unused-password" },
        toolExecutionContext: undefined,
      });
      expect(result.success).toBe(true);
      expect(direct).toHaveBeenCalledWith(
        expect.objectContaining({
          input: expect.objectContaining({
            syncScope,
            remoteTransportMode: "reverse-ws",
          }),
        }),
      );
    } finally {
      lead.mockRestore();
      direct.mockRestore();
      restart.mockRestore();
      await db
        .delete(remoteConnections)
        .where(
          and(
            eq(remoteConnections.userId, customerUser.id),
            eq(remoteConnections.instanceId, instanceId),
          ),
        );
    }
  });

  // ── RC-PAT1 ────────────────────────────────────────────────────────────────

  it("RC-PAT1: PATCH rejects customer setting admin-only fields", async () => {
    const result = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: definitions.PATCH,
      urlPathParams: { instanceId: NONEXISTENT_INSTANCE },
      data: {
        forceSystemProvider: true,
        syncScope: {
          memories: true,
          documents: true,
          skills: true,
          favorites: true,
          threads: false,
        },
      },
      user: customerUser,
    });

    expect(result.success, "RC-PAT1: must be rejected").toBe(false);
  });

  // ── RC-PAT1b ───────────────────────────────────────────────────────────────

  it("RC-PAT1b: PATCH refuses a customer's re-auth on their reverse entry", async () => {
    const instanceId = `rc-pat1b-${crypto.randomUUID().slice(0, 8)}`;
    await db.insert(remoteConnections).values({
      userId: customerUser.id,
      instanceId,
      // Port 9 (discard): a dial attempt would fail fast, never succeed.
      remoteUrl: "http://127.0.0.1:9",
      localUrl: "http://127.0.0.1:9",
      token: "unused",
      leadId: "unused",
      isActive: true,
      isReverseEntry: true,
      syncScope: SyncScopeSchema.parse({}),
    });
    try {
      const result = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: definitions.PATCH,
        urlPathParams: { instanceId },
        data: { email: "you@example.com", password: "new-password" },
        user: customerUser,
      });
      expect(result.success, "RC-PAT1b: must be rejected").toBe(false);
      if (!result.success) {
        expect(result.errorType.errorKey).toContain("forbidden");
      }
    } finally {
      await db
        .delete(remoteConnections)
        .where(
          and(
            eq(remoteConnections.userId, customerUser.id),
            eq(remoteConnections.instanceId, instanceId),
          ),
        );
    }
  });

  // ── RC-PAT2 ────────────────────────────────────────────────────────────────

  it("RC-PAT2: PATCH with no-op fields returns not-found (no row exists)", async () => {
    const result = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: definitions.PATCH,
      urlPathParams: { instanceId: NONEXISTENT_INSTANCE },
      data: {
        syncScope: {
          memories: true,
          documents: true,
          skills: true,
          favorites: true,
          threads: false,
        },
      },
    });

    // No row exists → NOT_FOUND
    expect(result.success, "RC-PAT2: must fail — no row").toBe(false);
  });

  // ── RC-DEL1 ────────────────────────────────────────────────────────────────

  it("RC-DEL1: DELETE returns not-found for unknown instanceId", async () => {
    const result = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: definitions.DELETE,
      urlPathParams: { instanceId: NONEXISTENT_INSTANCE },
    });

    expect(result.success, "RC-DEL1: must fail — no row").toBe(false);
  });
});
