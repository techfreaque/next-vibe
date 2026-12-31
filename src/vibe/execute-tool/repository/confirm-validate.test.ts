/**
 * A gated call that cannot run is never parked for confirmation.
 *
 * CV-1: contact-form requires confirmation for a live (non-headless) caller
 * CV-2: invalid input fails validation before the dialog (prod 2026-11-27)
 * CV-3: valid input passes, so the gate still parks it
 * CV-4: preflight returns the validation error instead of the waiting status
 */

import "server-only";

import { describe, expect, it, spyOn } from "bun:test";
import {
  makeHeadlessContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";

import { buildStorageFilePath } from "../../agent/chat/storage/storage-url";
import { ChatFileRepository } from "../../agent/chat/threads/files/[threadId]/[filename]/repository";
import { defaultLocale } from "../../core/i18n/core/config";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { createEndpointLogger } from "../../logger/server";
import { scopedTranslation as aiTranslation } from "../../platforms/ai/i18n";
import { Platform } from "../../platforms/platforms";
import { CallbackMode } from "../constants";
import { validateBeforeConfirmation } from "./confirm-validate";
import { ExecuteToolGuards } from "./guards";
import { orchestrateNonLocal } from "./orchestration";
import type { RouteExecuteContext } from "./types";

const logger = createEndpointLogger(false, defaultLocale);

const user: JwtPrivatePayloadType = {
  id: "11111111-1111-4111-8111-111111111111",
  leadId: "22222222-2222-4222-8222-222222222222",
  isPublic: false,
  roles: [UserPermissionRole.CUSTOMER],
};

function liveContext(): ToolExecutionContext {
  return {
    ...makeHeadlessContext(undefined, undefined, "UTC"),
    headless: false,
  };
}

function ctx(): RouteExecuteContext {
  return {
    toolName: "contact-form",
    user,
    locale: defaultLocale,
    logger,
    t: aiTranslation.scopedT(defaultLocale).t,
    toolExecutionContext: liveContext(),
    platform: Platform.AI,
  };
}

const invalidInput = { subject: "Bug report", message: "The page is broken." };
const validInput = {
  name: "Ada Lovelace",
  message: "The page is broken after login.",
};

describe("validateBeforeConfirmation", () => {
  it("CV-1: contact-form is gated for a live caller", async () => {
    expect(
      await ExecuteToolGuards.isConfirmationRequired({
        toolName: "contact-form",
        data: { callbackMode: null },
        input: validInput,
        user,
        locale: defaultLocale,
        platform: Platform.AI,
        toolExecutionContext: liveContext(),
        logger,
      }),
    ).toBe(true);
  });

  it("CV-2: invalid input fails before the dialog", async () => {
    const invalid = await validateBeforeConfirmation({
      ctx: ctx(),
      input: invalidInput,
    });
    expect(invalid?.success).toBe(false);
    expect(invalid?.message).toContain("name");
  });

  it("CV-3: valid input passes", async () => {
    expect(
      await validateBeforeConfirmation({ ctx: ctx(), input: validInput }),
    ).toBeNull();
  });

  it("CV-4: preflight returns the error, not the waiting status", async () => {
    const context = ctx();
    const blocked = await ExecuteToolGuards.preflight({
      ctx: context,
      callbackMode: null,
      instanceId: undefined,
      input: invalidInput,
    });
    expect(blocked?.success).toBe(false);
    expect(
      context.toolExecutionContext.stepHasToolsAwaitingConfirmation,
    ).not.toBe(true);
  });

  it("CV-5: execute-tool APPROVE rejects invalid cortex-edit input before parking", async () => {
    const context = {
      ...ctx(),
      toolName: "cortex-edit",
      resolvedModelId: null,
    };
    const result = await orchestrateNonLocal({
      ctx: context,
      data: {
        toolName: "cortex-edit",
        callbackMode: CallbackMode.APPROVE,
        input: {
          path: "/documents/notes.md",
          find: "old",
          replace: false,
        },
      },
      input: {
        path: "/documents/notes.md",
        find: "old",
        replace: false,
      },
      instanceId: undefined,
      callbackMode: CallbackMode.APPROVE,
      user,
      logger,
      toolName: "cortex-edit",
    });
    expect(result?.success).toBe(false);
    if (result && !result.success) {
      expect(result.message).toContain("replace");
    }
  });

  it("CV-6: execute-tool APPROVE parks valid cortex-edit input", async () => {
    const context = {
      ...ctx(),
      toolName: "cortex-edit",
      resolvedModelId: null,
    };
    const validEdit = {
      path: "/documents/notes.md",
      find: "old",
      replace: "new",
    };
    const result = await orchestrateNonLocal({
      ctx: context,
      data: {
        toolName: "cortex-edit",
        callbackMode: CallbackMode.APPROVE,
        input: validEdit,
      },
      input: validEdit,
      instanceId: undefined,
      callbackMode: CallbackMode.APPROVE,
      user,
      logger,
      toolName: "cortex-edit",
    });
    expect(result).toEqual({
      success: true,
      data: {
        result: {
          status: "waiting_for_confirmation",
          toolName: "cortex-edit",
        },
      },
    });
  });

  it("CV-MEDIA: a clip whose picture was never stored is refused before anyone is asked (prod 65rbHChps1IX3Mt5)", async () => {
    const chat = crypto.randomUUID();
    const pathOf = (id: string): string => buildStorageFilePath(chat, `${id}.png`);
    const video = (url: string): Parameters<typeof validateBeforeConfirmation>[0] => ({
      ctx: { ...ctx(), toolName: "generate_video" },
      input: {
        prompt: "The cat turns its head.",
        frameReferences: [{ url, role: "first" }],
      },
    });
    const read = spyOn(ChatFileRepository, "getFile").mockImplementation(
      async ({ filename }) =>
        filename.startsWith("stored")
          ? { buffer: Buffer.from("png"), contentType: "image/png" }
          : {
              buffer: Buffer.alloc(0),
              contentType: "text/plain",
              failure: "attachment-thread-has-no-matching-file",
              ownFilePaths: [pathOf("stored")],
            },
    );
    try {
      const refused = await validateBeforeConfirmation(video(pathOf("invented")));
      expect(refused?.success).toBe(false);
      expect(refused?.message).toContain(pathOf("stored"));
      expect(await validateBeforeConfirmation(video(pathOf("stored")))).toBeNull();
      read.mockClear();
      expect(
        await validateBeforeConfirmation(video("https://example.com/cat.png")),
      ).toBeNull();
      expect(read).not.toHaveBeenCalled();
    } finally {
      read.mockRestore();
    }
  });
});
