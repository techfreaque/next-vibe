/**
 * Remote dispatch to a reverse-ws peer that is not connected.
 *
 * Prod 2026-12-04..15: a peer reached only through the socket it holds to the
 * hub was offline; every request vanished on the hub, the callers waited the
 * full inline wait and the runs stayed parked forever without an error. The
 * dispatch now refuses an offline peer up front (identically in every
 * callback mode), and a WAIT whose peer disconnects while it waits fails with
 * an error row instead of parking for a result that cannot come.
 */

import { afterEach, describe, expect, it, spyOn } from "bun:test";

import * as endpoints from "@/generated/endpoints/endpoint";

import { makeHeadlessContext } from "../../core/execution-context";
import { defaultLocale } from "../../core/i18n/core/config";
import { ErrorResponseTypes } from "../../core/route/response.schema";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import { httpFailureSource } from "../../logger/security-event";
import { createEndpointLogger } from "../../logger/server";
import { scopedTranslation } from "../../platforms/ai/i18n";
import { Platform } from "../../platforms/platforms";
import {
  type PeerPresence,
  PeerPresenceRepository,
} from "../../remote-connection/peer-presence";
import { RemoteConnectionRepository } from "../../remote-connection/repository";
import { CallbackMode, type CallbackModeValue } from "../constants";
import { TaskCompletion } from "./completion";
import { PendingCalls } from "./pending-calls";
import { RemoteDispatch } from "./remote";
import { REMOTE_PEER_LOST_MESSAGE } from "./remote-peer-lost";
import { ResultSignals } from "./result-signals";
import * as remoteEvents from "./transport/events";
import type { PendingCallResult } from "./types-dispatch";

const user: JwtPrivatePayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-000000000011",
  leadId: "00000000-0000-4000-8000-000000000012",
  roles: [UserPermissionRole.CUSTOMER],
};
const PEER = "fixture-atlas";
const TOOL = "tool-help";

const live: PeerPresence = {
  state: "live",
  reason: "peer-socket-live",
  liveSockets: 1,
  lastSeenAgeMs: 1_000,
};
const offline: PeerPresence = {
  state: "offline",
  reason: "peer-socket-closed",
  liveSockets: 0,
  lastSeenAgeMs: null,
};

const restorers: Array<() => void> = [];
afterEach(() => {
  for (const restore of restorers.splice(0)) {
    restore();
  }
});

function reverseWsPeer(remoteUserId: string | null = "00000000-0000-4000-8000-0000000000a1"): void {
  const lookup = spyOn(
    RemoteConnectionRepository,
    "getConnectionTransportForInstance",
  ).mockResolvedValue({
    id: "00000000-0000-4000-8000-000000000099",
    transportMode: "reverse-ws",
    remoteTransportMode: "direct-http",
    remoteUrl: "http://localhost:3000",
    localUrl: null,
    token: null,
    leadId: user.leadId,
    isReverseEntry: true,
    remoteUserId,
  });
  restorers.push(() => lookup.mockRestore());
}

function dispatch(
  callbackMode: CallbackModeValue,
  controller: AbortController,
  logger: ReturnType<typeof createEndpointLogger>,
  toolMessageId?: string,
): ReturnType<typeof RemoteDispatch.dispatch> {
  const { t } = scopedTranslation.scopedT(defaultLocale);
  return RemoteDispatch.dispatch({
    ctx: {
      user,
      toolName: TOOL,
      locale: defaultLocale,
      logger,
      t,
      toolExecutionContext: {
        ...makeHeadlessContext(
          controller.signal,
          toolMessageId ? "00000000-0000-4000-8000-000000000022" : undefined,
          "UTC",
        ),
        currentToolMessageId: toolMessageId,
      },
      resolvedModelId: null,
      platform: Platform.NEXT_API,
    },
    data: { toolName: TOOL, callbackMode, input: {} },
    input: {},
    instanceId: PEER,
  });
}

describe("dispatch to an offline reverse-ws peer", () => {
  it.each([
    CallbackMode.WAIT,
    CallbackMode.END_LOOP,
    CallbackMode.DETACH,
    CallbackMode.WAKE_UP,
  ])(
    "refuses %s at once with the peer-offline error, nothing sent or parked",
    async (callbackMode) => {
      reverseWsPeer();
      const presence = spyOn(
        PeerPresenceRepository,
        "resolve",
      ).mockResolvedValue(offline);
      const emit = spyOn(remoteEvents, "emitToolRequest").mockResolvedValue();
      const park = spyOn(TaskCompletion, "parkResumeStreamTask");
      const register = spyOn(PendingCalls, "register");
      restorers.push(
        () => presence.mockRestore(),
        () => emit.mockRestore(),
        () => park.mockRestore(),
        () => register.mockRestore(),
      );
      const logger = createEndpointLogger(false, defaultLocale);
      const info = spyOn(logger, "info").mockImplementation(() => undefined);
      const { t } = scopedTranslation.scopedT(defaultLocale);
      const controller = new AbortController();

      const result = await dispatch(callbackMode, controller, logger);

      expect(
        result.kind === "return" && httpFailureSource(result.value),
      ).toMatchObject({ denialCode: "remote-peer-offline" });
      expect(result).toMatchObject({
        kind: "return",
        value: {
          success: false,
          message: t("executeTool.post.errors.peerOffline.detail", {
            instanceId: PEER,
            toolName: TOOL,
          }),
        },
      });
      expect(emit).not.toHaveBeenCalled();
      expect(park).not.toHaveBeenCalled();
      expect(register).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.REMOTE_PEER_OFFLINE_REFUSED,
        expect.objectContaining({
          instanceId: PEER,
          callbackMode,
          requestTransport: "reverse-ws",
          peerPresence: offline,
        }),
      );
      controller.abort();
    },
  );

  it("APPROVE still returns the approval placeholder, same as a local tool", async () => {
    reverseWsPeer();
    const presence = spyOn(PeerPresenceRepository, "resolve").mockResolvedValue(
      offline,
    );
    restorers.push(() => presence.mockRestore());
    const controller = new AbortController();
    const result = await dispatch(
      CallbackMode.APPROVE,
      controller,
      createEndpointLogger(false, defaultLocale),
    );
    expect(result).toMatchObject({
      kind: "return",
      value: {
        success: true,
        data: { result: { status: "waiting_for_confirmation" } },
      },
    });
    // The check runs when the approved call is actually dispatched.
    expect(presence).not.toHaveBeenCalled();
    controller.abort();
  });
});

describe("dispatch to a peer with no presence record", () => {
  it("refuses an identified peer without publishing or parking a request", async () => {
    reverseWsPeer();
    const emit = spyOn(remoteEvents, "emitToolRequest").mockResolvedValue();
    const park = spyOn(TaskCompletion, "parkResumeStreamTask");
    restorers.push(() => emit.mockRestore(), () => park.mockRestore());
    const result = await dispatch(
      CallbackMode.WAKE_UP,
      new AbortController(),
      createEndpointLogger(false, defaultLocale),
    );
    expect(result).toMatchObject({
      kind: "return",
      value: { success: false, errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR },
    });
    expect(emit).not.toHaveBeenCalled();
    expect(park).not.toHaveBeenCalled();
  });

  it("sends the call when an older peer has no configured identity", async () => {
    reverseWsPeer(null);
    // The real lookup (spied, not mocked) finds no row for this account.
    const presence = spyOn(PeerPresenceRepository, "resolve");
    const controller = new AbortController();
    const emit = spyOn(remoteEvents, "emitToolRequest").mockImplementation(
      (): Promise<void> => {
        controller.abort();
        return Promise.resolve();
      },
    );
    const subscribe = spyOn(ResultSignals, "subscribe").mockReturnValue({
      ready: Promise.resolve(),
      signal: Promise.withResolvers<PendingCallResult>().promise,
      lost: Promise.withResolvers<never>().promise,
      cancel: () => undefined,
    });
    restorers.push(
      () => presence.mockRestore(),
      () => emit.mockRestore(),
      () => subscribe.mockRestore(),
    );
    await dispatch(
      CallbackMode.WAIT,
      controller,
      createEndpointLogger(false, defaultLocale),
    );
    expect(await presence.mock.results[0]?.value).toMatchObject({
      state: "unknown",
      reason: "no-presence-record",
    });
    expect(emit).toHaveBeenCalledTimes(1);
  });
});

describe("WAIT whose peer goes offline during the inline wait", () => {
  it.each([
    ["the peer disconnected", offline, false],
    ["the peer is still connected", live, false],
    ["the peer answers during park creation", live, true],
  ] as const)(
    "after the inline wait when %s",
    async (_label, presenceAfterWait, settlesDuringPark) => {
      reverseWsPeer();
      const presence = spyOn(PeerPresenceRepository, "resolve")
        .mockResolvedValueOnce(live)
        .mockResolvedValueOnce(presenceAfterWait);
      const definition = await endpoints.getEndpoint(TOOL);
      expect(definition).not.toBeNull();
      if (!definition) {
        return;
      }
      // A short inline wait so the test reaches the no-answer branch.
      const getEndpoint = spyOn(endpoints, "getEndpoint").mockResolvedValue({
        ...definition,
        timeoutMs: 30,
      });
      const emitted = Promise.withResolvers<string>();
      const emit = spyOn(remoteEvents, "emitToolRequest").mockImplementation(
        ({ callId }): Promise<void> => {
          emitted.resolve(callId);
          return Promise.resolve();
        },
      );
      const never = Promise.withResolvers<PendingCallResult>();
      const subscribe = spyOn(ResultSignals, "subscribe").mockReturnValue({
        ready: Promise.resolve(),
        signal: never.promise,
        lost: Promise.withResolvers<never>().promise,
        cancel: () => undefined,
      });
      const storeAnchor = spyOn(RemoteDispatch, "storePendingCallId").mockResolvedValue();
      const fire = spyOn(TaskCompletion, "enableAndFireParkedResumeTask").mockResolvedValue(true);
      const park = spyOn(TaskCompletion, "parkResumeStreamTask").mockImplementation(async ({ taskId }) => {
        PendingCalls.complete(taskId, {
          status: "completed",
          output: { result: { recovered: true } },
        });
        return taskId;
      });
      restorers.push(
        () => presence.mockRestore(),
        () => getEndpoint.mockRestore(),
        () => emit.mockRestore(),
        () => subscribe.mockRestore(),
        () => storeAnchor.mockRestore(),
        () => fire.mockRestore(),
        () => park.mockRestore(),
      );
      const logger = createEndpointLogger(false, defaultLocale);
      const error = spyOn(logger, "error").mockImplementation(() => undefined);
      const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
      const { t } = scopedTranslation.scopedT(defaultLocale);
      const controller = new AbortController();

      const result = await dispatch(
        CallbackMode.WAIT,
        controller,
        logger,
        settlesDuringPark ? "00000000-0000-4000-8000-000000000033" : undefined,
      );
      const callId = await emitted.promise;

      if (presenceAfterWait.state === "offline") {
        expect(result).toMatchObject({
          kind: "return",
          value: {
            success: false,
            message: t("executeTool.post.errors.peerLost.detail", {
              instanceId: PEER,
              toolName: TOOL,
            }),
          },
        });
        expect(error).toHaveBeenCalledWith(
          REMOTE_PEER_LOST_MESSAGE,
          expect.objectContaining({
            stage: "inline-wait",
            requestTransport: "reverse-ws",
            resultTransport: "direct-http",
            refusalDetail: expect.objectContaining({
              instanceId: PEER,
              toolName: TOOL,
              callId,
              callbackMode: CallbackMode.WAIT,
              revived: true,
            }),
          }),
        );
        // Nothing stays pending for a result that cannot come.
        expect(PendingCalls.get(callId)).toBeNull();
      } else {
        // Connected peer, slow tool: parks for the late result as before.
        expect(result).toMatchObject({
          kind: "return",
          value: { success: true, data: { taskId: callId } },
        });
        expect(error).not.toHaveBeenCalled();
        expect(PendingCalls.get(callId)).not.toBeNull();
        if (settlesDuringPark) {
          expect(fire).toHaveBeenCalledWith(expect.objectContaining({
            taskId: callId,
            status: "completed",
            output: { recovered: true },
            expectedUserId: user.id,
          }));
        } else {
          expect(fire).not.toHaveBeenCalled();
        }
        PendingCalls.discard(callId);
      }
      warn.mockRestore();
      controller.abort();
    },
  );
});
