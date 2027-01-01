/**
 * A tool whose definition asks first (AI_ASKS_FIRST) runs for an AI only after
 * a person said yes. Requires the dev DB. The ticket of these calls does not
 * exist: "not found" proves that the tool ran, and nothing is changed.
 */
import "server-only";

import { beforeAll, describe, expect, it, spyOn } from "bun:test";

import { HeadlessRun } from "../../agent/ai-stream/run/headless-run";
import {
  makeHeadlessContext,
  type ToolExecutionContext,
} from "../../core/execution-context";
import { defaultLocale } from "../../core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "../../core/route/response.schema";
import type { WidgetData } from "../../core/utils/json";
import type {
  JwtPayloadType,
  JwtPrivatePayloadType,
} from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { createEndpointLogger } from "../../logger/server";
import { Platform } from "../../platforms/platforms";
import { resolveTestAdminUser } from "../../tooling/testing/testing-suite/resolve-test-user";
import { toolsNamedForRun } from "../approval-rules/asks-first";
import { scopedTranslation } from "../approval-rules/i18n";
import { CallbackMode, type CallbackModeValue } from "../constants";
import { runEndpointByName } from "./run-endpoint-by-name";

const TOOL = "support-ticket-admin-update";
const input = { ticketId: "T-0", status: "status.closed" };
const ran = { success: false, errorType: ErrorResponseTypes.NOT_FOUND };
const refused = {
  success: false,
  errorType: ErrorResponseTypes.APPROVAL_REQUIRED,
};
const waits = {
  success: true,
  data: { status: "waiting_for_confirmation", toolName: TOOL },
};
const inChat = { headless: false, callerToolCallId: "call-1" };
let admin: JwtPrivatePayloadType;

const call = (
  context: Partial<ToolExecutionContext>,
  platform: Platform = Platform.AI,
  callbackMode: CallbackModeValue = CallbackMode.WAIT,
  toolName: string = TOOL,
  data: Record<string, WidgetData> = input,
  user: JwtPayloadType = admin,
): Promise<ResponseType<WidgetData>> =>
  runEndpointByName({
    toolName,
    input: data,
    callbackMode,
    user,
    locale: defaultLocale,
    logger: createEndpointLogger(false, defaultLocale),
    platform,
    toolExecutionContext: {
      ...makeHeadlessContext(undefined, undefined, "UTC"),
      ...context,
    },
  });

describe("a tool that asks first", () => {
  beforeAll(async () => {
    admin = await resolveTestAdminUser();
  });

  it("waits in a chat, however it is called, and runs after the yes", async () => {
    for (const mode of [
      CallbackMode.WAIT,
      CallbackMode.APPROVE,
      CallbackMode.DETACH,
      CallbackMode.WAKE_UP,
    ]) {
      expect([mode, await call(inChat, Platform.AI, mode)]).toMatchObject([
        mode,
        waits,
      ]);
    }
    expect(
      await call({ ...inChat, isConfirmedReExecution: true }),
    ).toMatchObject(ran);
  });

  it("is refused, not asked about, when the person may not use it", async () => {
    const people: JwtPayloadType[] = [
      {
        isPublic: false,
        id: admin.id,
        leadId: admin.leadId,
        roles: [UserPermissionRole.CUSTOMER],
      },
      {
        isPublic: true,
        leadId: admin.leadId,
        roles: [UserPermissionRole.PUBLIC],
      },
    ];
    for (const person of people) {
      for (const mode of [
        CallbackMode.WAIT,
        CallbackMode.APPROVE,
        CallbackMode.DETACH,
        CallbackMode.WAKE_UP,
      ]) {
        for (const isConfirmedReExecution of [undefined, true]) {
          const context = { ...inChat, isConfirmedReExecution };
          const answer = call(
            context,
            Platform.AI,
            isConfirmedReExecution ? CallbackMode.WAIT : mode,
            TOOL,
            input,
            person,
          );
          expect([person.isPublic, mode, await answer]).toMatchObject([
            person.isPublic,
            mode,
            { success: false, errorType: ErrorResponseTypes.FORBIDDEN },
          ]);
        }
      }
    }
  });

  it("is refused where nobody can answer, and says why", async () => {
    for (const context of [
      {},
      { callerToolCallId: "call-1", subAgentDepth: 1 },
      // A pre-call: no message a person could answer on.
      { headless: undefined },
    ]) {
      for (const mode of [
        CallbackMode.WAIT,
        CallbackMode.APPROVE,
        CallbackMode.DETACH,
      ]) {
        expect(await call(context, Platform.AI, mode)).toMatchObject({
          ...refused,
          message: scopedTranslation
            .scopedT(defaultLocale)
            .t("refusedUnwatched", { tool: TOOL }),
        });
      }
    }
  });

  it("runs unwatched when a person named exactly this tool, and still asks in a chat", async () => {
    expect(await call({ allowedUnwatched: [TOOL] })).toMatchObject(ran);
    expect(
      await call({ allowedUnwatched: ["support-ticket-admin-reply"] }),
    ).toMatchObject(refused);
    expect(
      await call({ ...inChat, allowedUnwatched: [TOOL] }),
    ).toMatchObject(waits);
  });

  it("asks nobody on the command line, over MCP or in a form", async () => {
    for (const platform of [Platform.CLI, Platform.MCP, Platform.NEXT_API]) {
      expect([platform, await call({}, platform)]).toMatchObject([
        platform,
        ran,
      ]);
    }
  });

  it("does not run behind the name of a dashboard", async () => {
    expect(
      await call(
        inChat,
        Platform.AI,
        CallbackMode.WAIT,
        "dashboard-save",
        { dashboard: "newsletter-send", blocks: [] },
      ),
    ).toMatchObject(ran);
  });
});

describe("the tools a run may use unwatched", () => {
  const run = {
    prompt: "Close the ticket",
    skill: "thea",
    availableTools: [
      { toolId: TOOL },
      { toolId: "mail-reply", requiresConfirmation: true },
    ],
  };

  it("are the ones named one by one, without a wish to confirm", () => {
    expect(
      toolsNamedForRun({
        ...run,
        pinnedTools: [{ toolId: "mail-send", requiresConfirmation: false }],
        preCalls: [{ routeId: "mail-mark-seen", args: {} }],
      }),
    ).toEqual([TOOL, "mail-send", "mail-mark-seen"]);
    expect(toolsNamedForRun({ availableTools: null })).toEqual([]);
  });

  it("come from a person who starts it, never from an AI", async () => {
    const seen: ToolExecutionContext["allowedUnwatched"][] = [];
    const start = spyOn(HeadlessRun, "runAndWait").mockImplementation(
      async ({ toolExecutionContext }) => {
        seen.push(toolExecutionContext.allowedUnwatched);
        return fail({
          message: scopedTranslation.scopedT(defaultLocale).t("errors.failed"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      },
    );
    try {
      for (const platform of [Platform.AI, Platform.CRON, Platform.CLI]) {
        // What a parent run was allowed does not pass on.
        await call(
          { allowedUnwatched: [TOOL] },
          platform,
          CallbackMode.WAIT,
          "ai-run",
          run,
        );
      }
    } finally {
      start.mockRestore();
    }
    expect(seen).toEqual([undefined, [TOOL], [TOOL]]);
  });
});
