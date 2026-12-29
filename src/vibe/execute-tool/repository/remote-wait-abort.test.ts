import { expect, it, mock, spyOn } from "bun:test";

import {
  AbortReason,
  StreamAbortError,
} from "../../agent/ai-stream/repository/run-state/constants";
import { makeHeadlessContext } from "../../core/execution-context";
import { defaultLocale } from "../../core/i18n/core/config";
import { ErrorResponseTypes } from "../../core/route/response.schema";
import { beatRunOwners } from "../../core/run-liveness";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import { httpFailureSource } from "../../logger/security-event";
import { createEndpointLogger } from "../../logger/server";
import { scopedTranslation } from "../../platforms/ai/i18n";
import { Platform } from "../../platforms/platforms";
import type { KeyedSignalLoss } from "../../realtime/server/keyed-signal";
import { PeerPresenceRepository } from "../../remote-connection/peer-presence";
import { RemoteConnectionRepository } from "../../remote-connection/repository";
import { CallbackMode } from "../constants";
import { isAnswerReplaced } from "../tool-cancel";
import { type ControlAction, ControlSignals } from "./control-signals";
import { PendingCalls } from "./pending-calls";
import { RelayHeartbeats } from "./relay-heartbeats";
import { RemoteDispatch } from "./remote";
import { ResultSignals } from "./result-signals";
import * as remoteEvents from "./transport/events";
import type { PendingCallResult } from "./types-dispatch";

const user: JwtPrivatePayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-000000000001",
  leadId: "00000000-0000-4000-8000-000000000002",
  roles: [UserPermissionRole.CUSTOMER],
};

it.each([
  "caller closes",
  "peer responds",
  "peer reports a cap",
  "channel closes after result",
])(
  "settles a remote AI WAIT on the first real event when %s",
  async (event) => {
    const controller = new AbortController();
    const emitted = Promise.withResolvers<string>();
    const reply = Promise.withResolvers<PendingCallResult>();
    const lost = Promise.withResolvers<KeyedSignalLoss>();
    const inferenceAccess = {
      reason: "cap_reached",
      remainingCredits: 1.25,
      unlocksAt: "2026-12-21T12:00:00.000Z",
      verificationUrl: "https://example.test/de-DE/user/api-keys?verify=1",
    };
    const cancel = mock();
    const lookup = spyOn(
      RemoteConnectionRepository,
      "getConnectionTransportForInstance",
    ).mockResolvedValue({
      id: "00000000-0000-4000-8000-000000000099",
      transportMode: "reverse-ws",
      remoteTransportMode: "direct-http",
      remoteUrl: "https://example.test",
      localUrl: null,
      token: null,
      leadId: user.leadId,
      isReverseEntry: true,
      remoteUserId: null,
    });
    const presence = spyOn(PeerPresenceRepository, "resolve").mockResolvedValue(
      {
        state: "live",
        reason: "peer-socket-live",
        liveSockets: 1,
        lastSeenAgeMs: 0,
      },
    );
    const subscribe = spyOn(ResultSignals, "subscribe").mockReturnValue({
      ready: Promise.resolve(),
      signal: reply.promise,
      lost: lost.promise,
      cancel,
    });
    const emit = spyOn(remoteEvents, "emitToolRequest").mockImplementation(
      ({ callId }): Promise<void> => {
        emitted.resolve(callId);
        return Promise.resolve();
      },
    );
    const logger = createEndpointLogger(false, defaultLocale);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const deliver = spyOn(ControlSignals, "deliver").mockImplementation(
      () => undefined,
    );
    const { t } = scopedTranslation.scopedT(defaultLocale);
    let id: string | undefined;
    try {
      const dispatch = RemoteDispatch.dispatch({
        ctx: {
          user,
          toolName: "ai-stream",
          locale: defaultLocale,
          logger,
          t,
          toolExecutionContext: makeHeadlessContext(
            controller.signal,
            undefined,
            "UTC",
          ),
          resolvedModelId: null,
          platform: Platform.NEXT_API,
        },
        data: {
          toolName: "ai-stream",
          callbackMode: CallbackMode.WAIT,
          input: {},
        },
        input: {},
        instanceId: "fixture-peer",
      });
      id = await emitted.promise;
      expect(PendingCalls.get(id)).not.toBeNull();
      if (event === "caller closes") {
        controller.abort();
        // Same tick as the stop: the peer is told to stop its execution
        // (and with it the upstream provider stream of a relayed AI turn).
        expect(deliver).toHaveBeenCalledTimes(1);
        expect(deliver).toHaveBeenCalledWith(
          id,
          "cancel",
          user,
          logger,
          "fixture-peer",
        );
      } else if (event === "peer responds") {
        reply.resolve({ status: "completed", output: { fixture: true } });
      } else if (event === "channel closes after result") {
        PendingCalls.complete(id, {
          status: "completed",
          output: { fixture: true },
        });
        lost.resolve({
          reason: "hub-unreachable",
          hubUrl: null,
          detail: "Fixture disconnected",
        });
      } else {
        reply.resolve({
          status: "failed",
          output: {
            message: "Synthetic refusal",
            ...ErrorResponseTypes.PAYMENT_REQUIRED,
            inferenceAccess,
          },
        });
      }
      const result = await dispatch;
      expect(result).toMatchObject({
        kind: "return",
        value: {
          success:
            event === "peer responds" ||
            event === "channel closes after result",
        },
      });
      if (event === "peer reports a cap") {
        expect(result).toMatchObject({
          kind: "return",
          value: {
            errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
            inferenceAccess,
          },
        });
      }
      expect(cancel).toHaveBeenCalledTimes(1);
      expect(PendingCalls.get(id)).toBeNull();
      // A stopped caller is counted, never warned (prod 06544f31).
      expect(
        info.mock.calls.some(
          ([message]) =>
            message === OperationalOutcome.REMOTE_WAIT_CALLER_CANCELLED,
        ),
      ).toBe(event === "caller closes");
      expect(warn).not.toHaveBeenCalled();
      // A call that finished is never cancelled on the peer, even if the
      // caller aborts afterwards.
      controller.abort();
      expect(deliver).toHaveBeenCalledTimes(event === "caller closes" ? 1 : 0);
    } finally {
      controller.abort();
      if (id) {
        PendingCalls.discard(id);
      }
      lookup.mockRestore();
      presence.mockRestore();
      subscribe.mockRestore();
      emit.mockRestore();
      warn.mockRestore();
      info.mockRestore();
      deliver.mockRestore();
    }
  },
);

it("tells a model the instance it named is not connected and counts it", async () => {
  // Prod 8GpOAF19yiHqARgH: a model called tool-help on instance "local".
  const lookup = spyOn(
    RemoteConnectionRepository,
    "getConnectionTransportForInstance",
  ).mockResolvedValue(null);
  const describe = spyOn(
    RemoteConnectionRepository,
    "describeUnavailableDispatchTarget",
  ).mockResolvedValue("no-connection");
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const controller = new AbortController();
  try {
    const result = await RemoteDispatch.dispatch({
      ctx: {
        user,
        toolName: "tool-help",
        locale: defaultLocale,
        logger,
        t,
        toolExecutionContext: makeHeadlessContext(
          controller.signal,
          undefined,
          "UTC",
        ),
        resolvedModelId: null,
        platform: Platform.AI,
      },
      data: {
        toolName: "tool-help",
        callbackMode: CallbackMode.WAIT,
        input: {},
      },
      input: {},
      instanceId: "local",
    });
    expect(result).toMatchObject({
      kind: "return",
      value: {
        success: false,
        message: t("executeTool.post.errors.instanceNotConnected.detail", {
          toolName: "tool-help",
          instanceId: "local",
        }),
      },
    });
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.MODEL_UNKNOWN_INSTANCE_REFUSED,
      expect.objectContaining({
        instanceId: "local",
        connectionEvidence: { state: "no-connection" },
      }),
    );
    expect(warn).not.toHaveBeenCalled();
  } finally {
    controller.abort();
    lookup.mockRestore();
    describe.mockRestore();
    warn.mockRestore();
    info.mockRestore();
  }
});

it("counts a model naming a tool absent from a populated remote snapshot and points to tool-help", async () => {
  const { RemoteConnectionRepository } =
    await import("../../remote-connection/repository");
  const lookup = spyOn(
    RemoteConnectionRepository,
    "getConnectionTransportForInstance",
  ).mockResolvedValue({
    id: "00000000-0000-4000-8000-000000000099",
    transportMode: "reverse-ws",
    remoteTransportMode: "direct-http",
    remoteUrl: "https://peer.example.test",
    localUrl: null,
    token: "fixture-token",
    leadId: "00000000-0000-4000-8000-000000000002",
    isReverseEntry: false,
    remoteUserId: null,
  });
  const capCheck = spyOn(
    RemoteConnectionRepository,
    "checkRemoteToolCapability",
  ).mockResolvedValue({
    known: false,
    knownCount: 688,
    capabilitySnapshot: "tool-not-listed",
    capabilitiesVersion: "903f0e8b02af",
    lastSyncedAt: new Date("2026-12-14T12:25:47.060Z"),
  });
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const controller = new AbortController();
  try {
    const result = await RemoteDispatch.dispatch({
      ctx: {
        user,
        toolName: "shell",
        locale: defaultLocale,
        logger,
        t,
        toolExecutionContext: makeHeadlessContext(
          controller.signal,
          undefined,
          "UTC",
        ),
        resolvedModelId: null,
        platform: Platform.AI,
      },
      data: {
        toolName: "shell",
        callbackMode: CallbackMode.WAIT,
        input: {},
      },
      input: {},
      instanceId: "peer-a",
    });
    expect(result).toMatchObject({
      kind: "return",
      value: {
        success: false,
        message: t("executeTool.post.errors.remoteToolNotFound.detail", {
          toolName: "shell",
          instanceId: "peer-a",
        }),
      },
    });
    expect(
      result.kind === "return" ? httpFailureSource(result.value) : undefined,
    ).toMatchObject({
      stage: "handler-result",
      denialCode: "remote-dispatch-capability-unavailable",
      evidence: { capabilitySnapshot: "tool-not-listed", knownCount: 688 },
    });
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.MODEL_UNKNOWN_REMOTE_TOOL_REFUSED,
      expect.objectContaining({
        toolName: "shell",
        instanceId: "peer-a",
        knownCount: 688,
        capabilitySnapshot: "tool-not-listed",
      }),
    );
    expect(warn).not.toHaveBeenCalled();

    // Empty / unsynced snapshot still warns so sync failures stay visible.
    capCheck.mockResolvedValueOnce({
      known: false,
      knownCount: 0,
      capabilitySnapshot: "empty",
      capabilitiesVersion: null,
      lastSyncedAt: null,
    });
    await RemoteDispatch.dispatch({
      ctx: {
        user,
        toolName: "shell",
        locale: defaultLocale,
        logger,
        t,
        toolExecutionContext: makeHeadlessContext(
          controller.signal,
          undefined,
          "UTC",
        ),
        resolvedModelId: null,
        platform: Platform.AI,
      },
      data: {
        toolName: "shell",
        callbackMode: CallbackMode.WAIT,
        input: {},
      },
      input: {},
      instanceId: "peer-a",
    });
    expect(warn).toHaveBeenCalledTimes(1);
  } finally {
    controller.abort();
    lookup.mockRestore();
    capCheck.mockRestore();
    warn.mockRestore();
    info.mockRestore();
  }
});

it.each([
  ["cancel", AbortReason.USER_CANCELLED],
  ["replace", AbortReason.SUPERSEDED],
  ["owner-lost", null],
] as const)("settles a relay after %s", async (action, reason) => {
  const stop = new AbortController();
  const emitted = Promise.withResolvers<string>();
  const reply = Promise.withResolvers<{
    status: "completed";
    output: { totalCreditsDeducted: number };
  }>();
  const lookup = spyOn(
    RemoteConnectionRepository,
    "getConnectionTransportForInstance",
  ).mockResolvedValue({
    id: "00000000-0000-4000-8000-000000000098",
    transportMode: "reverse-ws",
    remoteTransportMode: "direct-http",
    remoteUrl: "https://example.test",
    localUrl: null,
    token: null,
    leadId: user.leadId,
    isReverseEntry: true,
    remoteUserId: null,
  });
  const presence = spyOn(PeerPresenceRepository, "resolve").mockResolvedValue({
    state: "live",
    reason: "peer-socket-live",
    liveSockets: 1,
    lastSeenAgeMs: 0,
  });
  const subscribe = spyOn(ResultSignals, "subscribe").mockReturnValue({
    ready: Promise.resolve(),
    signal: reply.promise,
    lost: Promise.withResolvers<never>().promise,
    cancel: mock(),
  });
  const emit = spyOn(remoteEvents, "emitToolRequest").mockImplementation(
    ({ callId }): Promise<void> => {
      emitted.resolve(callId);
      return Promise.resolve();
    },
  );
  let heartbeat: (() => void) | undefined;
  const subscribeHeartbeat = spyOn(
    RelayHeartbeats,
    "subscribe",
  ).mockImplementation((_callId, _instanceId, _user, _logger, receive) => {
    heartbeat = receive;
    return {
      ready: Promise.resolve(),
      signal: new Promise<never>(() => undefined),
      lost: new Promise<KeyedSignalLoss>(() => undefined),
      cancel: mock(),
    };
  });
  const performanceNow = performance.now.bind(performance);
  let elapsed = 0;
  const clock = spyOn(performance, "now").mockImplementation(
    () => performanceNow() + elapsed,
  );
  const deliver = spyOn(ControlSignals, "deliver").mockImplementation(
    () => undefined,
  );
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  try {
    const dispatch = RemoteDispatch.dispatch({
      ctx: {
        user,
        toolName: "ai-stream",
        locale: defaultLocale,
        logger,
        t,
        toolExecutionContext: {
          ...makeHeadlessContext(undefined, undefined, "UTC"),
          peerStopSignal: stop.signal,
        },
        resolvedModelId: null,
        platform: Platform.NEXT_API,
      },
      data: {
        toolName: "ai-stream",
        callbackMode: CallbackMode.WAIT,
        input: {},
      },
      input: {},
      instanceId: "fixture-peer",
    });
    const id = await emitted.promise;
    await Promise.resolve();
    expect(PendingCalls.get(id)?.deadlineAt).toBeUndefined();
    elapsed = 25 * 60 * 60_000;
    heartbeat?.();
    beatRunOwners();
    await Promise.resolve();
    expect(PendingCalls.get(id)?.result).toBeNull();

    if (reason === null) {
      elapsed += 16 * 60_000;
      beatRunOwners();
      expect(await dispatch).toMatchObject({
        kind: "return",
        value: { success: false },
      });
      expect(deliver).not.toHaveBeenCalled();
      return;
    }
    stop.abort(new StreamAbortError(reason));
    expect(deliver.mock.calls.map((call) => call.slice(0, 2))).toEqual([
      [id, action],
    ]);
    reply.resolve({
      status: "completed",
      output: { totalCreditsDeducted: 0.25 },
    });
    expect(await dispatch).toMatchObject({
      kind: "return",
      value: {
        success: true,
        data: { result: { totalCreditsDeducted: 0.25 } },
      },
    });
  } finally {
    for (const spy of [
      lookup,
      presence,
      subscribe,
      emit,
      subscribeHeartbeat,
      clock,
      deliver,
    ]) {
      spy.mockRestore();
    }
  }
});

it.each([
  ["cancel", { action: "cancel" }, false],
  ["replace", { action: "cancel", answerReplaced: true }, true],
] as const)(
  "aborts a received WAIT call when its remote caller sends %s",
  async (action, wire, replaced) => {
    const logger = createEndpointLogger(false, defaultLocale);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const signal = Promise.withResolvers<ControlAction>();
    const cancel = mock();
    const subscribe = spyOn(ControlSignals, "subscribe").mockReturnValue({
      ready: Promise.resolve(),
      signal: signal.promise,
      lost: Promise.withResolvers<never>().promise,
      cancel,
    });
    const deliver = spyOn(ControlSignals, "deliver").mockImplementation(
      () => undefined,
    );
    try {
      const controller = new AbortController();
      const stop = ControlSignals.abortOnCancel(
        "call-1",
        user,
        logger,
        controller,
      );
      expect(subscribe).toHaveBeenCalledWith("call-1", user, logger);

      // The bridge hands the peer's event to the route, which re-publishes it
      // on this instance's bus for the running call's subscription.
      ControlSignals.relayFromPeer({
        payload: { callId: "call-1", ...wire },
        user,
        logger,
      });
      expect(deliver).toHaveBeenCalledWith("call-1", action, user, logger);

      signal.resolve(action);
      await signal.promise;
      await Promise.resolve();
      expect(controller.signal.aborted).toBe(true);
      expect(isAnswerReplaced(controller.signal)).toBe(replaced);
      stop();
      expect(cancel).toHaveBeenCalledTimes(1);
    } finally {
      info.mockRestore();
      subscribe.mockRestore();
      deliver.mockRestore();
    }
  },
);

it("leaves a received call running on detach or wakeUp", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const signal = Promise.withResolvers<"cancel" | "detach" | "wakeUp">();
  const subscribe = spyOn(ControlSignals, "subscribe").mockReturnValue({
    ready: Promise.resolve(),
    signal: signal.promise,
    lost: Promise.withResolvers<never>().promise,
    cancel: mock(),
  });
  try {
    const controller = new AbortController();
    ControlSignals.abortOnCancel("call-2", user, logger, controller);
    signal.resolve("detach");
    await signal.promise;
    await Promise.resolve();
    expect(controller.signal.aborted).toBe(false);
  } finally {
    subscribe.mockRestore();
  }
});
