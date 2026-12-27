import { expect, it } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ApiProvider } from "../../../models/models";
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

it.each([
  ChatModelId.GLM_5_3_UNCENSORED,
  ChatModelId.GLM_5_3_FLASH_UNCENSORED,
])("gives %s on OpenUncensored run_code with its own schema", async (id) => {
  // The route itself: this machine may hold no key for it.
  const modelConfig: Setup["modelConfig"] = {
    ...setup.modelConfig,
    id,
    apiProvider: ApiProvider.OPENUNCENSORED,
    providerModel: id,
  };
  expect(await offered({ modelConfig })).toContain("run_code");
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

it.each([
  ChatModelId.GLM_5_3_UNCENSORED,
  ChatModelId.GLM_5_3_FLASH_UNCENSORED,
])("offers a flat Cortex Write schema on %s only when permitted", async (id) => {
  const modelConfig: Setup["modelConfig"] = {
    ...setup.modelConfig,
    id,
    apiProvider: ApiProvider.OPENUNCENSORED,
    providerModel: id,
  };
  const pinnedTools = [{ toolId: "cortex-write" }];
  expect(await offered({ modelConfig, pinnedTools })).toEqual([
    "cortex-write",
    "execute-tool",
  ]);
  expect(
    await offered({
      modelConfig,
      pinnedTools,
      availableTools: [{ toolId: "web-search" }],
    }),
  ).toEqual(["execute-tool"]);
});

it("offers the image schema directly to NanoGPT DeepSeek when it is permitted", async () => {
  const modelConfig: Setup["modelConfig"] = {
    ...setup.modelConfig,
    apiProvider: ApiProvider.NANO_GPT,
    id: ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
  };
  const pinnedTools = [{ toolId: "generate_image" }];
  expect(await offered({ modelConfig, pinnedTools })).toEqual([
    "execute-tool",
    "generate_image",
  ]);
  expect(
    await offered({
      modelConfig,
      pinnedTools,
      availableTools: [{ toolId: "web-search" }],
    }),
  ).toEqual(["execute-tool"]);
});
