/**
 * A model asking for a tool the user's settings deny is the setting working:
 * counted, with the tool-denied result. Platform-instructed tools and other
 * callers keep the warning (prod zD8GL2JoW785_Wk1: cortex-write).
 */

import "server-only";

import { expect, it, spyOn } from "bun:test";
import { makeHeadlessContext } from "next-vibe/core/execution-context";

import { defaultLocale } from "../../core/i18n/core/config";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import { createEndpointLogger } from "../../logger/server";
import { scopedTranslation as aiTranslation } from "../../platforms/ai/i18n";
import { Platform } from "../../platforms/platforms";
import { ExecuteToolGuards } from "./guards";

const user: JwtPrivatePayloadType = {
  id: "11111111-1111-4111-8111-111111111111",
  leadId: "22222222-2222-4222-8222-222222222222",
  isPublic: false,
  roles: [UserPermissionRole.CUSTOMER],
};

const DENIAL_WARNING = "[RouteExecute] execute-tool denied by permission cascade";

async function deny(
  toolName: string,
  platform: Platform,
): Promise<{ counted: boolean; warned: boolean; success: boolean | undefined }> {
  const logger = createEndpointLogger(false, defaultLocale);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const permissions = spyOn(
    ExecuteToolGuards,
    "resolveToolPermissions",
  ).mockResolvedValue({
    availableTools: null,
    deniedToolIds: new Set([toolName]),
  });
  try {
    const blocked = await ExecuteToolGuards.preflight({
      ctx: {
        toolName,
        user,
        locale: defaultLocale,
        logger,
        t: aiTranslation.scopedT(defaultLocale).t,
        toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
        platform,
      },
      callbackMode: null,
      instanceId: undefined,
      input: {},
    });
    return {
      counted: info.mock.calls.some(
        ([message]) => message === OperationalOutcome.MODEL_DENIED_TOOL_REFUSED,
      ),
      warned: warn.mock.calls.some(([message]) => message === DENIAL_WARNING),
      success: blocked?.success,
    };
  } finally {
    permissions.mockRestore();
  }
}

it("counts a model asking for a tool the user's settings deny", async () => {
  expect(await deny("cortex-write", Platform.AI)).toEqual({
    counted: true,
    warned: false,
    success: false,
  });
});

it("keeps the warning for platform-instructed tools and non-AI callers", async () => {
  expect(await deny("rename-thread", Platform.AI)).toEqual({
    counted: false,
    warned: true,
    success: false,
  });
  expect(await deny("cortex-write", Platform.CLI)).toEqual({
    counted: false,
    warned: true,
    success: false,
  });
});
