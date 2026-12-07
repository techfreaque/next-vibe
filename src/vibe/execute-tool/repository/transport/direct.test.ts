import { describe, expect, it, spyOn } from "bun:test";

import { defaultLocale } from "../../../core/i18n/core/config";
import { ErrorResponseTypes, fail } from "../../../core/route/response.schema";
import { createEndpointLogger } from "../../../logger/server";
import { scopedTranslation } from "../../../platforms/ai/i18n";
import type { ResolvedRelayContext } from "../../../realtime/core/relay-context";
import { RemoteEventBridgeRepository } from "../../../realtime/remote-event-bridge/repository";
import { RemoteConnectionRepository } from "../../../remote-connection/repository";
import * as runEndpointRemoteModule from "../run-endpoint-remote";
import { callToolDirect } from "./direct";

describe("callToolDirect session rejection", () => {
  it("deactivates the connection once when a peer rejects a stale bearer with 403 User public", async () => {
    const fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          message:
            "User public lacks required roles: Customer, Partner Admin, Partner Employee, Admin (has: Public)",
          errorType: { errorKey: "errorTypes.forbidden", errorCode: 403 },
        }),
        {
          status: 403,
          headers: { "Content-Type": "application/json" },
        },
      ),
    );

    const markSpy = spyOn(
      RemoteConnectionRepository,
      "markSessionRejected",
    ).mockResolvedValueOnce(true);
    const logger = createEndpointLogger(false, defaultLocale);
    const warnSpy = spyOn(logger, "warn").mockImplementation(() => undefined);
    const debugSpy = spyOn(logger, "debug").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT(defaultLocale);

    try {
      const first = await callToolDirect({
        connectionId: "conn-1",
        instanceId: "peer-a",
        originInstanceId: "origin-peer",
        remoteUrl: "https://peer.example.com",
        token: "expired-token",
        leadId: "lead-1",
        toolName: "remote-event-bridge",
        input: {},
        locale: defaultLocale,
        logger,
        t,
      });

      expect(first.success).toBe(false);
      if (!first.success) {
        expect(first.errorType).toBe(ErrorResponseTypes.UNAUTHORIZED);
      }
      expect(markSpy).toHaveBeenCalledTimes(1);
      expect(markSpy).toHaveBeenCalledWith({
        id: "conn-1",
        remoteUrl: "https://peer.example.com",
        token: "expired-token",
        leadId: "lead-1",
      });
      expect(warnSpy).toHaveBeenCalledTimes(1);
      expect(warnSpy.mock.calls[0]?.[0]).toBe(
        "[RouteExecute] Remote session rejected; connection marked inactive",
      );

      // A concurrent in-flight call seeing the same stale token after the
      // first already marked it inactive logs at debug, not warn.
      fetchSpy.mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: false,
            message:
              "User public lacks required roles: Customer, Partner Admin, Partner Employee, Admin (has: Public)",
            errorType: { errorKey: "errorTypes.forbidden", errorCode: 403 },
          }),
          {
            status: 403,
            headers: { "Content-Type": "application/json" },
          },
        ),
      );
      markSpy.mockResolvedValueOnce(false);
      const second = await callToolDirect({
        connectionId: "conn-1",
        instanceId: "peer-a",
        originInstanceId: "origin-peer",
        remoteUrl: "https://peer.example.com",
        token: "expired-token",
        leadId: "lead-1",
        toolName: "remote-event-bridge",
        input: {},
        locale: defaultLocale,
        logger,
        t,
      });

      expect(second.success).toBe(false);
      if (!second.success) {
        expect(second.errorType).toBe(ErrorResponseTypes.UNAUTHORIZED);
      }
      expect(warnSpy).toHaveBeenCalledTimes(1);
      expect(debugSpy).toHaveBeenCalledWith(
        "[RouteExecute] Remote session already marked inactive",
        expect.objectContaining({ instanceId: "peer-a", status: 403 }),
      );
    } finally {
      fetchSpy.mockRestore();
      markSpy.mockRestore();
      warnSpy.mockRestore();
      debugSpy.mockRestore();
    }
  });

  it("keeps authenticated 403 permission denials active and logs callToolDirect HTTP error", async () => {
    const fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          message: "Read-only connection forbids writes",
          errorType: { errorKey: "errorTypes.forbidden", errorCode: 403 },
        }),
        {
          status: 403,
          headers: { "Content-Type": "application/json" },
        },
      ),
    );

    const markSpy = spyOn(
      RemoteConnectionRepository,
      "markSessionRejected",
    ).mockResolvedValue(true);
    const logger = createEndpointLogger(false, defaultLocale);
    const warnSpy = spyOn(logger, "warn").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT(defaultLocale);

    try {
      const result = await callToolDirect({
        connectionId: "conn-2",
        instanceId: "peer-b",
        originInstanceId: "origin-peer",
        remoteUrl: "https://peer.example.com",
        token: "valid-token",
        leadId: "lead-2",
        toolName: "cortex-write",
        input: {},
        locale: defaultLocale,
        logger,
        t,
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errorType).toBe(ErrorResponseTypes.EXTERNAL_SERVICE_ERROR);
      }
      expect(markSpy).not.toHaveBeenCalled();
      expect(warnSpy).toHaveBeenCalledWith(
        "[RouteExecute] callToolDirect HTTP error",
        expect.objectContaining({ instanceId: "peer-b", status: 403 }),
      );
    } finally {
      fetchSpy.mockRestore();
      markSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it("stops dispatching further direct-http bridge events on a stream after session rejection", async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const runRemoteSpy = spyOn(
      runEndpointRemoteModule,
      "runEndpointRemote",
    ).mockResolvedValue(
      fail({
        message: t("executeTool.post.errors.remoteFailed.title", {
          message: "rejected",
        }),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      }),
    );
    const recordSpy = spyOn(
      RemoteConnectionRepository,
      "recordTransportUse",
    ).mockResolvedValue(undefined);

    const resolvedRelayContext: ResolvedRelayContext = {
      originInstanceId: "origin-peer",
      connections: [
        {
          instanceId: "peer-stale",
          tokenLeadId: "lead-stale",
          remoteUserId: "remote-u1",
          isReverseEntry: false,
          transportMode: "direct-http",
          remoteTransportMode: "direct-http",
          syncScope: null,
        },
      ],
      rejectedInstances: new Set<string>(),
    };

    try {
      await RemoteEventBridgeRepository.pushRemoteEvent({
        userId: "user-1",
        logger,
        envelope: {
          endpointPath: ["vibe", "agent", "chat", "threads"],
          endpointMethod: "POST",
          eventName: "thread-updated",
          responseData: { id: "thread-1" },
          requestData: {},
          urlPathParams: {},
          payload: {},
        },
        resolvedRelayContext,
      });
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 10);
      });

      expect(runRemoteSpy).toHaveBeenCalledTimes(1);
      expect(recordSpy).not.toHaveBeenCalled();
      expect(resolvedRelayContext.rejectedInstances?.has("peer-stale")).toBe(
        true,
      );

      await RemoteEventBridgeRepository.pushRemoteEvent({
        userId: "user-1",
        logger,
        envelope: {
          endpointPath: ["vibe", "agent", "chat", "threads"],
          endpointMethod: "POST",
          eventName: "thread-updated",
          responseData: { id: "thread-2" },
          requestData: {},
          urlPathParams: {},
          payload: {},
        },
        resolvedRelayContext,
      });
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 10);
      });

      expect(runRemoteSpy).toHaveBeenCalledTimes(1);
    } finally {
      runRemoteSpy.mockRestore();
      recordSpy.mockRestore();
    }
  });
});
