import { expect, it } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ChatModelId, getChatModelById } from "../../models";
import { ToolsSetupHandler } from "./tools-setup-handler";

type Setup = Parameters<typeof ToolsSetupHandler.setupStreamingTools>[0];

const setup: Setup = {
  modelConfig: getChatModelById(ChatModelId.MINIMAX_M3_1_FLASH),
  pinnedTools: null,
  availableTools: null,
  confirmationOverrides: undefined,
  rootFolderId: DefaultFolderId.PRIVATE,
  user: {
    isPublic: false,
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    roles: [UserRole.CUSTOMER],
  },
  locale: defaultLocale,
  logger: createEndpointLogger(false, defaultLocale),
  systemPrompt: "Fixture",
  toolConfirmationResults: [],
  toolExecutionContext: rootlessToolExecutionContext(),
};

const offered = async (change: Partial<Setup>): Promise<string[]> =>
  Object.keys(
    (await ToolsSetupHandler.setupStreamingTools({ ...setup, ...change }))
      .tools ?? {},
  ).toSorted();

it("gives MiniMax a flat schema for every visible tool", async () => {
  expect(await offered({})).toEqual(
    expect.arrayContaining([
      "cortex-read",
      "cortex-write",
      "execute-tool",
      "run_code",
      "tool-help",
      "web-search",
    ]),
  );
});

it("keeps an explicit pin list, the permission list and denied tools", async () => {
  expect(await offered({ pinnedTools: [{ toolId: "web-search" }] })).toEqual([
    "execute-tool",
    "web-search",
  ]);
  expect(await offered({ availableTools: [{ toolId: "web-search" }] })).toEqual(
    ["execute-tool", "web-search"],
  );
  expect(
    await offered({ deniedToolIds: new Set(["run_code"]) }),
  ).not.toContain("run_code");
});
