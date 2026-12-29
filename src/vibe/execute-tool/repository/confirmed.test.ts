import { describe, expect, mock, spyOn, test } from "bun:test";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  markHttpRefusalReported,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import { z } from "zod";

import { TOOL_CALL_FAILED } from "../../agent/ai-stream/repository/tools/tool-failure-log";
import type { ChatMessage } from "../../agent/chat/db";
import { ChatMessageRole } from "../../agent/chat/enum";
import videoEndpoints from "../../agent/media/video-generation/definition";
import { scopedTranslation } from "../../agent/media/video-generation/i18n";
import { validateData } from "../../core/core-utils/validation";
import { Platform } from "../../platforms/platforms";

const { t } = scopedTranslation.scopedT(defaultLocale);

const reported = withRouteFailureSource(
  fail({
    message: t("post.errors.providerPolicyRefusedTool"),
    errorType: ErrorResponseTypes.BAD_REQUEST,
  }),
  "handler-result",
  "video-provider-content-rejected",
);
markHttpRefusalReported(reported);
const unreported = fail({
  message: t("post.errors.providerPolicyRefused"),
  errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
});
let nextResult = reported;

void mock.module("./run-endpoint-by-name", () => ({
  runEndpointByName: async () => nextResult,
}));

const user: JwtPayloadType = {
  isPublic: false,
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.CUSTOMER],
};

function toolMessage(): ChatMessage {
  const now = new Date();
  return {
    id: crypto.randomUUID(),
    threadId: crypto.randomUUID(),
    role: ChatMessageRole.TOOL,
    content: "",
    parentId: null,
    sequenceId: null,
    authorId: null,
    authorName: null,
    isAI: true,
    model: null,
    skill: null,
    errorType: null,
    errorMessage: null,
    errorCode: null,
    metadata: {},
    upvotes: 0,
    downvotes: 0,
    createdAt: now,
    updatedAt: now,
  };
}

async function confirm(): Promise<{
  info: ReturnType<typeof spyOn>;
  error: ReturnType<typeof spyOn>;
}> {
  const logger = createEndpointLogger(false, defaultLocale);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const message = toolMessage();
  const { ConfirmedExecution } = await import("./confirmed");
  await ConfirmedExecution.run({
    toolCall: {
      toolCallId: "call_test",
      toolName: "generate_video",
      args: { prompt: "a cat" },
    },
    toolMessage: message,
    toolMessageId: message.id,
    isIncognito: true,
    user,
    locale: defaultLocale,
    logger,
    toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
  });
  return { info, error };
}

describe("ConfirmedExecution failure logging", () => {
  test("a refusal its handler already counted is not a second error row (prod eZW6zD)", async () => {
    nextResult = reported;
    const { info, error } = await confirm();
    expect(error).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      "[ConfirmedExecution] Confirmed tool call failed",
      expect.objectContaining({ targetToolName: "generate_video" }),
    );
  });

  test("an expected 4xx model-mistake refusal keeps its error row (prod ZLa0BwRcpj15iASn)", async () => {
    nextResult = fail({
      message: t("post.errors.providerPolicyRefusedTool"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
      expected: true,
    });
    const { error } = await confirm();
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      TOOL_CALL_FAILED,
      expect.objectContaining({
        toolName: "generate_video",
        callbackMode: "approve",
        errorKey: ErrorResponseTypes.VALIDATION_ERROR.errorKey,
      }),
    );
  });

  test("an uncounted tool failure keeps its error row", async () => {
    nextResult = unreported;
    const { error } = await confirm();
    expect(error).toHaveBeenCalledWith(
      TOOL_CALL_FAILED,
      expect.objectContaining({ toolName: "generate_video" }),
    );
  });

  test("a confirmed validation refusal records the rejected field without its value", async () => {
    const privateValue = "fixture private reference";
    const validation = validateData(
      { frameReferences: privateValue },
      z.object({ frameReferences: z.array(z.string()) }),
      createEndpointLogger(false, defaultLocale),
      Platform.AI,
      "generate_video",
      defaultLocale,
      videoEndpoints.POST,
    );
    if (validation.success) {
      expect.unreachable("The fixture must fail request validation");
    }
    nextResult = validation;

    const { info, error } = await confirm();
    expect(error).toHaveBeenCalledTimes(1);
    expect(info).toHaveBeenCalledWith(
      "[ConfirmedExecution] Confirmed tool call failed",
      expect.objectContaining({
        refusalDetail: expect.objectContaining({
          validationIssues: {
            endpoint: "generate_video",
            issues: [
              { field: "frameReferences", depth: 1, code: "invalid_type" },
            ],
          },
        }),
      }),
    );
    expect(JSON.stringify(error.mock.calls)).not.toContain(privateValue);
    expect(JSON.stringify(info.mock.calls)).not.toContain(privateValue);
  });
});

test("adjusted fields of a wrapped call go to the tool it runs", async () => {
  const { withUpdatedArgs } = await import("./confirmed");
  const args = {
    toolName: "cortex-edit",
    input: { path: "/documents/a.md", find: "x", replace: "y" },
  };
  expect(
    withUpdatedArgs(args, { path: "/documents/a.md", replace: "z" }, true),
  ).toEqual({
    toolName: "cortex-edit",
    input: { path: "/documents/a.md", find: "x", replace: "z" },
  });
  // A page from before this change sends the fields of the wrapper.
  expect(withUpdatedArgs(args, { toolName: "cortex-edit" }, true)).toEqual(
    args,
  );
  expect(withUpdatedArgs(args.input, { replace: "z" }, false)).toEqual({
    path: "/documents/a.md",
    find: "x",
    replace: "z",
  });
});
