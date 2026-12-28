import { asSchema } from "ai";
import { expect, it } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  chatMediaNames,
  startChatMediaNames,
} from "../../../chat/storage/chat-media-names";
import { completeNamedTargetInput } from "next-vibe/platforms/ai/tools-loader";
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


it("shows available media tools for a picture and honors the turn's exclusions", async () => {
  const toolExecutionContext = {
    ...rootlessToolExecutionContext(),
    rootFolderId: DefaultFolderId.PRIVATE,
    threadId: crypto.randomUUID(),
  };
  startChatMediaNames(toolExecutionContext, setup.user, setup.locale, setup.logger);
  const picture = await chatMediaNames(toolExecutionContext)?.attachment({
    url: "",
    filename: "circle.png",
    mimeType: "image/png",
    data: "AQID",
  });
  expect(picture).toBeDefined();
  const configured: Setup = {
    ...setup,
    modelConfig: getChatModelById(ChatModelId.QWEN_3_7_FLASH),
    pinnedTools: [{ toolId: "tool-help" }],
    toolExecutionContext,
  };
  const full = await ToolsSetupHandler.setupStreamingTools(configured);
  expect(full.systemPrompt).toContain("Set source to the exact name");
  expect(full.systemPrompt).toContain("crop_image");

  const limited = await ToolsSetupHandler.setupStreamingTools({
    ...configured,
    availableTools: [{ toolId: "cortex-save-media" }],
    deniedToolIds: new Set(["cortex-save-media"]),
  });
  expect(limited.systemPrompt).not.toContain("Set source to the exact name");
  expect(limited.systemPrompt).not.toContain("crop_image");

  const crop = await completeNamedTargetInput(
    "crop_image",
    {
      toolName: "crop_image",
      input: JSON.stringify({ inputMediaUrl: picture?.name, aspectRatio: "1:1" }),
    },
    { user: setup.user, logger: setup.logger, toolExecutionContext },
  );
  expect(crop).toEqual({
    input: { inputMediaUrl: picture?.path, aspectRatio: "1:1" },
    issues: [],
  });
});

it("shows the fields of the tools the prompt names and this turn may call", async () => {
  const modelConfig = getChatModelById(ChatModelId.QWEN_3_7_FLASH);
  const systemPrompt =
    "Media: `generate_image`, `concat_image`. Pages: `fetch-url`. Titles: `title`. Setup: `ops-deploy`, `skill-create`.";
  const catalog = async (change: Partial<Setup>): Promise<string> =>
    (
      await ToolsSetupHandler.setupStreamingTools({
        ...setup,
        modelConfig,
        systemPrompt,
        ...change,
      })
    ).systemPrompt.slice(systemPrompt.length);

  const full = await catalog({});
  expect(full).toContain("\nfetch-url(url: string, query?: string");
  expect(full).toContain("\nconcat_image(imageUrls: Array<string>");
  expect(full).toContain("\ngenerate_image(prompt: string");
  // Only tools models kept calling wrongly are worth the text.
  expect(full).not.toContain("\nskill-create(");
  // Not a tool, and a tool this account cannot use.
  expect(full).not.toContain("\ntitle(");
  expect(full).not.toContain("ops-deploy");

  expect(
    await catalog({ deniedToolIds: new Set(["generate_image"]) }),
  ).not.toContain("\ngenerate_image(");
  // A guest reads no line of a tool that needs an account.
  const saving = "Save it with `cortex-save-media`.";
  expect(await catalog({ systemPrompt: saving })).toContain(
    "\ncortex-save-media(source: string",
  );
  expect(
    await catalog({
      systemPrompt: saving,
      rootFolderId: DefaultFolderId.INCOGNITO,
      user: {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserRole.PUBLIC],
      },
    }),
  ).not.toContain("cortex-save-media");
  const limited = await catalog({
    availableTools: [{ toolId: "fetch-url" }],
  });
  expect(limited).toContain("\nfetch-url(");
  expect(limited).not.toContain("\nconcat_image(");
});

it("answers an empty call with the fields of any tool this turn may run", async () => {
  const call = async (
    systemPrompt: string,
    change: Partial<Setup> = {},
  ): Promise<boolean | undefined> => {
    const { tools } = await ToolsSetupHandler.setupStreamingTools({
      ...setup,
      modelConfig: getChatModelById(ChatModelId.QWEN_3_7_FLASH),
      pinnedTools: [{ toolId: "tool-help" }],
      systemPrompt,
      toolExecutionContext: rootlessToolExecutionContext(),
      ...change,
    });
    const checked = await asSchema(
      tools?.["execute-tool"]?.inputSchema,
    ).validate?.({ input: { toolName: "generate_image" } });
    return checked?.success;
  };
  expect(await call("Pictures: `generate_image`.")).toBe(true);
  expect(await call("Fixture")).toBe(true);
  expect(
    await call("Fixture", { deniedToolIds: new Set(["generate_image"]) }),
  ).toBe(false);
});

it("recognises a tool the changing part of the prompt names, without listing it", async () => {
  const systemPrompt = "Fixture";
  const result = await ToolsSetupHandler.setupStreamingTools({
    ...setup,
    pinnedTools: [{ toolId: "tool-help" }],
    systemPrompt,
    trailingPrompt:
      'Example: {"toolName":"rename-thread","input":{"title":"Weekend plans"}}',
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  expect(result.systemPrompt).not.toContain("rename-thread");
  const input = { title: "Fox pictures", description: "Two fox pictures." };
  expect(
    await asSchema(result.tools?.["execute-tool"]?.inputSchema).validate?.({
      input,
    }),
  ).toMatchObject({ value: { toolName: "rename-thread", input } });
});

it("gives MiniMax the everyday tools its prompt names with their own schemas", async () => {
  const systemPrompt = "Use `generate_image`, `fetch-url` and `skill-create`.";
  const names = await offered({ systemPrompt });
  expect(names).toEqual(
    expect.arrayContaining(["generate_image", "fetch-url-content"]),
  );
  expect(names).not.toContain("skill-create");
  expect(names).not.toContain("concat_image");
  expect(
    await offered({
      systemPrompt,
      deniedToolIds: new Set(["generate_image"]),
    }),
  ).not.toContain("generate_image");
});

it("adds no second schema of a named tool for a model that reads its line", async () => {
  const { tools, systemPrompt } = await ToolsSetupHandler.setupStreamingTools({
    ...setup,
    modelConfig: {
      ...setup.modelConfig,
      apiProvider: ApiProvider.NANO_GPT,
      id: ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
    },
    systemPrompt: "Use `generate_image`.",
  });
  expect(Object.keys(tools ?? {})).toEqual(["execute-tool"]);
  expect(systemPrompt).toContain("\ngenerate_image(prompt: string");
});

it("shows that ai-run needs a skill or a favorite", async () => {
  const { systemPrompt } = await ToolsSetupHandler.setupStreamingTools({
    ...setup,
    modelConfig: getChatModelById(ChatModelId.QWEN_3_7_FLASH),
    pinnedTools: [{ toolId: "ai-run" }],
  });
  expect(systemPrompt).toContain(
    "input: { skill: string (or favoriteId: string in its place), prompt: string",
  );
});
