import { expect, it, mock, spyOn } from "bun:test";

import { makeHeadlessContext } from "../../core/execution-context";
import { defaultLocale } from "../../core/i18n/core/config";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { createEndpointLogger } from "../../logger/server";
import { scopedTranslation } from "../../platforms/ai/i18n";
import { Platform } from "../../platforms/platforms";
import { RemoteConnectionRepository } from "../../remote-connection/repository";
import { CallbackMode } from "../constants";
import { PendingCalls } from "./pending-calls";
import { RemoteDispatch } from "./remote";
import { ResultSignals } from "./result-signals";
import * as remoteEvents from "./transport/events";

const user: JwtPrivatePayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-000000000001",
  leadId: "00000000-0000-4000-8000-000000000002",
  roles: [UserPermissionRole.CUSTOMER],
};

it.each(["caller closes", "peer responds"])(
  "settles a remote AI WAIT on the first real event when %s",
  async (event) => {
    const controller = new AbortController();
    const emitted = Promise.withResolvers<string>();
    const reply = Promise.withResolvers<{
      status: "completed";
      output: { fixture: boolean };
    }>();
    const cancel = mock();
    const lookup = spyOn(
      RemoteConnectionRepository,
      "getConnectionTransportForInstance",
    ).mockResolvedValue({
      transportMode: "reverse-ws",
      remoteTransportMode: "direct-http",
      remoteUrl: "https://example.test",
      localUrl: null,
      token: null,
      leadId: user.leadId,
      isReverseEntry: true,
    });
    const subscribe = spyOn(ResultSignals, "subscribe").mockReturnValue({
      ready: Promise.resolve(),
      signal: reply.promise,
      lost: Promise.withResolvers<never>().promise,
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
      } else {
        reply.resolve({ status: "completed", output: { fixture: true } });
      }
      expect(await dispatch).toMatchObject({
        kind: "return",
        value: { success: event === "peer responds" },
      });
      expect(cancel).toHaveBeenCalledTimes(1);
      expect(PendingCalls.get(id)).toBeNull();
    } finally {
      controller.abort();
      if (id) {
        PendingCalls.discard(id);
      }
      lookup.mockRestore();
      subscribe.mockRestore();
      emit.mockRestore();
      warn.mockRestore();
    }
  },
);
