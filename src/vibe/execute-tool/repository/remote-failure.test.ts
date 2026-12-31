import "server-only";

import { describe, expect, it, spyOn } from "bun:test";

import {
  messageDigest,
  TOOL_CALL_FAILED,
} from "../../agent/ai-stream/repository/tools/tool-failure-log";
import { defaultLocale } from "../../core/i18n/core/config";
import {
  ErrorResponseTypes,
  failInline,
} from "../../core/route/response.schema";
import {
  httpFailureSource,
  withRouteFailureSource,
} from "../../logger/security-event";
import { createEndpointLogger } from "../../logger/server";
import { CallbackMode } from "../constants";
import { TaskCompletion } from "./completion";
import { peerFailureCodes, withPeerFailure } from "./remote-failure";

const failure = failInline({
  message: "The page did not answer",
  errorType: ErrorResponseTypes.INTERNAL_ERROR,
});

/** The failed result as it leaves the answering side. */
function wireOutput(): Record<string, string | number> {
  const answered = withRouteFailureSource(
    failure,
    "handler-deadline",
    "browser-silent",
  );
  return {
    message: answered.message,
    errorKey: answered.errorType.errorKey,
    errorCode: answered.errorType.errorCode,
    ...peerFailureCodes(answered),
  };
}

describe("the cause of a failure on a connected instance", () => {
  it("reaches the calling side as codes and digests", () => {
    const marked = withPeerFailure(failure, wireOutput(), {
      toolName: "peer-a__own-tool",
      transport: "reverse-ws",
    });
    expect(httpFailureSource(marked)).toEqual({
      stage: "handler-result",
      denialCode: "remote-dispatch-peer-failure",
      evidence: {
        transport: "reverse-ws",
        peerErrorKey: ErrorResponseTypes.INTERNAL_ERROR.errorKey,
        peerStage: "handler-deadline",
        peerDenialCode: "browser-silent",
        peerMessageDigest: messageDigest("The page did not answer"),
        peerToolDigest: messageDigest("own-tool"),
      },
    });
  });

  it("takes no free text from a peer and names one that sends no codes", () => {
    const marked = withPeerFailure(
      failure,
      { failureStage: "my secret is 123", denialCode: 7 },
      {},
    );
    expect(httpFailureSource(marked)?.evidence).toEqual({
      peerErrorKey: null,
      peerStage: "not-sent",
      peerDenialCode: null,
      peerMessageDigest: null,
    });
  });

  it("is on the error row of an answer that arrives after the turn", async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    await TaskCompletion.logFailedOutcome({
      toolMessageId: null,
      output: wireOutput(),
      taskId: crypto.randomUUID(),
      toolName: "peer-a__own-tool",
      callbackMode: CallbackMode.WAKE_UP,
      logger,
    });
    expect(error).toHaveBeenCalledWith(
      TOOL_CALL_FAILED,
      expect.objectContaining({
        denialCode: "remote-dispatch-peer-failure",
        occurrenceEvidence: expect.objectContaining({
          peerStage: "handler-deadline",
          peerDenialCode: "browser-silent",
          peerToolDigest: messageDigest("own-tool"),
        }),
      }),
    );
  });
});
