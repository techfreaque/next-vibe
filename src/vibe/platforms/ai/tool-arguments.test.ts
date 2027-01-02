import { asSchema } from "ai";
import { describe, expect, it, spyOn } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type {
  JwtPayloadType,
  JwtPrivatePayloadType,
  JWTPublicPayloadType,
} from "next-vibe/identity/auth/types";
import { UserPermissionRole, UserRole } from "next-vibe/identity/roles/enum";
import { serializeLogRecord } from "next-vibe/logger/serialize";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

import * as endpoints from "@/generated/endpoints/endpoint";

import { ChatModelId } from "../../agent/ai-stream/models";
import { argumentKeyPaths } from "../../agent/ai-stream/providers/wire/tool-call-delta-buffer";
import { normalizeExecuteToolArgs } from "../../agent/ai-stream/repository/tools/execute-tool-args";
import { THREAD_MESSAGE_SEARCH_TOOL } from "../../agent/chat/threads/[threadId]/messages/constants";
import { THREAD_RENAME_ALIAS } from "../../agent/chat/threads/rename/constants";
import { FAVORITES_LIST_ALIAS } from "../../agent/skills/favorites/constants";
import * as providerAvailability from "../../agent/availability/env-availability";
import { FETCH_URL_ALIAS } from "../../agent/tools/fetch-url-content/constants";
import {
  DEFAULT_IMAGE_GEN_MODEL_SELECTION,
  IMAGE_GEN_ALIAS,
} from "../../agent/media/image-generation/constants";
import { VIDEO_GEN_ALIAS } from "../../agent/media/video-generation/constants";
import * as imageModels from "../../agent/media/image-generation/models";
import { ImageGenModelId } from "../../agent/media/image-generation/models";
import {
  formatShortImagePromptLimits,
  getImagePromptLimit,
} from "../../agent/media/image-generation/prompt-limits";
import { promptLimitInWords } from "../../agent/models/limits/prompt-limits";
import { DEFAULT_MUSIC_GEN_MODEL_SELECTION } from "../../agent/media/music-generation/constants";
import { RUN_CODE_ALIAS } from "../../agent/tools/run-code/constants";
import { ModelSelectionType, SkillCategory } from "../../agent/skills/enum";
import { DEFAULT_VIDEO_GEN_MODEL_SELECTION } from "../../agent/media/video-generation/constants";
import { VideoGenModelId } from "../../agent/media/video-generation/models";
import { AGENT_VIEW_IMAGE_ALIAS } from "../../agent/media/view-image/constants";
import { WEB_SEARCH_ALIAS } from "../../agent/tools/web-search/constants";
import {
  CallbackModeDB,
  describeCallbackModes,
} from "../../execute-tool/constants";
import * as inferenceState from "../../remote-connection/inference-state";
import { Platform } from "../platforms";
import { scopedTranslation as aiTranslation } from "./i18n";
import {
  EXECUTE_TOOL_ENVELOPE_HINT,
  matchEnumKeyValues,
  rawToolArgumentSchema,
  safeToolIssues,
  toolArgsForLog,
  toolFieldEvidence,
  toolSchemaSummary,
  unknownToolFields,
  withPaginationLimit,
} from "./tool-arguments";
import { toolInputToJsonSchema } from "./tool-json-schema";
import {
  completeNamedTargetInput,
  loadTools,
  modelTargetFieldEvidence,
  modelTargetIssues,
} from "./tools-loader";
import {
  imageOnlyVideoModelIds,
  textOnlyImageModelIds,
} from "./tools-loader/media-model-arguments";

const dispatch = z.object({
  toolName: z.string(),
  input: z.record(z.string(), z.json()).default({}),
  callbackMode: z.enum(CallbackModeDB).default("wait"),
});
const argumentsSchema = rawToolArgumentSchema(
  toolInputToJsonSchema(dispatch),
  dispatch,
  normalizeExecuteToolArgs,
);
const rename = z.object({
  title: z.string(),
  description: z.string().optional(),
});

describe("model tool arguments", () => {
  it("keeps a wrapped exact-name Tool Help lookup read-only", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const toolName = "tool-help";
    const toolParams = { toolName: "models" };
    const input = { toolParams };
    const call = { toolName, input };
    const normalized = normalizeExecuteToolArgs(call);
    expect(normalized).toEqual({ toolName, input: toolParams });
    expect(await modelTargetIssues(toolName, normalized.input, user)).toEqual([]);

    const unsafeToLift = [
      { toolParams: { ...toolParams, query: "image" } },
      { toolParams, toolName: "fetch-url" },
      { toolParams: { toolName: 42 } },
      { toolParams: { toolName: " " } },
    ];
    for (const ambiguous of unsafeToLift) {
      expect(normalizeExecuteToolArgs({ toolName, input: ambiguous })).toEqual({
        toolName,
        input: ambiguous,
      });
    }
    const remote = { ...call, instanceId: "peer" };
    expect(normalizeExecuteToolArgs(remote)).toEqual(remote);
  });

  it("points wrapped message search at the declared pagination limit", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const input = { threadId: crypto.randomUUID(), query: "fixture" };
    expect(
      await modelTargetIssues(
        THREAD_MESSAGE_SEARCH_TOOL,
        { ...input, limit: 10 },
        user,
      ),
    ).toEqual([
      expect.stringContaining("Set pagination.limit and remove the outer limit"),
    ]);
    expect(
      await modelTargetIssues(
        THREAD_MESSAGE_SEARCH_TOOL,
        { ...input, pagination: { limit: 10 } },
        user,
      ),
    ).toEqual([]);
  });

  it("points a list with page and pageSize at its declared size field", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const input = { query: "fixture", page: 2 };
    expect(
      await modelTargetIssues(FAVORITES_LIST_ALIAS, { ...input, limit: 10 }, user),
    ).toEqual([expect.stringContaining("Set pageSize and remove limit")]);
    expect(
      await modelTargetIssues(
        FAVORITES_LIST_ALIAS,
        { ...input, limit: 10, pageSize: 5 },
        user,
      ),
    ).toEqual([expect.stringContaining("Keep pageSize and remove limit")]);
    expect(
      await modelTargetIssues(FAVORITES_LIST_ALIAS, { ...input, pageSize: 10 }, user),
    ).toEqual([]);
  });

  it("uses the declared pagination field for an unambiguous numeric limit", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const readInferenceState = spyOn(
      inferenceState,
      "getInstanceInferenceState",
    ).mockResolvedValue({ hasSystem: false, forceSystem: false });
    const options = {
      requestedTools: [FAVORITES_LIST_ALIAS, THREAD_MESSAGE_SEARCH_TOOL],
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      systemPrompt: "offline fixture",
      toolExecutionContext: rootlessToolExecutionContext(),
      user,
    };
    const [wrapped, native] = await Promise.all([
      loadTools(options),
      loadTools({ ...options, nativeToolAliases: [FAVORITES_LIST_ALIAS] }),
    ]).finally(() => readInferenceState.mockRestore());
    const dispatchSchema = asSchema(wrapped.tools?.["execute-tool"]?.inputSchema);
    const nativeSchema = asSchema(native.tools?.[FAVORITES_LIST_ALIAS]?.inputSchema);
    const call = (input: Record<string, string | number>) => ({
      toolName: FAVORITES_LIST_ALIAS,
      input,
    });

    expect(await dispatchSchema.validate?.(call({ limit: 10 }))).toMatchObject({
      success: true,
      value: call({ pageSize: 10 }),
    });
    expect(
      await nativeSchema.validate?.({ query: "fixture", page: 2, limit: 10, pageSize: 10 }),
    ).toMatchObject({ success: true, value: { query: "fixture", page: 2, pageSize: 10 } });
    expect(
      await dispatchSchema.validate?.(call({ limit: 10, pageSize: 5 })),
    ).toMatchObject({ success: false });
    expect(await nativeSchema.validate?.({ limit: 501 })).toMatchObject({
      success: false,
    });
    // The instance belongs beside toolName (prod hJAGGkdq).
    const peer = { instanceId: "peer" };
    expect(
      await dispatchSchema.validate?.(call({ query: "fixture", ...peer })),
    ).toMatchObject({ value: { ...call({ query: "fixture" }), ...peer } });

    const search = (input: Record<string, string | number | { page?: number; limit?: number }>) => ({
      toolName: THREAD_MESSAGE_SEARCH_TOOL,
      input,
    });
    const query = { threadId: crypto.randomUUID(), query: "fixture" };
    expect(
      await dispatchSchema.validate?.(search({ ...query, limit: 10, pagination: { page: 2 } })),
    ).toMatchObject({
      success: true,
      value: search({ ...query, pagination: { page: 2, limit: 10 } }),
    });
    expect(
      await dispatchSchema.validate?.(search({ ...query, limit: 10, pagination: { limit: 5 } })),
    ).toMatchObject({ success: false });
  });

  it("puts a page sent beside paginationInfo into it (prod Rgfeami0)", () => {
    const properties = {
      paginationInfo: {
        type: "object" as const,
        properties: { page: { type: "number" as const }, limit: { type: "number" as const } },
      },
    };
    const complete = (input: Parameters<typeof withPaginationLimit>[0]) =>
      withPaginationLimit(input, () => properties);
    expect(complete({ page: 2 })).toEqual({ paginationInfo: { page: 2 } });
    expect(complete({ page: 2, pageSize: 50 })).toEqual({
      paginationInfo: { page: 2, limit: 50 },
    });
    expect(complete({ page: 2, paginationInfo: { limit: 5 } })).toEqual({
      paginationInfo: { page: 2, limit: 5 },
    });
    for (const unclear of [
      { page: 2, paginationInfo: { page: 3 } },
      { page: "next" },
      { status: "open" },
    ]) {
      expect(complete(unclear)).toBe(unclear);
    }
    const flat = { page: 2 };
    expect(
      withPaginationLimit(flat, () => ({ page: { type: "number" }, pageSize: { type: "number" } })),
    ).toBe(flat);
  });

  it("takes page and limit out of an object the tool does not have", () => {
    const flat = { limit: { type: "integer" }, before: { type: "string" } } as const;
    const nested = {
      paginationInfo: {
        type: "object",
        properties: { page: { type: "integer" }, limit: { type: "integer" } },
      },
    } as const;
    expect(withPaginationLimit({ pagination: { limit: 3 } }, () => flat)).toEqual({ limit: 3 });
    expect(
      withPaginationLimit({ pagination: { page: 2, pageSize: 10 } }, () => nested),
    ).toEqual({ paginationInfo: { page: 2, limit: 10 } });
    for (const unclear of [
      { limit: 5, pagination: { limit: 3 } },
      { pagination: { cursor: "a" } },
      { pagination: { limit: "all" } },
    ]) {
      expect(withPaginationLimit(unclear, () => flat)).toBe(unclear);
    }
  });

  it("searches the chat it is asked in when a call names none", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const threadId = crypto.randomUUID();
    const context = {
      user,
      logger: createEndpointLogger(false, defaultLocale),
      toolExecutionContext: { ...rootlessToolExecutionContext(), threadId },
    };
    const complete = (
      input: Record<string, string | number>,
      caller: Parameters<typeof completeNamedTargetInput>[2] = context,
    ) => completeNamedTargetInput(THREAD_MESSAGE_SEARCH_TOOL, input, caller);

    expect(await complete({ query: "fixture", maxResults: 3 })).toEqual({
      input: { query: "fixture", threadId, pagination: { limit: 3 } },
      issues: [],
    });
    const other = crypto.randomUUID();
    expect(await complete({ query: "fixture", threadId: other })).toEqual({
      input: { query: "fixture", threadId: other },
      issues: [],
    });
    // Outside a chat there is no chat to assume.
    expect(
      await complete({ query: "fixture" }, {
        ...context,
        toolExecutionContext: rootlessToolExecutionContext(),
      }),
    ).toEqual({ input: { query: "fixture" }, issues: [] });
  });

  it('drops web-search\'s provider "auto" from a thread search (prod MZER3y0C)', async () => {
    const context = {
      user: {
        isPublic: false as const,
        id: crypto.randomUUID(),
        leadId: crypto.randomUUID(),
        roles: [UserRole.CUSTOMER],
      },
      logger: createEndpointLogger(false, defaultLocale),
      toolExecutionContext: rootlessToolExecutionContext(),
    };

    expect(
      await completeNamedTargetInput(
        "agent-search-threads",
        { query: "fixture", provider: "auto" },
        context,
      ),
    ).toEqual({ input: { query: "fixture" }, issues: [] });
  });

  it("takes a short enum name for a target's field", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const { input } = await completeNamedTargetInput(
      "web-search",
      { query: "fixture", provider: "brave" },
      {
        user,
        logger: createEndpointLogger(false, defaultLocale),
        toolExecutionContext: rootlessToolExecutionContext(),
      },
    );

    expect(input).toEqual({
      query: "fixture",
      provider: "enums.provider.BRAVE",
    });
  });

  it("points wrapped skill creation at the actual variant model selection field", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const skill = {
      name: "Fixture reviewer",
      tagline: "Reviews fixture code",
      description: "Reviews code changes in fixture projects.",
      systemPrompt: "Review the changes in the fixture.",
      category: SkillCategory.CODING,
      isPublic: false,
    };
    const modelSelection = {
      selectionType: ModelSelectionType.MANUAL,
      manualModelId: ChatModelId.GPT_6_2_SOL,
    };
    const issues = await modelTargetIssues(
      "skill-create",
      { ...skill, modelSelection },
      user,
    );
    expect(issues).toHaveLength(1);
    expect(issues[0]).toContain("Unknown key 'modelSelection' in input.");
    expect(issues[0]).toContain(
      "Put modelSelection inside the intended entry in variants.",
    );
    expect(
      await modelTargetIssues(
        "skill-create",
        {
          ...skill,
          variants: [{ id: "default", isDefault: true, modelSelection }],
        },
        user,
      ),
    ).toEqual([]);
  });

  it("explains quoted tool-help pagination when the other field is numeric", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    expect(
      await modelTargetIssues("tool-help", { page: 1, pageSize: "2.5" }, user),
    ).toContain("input.pageSize: Send a positive JSON integer without quotes.");
    expect(
      await modelTargetIssues("tool-help", { page: 1, pageSize: 2 }, user),
    ).toEqual([]);
  });

  it("explains how to filter tool-help by a subcategory", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    expect(
      await modelTargetIssues("tool-help", { subCategory: "Generation" }, user),
    ).toContainEqual(
      expect.stringContaining(
        "Use input.category with a category or subcategory name",
      ),
    );
    expect(
      await modelTargetIssues("tool-help", { category: "Generation" }, user),
    ).toEqual([]);
  });

  it("explains how to move a tool-help model search to the model catalog", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const issues = await modelTargetIssues(
      "tool-help",
      { query: "deepseek", modelType: "text" },
      user,
    );
    expect(issues).toContainEqual(
      expect.stringContaining("call models with query and modelType"),
    );
    expect(
      await modelTargetIssues("tool-help", { query: "image" }, user),
    ).toEqual([]);
  });

  it("directs a media inspection request away from thread-media-list", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const issues = await modelTargetIssues(
      "thread-media-list",
      { fileUrl: "https://example.test/known.png", context: "Read the label" },
      user,
    );
    expect(issues).toContainEqual(
      expect.stringContaining("use the available description tool"),
    );
    expect(JSON.stringify(issues)).not.toContain("known.png");
    expect(await modelTargetIssues("thread-media-list", {}, user)).toEqual([]);
  });

  it("explains how to split speech text over the endpoint's character limit", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const request = { text: "x".repeat(5001) };
    expect(
      await modelTargetIssues("text-to-speech", request, user),
    ).toContainEqual(
      expect.stringContaining(
        "split the text at paragraph or sentence boundaries",
      ),
    );
    expect(
      await modelTargetIssues("text-to-speech", { text: "An excerpt" }, user),
    ).toEqual([]);
  });

  it("distinguishes reading Studio defaults from changing saved settings", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    expect(
      await modelTargetIssues(
        "studio-defaults",
        { video: { duration: 5 } },
        user,
      ),
    ).toContainEqual(
      expect.stringContaining("use studio-defaults-save with kind"),
    );
    expect(await modelTargetIssues("studio-defaults", {}, user)).toEqual([]);
    expect(
      await modelTargetIssues(
        "studio-defaults-save",
        { kind: "video", duration: 5 },
        user,
      ),
    ).toEqual([]);
  });

  it("validates the normalized favorite-delete path parameter", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const toolName = "favorite-delete";
    const parsed = argumentsSchema.safeParse({
      toolName,
      input: { favoriteId: "example-favorite" },
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      const normalized = normalizeExecuteToolArgs(parsed.data);
      expect(normalized.input).toEqual({ id: "example-favorite" });
      expect(await modelTargetIssues(toolName, normalized.input, user)).toEqual(
        [],
      );
      expect(
        await modelTargetIssues(
          toolName,
          {
            id: "example-favorite",
            favoriteId: "different-favorite",
          },
          user,
        ),
      ).toContainEqual(expect.stringContaining("Unknown key 'favoriteId'"));
    }
  });

  it("rejects an oversized wrapped Python file list before dispatch", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const files = Array.from(
      { length: 51 },
      (...[, index]) => `/documents/input-${index}.txt`,
    );
    const input = { code: "print(1)", files };
    expect(await modelTargetIssues("run_code", input, user)).toContain(
      "input.files: Send at most 50 items. This call included 51.",
    );
    expect(
      await modelTargetIssues(
        "run_code",
        { ...input, files: files.slice(0, 50) },
        user,
      ),
    ).toEqual([]);
  });

  it("names the complete Cortex Edit form when a wrapped edit nests its path", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const edit = { find: "Draft", replace: "Final" };
    const path = "/documents/notes/plan.md";
    expect(
      await modelTargetIssues(
        "cortex-edit",
        {
          ...edit,
          toolName: "cortex-edit",
          input: path,
        },
        user,
      ),
    ).toContainEqual(
      expect.stringContaining(
        "Put the complete file path, find text and replacement together in input",
      ),
    );
    expect(
      await modelTargetIssues("cortex-edit", { path, ...edit }, user),
    ).toEqual([]);
  });

  it("explains the complete file form when Cortex Write receives newContent", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const path = "/documents/notes/plan.md";
    expect(
      await modelTargetIssues(
        "cortex-write",
        { path, newContent: "Draft" },
        user,
      ),
    ).toContain(
      "Send the complete file text in input.content for cortex-write. To change only part of a file, use cortex-edit with path, find and replace.",
    );
    expect(
      await modelTargetIssues("cortex-write", { path, content: "Draft" }, user),
    ).toEqual([]);
  });

  it("explains where the text belongs when Cortex Edit receives content and a path", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const path = "/documents/notes/plan.md";
    const content = "Replacement text";
    const schema = toolInputToJsonSchema(
      z.strictObject({
        path: z.string(),
        find: z.string(),
        replace: z.string(),
        replaceAll: z.boolean().optional(),
      }),
    );
    const hint =
      "If content is the complete replacement file, call cortex-write with path and content.";
    expect(
      unknownToolFields(schema, { path, content }, "arguments"),
    ).toContainEqual(expect.stringContaining(hint));
    expect(
      await modelTargetIssues("cortex-edit", { path, content }, user),
    ).toContainEqual(expect.stringContaining(hint));
  });

  it("explains where memory flags belong in a Cortex Write request", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const issues = await modelTargetIssues(
      "cortex-write",
      { content: "Fixture preference", pinned: true, archived: false },
      user,
    );
    expect(issues).toContain(
      "Send the full memory path in input.path. Put pinned and archived in YAML frontmatter inside input.content.",
    );
    expect(
      await modelTargetIssues(
        "cortex-write",
        {
          path: "/memories/preferences.md",
          content:
            "---\npinned: true\narchived: false\n---\nFixture preference",
        },
        user,
      ),
    ).toEqual([]);
  });

  it("directs a skill category lookup to the query field", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    expect(
      await modelTargetIssues(
        "skills",
        {
          category: "writing",
          page: 1,
          pageSize: 10,
        },
        user,
      ),
    ).toContain(
      "Use input.query to search skill names, descriptions, and categories.",
    );
    expect(
      await modelTargetIssues(
        "skills",
        {
          query: "writing",
          page: 1,
          pageSize: 10,
        },
        user,
      ),
    ).toEqual([]);
  });

  it("explains how to supply the audio for a video merge", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const request = {
      inputVideoUrl: "https://example.test/clip.mp4",
      audioFit: "loop",
      audioMode: "mix",
      videoAudioVolume: 0.5,
    };
    expect(
      await modelTargetIssues("mux_video_audio", request, user),
    ).toContainEqual(
      expect.stringContaining(
        "Copy the exact audio URL from an upload or a successful audio tool result into input.audioUrl.",
      ),
    );
    expect(
      await modelTargetIssues(
        "mux_video_audio",
        {
          ...request,
          audioUrl: "https://example.test/sound.mp3",
        },
        user,
      ),
    ).toEqual([]);
  });

  it("explains where to get the file URL for a media description", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const request = { context: "Describe the foreground" };
    expect(
      await modelTargetIssues("describe_image", request, user),
    ).toContainEqual(
      expect.stringContaining(
        "Copy the exact URL of a supplied file or a successful tool result into input.fileUrl.",
      ),
    );
    expect(
      await modelTargetIssues(
        "describe_image",
        {
          ...request,
          fileUrl: "https://example.test/fixture.png",
        },
        user,
      ),
    ).toEqual([]);
    expect(await modelTargetIssues("describe_audio", {}, user)).toEqual([
      expect.stringContaining(
        "Copy the exact URL of a supplied file or a successful tool result into input.fileUrl.",
      ),
    ]);
    const audio = z.object({ fileUrl: z.string() });
    const result = rawToolArgumentSchema(
      toolInputToJsonSchema(audio),
      audio,
    ).safeParse({});
    expect(result.error?.issues.map(({ message }) => message)).toContainEqual(
      expect.stringContaining(
        "Copy the exact URL of a supplied file or a successful tool result into fileUrl.",
      ),
    );
  });

  it("explains the edit form when Cortex Edit wraps itself", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const path = "/documents/notes/plan.md";
    expect(
      await modelTargetIssues(
        "cortex-edit",
        {
          toolName: "cortex-edit",
          input: { path, findText: "Draft" },
        },
        user,
      ),
    ).toContainEqual(
      expect.stringContaining(
        "Put path, find and replace directly in the outer input",
      ),
    );
    expect(
      await modelTargetIssues(
        "cortex-edit",
        { path, find: "Draft", replace: "Final" },
        user,
      ),
    ).toEqual([]);
    expect(
      await modelTargetIssues(
        "cortex-edit",
        { path, startLine: 1, endLine: 2, newContent: "Final" },
        user,
      ),
    ).toContainEqual(
      expect.stringContaining("by its text, not by line numbers"),
    );
  });

  it("keeps the exception and tool alias when a definition fails to load", async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const error = new TypeError("Invalid tool definition");
    const readInferenceState = spyOn(
      inferenceState,
      "getInstanceInferenceState",
    ).mockResolvedValue({ hasSystem: false, forceSystem: false });
    const getEndpoint = endpoints.getEndpoint;
    const readEndpoint = spyOn(endpoints, "getEndpoint").mockImplementation(
      (name) =>
        name === THREAD_RENAME_ALIAS
          ? Promise.reject(error)
          : getEndpoint(name),
    );
    const logError = spyOn(logger, "error").mockImplementation(() => undefined);
    try {
      const result = await loadTools({
        requestedTools: ["rename-thread"],
        locale: defaultLocale,
        logger,
        systemPrompt: "offline fixture",
        toolExecutionContext: rootlessToolExecutionContext(),
        user: {
          isPublic: true,
          leadId: crypto.randomUUID(),
          roles: [UserPermissionRole.PUBLIC],
        },
      });
      expect(result.tools).toBeUndefined();
      expect(logError).toHaveBeenCalledWith("Failed to load tools", error, {
        stage: "local-endpoint-discovery",
        toolAlias: "rename-thread",
      });
    } finally {
      readInferenceState.mockRestore();
      readEndpoint.mockRestore();
      logError.mockRestore();
    }
  });

  it("guides the model to public fetch targets and stored image references", async () => {
    const user = {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    } satisfies JwtPayloadType;
    for (const url of ["https://localhost./private", "http://192.168.10.1/"]) {
      expect(await modelTargetIssues(FETCH_URL_ALIAS, { url }, user)).toEqual([
        expect.stringContaining("Use a public HTTP or HTTPS page URL"),
      ]);
    }
    const url = "https://example.test/screen.png";
    expect(await modelTargetIssues(FETCH_URL_ALIAS, { url }, user)).toEqual([]);
    expect(
      await modelTargetIssues(AGENT_VIEW_IMAGE_ALIAS, { url }, user),
    ).toEqual([
      expect.stringContaining("Copy the image URL from a previous tool result"),
    ]);
    const stored =
      "/api/en-GLOBAL/vibe/agent/chat/threads/files/thread-123/screenshot.png";
    expect(
      await modelTargetIssues(AGENT_VIEW_IMAGE_ALIAS, { url: stored }, user),
    ).toEqual([]);
  });
  it("accepts a hidden field the model sent with the server's own value (prod zijjnLxH)", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const toolExecutionContext = rootlessToolExecutionContext();
    const current = crypto.randomUUID();
    toolExecutionContext.threadId = current;
    const trusted = {
      user,
      locale: defaultLocale,
      platform: Platform.AI,
      toolExecutionContext,
    };
    expect(
      await modelTargetIssues(
        THREAD_RENAME_ALIAS,
        { title: "Plans", threadId: current },
        user,
        "model",
        trusted,
      ),
    ).toEqual([]);
    expect(
      await modelTargetIssues(
        THREAD_RENAME_ALIAS,
        { title: "Plans", threadId: crypto.randomUUID() },
        user,
        "model",
        trusted,
      ),
    ).toEqual([expect.stringContaining("Unknown key 'threadId'")]);
  });

  it("tells a guest to omit a callback mode the tool schema never offered", () => {
    const guestDispatch = dispatch.omit({ callbackMode: true });
    const guestArguments = rawToolArgumentSchema(
      toolInputToJsonSchema(guestDispatch),
      guestDispatch,
      normalizeExecuteToolArgs,
    );
    const renameCall = {
      toolName: "rename-thread",
      input: { title: "Plans", description: "A weekend itinerary" },
    };
    const rootCallback = guestArguments.safeParse({
      ...renameCall,
      callbackMode: "endLoop",
    });
    const nestedCallback = guestArguments.safeParse({
      ...renameCall,
      input: { ...renameCall.input, callbackMode: "endLoop" },
    });

    expect(rootCallback.error?.message).toContain("Omit callbackMode");
    expect(rootCallback.error?.message).not.toContain("Set callbackMode");
    expect(nestedCallback.error?.message).toContain("Omit callbackMode");
    const imageCall = {
      toolName: IMAGE_GEN_ALIAS,
      input: { prompt: "A cedar tree", callbackMode: "endLoop" },
    };
    expect(guestArguments.safeParse(imageCall).error?.message).toContain(
      "Omit callbackMode",
    );
    expect(argumentsSchema.safeParse(imageCall).success).toBe(true);
    expect(guestArguments.safeParse(renameCall).success).toBe(true);
  });

  it("explains how to correct a Web Search call with an extra URL or site", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.CUSTOMER],
    };
    const input = {
      query: "train schedules",
      url: "https://example.test/timetable",
    };

    for (const [field, value] of Object.entries({
      url: input.url,
      site: "example.test",
    })) {
      expect(
        await modelTargetIssues(
          WEB_SEARCH_ALIAS,
          { query: input.query, [field]: value },
          user,
        ),
      ).toEqual([
        expect.stringContaining(
          `Omit ${field}. To search within a site, put site:example.com and the search terms in query. To read a known page`,
        ),
      ]);
    }
    expect(
      await modelTargetIssues(
        WEB_SEARCH_ALIAS,
        { query: "site:example.test train schedules" },
        user,
      ),
    ).toEqual([]);
    expect(
      await modelTargetIssues(FETCH_URL_ALIAS, { url: input.url }, user),
    ).toEqual([]);
  });

  it("explains how to correct an extra boolean annotation on a rename", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const input = {
      title: "Weekend plans",
      description: "A train schedule",
      userRequested: true,
    };

    expect(
      await modelTargetIssues(
        THREAD_RENAME_ALIAS,
        { ...input, userRequestedNote: false },
        user,
      ),
    ).toEqual([
      expect.stringContaining(
        "Omit userRequestedNote. Keep the value in the declared field userRequested",
      ),
    ]);
    expect(await modelTargetIssues(THREAD_RENAME_ALIAS, input, user)).toEqual(
      [],
    );
  });

  it("names required target inputs before dispatching a discovered tool", async () => {
    const signed: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.CUSTOMER],
    };

    expect(
      await modelTargetIssues("cortex-write", { content: "" }, signed),
    ).toContainEqual(
      expect.stringContaining("input.path: Supply the full destination path"),
    );
    expect(
      await modelTargetIssues(
        "cortex-edit",
        { find: "old", replace: "new" },
        signed,
      ),
    ).toEqual([
      'input.path: required. Send every field in one call: {"toolName":"cortex-edit","input":{"find":...,"replace":...,"path":...}}',
    ]);
    // An empty input gets the full envelope (prod 2026-12-19: glm-5.3 sent
    // { input: { toolName: "fetch-url" } } 8 times in one chat).
    expect(await modelTargetIssues(FETCH_URL_ALIAS, {}, signed)).toEqual([
      `input is empty. ${FETCH_URL_ALIAS} needs url. Copy the full HTTP or HTTPS address into input.url. Send {"toolName":"${FETCH_URL_ALIAS}","input":{"url":"<exact page URL>"}}. If the page address is unavailable, ask the user for it before calling ${FETCH_URL_ALIAS}.`,
    ]);
    // prod v-KOdkXn: qwen4 sent favorite-update with a skillId but no id.
    expect(
      await modelTargetIssues(
        "favorite-update",
        { skillId: "thea", compactTrigger: 990000 },
        signed,
      ),
    ).toEqual([
      expect.stringContaining(
        "input.id: required. Send every field in one call",
      ),
      "input.id: take it from a favorites result.",
    ]);
    expect(
      (
        await modelTargetIssues(
          "favorite-update",
          { skillId: "thea", compactTrigger: 990000 },
          signed,
        )
      )[0],
    ).toContain("not skillId");
    // prod Zlvoe8ma: glm-5.3 sent fetch-url { query } for a web search.
    expect(
      await modelTargetIssues(
        FETCH_URL_ALIAS,
        { query: "train schedules" },
        signed,
      ),
    ).toEqual([
      "input.url: required. Supply the exact page URL. The query field only filters that page.",
    ]);
    expect(
      await modelTargetIssues(
        FETCH_URL_ALIAS,
        { url: "https://example.test/article", raw: true },
        signed,
      ),
    ).toEqual([
      expect.stringContaining(
        "Omit raw. Send url to read the page text, and add query only to filter it",
      ),
    ]);
    expect(
      await modelTargetIssues(
        FETCH_URL_ALIAS,
        { url: "https://example.test/article" },
        signed,
      ),
    ).toEqual([]);
    // prod EIiTXHAd: glm-5.3 named generate_image and sent none of its fields.
    expect(await modelTargetIssues("generate_image", {}, signed)).toEqual([
      expect.stringContaining(
        'input is empty. generate_image needs prompt. Send {"toolName":"generate_image","input":{"prompt":...}}',
      ),
    ]);
    expect(await modelTargetIssues(WEB_SEARCH_ALIAS, {}, signed)).toEqual([
      expect.stringContaining(
        `input is empty. ${WEB_SEARCH_ALIAS} needs query.`,
      ),
    ]);
    // An empty rename is a "title unchanged" no-op, not a refusal.
    expect(await modelTargetIssues(THREAD_RENAME_ALIAS, {}, signed)).toEqual(
      [],
    );
    expect(
      await modelTargetIssues(THREAD_RENAME_ALIAS, { description: "" }, signed),
    ).toEqual([]);
    expect(
      await modelTargetIssues(
        WEB_SEARCH_ALIAS,
        { query: "train schedules" },
        signed,
      ),
    ).toEqual([]);
    expect(
      await modelTargetIssues(
        "cortex-write",
        { path: "documents/notes.md", content: "" },
        signed,
      ),
    ).toEqual([]);
  });

  it("accepts a model-chosen video duration instead of rejecting the call", async () => {
    const signed: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.CUSTOMER],
    };
    expect(
      await modelTargetIssues(
        "generate_video",
        { prompt: "A goldfinch takes off from a garden fence.", duration: 5 },
        signed,
      ),
    ).toEqual([]);
  });

  it("accepts a requested video aspect ratio and names it for a near miss", async () => {
    const signed: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.CUSTOMER],
    };
    const prompt = "A goldfinch takes off from a garden fence.";
    expect(
      await modelTargetIssues(
        "generate_video",
        { prompt, aspectRatio: "9:16" },
        signed,
      ),
    ).toEqual([]);
    const [issue] = await modelTargetIssues(
      "generate_video",
      { prompt, ratio: "9:16" },
      signed,
    );
    expect(issue).toContain("Unknown key 'ratio' in input");
    expect(issue).toEndWith("Use aspectRatio");
  });

  it("shows which fields belong in a nullable array of tool controls", () => {
    const schema = z.object({
      availableTools: z
        .array(
          z.object({
            toolId: z.string(),
            requiresConfirmation: z.boolean().default(false),
          }),
        )
        .nullish(),
    });

    expect(toolSchemaSummary(toolInputToJsonSchema(schema))).toBe(
      "{ availableTools?: Array<{ toolId: string, requiresConfirmation?: boolean }>|null }",
    );
    expect(schema.safeParse({ availableTools: ["web-search"] }).success).toBe(
      false,
    );
    expect(
      schema.safeParse({ availableTools: [{ toolId: "web-search" }] }).success,
    ).toBe(true);
  });

  it("reports missing and supplied schema fields without including values or unknown keys", () => {
    const schema = toolInputToJsonSchema(
      z.object({
        path: z.string(),
        description: z.string(),
        frameReferences: z.array(z.string()).optional(),
        title: z.string().optional(),
      }),
    );
    expect(
      toolFieldEvidence(schema, {
        description: null,
        frameReferences: ["https://example.test/private"],
        title: " ",
        "private field name": 23456,
      }),
    ).toEqual({
      inputShape: "object",
      missingRequiredFields: ["path"],
      suppliedFields: {
        description: "null",
        frameReferences: "array",
        title: "blank-string",
      },
      unrecognizedFieldCount: 1,
      unrecognizedFields: { "[text as field name, 18 chars]": "number" },
    });
  });

  it("shows numeric limits before the model submits an argument", () => {
    const schema = z.object({
      maxResults: z.number().min(1).max(10).optional(),
    });

    expect(toolSchemaSummary(toolInputToJsonSchema(schema))).toBe(
      "{ maxResults?: number (>= 1, <= 10) }",
    );
  });

  it("explains unsupported speech style while preserving the explicit voice", () => {
    const schema = toolInputToJsonSchema(
      z.object({
        text: z.string(),
        voiceId: z.string().optional(),
        customVoiceId: z.string().optional(),
        language: z.string().optional(),
      }),
    );
    const speech = {
      text: "Fixture text",
      voiceId: "example-voice",
      language: "en",
    };
    for (const path of ["arguments", "input"]) {
      expect(
        unknownToolFields(schema, { ...speech, style: "expressive" }, path),
      ).toContainEqual(
        expect.stringContaining(
          "Use a catalog voiceId or a previously uploaded customVoiceId",
        ),
      );
      expect(unknownToolFields(schema, speech, path)).toEqual([]);
    }
  });

  it("shows string limits from the target schema", () => {
    const schema = z.object({
      description: z.string().min(10).max(500),
      title: z.string().max(100).optional(),
    });
    expect(
      toolSchemaSummary(toolInputToJsonSchema(schema), {
        showTextBounds: true,
      }),
    ).toBe(
      "{ description: string (10–500 characters), title?: string (up to 100 characters) }",
    );
  });

  it("shows the outer target in the repair for a wrapped tool-help call", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const issues = await modelTargetIssues(
      "tool-help",
      {
        toolName: "describe_image",
        input: {
          fileUrl: "https://example.test/private.png",
          context: "Fixture",
        },
      },
      user,
    );
    expect(issues).toContainEqual(
      expect.stringContaining(
        'set the outer toolName to "describe_image" and copy the target\'s arguments directly into input',
      ),
    );
    expect(issues.join(" ")).not.toContain("private.png");
  });

  it("shows how to remove a duplicate dispatch input envelope", () => {
    const schema = toolInputToJsonSchema(rename);
    expect(
      unknownToolFields(schema, { input: { title: "Plans" } }, "input"),
    ).toEqual([
      "Unknown key 'input' in input. Expected { title: string, description?: string }. Include the required fields title. Put the target fields directly inside the first input object",
    ]);
    expect(unknownToolFields(schema, { title: "Plans" }, "input")).toEqual([]);
  });

  it("names the missing required field and corrects misplaced media arguments", () => {
    const image = toolInputToJsonSchema(z.object({ prompt: z.string() }));
    expect(unknownToolFields(image, { input: { modelType: "image" } }, "arguments")[0]).toContain(
      "Include the required fields prompt. Send this tool's fields at the top level and remove the extra input object",
    );
    const crop = toolInputToJsonSchema(z.object({
      inputMediaUrl: z.string(),
      cropWidth: z.number().optional(),
    }));
    expect(unknownToolFields(crop, {
      arguments: { inputMediaUrl: "reference.png", cropWidth: 100, fit: "cover" },
    }, "input")[0]).toContain(
      "Include the required fields inputMediaUrl. Put this tool's fields directly inside the outer input object and remove the extra arguments object",
    );
    const concat = toolInputToJsonSchema(z.object({
      imageUrls: z.array(z.string()).min(2),
    }));
    expect(unknownToolFields(concat, { imageUrls: ["one.png"] }, "input")).toEqual([
      "input.imageUrls: Send at least 2 items. This call included 1.",
    ]);
  });

  it("asks the model to choose one preview when a nested rename disagrees", () => {
    const schema = toolInputToJsonSchema(rename);
    const hint = unknownToolFields(
      schema,
      {
        description: "First preview",
        input: { title: "Plans", description: "Second preview" },
      },
      "input",
    ).join(" ");
    expect(hint).toContain(
      "Choose one description. Send title and that description together directly in input",
    );
    expect(hint).not.toContain("First preview");
    expect(hint).not.toContain("Second preview");
  });

  it("tells a direct tool call carrying another tool's envelope to call that tool", () => {
    const schema = toolInputToJsonSchema(rename);
    const [issue] = unknownToolFields(
      schema,
      { toolName: "cortex-write", input: { path: "/a.md" } },
      "arguments",
    );
    expect(issue).toContain("Unknown keys 'toolName', 'input' in arguments");
    expect(issue).toContain(
      "This tool takes its fields at the top level. To run cortex-write, call that tool directly",
    );
  });

  it("keeps a search query and parameters from being sent as a page address", () => {
    const schema = toolInputToJsonSchema(
      z.object({
        url: z.string(),
        query: z.string().optional(),
        saveTo: z.string().optional(),
      }),
    );
    for (const path of ["arguments", "input"]) {
      expect(
        unknownToolFields(
          schema,
          { query: "Vienna trains", parameters: "{}" },
          path,
        ),
      ).toContainEqual(
        expect.stringContaining(
          "Omit parameters. To read a page, supply its exact public HTTP or HTTPS address in url",
        ),
      );
      expect(
        unknownToolFields(
          schema,
          { url: "https://example.com", query: "trains" },
          path,
        ),
      ).toEqual([]);
    }
  });

  it("asks the model to identify the file before reading Cortex without a path", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const schema = toolInputToJsonSchema(
      z.object({
        path: z.string(),
        startByte: z.number().optional(),
        maxLines: z.number().optional(),
      }),
    );
    expect(unknownToolFields(schema, {}, "arguments")).toContainEqual(
      expect.stringContaining(
        "Use a file path from the conversation or a Cortex result",
      ),
    );
    expect(await modelTargetIssues("cortex-read", {}, user)).toEqual([
      expect.stringContaining("Ask for the file if you cannot identify it"),
    ]);
    expect(
      await modelTargetIssues(
        "cortex-read",
        { path: "/documents/notes.md" },
        user,
      ),
    ).toEqual([]);
  });

  it("requires a destination before a Cortex Write with content can run", () => {
    const schema = toolInputToJsonSchema(
      z.object({
        path: z.string(),
        content: z.string(),
        createParents: z.boolean().optional(),
      }),
    );
    const content = "Fixture text";
    for (const path of ["arguments", "input"]) {
      expect(unknownToolFields(schema, { content }, path)).toContainEqual(
        expect.stringContaining(
          `${path}.path: Supply the full destination path`,
        ),
      );
      expect(
        unknownToolFields(
          schema,
          { path: "/documents/fixture.md", content },
          path,
        ),
      ).toEqual([]);
    }
  });

  it("asks for the finished file instead of saving a Cortex Write description", () => {
    const schema = toolInputToJsonSchema(
      z.object({
        path: z.string(),
        content: z.string(),
        createParents: z.boolean().optional(),
      }),
    );
    for (const path of ["arguments", "input"]) {
      expect(
        unknownToolFields(schema, { description: "Draft a plan" }, path),
      ).toContainEqual(
        expect.stringContaining(
          "If the description is only a brief, draft the file first",
        ),
      );
    }
  });

  it("places the file path and text together in a wrapped Cortex Write call", () => {
    const schema = toolInputToJsonSchema(
      z.object({
        toolName: z.string(),
        input: z.record(z.string(), z.string()),
      }),
    );
    const path = "/documents/example.md";
    const supplied = {
      toolName: "cortex-write",
      path,
      input: { content: "Fixture text" },
      cortex_write: { path },
    };

    expect(unknownToolFields(schema, supplied, "arguments")[0]).toContain(
      "Send both path and the complete file text in input. Remove the extra cortex_write field",
    );
    expect(
      unknownToolFields(
        schema,
        { toolName: "cortex-write", input: { path, content: "Fixture text" } },
        "arguments",
      ),
    ).toEqual([]);
  });

  it("explains how to turn a Cortex line edit into a text edit", () => {
    const schema = toolInputToJsonSchema(
      z.object({
        path: z.string(),
        find: z.string(),
        replace: z.string(),
        replaceAll: z.boolean().optional(),
      }),
    );
    const edit = {
      path: "/documents/example.md",
      startLine: 3,
      endLine: 4,
      newContent: "Fixture replacement",
    };

    const [direct] = unknownToolFields(schema, edit, "arguments");
    expect(direct).toContain("by its text, not by line numbers");
    expect(direct).toContain('Example: {"path":');
    expect(unknownToolFields(schema, edit, "input")[0]).toContain(
      'Example: {"toolName":"cortex-edit","input":{"path":',
    );
    expect(
      unknownToolFields(
        schema,
        { path: edit.path, find: "Draft", replace: "Final" },
        "arguments",
      ),
    ).toEqual([]);
  });

  it("describes the callback modes with the shared text in the field help too", () => {
    expect<string>(
      aiTranslation.scopedT("en-US").t(
        "executeTool.post.fields.callbackMode.description",
      ),
    ).toBe(describeCallbackModes(CallbackModeDB));
  });

  it("advertises the dispatch envelope and available callback modes", async () => {
    const guest: JWTPublicPayloadType = {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    };
    const account: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const toolExecutionContext = rootlessToolExecutionContext();
    toolExecutionContext.rootFolderId = DefaultFolderId.INCOGNITO;
    const activeThreadId = crypto.randomUUID();
    toolExecutionContext.threadId = activeThreadId;
    const options = {
      requestedTools: [
        "rename-thread",
        "ai-run",
        "generate_image",
        "crop_image",
        "describe_image",
        "describe_video",
        "fetch-url",
        "cortex-write",
        "cortex-edit",
        "cortex-list",
        "cortex-read",
        "cortex-save-media",
        "cortex-search",
        "credits-history",
        "contact-form",
        "run_code",
        "generate_video",
        "extract_video_frame",
        "tool-help",
        "await-task",
        "skill-create",
        "thread-media-list",
        "thread-export",
      ],
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      systemPrompt: "offline fixture",
      toolExecutionContext,
    };
    const readInferenceState = spyOn(
      inferenceState,
      "getInstanceInferenceState",
    ).mockResolvedValue({ hasSystem: false, forceSystem: false });
    const availability = await providerAvailability.getEnvAvailability();
    const mediaProviders = spyOn(
      providerAvailability,
      "getEnvAvailability",
    ).mockResolvedValue({
      ...availability,
      aimlApi: true,
      veniceAI: true,
    });
    const [
      guestTools,
      accountTools,
      privateTools,
      nativeVideoTools,
      imageOnlyVideoTools,
      taskTools,
    ] = await Promise.all([
      loadTools({ ...options, user: guest }),
      loadTools({ ...options, user: account }),
      loadTools({
        ...options,
        user: account,
        toolExecutionContext: {
          ...toolExecutionContext,
          rootFolderId: DefaultFolderId.PRIVATE,
        },
      }),
      loadTools({
        ...options,
        user: account,
        nativeToolAliases: [
          "generate_video",
          "cortex-edit",
          "thread-export",
          "contact-form",
        ],
      }),
      loadTools({
        ...options,
        user: account,
        toolExecutionContext: {
          ...toolExecutionContext,
          resolvedMediaSelections: {
            imageGenModelSelection: DEFAULT_IMAGE_GEN_MODEL_SELECTION,
            musicGenModelSelection: DEFAULT_MUSIC_GEN_MODEL_SELECTION,
            videoGenModelSelection: {
              selectionType: ModelSelectionType.MANUAL,
              manualModelId: VideoGenModelId.WAN_2_2_ENHANCED_UNCENSORED,
            },
          },
        },
      }),
      loadTools({
        ...options,
        user: account,
        nativeToolAliases: ["cortex-edit"],
        toolExecutionContext: {
          ...toolExecutionContext,
          rootFolderId: DefaultFolderId.BACKGROUND,
          cronTaskId: "fixture-task",
        },
      }),
    ]).finally(() => {
      mediaProviders.mockRestore();
      readInferenceState.mockRestore();
    });

    expect(guestTools.systemPrompt).toContain("Omit callbackMode.");
    expect(guestTools.systemPrompt).not.toContain("callbackMode?");
    expect(accountTools.systemPrompt).toContain(
      "Omit callbackMode for a synchronous result; async modes are unavailable in this conversation.",
    );
    expect(accountTools.systemPrompt).not.toContain(
      "Use async modes for long tasks whose result can arrive later.",
    );
    expect(accountTools.systemPrompt).toContain(
      "url is required to read one page; add query only to filter that page.",
    );
    expect(privateTools.systemPrompt).toContain(
      "Use async modes for long tasks whose result can arrive later.",
    );
    expect(privateTools.systemPrompt).toContain(
      "Choose from detach, wakeUp, approve.",
    );
    // endLoop is offered only where a turn may end without an answer. A call
    // that sends it anyway (older chats, other instances) stays valid.
    expect(taskTools.systemPrompt).toContain(
      "Choose from detach, wakeUp, endLoop, approve.",
    );
    const offersEndLoop = async (
      tools: typeof privateTools,
      name: string,
    ): Promise<boolean> =>
      JSON.stringify(
        await asSchema(tools.tools?.[name]?.inputSchema).jsonSchema,
      ).includes("endLoop");
    expect(await offersEndLoop(privateTools, "execute-tool")).toBe(false);
    expect(await offersEndLoop(nativeVideoTools, "cortex-edit")).toBe(false);
    expect(await offersEndLoop(taskTools, "execute-tool")).toBe(true);
    expect(await offersEndLoop(taskTools, "cortex-edit")).toBe(true);
    expect(
      await asSchema(
        privateTools.tools?.["execute-tool"]?.inputSchema,
      ).validate?.({
        toolName: "fetch-url",
        input: { url: "https://example.com/" },
        callbackMode: "endLoop",
      }),
    ).toMatchObject({ success: true });
    // The envelope and what each mode does reach the model once, on the tool.
    const privateDispatch = privateTools.tools?.["execute-tool"];
    expect(privateDispatch?.description).toContain(EXECUTE_TOOL_ENVELOPE_HINT);
    expect(privateTools.systemPrompt).not.toContain(EXECUTE_TOOL_ENVELOPE_HINT);
    expect(
      JSON.stringify(await asSchema(privateDispatch?.inputSchema).jsonSchema),
    ).toContain("result auto-injected when ready");
    // No safe-integer noise, no fields only our own pages set, and a general
    // note shared by two tools (download links) stands once.
    expect(privateTools.systemPrompt).not.toContain("9007199254740991");
    expect(privateTools.systemPrompt).not.toContain("catalogNavigation");
    expect(privateTools.systemPrompt).not.toContain("chatSkillId");
    expect(
      privateTools.systemPrompt.match(
        /always show each one as a markdown link/g,
      ),
    ).toHaveLength(1);
    expect(guestTools.systemPrompt).toContain(
      '{"toolName":"tool-help","input":{"toolName":"catalog-name"}}',
    );
    expect(guestTools.systemPrompt).toContain(
      "Call a tool directly from the catalog when its listed fields are enough. Use tool-help for additional details. Put execution arguments in the target call.",
    );
    expect(guestTools.systemPrompt).toContain(
      "Then make a separate call with the target as the outer toolName and its arguments directly in input.",
    );
    expect(guestTools.systemPrompt).toContain(
      'a name copied from the list "Files in this chat" at the end of the conversation or from a tool result, "latest" for the newest file of that type',
    );
    expect(accountTools.systemPrompt).toContain(
      "Put name and message inside input for contact-form. Use subject for the category.",
    );
    expect(
      await modelTargetIssues(
        "contact-form",
        {
          description: "Fixture support question",
          category: "help",
          threadUrl: "https://example.test/fixture-thread",
        },
        account,
      ),
    ).toEqual(
      expect.arrayContaining([
        expect.stringContaining("Use name and message"),
        expect.stringContaining("threadId and threadRootFolderId"),
      ]),
    );
    const supportInput = {
      name: "Fixture User",
      message: "Fixture support question",
      shareThread: true,
    };
    const nativeSupport = nativeVideoTools.tools?.["contact-form"];
    const privateExecute = privateTools.tools?.["execute-tool"];
    expect(nativeSupport).toBeDefined();
    expect(privateExecute).toBeDefined();
    if (nativeSupport && privateExecute) {
      const nativeSchema = asSchema(nativeSupport.inputSchema);
      const nativeJsonSchema = await nativeSchema.jsonSchema;
      const nativeCallbackProp = nativeJsonSchema.properties?.callbackMode;
      expect(
        typeof nativeCallbackProp === "object" && nativeCallbackProp !== null,
      ).toBe(true);
      if (
        typeof nativeCallbackProp === "object" &&
        nativeCallbackProp !== null
      ) {
        expect(nativeCallbackProp.description).toContain(
          "async modes are unavailable in this conversation",
        );
        expect(nativeCallbackProp.description).not.toContain("'detach'");
        expect(nativeCallbackProp.description).not.toContain("'wakeUp'");
      }
      const refused = await nativeSchema.validate?.(supportInput);
      expect(refused).toMatchObject({ success: false });
      if (refused && !refused.success) {
        expect(refused.error.message).toContain("Send to support");
      }
      expect(
        await nativeSchema.validate?.({ ...supportInput, shareThread: false }),
      ).toMatchObject({
        success: true,
      });
      expect(
        await nativeSchema.validate?.({
          ...supportInput,
          shareThread: false,
          callbackMode: "wait",
        }),
      ).toMatchObject({ success: true });
      const invalidNativeCallback = await nativeSchema.validate?.({
        ...supportInput,
        shareThread: false,
        callbackMode: "bogus",
      });
      expect(invalidNativeCallback).toMatchObject({ success: false });
      if (invalidNativeCallback && !invalidNativeCallback.success) {
        expect(invalidNativeCallback.error.message).toContain(
          "Choose a supported callback mode",
        );
      }
      expect(
        await asSchema(privateExecute.inputSchema).validate?.({
          toolName: "contact-form",
          input: supportInput,
        }),
      ).toMatchObject({ success: true });
    }
    const savedMessages = accountTools.tools?.["execute-tool"];
    expect(savedMessages).toBeDefined();
    if (savedMessages) {
      const schema = asSchema(savedMessages.inputSchema);
      const refused = await schema.validate?.({
        toolName: "contact-form",
        input: supportInput,
      });
      expect(refused).toMatchObject({ success: false });
      if (refused && !refused.success) {
        expect(refused.error.message).toContain("Send to support");
      }
      const request = { toolName: "thread-messages", input: { limit: 3 } };
      const wrongContext = await schema.validate?.(request);
      expect(wrongContext).toMatchObject({ success: false });
      if (wrongContext && !wrongContext.success) {
        expect(wrongContext.error.message).toContain(
          "Incognito history is stored locally.",
        );
        expect(wrongContext.error.message).toContain(
          "already in this conversation: answer from them",
        );
      }
      const threadId = crypto.randomUUID();
      expect(
        await schema.validate?.({
          ...request,
          input: {
            ...request.input,
            rootFolderId: DefaultFolderId.INCOGNITO,
            threadId,
          },
        }),
      ).toMatchObject({ success: false });
      expect(
        await schema.validate?.({
          ...request,
          input: {
            ...request.input,
            rootFolderId: DefaultFolderId.PRIVATE,
            threadId,
          },
        }),
      ).toMatchObject({ success: true });

      const exportRequest = {
        toolName: "thread-export",
        input: { threadId: activeThreadId },
      };
      const localExport = await schema.validate?.(exportRequest);
      expect(localExport).toMatchObject({ success: false });
      if (localExport && !localExport.success) {
        expect(localExport.error.message).toContain(
          "Incognito history is stored locally.",
        );
      }
      expect(
        await schema.validate?.({
          ...exportRequest,
          input: { threadId },
        }),
      ).toMatchObject({ success: true });
    }
    const nativeExport = nativeVideoTools.tools?.["thread-export"];
    expect(nativeExport).toBeDefined();
    expect(
      await (nativeExport &&
        asSchema(nativeExport.inputSchema).validate?.({
          threadId: activeThreadId,
        })),
    ).toMatchObject({ success: false });
    expect(privateTools.systemPrompt).toContain(
      "Put the exact taskId returned by a detach call in input.taskId.",
    );
    expect(privateTools.systemPrompt).toContain(
      "Omit threadId to list media in the current saved chat.",
    );
    expect(privateTools.systemPrompt).toContain(
      'call thread-media-list with type "image". Pass the returned url value into inputMediaUrl as is.',
    );
    expect(privateTools.systemPrompt).toContain(
      "Use cropWidth and cropHeight for the source box. Width and height also work when they are the only sizes given. Use targetWidth and targetHeight for exact output dimensions. For a requested shape without exact dimensions, send aspectRatio with at most one target dimension.",
    );
    expect(guestTools.systemPrompt).toContain(
      "Put the subject, visual style, and any lettering in prompt. Omit title.",
    );
    expect(guestTools.systemPrompt).toContain(
      "If the tool returns a limit, shorten the prompt to fit",
    );
    expect(guestTools.systemPrompt).toContain("Omit style and nsfw fields.");
    expect(guestTools.systemPrompt).toContain(
      "Omit scale and outputAspectRatio (outputAspectRatio is returned in the result). Image generation uses the selected model's supported output sizes.",
    );
    expect(guestTools.systemPrompt).toContain(
      "A refusal result or empty imageUrl means no image was created. Pass the imageUrl name from a successful generation into inputMediaUrl to edit that image.",
    );
    expect(guestTools.systemPrompt).toContain(
      "Pass the chat media name as is in inputMediaUrl. Image editing accepts one reference image.",
    );
    expect(guestTools.systemPrompt).toContain(
      'fileUrl is required: a name from "Files in this chat", or "latest" for the newest image.',
    );
    expect(privateTools.systemPrompt).toContain(
      'If you need to find an earlier image in this saved chat, call thread-media-list with type "image". Copy the returned url verbatim into fileUrl.',
    );
    const publicUrlOnly =
      "Pass a complete http:// or https:// URL reachable from the internet. Private and local addresses (such as localhost or LAN IPs) are unavailable.";
    expect(privateTools.systemPrompt).toContain(
      `${publicUrlOnly} For Cortex files use cortex-read.`,
    );
    // An incognito chat has no Cortex to point to.
    expect(guestTools.systemPrompt).toContain(`${publicUrlOnly}\n`);
    expect(guestTools.systemPrompt).toContain(
      "GET only: omit method, headers, and body. fetch-url only reads public web pages or files and cannot send custom HTTP/API requests.",
    );
    expect(guestTools.systemPrompt).toContain(
      "Image models that take short prompts only (",
    );
    // Generated from the catalog: the models prod calls were refused for.
    expect(guestTools.systemPrompt).toContain(
      "take text only, so never send them inputMediaUrl: flux-pro",
    );
    expect(textOnlyImageModelIds(new Set())).toEqual(
      expect.arrayContaining(["chroma", "lustify-v8", "z-image-base"]),
    );
    expect(textOnlyImageModelIds(new Set())).not.toContain("qwen-edit");
    expect(textOnlyImageModelIds(new Set(["chroma"]))).not.toContain("chroma");
    expect(imageOnlyVideoModelIds(new Set())).toContain(
      "wan-2-2-enhanced-uncensored",
    );
    expect(imageOnlyVideoModelIds(new Set())).not.toContain("wan-2-7-t2v");
    expect(formatShortImagePromptLimits(new Set())).toContain("qwen-edit");
    expect(formatShortImagePromptLimits(new Set())).toContain(
      "1500 characters (about 200 words):",
    );
    expect(formatShortImagePromptLimits(new Set())).toContain(
      "lustify-v8 (text only)",
    );
    expect(formatShortImagePromptLimits(new Set())).not.toContain(
      "qwen-edit (text only)",
    );
    expect(
      formatShortImagePromptLimits(new Set([ImageGenModelId.QWEN_EDIT])),
    ).not.toContain("qwen-edit");
    expect(guestTools.systemPrompt).toContain(
      "Pass the chat media name as is in input.frameReferences[].url.",
    );
    expect(guestTools.systemPrompt).toContain(
      "For a text-to-video request, omit input.frameReferences.",
    );
    expect(guestTools.systemPrompt).toContain(
      'Omit model unless the user requested a specific video model or the note on the media models set now names one for the wish. For a requested model, call models with modelType "video" and copy its exact id.',
    );
    expect(privateTools.systemPrompt).toContain(
      "call thread-media-list and pass the returned url value into input.frameReferences[].url as is.",
    );
    expect(guestTools.tools?.["execute-tool"]?.description).toContain(
      EXECUTE_TOOL_ENVELOPE_HINT,
    );
    for (const loaded of [guestTools, accountTools]) {
      const dispatchTool = loaded.tools?.["execute-tool"];
      expect(dispatchTool).toBeDefined();
      if (dispatchTool) {
        const schema = asSchema(dispatchTool.inputSchema);
        const jsonSchema = await schema.jsonSchema;
        expect(jsonSchema.required).toEqual(
          expect.arrayContaining(["toolName", "input"]),
        );
        const malformedRun = await schema.validate?.({
          toolName: "ai-run",
          input: { prompt: "Offline fixture", skill: "Example skill title" },
        });
        expect(malformedRun).toMatchObject({ success: false });
        if (malformedRun && !malformedRun.success) {
          expect(malformedRun.error.message).toContain(
            "Use the exact skill ID returned by skills",
          );
        }
        const imageInput = {
          prompt: "Offline reference image fixture",
          model: ImageGenModelId.FLUX_2_PRO,
          inputMediaUrl: "https://example.test/seed.png",
        };
        const imageWithScale = await schema.validate?.({
          toolName: "execute-tool",
          input: {
            toolName: "generate_image",
            input: { ...imageInput, scale: 2 },
          },
        });
        expect(imageWithScale).toMatchObject({ success: false });
        if (imageWithScale && !imageWithScale.success) {
          expect(imageWithScale.error.message).toContain(
            "Omit scale. Image generation uses the selected model's supported output sizes",
          );
        }
        expect(
          await schema.validate?.({
            toolName: "generate_image",
            input: imageInput,
          }),
        ).toMatchObject({ success: true });
        expect(
          await schema.validate?.({
            toolName: "generate_image",
            input: {
              model: ImageGenModelId.CHROMA,
              input: { prompt: "An orchard" },
            },
          }),
        ).toMatchObject({ success: true });
      }
    }
    expect(accountTools.systemPrompt).toContain(
      "put it at the top level alongside toolName and input",
    );
    expect(accountTools.systemPrompt).toContain(
      "Send tool arguments as one complete JSON object with quoted field names.",
    );
    expect(accountTools.systemPrompt).toContain(
      "Use a separate call for each tool, with only the fields listed for that tool.",
    );
    expect(accountTools.systemPrompt).toContain(
      "Use the exact skill ID returned by skills",
    );
    expect(accountTools.systemPrompt).toContain(
      "Use taskTitle for a readable label.",
    );
    expect(accountTools.systemPrompt).toContain(
      "availableTools?: Array<{ toolId: string, requiresConfirmation?: boolean }>",
    );
    expect(accountTools.systemPrompt).toContain(
      '{"toolName":"cortex-write","input":{"path":"/documents/notes/plan.md","content":"# Plan\\n\\nDraft the outline."}}',
    );
    expect(accountTools.systemPrompt).toContain(
      "Use hyphens in file and folder names in place of underscores or percent signs.",
    );
    expect(accountTools.systemPrompt).toContain(
      '{"toolName":"cortex-read","input":{"path":"/documents/notes/plan.md"}}',
    );
    expect(accountTools.systemPrompt).toContain(
      "If you only have a folder path, call cortex-list for that folder first. Copy the file path returned by cortex-list into the read call.",
    );
    expect(accountTools.systemPrompt).toContain(
      "To find something inside one file, send query to cortex-read. To search across files, call cortex-search with query and optional path.",
    );
    expect(privateTools.systemPrompt).toContain(
      "Set source to the exact name beside the chat attachment. To use the saved image, pass the result's mediaUrl to the next media tool.",
    );
    expect(privateTools.systemPrompt).toContain(
      "Leave path empty to save to a new file under /documents/media.",
    );
    expect(accountTools.systemPrompt).toContain(
      "A file stored in this chat has a link that starts with /api/. Copy it exactly as returned, including its file ID, and add no domain to it.",
    );
    expect(accountTools.systemPrompt).toContain(
      "Treat the file as saved only after the tool returns a downloadUrl.",
    );
    expect(accountTools.systemPrompt).toContain(
      "For videoUrl, copy the exact URL from a successful upload, generation, or download.",
    );
    expect(accountTools.systemPrompt).toContain(
      'Use a timestamp relative to the chosen clip and within its measured duration. For the final frame, use position: "last" and omit timestamp.',
    );
    expect(accountTools.systemPrompt).toContain(
      "Use the returned downloadUrl when sharing a download link.",
    );
    expect(accountTools.systemPrompt).toContain(
      "Send input.duration as a JSON number in seconds",
    );
    expect(accountTools.systemPrompt).toContain(
      "To change the page or number of transactions, set input.paginationInfo.page or input.paginationInfo.limit. Omit input.limit.",
    );
    expect(guestTools.systemPrompt).not.toContain('{"toolName":"cortex-write"');
    expect(accountTools.systemPrompt).toContain(
      '{"toolName":"cortex-edit","input":{"path":"/documents/notes/plan.md","find":"Draft","replace":"Final"}}',
    );
    expect(accountTools.systemPrompt).toContain(
      "To read a fixed number of lines, send startLine and maxLines.",
    );
    expect(accountTools.systemPrompt).toContain(
      "send the smaller line number as startLine and the larger line number as endLine",
    );
    expect(accountTools.systemPrompt).toContain(
      "To replace text, call cortex-edit with path, find and replace.",
    );
    expect(accountTools.systemPrompt).toContain(
      "If find misses, read the current file before choosing new text.",
    );
    expect(accountTools.systemPrompt).toContain(
      "If the edit target is missing, call cortex-list on the containing folder and copy the returned file path before retrying.",
    );
    expect(accountTools.systemPrompt).toContain(
      "description: string (10–500 characters)",
    );
    expect(accountTools.systemPrompt).toContain(
      "Put detailed instructions in systemPrompt.",
    );
    expect(accountTools.systemPrompt).toContain(
      "Skill creation requires systemPrompt in the same call.",
    );
    expect(accountTools.systemPrompt).toContain(
      "Omit model. Video description uses the configured model.",
    );
    expect(accountTools.tools?.["execute-tool"]?.description).toContain(
      "Write the answer to the user in the assistant message.",
    );
    expect(guestTools.systemPrompt).toContain(
      "For an automatic rename, send only title and description (no other keys; this tool always renames the current thread).",
    );
    expect(guestTools.systemPrompt).toContain(
      "If the user chose the current title, keep it unless the user asks for a change.",
    );
    expect(guestTools.systemPrompt).toContain(
      'Rename the current thread. Example arguments: {"toolName":"rename-thread","input":{"title":"Trip plans","description":"The user is comparing train routes."}}',
    );
    expect(guestTools.systemPrompt).not.toContain("threadTitleChanged");
    expect(accountTools.systemPrompt).toContain(
      '{"toolName":"generate_video","input":{"prompt":"A goldfinch takes off from a garden fence."}}',
    );
    expect(nativeVideoTools.systemPrompt).toContain(
      'Call generate_video directly with {"prompt":"A goldfinch takes off from a garden fence."}. Send its fields at the top level and omit input.',
    );
    expect(nativeVideoTools.systemPrompt).toContain(
      "Send duration as a JSON number in seconds",
    );
    expect(nativeVideoTools.systemPrompt).not.toContain(
      '"toolName":"generate_video","input"',
    );
    const nativeEdit = nativeVideoTools.tools?.["cortex-edit"];
    expect(nativeEdit).toBeDefined();
    if (nativeEdit) {
      const editSchema = asSchema(nativeEdit.inputSchema);
      const advertised = await editSchema.jsonSchema;
      expect(advertised.required).toEqual(["path", "find", "replace"]);
      expect(advertised.anyOf).toBeUndefined();
      const path = "/documents/notes/plan.md";
      const lines = { startLine: 1, endLine: 8, newContent: "Final" };
      for (const [sent, answer] of [
        [
          { find: "Draft", newContent: "Final" },
          "Send the exact Cortex path with find and replace at the top level",
        ],
        [
          {
            toolName: "cortex-edit",
            input: JSON.stringify(lines),
            callbackMode: "wait",
          },
          "by its text, not by line numbers",
        ],
        [{ path, ...lines }, "by its text, not by line numbers"],
        [
          { path, newContent: "Final" },
          "call cortex-write with path and content",
        ],
      ] as const) {
        const refused = await editSchema.validate?.(sent);
        expect(refused).toMatchObject({ success: false });
        if (refused && !refused.success) {
          expect(refused.error.message).toContain(answer);
        }
      }
      expect(
        await modelTargetIssues("cortex-edit", { path, ...lines }, account),
      ).toContainEqual(expect.stringContaining("by its text"));
      for (const sent of [
        { path, find: "Draft", replace: "Final" },
        { path, find: "Draft", replace: "", replaceAll: true },
        { path, find: "Draft", newContent: "Final" },
      ]) {
        expect(await editSchema.validate?.(sent)).toMatchObject({
          success: true,
        });
      }
    }
    expect(imageOnlyVideoTools.systemPrompt).toContain(
      'The selected video model (Wan 2.2 Enhanced Uncensored) requires a first-frame image. Send input.prompt and input.frameReferences with the image URL and role "first".',
    );
    expect(imageOnlyVideoTools.systemPrompt).toContain(
      "If the user gave only text, follow the note on the media models set now.",
    );
    expect(imageOnlyVideoTools.systemPrompt).toContain(
      "The selected video model (Wan 2.2 Enhanced Uncensored) supports these resolutions: 480p, 720p.",
    );
    expect(imageOnlyVideoTools.systemPrompt).not.toContain(
      '{"toolName":"generate_video","input":{"prompt":"A goldfinch takes off from a garden fence."}}',
    );
    const wrappedVideo = imageOnlyVideoTools.tools?.["execute-tool"];
    expect(wrappedVideo).toBeDefined();
    if (wrappedVideo) {
      const wrappedSchema = asSchema(wrappedVideo.inputSchema);
      const request = {
        toolName: "generate_video",
        input: { prompt: "Offline video fixture", durationSeconds: 5 },
      };
      const withFirstFrame = {
        ...request.input,
        frameReferences: [
          { url: "https://example.test/frame.png", role: "first" },
        ],
      };
      expect(
        await wrappedSchema.validate?.({
          ...request,
          input: { ...withFirstFrame, model: "Wan 2.2 Enhanced Uncensored" },
        }),
      ).toMatchObject({
        success: true,
        value: { input: { model: VideoGenModelId.WAN_2_2_ENHANCED_UNCENSORED } },
      });
      const invalid = await wrappedSchema.validate?.({
        ...request,
        input: { ...withFirstFrame, model: "Wan 2.2 Imaginary" },
      });
      expect(invalid).toMatchObject({ success: false });
      if (invalid && !invalid.success) {
        expect(invalid.error.message).toContain("and copy its exact id");
      }
      expect(
        await wrappedSchema.validate?.({ ...request, input: withFirstFrame }),
      ).toMatchObject({ success: true });
      const retired = await wrappedSchema.validate?.({
        ...request,
        input: { ...request.input, model: VideoGenModelId.SORA_2 },
      });
      expect(retired).toMatchObject({ success: false });
      if (retired && !retired.success) {
        expect(retired.error.message).toContain("Sora 2 was retired");
      }
      const missingFrame = await wrappedSchema.validate?.(request);
      expect(missingFrame).toMatchObject({ success: false });
      if (missingFrame && !missingFrame.success) {
        expect(missingFrame.error.message).toContain(
          "Wan 2.2 Enhanced Uncensored animates an image",
        );
        expect(missingFrame.error.message).toContain(
          "Use the exact URL of a supplied image in frameReferences",
        );
        expect(missingFrame.error.message).toContain(
          "Without a picture, follow the note on the media models set now.",
        );
      }
      const explicitModelWithoutFrame = await wrappedSchema.validate?.({
        ...request,
        input: {
          ...request.input,
          model: VideoGenModelId.WAN_2_2_ENHANCED_UNCENSORED,
          resolution: "720p",
        },
      });
      expect(explicitModelWithoutFrame).toMatchObject({ success: false });
      if (explicitModelWithoutFrame && !explicitModelWithoutFrame.success) {
        expect(explicitModelWithoutFrame.error.message).toContain(
          "Use the exact URL of a supplied image in frameReferences",
        );
        expect(explicitModelWithoutFrame.error.message).toContain(
          "Without a picture, follow the note on the media models set now.",
        );
      }
      const pluralResolution = await wrappedSchema.validate?.({
        ...request,
        input: { ...request.input, resolutions: "high quality" },
      });
      expect(pluralResolution).toMatchObject({ success: false });
      if (pluralResolution && !pluralResolution.success) {
        expect(pluralResolution.error.message).toContain("Remove resolutions");
        expect(pluralResolution.error.message).toContain(
          "Wan 2.2 Enhanced Uncensored animates an image",
        );
      }
      for (const reference of [
        { url: "https://example.test/end.png", role: "last" },
        { url: "https://example.test/clip.mp4", role: "reference" },
      ]) {
        const unusableFrame = await wrappedSchema.validate?.({
          ...request,
          input: { ...request.input, frameReferences: [reference] },
        });
        expect(unusableFrame).toMatchObject({ success: false });
        if (unusableFrame && !unusableFrame.success) {
          expect(unusableFrame.error.message).toContain(
            "Wan 2.2 Enhanced Uncensored animates an image",
          );
        }
      }
      expect(
        await wrappedSchema.validate?.({
          ...request,
          input: {
            ...request.input,
            targetResolution: "720p",
            firstFrame: { url: "https://example.test/frame.png" },
          },
        }),
      ).toMatchObject({ success: true });
      expect(
        await wrappedSchema.validate?.({
          ...request,
          input: {
            ...request.input,
            frameReferences: [
              { url: "https://example.test/frame.png", role: "reference" },
            ],
          },
        }),
      ).toMatchObject({ success: true });
      const requestWithResolution = {
        ...request,
        input: {
          ...request.input,
          model: VideoGenModelId.WAN_2_7_T2V,
          resolution: "480p",
        },
      };
      const unsupportedResolution = await wrappedSchema.validate?.(
        requestWithResolution,
      );
      expect(unsupportedResolution).toMatchObject({ success: false });
      if (unsupportedResolution && !unsupportedResolution.success) {
        expect(unsupportedResolution.error.message).toContain("720p, 1080p");
        expect(unsupportedResolution.error.message).toContain(
          "If the user required this resolution, explain the model limit and ask before changing it.",
        );
      }
      expect(
        await wrappedSchema.validate?.({
          ...requestWithResolution,
          input: { ...requestWithResolution.input, resolution: "720p" },
        }),
      ).toMatchObject({ success: true });
    }
    const nativeVideo = nativeVideoTools.tools?.["generate_video"];
    expect(nativeVideo).toBeDefined();
    if (nativeVideo) {
      const videoSchema = asSchema(nativeVideo.inputSchema);
      const request = { prompt: "Offline video fixture" };
      const modelField = (await videoSchema.jsonSchema).properties?.model;
      const advertisedModelIds =
        typeof modelField === "object" ? modelField.enum : undefined;
      expect(advertisedModelIds).toContain(VideoGenModelId.WAN_2_7_T2V);
      expect(advertisedModelIds).not.toContain(VideoGenModelId.SORA_2);
      expect(advertisedModelIds).not.toContain(VideoGenModelId.SORA_2_PRO);
      const invalid = await videoSchema.validate?.({
        ...request,
        model: "Wan 2.2 Imaginary",
      });
      expect(invalid).toMatchObject({ success: false });
      if (invalid && !invalid.success) {
        expect(invalid.error.message).toContain("and copy its exact id");
      }
      const retired = await videoSchema.validate?.({
        ...request,
        model: VideoGenModelId.SORA_2_PRO,
      });
      expect(retired).toMatchObject({ success: false });
      if (retired && !retired.success) {
        expect(retired.error.message).toContain("Sora 2 Pro was retired");
      }
      expect(
        await videoSchema.validate?.({
          ...request,
          model: VideoGenModelId.WAN_2_7_T2V,
          resolution: "480p",
        }),
      ).toMatchObject({ success: false });
      const imageModel = {
        ...request,
        model: VideoGenModelId.WAN_2_2_ENHANCED_UNCENSORED,
      };
      expect(await videoSchema.validate?.(imageModel)).toMatchObject({
        success: false,
      });
      expect(
        await videoSchema.validate?.({
          ...imageModel,
          targetResolution: "720p",
          firstFrame: { url: "https://example.test/frame.png" },
        }),
      ).toMatchObject({ success: true });
      expect(
        await videoSchema.validate?.({
          ...imageModel,
          frameReferences: [
            { url: "https://example.test/end.png", role: "last" },
          ],
        }),
      ).toMatchObject({ success: false });
      expect(
        await videoSchema.validate?.({
          ...imageModel,
          inputMediaUrl: "https://example.test/frame.png",
        }),
      ).toMatchObject({ success: true });
      const malformed = await videoSchema.validate?.({
        input: request,
        model: "wan-3-0-uncensored",
        durationSeconds: 5,
        resolution: "720p",
        aspectRatio: "9:16",
      });
      expect(malformed).toMatchObject({ success: false });
      if (malformed && !malformed.success) {
        expect(malformed.error.message).toContain(
          "Send prompt and any frameReferences at the top level of the generate_video call. Omit input",
        );
        expect(malformed.error.message).toContain("Use duration in seconds");
      }
      expect(
        await videoSchema.validate?.({ ...request, duration: 5 }),
      ).toMatchObject({
        success: true,
      });
    }
    expect(accountTools.systemPrompt).toContain(
      "choose a model whose supportedFrameImages includes first_frame",
    );
    expect(accountTools.systemPrompt).toContain(
      "For an explicit model, check supportedResolutions in the models tool before setting resolution.",
    );
    const offeredModes = /Choose from ([^.]+)\./.exec(
      accountTools.systemPrompt,
    )?.[1];
    expect(offeredModes).not.toContain("endLoop");
    expect(offeredModes).not.toContain("detach");
    expect(offeredModes).not.toContain("wakeUp");
  });

  it("keeps omitted defaults and recognized spelling variants exactly as sent", () => {
    expect(argumentsSchema.parse({ toolName: "rename-thread" })).toEqual({
      toolName: "rename-thread",
    });
    const raw = {
      toolName: "rename-thread",
      input: { title: "Plans" },
      callbackMode: "end_loop",
    };
    expect(argumentsSchema.parse(raw)).toEqual(raw);
    expect(normalizeExecuteToolArgs(raw).callbackMode).toBe("endLoop");
    expect(raw.callbackMode).toBe("end_loop");
  });

  it("tells the model how to correct plain text in the dispatch input", () => {
    const plainText = { toolName: "rename-thread", input: "Weekend itinerary" };
    const result = argumentsSchema.safeParse(plainText);
    expect(result.error?.message).toContain("Use a JSON object for input.");
    expect(result.error?.message).toContain(
      "named field from the target tool schema",
    );
    expect(
      argumentsSchema.safeParse({
        ...plainText,
        input: '{"title":"Weekend itinerary"}',
      }).success,
    ).toBe(true);
  });

  it("names the code field when a Python dispatch has a malformed encoded input", () => {
    const example = {
      toolName: RUN_CODE_ALIAS,
      input: { code: 'name = "Ada"\nprint(name)' },
    };
    const result = argumentsSchema.safeParse({
      toolName: RUN_CODE_ALIAS,
      input: '{"code":"print(1)" unrelated',
    });
    expect(result.success).toBe(false);
    expect(
      result.error?.issues.map((issue) => issue.message).join("\n"),
    ).toContain(
      `Escape quotes and line breaks inside code. Example: ${JSON.stringify(example)}.`,
    );
    expect(argumentsSchema.safeParse(example).success).toBe(true);
  });

  it("shows a complete object-shaped edit after malformed encoded input", () => {
    const parsed = argumentsSchema.safeParse({
      toolName: "cortex-edit",
      input: '{"find":"Draft","replace":"Final',
    });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues[0]?.message).toContain(
        'Use {"toolName":"cortex-edit","input":{"path":"/documents/notes/plan.md","find":"Draft","replace":"Final"}}',
      );
    }
  });

  it("shows an object-shaped Cortex Write call when a nested string is unfinished", () => {
    const example = {
      toolName: "cortex-write",
      input: {
        path: "/documents/notes/plan.md",
        content: "# Plan\n\nDraft the outline.",
      },
    };
    const result = argumentsSchema.safeParse({
      toolName: example.toolName,
      input: '{"path":"/documents/notes/plan.md","content":"Unfinished',
    });
    expect(result.success).toBe(false);
    expect(
      result.error?.issues.map((issue) => issue.message).join("\n"),
    ).toContain(
      `Escape quotes and line breaks inside content. Example: ${JSON.stringify(example)}.`,
    );
    expect(argumentsSchema.safeParse(example).success).toBe(true);
  });

  it("shows how to send Python and share its output in both catalogs", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const options = {
      requestedTools: [RUN_CODE_ALIAS],
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      systemPrompt: "offline fixture",
      toolExecutionContext: rootlessToolExecutionContext(),
      user,
    };
    const [wrapped, native] = await Promise.all([
      loadTools(options),
      loadTools({ ...options, nativeToolAliases: [RUN_CODE_ALIAS] }),
    ]);
    const input = { code: 'name = "Ada"\nprint(name)' };

    expect(wrapped.systemPrompt).toContain(
      JSON.stringify({ toolName: RUN_CODE_ALIAS, input }),
    );
    expect(native.systemPrompt).toContain(`Example: ${JSON.stringify(input)}.`);
    for (const result of [wrapped, native]) {
      expect(result.systemPrompt).toContain(
        "copy the exact downloadUrl from its outputFiles entry into the Markdown link",
      );
    }
  });

  it("shows both complete Cortex edit strategies in the tool catalog", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const readInferenceState = spyOn(
      inferenceState,
      "getInstanceInferenceState",
    ).mockResolvedValue({ hasSystem: false, forceSystem: false });
    const result = await loadTools({
      requestedTools: ["cortex-edit"],
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      systemPrompt: "offline fixture",
      toolExecutionContext: rootlessToolExecutionContext(),
      user,
    }).finally(() => readInferenceState.mockRestore());

    expect(result.systemPrompt).toContain(
      "Change part of an existing file: find names the text that is there now",
    );
    expect(result.systemPrompt).toContain(
      "Use cortex-write to create a file or replace the whole file.",
    );
  });

  // Prod 8RB0OdA0: a sub-run without a source was refused although the chat
  // has one of its own.
  it("runs a nested ai-run without a source on the chat's own setup", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const readInferenceState = spyOn(
      inferenceState,
      "getInstanceInferenceState",
    ).mockResolvedValue({ hasSystem: false, forceSystem: false });
    const favoriteId = crypto.randomUUID();
    const load = (
      own: Partial<ReturnType<typeof rootlessToolExecutionContext>>,
    ): ReturnType<typeof loadTools> =>
      loadTools({
        requestedTools: ["ai-run"],
        locale: defaultLocale,
        logger: createEndpointLogger(false, defaultLocale),
        systemPrompt: "offline fixture",
        toolExecutionContext: { ...rootlessToolExecutionContext(), ...own },
        user,
      });
    const [bySkill, byFavorite] = await Promise.all([
      load({ skillId: "thea" }),
      load({ skillId: "thea", favoriteId }),
    ]).finally(() => readInferenceState.mockRestore());
    const run = async (
      loaded: Awaited<ReturnType<typeof loadTools>>,
      input: Record<string, string>,
    ): Promise<string> =>
      JSON.stringify(
        await asSchema(loaded.tools?.["execute-tool"]?.inputSchema).validate?.({
          toolName: "ai-run",
          input: { prompt: "Delegate the offline fixture.", ...input },
        }),
      );
    expect(await run(bySkill, {})).toContain('"skill":"thea"');
    const favorite = await run(byFavorite, {});
    expect(favorite).toContain(`"favoriteId":"${favoriteId}"`);
    expect(favorite).not.toContain('"skill"');
    // A source the model names always stays.
    const named = await run(byFavorite, { skill: "fixture" });
    expect(named).toContain('"skill":"fixture"');
    expect(named).not.toContain(favoriteId);
  });

  it("requires a skill or favorite in a model's nested ai-run call", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const readInferenceState = spyOn(
      inferenceState,
      "getInstanceInferenceState",
    ).mockResolvedValue({ hasSystem: false, forceSystem: false });
    const options = {
      requestedTools: ["ai-run"],
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      systemPrompt: "offline fixture",
      toolExecutionContext: rootlessToolExecutionContext(),
      user,
    };
    const [result, native] = await Promise.all([
      loadTools(options),
      loadTools({ ...options, nativeToolAliases: ["ai-run"] }),
    ]).finally(() => readInferenceState.mockRestore());
    const nativeSchema = asSchema(native.tools?.["ai-run"]?.inputSchema);
    expect((await nativeSchema.jsonSchema).required).toContain("prompt");
    expect((await nativeSchema.jsonSchema).anyOf).toEqual([
      { type: "object", required: ["skill"] },
      { type: "object", required: ["favoriteId"] },
    ]);

    const tool = result.tools?.["execute-tool"];
    expect(tool).toBeDefined();
    expect(result.systemPrompt).toContain(
      "Include an existing skill or favoriteId inside input",
    );
    expect(result.systemPrompt).toContain(
      "Use a favorite ID returned by favorites.",
    );
    expect(result.systemPrompt).toContain(
      "A run without name always starts new.",
    );
    // prod 2027-01-01: a model sent name with rootFolderId.
    expect(result.systemPrompt).toContain(
      "With name, send no rootFolderId, subFolderId or appendThreadId",
    );
    expect(result.systemPrompt).toContain(
      "Use the local tool name exactly as listed, without an instance prefix. Omit instanceId.",
    );
    const schema = asSchema(tool?.inputSchema);
    const input = {
      prompt: "Delegate the offline fixture.",
      instructions: "Use one paragraph.",
      maxTurns: 2,
      rootFolderId: DefaultFolderId.INCOGNITO,
    };
    const invalid = await schema.validate?.({ toolName: "ai-run", input });
    expect(invalid).toMatchObject({ success: false });
    if (invalid?.success === false) {
      expect(invalid.error.message).toContain(
        "Include an existing skill or favoriteId inside input",
      );
    }
    const unnamedFresh = await schema.validate?.({
      toolName: "ai-run",
      input: { ...input, skill: "fixture", fresh: true },
    });
    // Every unnamed run starts new, so fresh asks for what happens anyway.
    expect(unnamedFresh).toMatchObject({ success: true });
    const namedInput = {
      ...input,
      name: "fixture-session",
      favoriteId: "fixture",
    };
    const namedIncognito = await schema.validate?.({
      toolName: "ai-run",
      input: namedInput,
    });
    expect(namedIncognito).toMatchObject({ success: false });
    if (namedIncognito?.success === false) {
      expect(namedIncognito.error.message).toContain(
        "To keep the requested placement, omit name and fresh.",
      );
    }
    const namedBackground = {
      ...namedInput,
      rootFolderId: DefaultFolderId.BACKGROUND,
    };
    expect(
      await schema.validate?.({
        toolName: "ai-run",
        input: namedBackground,
      }),
    ).toMatchObject({ success: true });
    expect(
      await modelTargetIssues("ai-run", namedBackground, user, "model", {
        user,
        locale: defaultLocale,
        platform: Platform.AI,
        toolExecutionContext: {
          ...rootlessToolExecutionContext(),
          rootFolderId: DefaultFolderId.INCOGNITO,
        },
      }),
    ).toEqual([
      expect.stringContaining(
        "Named ai-run sessions are unavailable in this conversation.",
      ),
    ]);
    for (const modelSource of [
      { skill: "fixture" },
      { favoriteId: "fixture" },
    ]) {
      expect(
        await schema.validate?.({
          toolName: "agent-run",
          input: { ...input, ...modelSource },
        }),
      ).toMatchObject({ success: true });
    }
    expect(
      await schema.validate?.({
        toolName: "ai-run",
        input: { ...input, skill: "  " },
      }),
    ).toMatchObject({ success: false });
  });

  it("names the input fields when toolName is execute-tool itself", async () => {
    const user: JwtPayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const readInferenceState = spyOn(
      inferenceState,
      "getInstanceInferenceState",
    ).mockResolvedValue({ hasSystem: false, forceSystem: false });
    const result = await loadTools({
      requestedTools: ["ai-run"],
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      systemPrompt: "offline fixture",
      toolExecutionContext: rootlessToolExecutionContext(),
      user,
    }).finally(() => readInferenceState.mockRestore());
    const schema = asSchema(result.tools?.["execute-tool"]?.inputSchema);
    const targetField = (await schema.jsonSchema).properties?.["toolName"];
    expect(
      typeof targetField === "object" && targetField.description,
    ).toContain("name the tool the input belongs to");
    const invalid = await schema.validate?.({
      toolName: "execute-tool",
      input: {
        model: "fixture",
        prompt: "A lighthouse",
        aspectRatio: "1:1",
        "some misplaced prose": "not a field name",
      },
    });
    expect(invalid).toMatchObject({ success: false });
    if (invalid?.success === false) {
      expect(invalid.error.message).toContain(
        "input holds model, prompt, aspectRatio. Set toolName to the tool that accepts those fields.",
      );
      expect(invalid.error.message).not.toContain("some misplaced prose");
    }
    const unnamed = await schema.validate?.({
      toolName: "execute-tool",
      input: { input: {} },
    });
    expect(unnamed).toMatchObject({ success: false });
    if (unnamed?.success === false) {
      expect(unnamed.error.message).toContain("This call names no tool");
    }
    const media = await schema.validate?.({
      toolName: "execute-tool",
      input: {
        model: "fixture",
        prompt: "Change the background",
        inputMediaUrl: "https://example.test/fixture.png",
      },
    });
    expect(media).toMatchObject({ success: false });
    if (media?.success === false) {
      expect(media.error.message).toContain(
        "Use generate_image as the outer toolName for an image edit, or generate_music for a music request",
      );
      expect(media.error.message).not.toContain("example.test");
    }
    const delegation = await schema.validate?.({
      toolName: "execute-tool",
      input: {
        favoriteId: "fixture-favorite",
        instructions: "Keep the summary short",
        prompt: "Summarize the sample document",
        taskTitle: "Sample summary",
      },
    });
    // 304bc1173e: prompt plus ai-run-only fields is unambiguous; dispatch
    // normalizes the envelope to ai-run, so validation accepts it.
    expect(delegation).toMatchObject({ success: true });
  });

  it("derives an unnamed target only when one offered tool takes the fields", async () => {
    const user: JwtPayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const result = await loadTools({
      requestedTools: [
        THREAD_RENAME_ALIAS,
        "cortex-write",
        FETCH_URL_ALIAS,
        WEB_SEARCH_ALIAS,
        "cortex-search",
        "text-to-speech",
        "describe_image",
        "describe_audio",
        "cortex-delete",
      ],
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      systemPrompt: "offline fixture",
      toolExecutionContext: rootlessToolExecutionContext(),
      user,
    });
    const schema = asSchema(result.tools?.["execute-tool"]?.inputSchema);
    const advertised = await schema.jsonSchema;
    expect(advertised.required).toContain("input");
    const advertisedInput = advertised.properties?.input;
    expect(advertisedInput).toMatchObject({ type: "object" });
    expect(advertisedInput).not.toHaveProperty("default");
    const missingSpeech = await schema.validate?.({
      toolName: "text-to-speech",
      input: {},
    });
    expect(missingSpeech).toMatchObject({ success: false });
    if (missingSpeech?.success === false) {
      expect(missingSpeech.error.message).toContain(
        "Put the complete text to speak in input.text in one call",
      );
      expect(missingSpeech.error.message).toContain("<text to speak>");
    }
    const besideInput = { toolName: "text-to-speech", text: "Hello" };
    expect(await schema.validate?.(besideInput)).toMatchObject({
      success: true,
    });
    expect(normalizeExecuteToolArgs(besideInput)).toEqual({
      toolName: "text-to-speech",
      input: { text: "Hello" },
    });
    const duplicated = await schema.validate?.({
      toolName: "text-to-speech",
      text: "Hello",
      input: { text: "Goodbye" },
    });
    expect(duplicated).toMatchObject({ success: false });
    if (duplicated?.success === false) {
      expect(duplicated.error.message).toContain(
        "Send each target field once, inside input",
      );
    }
    // Shapes from prod 2026-12-20..26 with the target missing or self-named.
    for (const [input, target] of [
      [{ title: "Plans", description: "Trains" }, THREAD_RENAME_ALIAS],
      [{ text: "Hello" }, "text-to-speech"],
      [{ url: "https://example.com/a" }, "fetch-url"],
    ] as const) {
      for (const envelope of [
        { input },
        { toolName: "execute-tool", input },
        { toolName: "", input },
      ]) {
        const checked = await schema.validate?.(envelope);
        // The model reads the completed call back in its history.
        expect(checked?.success, JSON.stringify(envelope)).toBe(true);
        const value = dispatch.safeParse(checked?.success && checked.value);
        expect(value.data?.input).toEqual(input);
        expect(value.data?.toolName).toContain(target);
      }
    }
    const splitRename = {
      input: "<description>Trains</description>",
      title: "Plans",
      description: "Trains",
    };
    const split = await schema.validate?.(splitRename);
    expect(dispatch.safeParse(split?.success && split.value).data).toMatchObject({
      toolName: THREAD_RENAME_ALIAS,
      input: { title: "Plans", description: "Trains" },
    });
    for (const rejected of [
      { ...splitRename, description: "Buses" },
      { ...splitRename, unrelated: "extra" },
      { ...splitRename, input: "unstructured text" },
      { ...splitRename, instanceId: "peer" },
    ]) {
      expect(await schema.validate?.(rejected)).toMatchObject({ success: false });
    }
    // The target named under input.name, as native calls spell it.
    for (const envelope of [
      { toolName: "execute-tool", input: { name: THREAD_RENAME_ALIAS, title: "Plans", description: "Trains" } },
      { input: { name: THREAD_RENAME_ALIAS, title: "Plans" } },
    ]) {
      const checked = await schema.validate?.(envelope);
      const value = dispatch.safeParse(checked?.success && checked.value);
      expect(value.data?.toolName).toContain(THREAD_RENAME_ALIAS);
      expect(value.data?.input).not.toHaveProperty("name");
    }
    const otherName = await schema.validate?.({
      toolName: "execute-tool",
      input: { name: "Ada", title: "Plans", description: "Trains" },
    });
    expect(otherName).toMatchObject({ success: false });
    // Fields no tool takes whole: the refusal names the tools sharing most.
    const partial = await schema.validate?.({
      toolName: "execute-tool",
      input: { title: "Plans", description: "Trains", unrelated: "x" },
    });
    expect(partial).toMatchObject({ success: false });
    if (partial?.success === false) {
      expect(partial.error.message).toContain("partly fit");
      expect(partial.error.message).toContain(THREAD_RENAME_ALIAS);
    }
    for (const [input, names] of [
      [{ query: "trains", maxResults: 5 }, [WEB_SEARCH_ALIAS, "cortex-search"]],
      [
        { fileUrl: "https://example.com/a", context: "What is it?" },
        ["describe_image", "describe_audio"],
      ],
    ] as const) {
      for (const envelope of [{ input }, { toolName: "execute-tool", input }]) {
        const checked = await schema.validate?.(envelope);
        expect(checked).toMatchObject({ success: false });
        if (checked?.success === false) {
          for (const name of names) {
            expect(checked.error.message).toContain(name);
          }
          expect(checked.error.message).toContain("Set the outer toolName");
        }
      }
    }
    // Prod 2026-12-27: the model asked about cortex-audit, and the tool ran
    // with no arguments until the step limit.
    for (const envelope of [
      { input: { toolName: "cortex-search" } },
      { input: { input: { toolName: "cortex-search" } } },
      { input: { toolName: "cortex-search", callbackMode: "wait" } },
    ]) {
      const checked = await schema.validate?.(envelope);
      expect(checked, JSON.stringify(envelope)).toMatchObject({
        success: false,
      });
      if (checked?.success === false) {
        expect(checked.error.message).toContain("No tool ran");
        // The message is JSON, so the example call in it is escaped.
        expect(checked.error.message.replaceAll("\\", "")).toContain(
          '{"toolName":"tool-help","input":{"toolName":"cortex-search"}}',
        );
      }
    }
    // A named target keeps its refusal, which says whose fields these are.
    const misnamed = await schema.validate?.({
      toolName: WEB_SEARCH_ALIAS,
      input: { url: "https://example.com/a" },
    });
    expect(misnamed).toMatchObject({ success: false });
    if (misnamed?.success === false) {
      expect(misnamed.error.message).toContain("These fields fit fetch-url");
    }
    const mixed = await schema.validate?.({
      toolName: THREAD_RENAME_ALIAS,
      input: {
        path: "/documents/fixture.md",
        title: "Fixture title",
        content: "Fixture text",
        description: "Fixture description",
        createParents: true,
      },
    });
    expect(mixed).toMatchObject({ success: false });
    if (mixed?.success === false) {
      expect(mixed.error.message).toContain(
        "This input combines fields for rename-thread and cortex-write",
      );
      expect(mixed.error.message).not.toContain("Fixture text");
    }
    // A deletion or a bare prompt is never derived; unknown fields are refused.
    for (const input of [
      { path: "/documents/a.md" },
      { command: "ls" },
      { prompt: "A paper kite" },
    ]) {
      expect(await schema.validate?.({ input })).toMatchObject({
        success: false,
      });
    }
  });

  it("runs a URL-less fetch with search words as web-search when that is offered", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const args = { toolName: "fetch-url", input: { query: "train schedules" } };
    for (const searchOffered of [false, true]) {
      const result = await loadTools({
        requestedTools: searchOffered
          ? [FETCH_URL_ALIAS, WEB_SEARCH_ALIAS]
          : [FETCH_URL_ALIAS],
        locale: defaultLocale,
        logger: createEndpointLogger(false, defaultLocale),
        systemPrompt: "offline fixture",
        toolExecutionContext: rootlessToolExecutionContext(),
        user,
      });
      const schema = asSchema(result.tools?.["execute-tool"]?.inputSchema);
      const checked = await schema.validate?.(args);
      if (searchOffered) {
        // prod Zlvoe8ma: the logged shape now runs and is stored as a search.
        expect(checked?.success && checked.value).toMatchObject({
          toolName: WEB_SEARCH_ALIAS,
          input: { query: "train schedules" },
        });
        continue;
      }
      expect(checked).toMatchObject({ success: false });
      if (checked?.success === false) {
        expect(checked.error.message).toContain("Supply the exact page URL");
        expect(checked.error.message).not.toContain(WEB_SEARCH_ALIAS);
      }
    }
  });

  it("reports an unrecognized flag without silently changing it to wait", () => {
    const bad = {
      toolName: "rename-thread",
      endloop: true,
      input: { title: "Plans" },
    };
    const message = argumentsSchema.safeParse(bad).error?.message;
    expect(message).toContain("Unknown key 'endloop'");
    expect(message).toContain("endLoop");
    expect(
      argumentsSchema
        .safeParse({ ...bad, callbackMode: "omit" })
        .error?.issues.some((issue) => issue.path.includes("callbackMode")),
    ).toBe(true);
    const nested = {
      toolName: "rename-thread",
      callbackMode: "wait",
      input: { title: "Plans", callbackMode: "endLoop" },
    };
    expect(argumentsSchema.safeParse(nested).error?.message).toContain(
      "Misplaced callbackMode",
    );
  });

  it("names every misplaced target field and shows which fields are optional", () => {
    const issues = unknownToolFields(
      toolInputToJsonSchema(rename),
      { name: "Plans", extra: true },
      "input",
    );
    expect(issues).toEqual([
      "Unknown keys 'name', 'extra' in input. Expected { title: string, description?: string }. Include the required fields title",
    ]);
  });

  it("explains unsupported speech arguments without repeating the voice catalog", () => {
    const schema = z.object({
      text: z.string(),
      voiceId: z
        .enum([
          "voice-a",
          "voice-b",
          "voice-c",
          "voice-d",
          "voice-e",
          "voice-f",
          "voice-g",
          "voice-h",
          "voice-i",
        ])
        .optional(),
    });
    const jsonSchema = toolInputToJsonSchema(schema);
    const [issue] = unknownToolFields(
      jsonSchema,
      { text: "Read this aloud", voice: "nova", rate: 1.1, pitch: 0 },
      "input",
    );

    expect(issue).toContain("Unknown keys 'voice', 'rate', 'pitch'");
    expect(issue).toContain("voiceId?: one of 9 values");
    expect(issue).toContain(
      "Use voiceId for a catalog voice or omit it to use the default",
    );
    expect(issue).toContain("Omit rate. Omit pitch");
    expect(issue).not.toContain("voice-i");
    expect(toolSchemaSummary(jsonSchema)).toContain("voice-i");
  });

  it("shows the model how to correct unsupported image fields", () => {
    const imageSchema = z.object({
      prompt: z.string(),
      aspectRatio: z.enum(["1:1", "16:9"]).optional(),
      inputMediaUrl: z.string().optional(),
    });
    const validator = rawToolArgumentSchema(
      toolInputToJsonSchema(imageSchema),
      imageSchema,
    );
    const result = validator.safeParse({
      prompt: "An alpine lake",
      aspect_ratio: "16:9",
      inputMediaUrls: ["https://example.test/seed.png"],
      resolution: "1920x1080",
      style: "watercolor",
      outputFormat: "png",
    });
    expect(result.error?.message).toContain("Use aspectRatio.");
    expect(result.error?.message).toContain(
      "Use inputMediaUrl with one image URL as a string",
    );
    expect(result.error?.message).toContain("Omit resolution.");
    expect(result.error?.message).toContain("Describe the style in prompt");
    expect(result.error?.message).toContain(
      "Omit outputFormat. Use the generated image URL returned by the tool",
    );
    expect(
      validator.safeParse({
        prompt: "A watercolor of an alpine lake",
        aspectRatio: "16:9",
      }).success,
    ).toBe(true);
  });

  it("turns pixel sizes into the aspectRatio and resolution the tool takes", () => {
    const schema = z.object({
      prompt: z.string(),
      duration: z.number().optional(),
      aspectRatio: z.enum(["1:1", "16:9", "9:16"]).optional(),
      resolution: z.string().optional(),
    });
    const validator = rawToolArgumentSchema(
      toolInputToJsonSchema(schema),
      schema,
    );
    const message = validator.safeParse({
      prompt: "Offline video fixture",
      targetWidth: 1920,
      targetHeight: 1080,
      durationSeconds: 60,
    }).error?.issues[0]?.message;
    expect(message).toContain(
      'For 1920x1080 use aspectRatio: "16:9" and resolution: "1080p" instead of pixel sizes',
    );
    expect(message?.match(/instead of pixel sizes/g)).toHaveLength(1);
    expect(message).toContain("Use duration in seconds");
    expect(
      validator.safeParse({ prompt: "x", width: 1000, height: 333 }).error
        ?.message,
    ).toContain("Set the frame shape with aspectRatio instead of pixel sizes");
  });

  it("rejects a second dispatch nested inside a different tool's arguments", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.CUSTOMER],
    };
    expect(
      await modelTargetIssues(
        "cortex-list",
        { toolName: "cortex-read", input: { path: "/documents/example.md" } },
        user,
      ),
    ).toEqual([
      expect.stringContaining(
        "A second tool call to cortex-read was placed inside input. Choose one target in the outer toolName",
      ),
    ]);
  });

  it("names the edit tool for a line edit nested in Write", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.CUSTOMER],
    };
    const issues = await modelTargetIssues(
      "cortex-write",
      {
        toolName: "cortex-write",
        input: {
          path: "/documents/example.md",
          startLine: 3,
          endLine: 4,
          newContent: "Updated text",
        },
      },
      user,
    );
    expect(issues[0]).toContain("call cortex-edit once");
    expect(issues[0]).toContain("cortex-write requires the entire file");
  });

  it("gives a valid Cortex edit example when the model mixes the edit forms", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.CUSTOMER],
    };

    expect(
      await modelTargetIssues(
        "cortex-edit",
        { find: "Draft", newContent: "Final" },
        user,
      ),
    ).toContainEqual(
      expect.stringContaining(
        '{"toolName":"cortex-edit","input":{"path":"/documents/notes/plan.md","find":"Draft","replace":"Final"}}',
      ),
    );
    expect(
      await modelTargetIssues(
        "cortex-edit",
        { path: "/documents/notes/plan.md", find: "Draft", replace: "Final" },
        user,
      ),
    ).toEqual([]);
  });

  // Prod 2026-12-28..30: the prompt sent models to "the models tool" without
  // its fields, and nine calls put modelType into tool-help (63yZ97QX).
  it("lists the fields of a tool the prompt names in plain words", async () => {
    const locale = defaultLocale;
    const { systemPrompt } = await loadTools({
      requestedTools: ["execute-tool"],
      mayCallNamedTool: () => true,
      locale,
      logger: createEndpointLogger(false, locale),
      systemPrompt:
        "For an edit, look up compatible image models with the models tool (modelType=image). Use the right tool.",
      toolExecutionContext: rootlessToolExecutionContext(),
      user: {
        isPublic: false,
        id: crypto.randomUUID(),
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.CUSTOMER],
      },
    });
    expect(systemPrompt).toContain("Also callable now");
    expect(systemPrompt).toContain("models(query?: string, modelType?: ");
  });

  it("rejects a reference on text-only image models in both tool forms", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.CUSTOMER],
    };
    const toolExecutionContext: ToolExecutionContext = {
      ...rootlessToolExecutionContext(),
      resolvedMediaSelections: {
        imageGenModelSelection: {
          selectionType: ModelSelectionType.MANUAL,
          manualModelId: ImageGenModelId.CHROMA,
        },
        musicGenModelSelection: DEFAULT_MUSIC_GEN_MODEL_SELECTION,
        videoGenModelSelection: DEFAULT_VIDEO_GEN_MODEL_SELECTION,
      },
    };
    const locale = defaultLocale;
    const tools = await loadTools({
      requestedTools: [IMAGE_GEN_ALIAS],
      nativeToolAliases: [IMAGE_GEN_ALIAS],
      locale,
      logger: createEndpointLogger(false, locale),
      systemPrompt: "offline fixture",
      toolExecutionContext,
      user,
    });
    expect(tools.systemPrompt).toContain(
      `The selected image model (${ImageGenModelId.CHROMA}) accepts text only.`,
    );
    expect(tools.systemPrompt).toContain(
      "Ask the person to pick one before calling generate_image",
    );
    expect(tools.systemPrompt).not.toContain("to edit that image");
    const discoveryTools = await loadTools({
      requestedTools: ["tool-help"],
      locale,
      logger: createEndpointLogger(false, locale),
      systemPrompt: "offline fixture",
      toolExecutionContext,
      user,
    });
    expect(discoveryTools.systemPrompt).toContain(
      `The selected image model (${ImageGenModelId.CHROMA}) accepts text only.`,
    );
    const namedTools = await loadTools({
      requestedTools: ["execute-tool"],
      mayCallNamedTool: (name) => name === IMAGE_GEN_ALIAS,
      locale,
      logger: createEndpointLogger(false, locale),
      systemPrompt: `Use \`${IMAGE_GEN_ALIAS}\` for new pictures.`,
      toolExecutionContext,
      user,
    });
    const promptLimit = getImagePromptLimit(ImageGenModelId.CHROMA, false);
    for (const { systemPrompt } of [tools, discoveryTools, namedTools]) {
      expect(systemPrompt).toContain(
        `The selected image model (${ImageGenModelId.CHROMA}) takes prompts up to ${promptLimitInWords(promptLimit)}.`,
      );
    }
    const native = tools.tools?.[IMAGE_GEN_ALIAS];
    const wrapped = tools.tools?.["execute-tool"];
    if (!native || !wrapped) {
      expect.unreachable("Both image tool forms must be available");
      return;
    }
    const input = {
      prompt: "Offline image fixture",
      inputMediaUrl: "https://example.test/reference.png",
    };
    const nativeSchema = asSchema(native.inputSchema);
    const wrappedSchema = asSchema(wrapped.inputSchema);
    const newImage = { prompt: input.prompt, aspectRatio: "1:1" };
    const wrongModelField = { ...newImage, modelType: "image" };
    const modelFieldHint =
      "Omit modelType from the generation call and keep prompt and aspectRatio";
    for (const [schema, args, corrected] of [
      [nativeSchema, wrongModelField, newImage],
      [
        wrappedSchema,
        { toolName: IMAGE_GEN_ALIAS, input: wrongModelField },
        { toolName: IMAGE_GEN_ALIAS, input: newImage },
      ],
    ] as const) {
      expect(await schema.validate?.(args)).toMatchObject({
        success: false,
        error: expect.objectContaining({
          message: expect.stringContaining(modelFieldHint),
        }),
      });
      expect(await schema.validate?.(corrected)).toMatchObject({ success: true });
    }
    expect(await modelTargetIssues(IMAGE_GEN_ALIAS, wrongModelField, user)).toEqual([
      expect.stringContaining(modelFieldHint),
    ]);
    expect(native.description).toContain(
      "Leave inputMediaUrl out for a new image.",
    );
    const withUnknownField = { prompt: input.prompt, mood: "calm" };
    const missingImage = {
      prompt: input.prompt,
      inputMediaUrl: "<the image from earlier>",
    };
    for (const badInput of [withUnknownField, missingImage]) {
      expect(await nativeSchema.validate?.(badInput)).toMatchObject({
        success: false,
      });
      expect(
        await wrappedSchema.validate?.({
          toolName: IMAGE_GEN_ALIAS,
          input: badInput,
        }),
      ).toMatchObject({ success: false });
    }
    for (const [schema, args] of [
      [nativeSchema, input],
      [wrappedSchema, { toolName: IMAGE_GEN_ALIAS, input }],
    ] as const) {
      const result = await schema.validate?.(args);
      expect(result).toMatchObject({ success: false });
      if (result && !result.success) {
        expect(result.error.message).toContain(ImageGenModelId.CHROMA);
        expect(result.error.message).toContain(
          "does not accept a reference image",
        );
      }
    }
    expect(
      await modelTargetIssues(
        IMAGE_GEN_ALIAS,
        { ...input, model: ImageGenModelId.CHROMA },
        user,
      ),
    ).toEqual([expect.stringContaining(ImageGenModelId.CHROMA)]);
    const unknownModel = "fixture-image-model";
    const invalidEdit = { ...input, model: unknownModel };
    const correction = "copy the exact id field of the chosen model";
    expect(await modelTargetIssues(IMAGE_GEN_ALIAS, invalidEdit, user))
      .toEqual([expect.stringContaining(correction)]);
    for (const [schema, args] of [
      [nativeSchema, invalidEdit],
      [wrappedSchema, { toolName: IMAGE_GEN_ALIAS, input: invalidEdit }],
    ] as const) {
      const result = await schema.validate?.(args);
      expect(result).toMatchObject({ success: false });
      if (result && !result.success) {
        expect(result.error.message).toContain(correction);
        expect(result.error.message).not.toContain(unknownModel);
      }
    }
    for (const [model, classification] of [
      [unknownModel, "unknown-id:?-image-?"],
      ["Flux_2 max-zzsecret", "unknown-id:flux-2-max-?"],
      ["qwen-edit-uncensored", "provider-id"],
      ["Qwen Edit Uncensored", "display-name"],
      [ImageGenModelId.FLUX_PRO, "text-only-id:flux-pro"],
    ]) {
      expect(await modelTargetFieldEvidence(IMAGE_GEN_ALIAS, { ...input, model }, user))
        .toMatchObject({ mediaModelArgument: classification });
    }
    for (const [model, classification] of [
      [unknownModel, "unknown-id:?-image-?"],
      [ImageGenModelId.FLUX_PRO, "id-of-generate_image:flux-pro"],
      ["wan-3-0-uncensored", "catalog-id:wan-3-0-uncensored"],
    ]) {
      expect(await modelTargetFieldEvidence(VIDEO_GEN_ALIAS, { prompt: "A kite", model }, user))
        .toMatchObject({ mediaModelArgument: classification });
    }
    // A near id names the real one at once (prod cRlKLAMv 2026-12-31).
    const nearVideo = await modelTargetIssues(
      VIDEO_GEN_ALIAS,
      { prompt: "A kite", model: "wan-3-uncensored" },
      user,
    );
    expect(nearVideo).toEqual([expect.stringContaining("wan-3-0-uncensored")]);
    expect(await wrappedSchema.validate?.({
      toolName: IMAGE_GEN_ALIAS,
      input: { ...input, model: ImageGenModelId.QWEN_EDIT },
    })).toMatchObject({ success: true });
    const unsupportedEditRatio = {
      ...input,
      model: ImageGenModelId.QWEN_EDIT,
      aspectRatio: "tall",
    };
    for (const aspectRatio of ["16:9", "1:2"]) {
      expect(
        await nativeSchema.validate?.({ ...unsupportedEditRatio, aspectRatio }),
      ).toMatchObject({ success: true });
    }
    for (const [schema, args] of [
      [nativeSchema, unsupportedEditRatio],
      [wrappedSchema, { toolName: IMAGE_GEN_ALIAS, input: unsupportedEditRatio }],
    ] as const) {
      const result = await schema.validate?.(args);
      expect(result).toMatchObject({ success: false });
      if (result && !result.success) {
        expect(result.error.message).toContain("keeps the reference's shape");
      }
    }
    const textOnlyEdit = await wrappedSchema.validate?.({
      toolName: IMAGE_GEN_ALIAS,
      input: { ...input, model: ImageGenModelId.FLUX_PRO },
    });
    expect(textOnlyEdit).toMatchObject({ success: false });
    if (textOnlyEdit && !textOnlyEdit.success) {
      expect(textOnlyEdit.error.message).toContain(
        "flux-pro does not accept a reference image",
      );
    }
    expect(
      await wrappedSchema.validate?.({
        toolName: IMAGE_GEN_ALIAS,
        input: { ...input, model: ImageGenModelId.FLUX_2_PRO },
      }),
    ).toMatchObject({ success: true });
    expect(
      await nativeSchema.validate?.({
        prompt: input.prompt,
      }),
    ).toMatchObject({ success: true });
    const limit = getImagePromptLimit(ImageGenModelId.CHROMA, false);
    const longPrompt = { prompt: "word ".repeat(limit) };
    for (const [schema, args] of [
      [nativeSchema, longPrompt],
      [wrappedSchema, { toolName: IMAGE_GEN_ALIAS, input: longPrompt }],
    ] as const) {
      const result = await schema.validate?.(args);
      expect(result).toMatchObject({ success: false });
      if (result && !result.success) {
        expect(result.error.message).toContain("takes prompts up to");
        expect(result.error.message).toContain("Write a new one of at most");
      }
    }
    expect(
      await nativeSchema.validate?.({
        prompt: "x".repeat(limit),
      }),
    ).toMatchObject({ success: true });
  });

  it("lifts a single arguments envelope containing only the selected tool's fields", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.CUSTOMER],
    };
    const tools = await loadTools({
      requestedTools: ["crop_image"],
      nativeToolAliases: ["crop_image"],
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      systemPrompt: "offline fixture",
      toolExecutionContext: rootlessToolExecutionContext(),
      user,
    });
    const input = {
      inputMediaUrl: "https://example.test/garden.png",
      cropWidth: 800,
      cropHeight: 600,
      targetWidth: 400,
      targetHeight: 300,
      fit: "crop",
    };
    const native = tools.tools?.["crop_image"];
    const dispatch = tools.tools?.["execute-tool"];
    if (!native || !dispatch) {
      expect.unreachable("Both crop tool forms must be available");
      return;
    }
    expect(await asSchema(native.inputSchema).validate?.({ arguments: input }))
      .toMatchObject({ success: true, value: input });
    const wrapper = asSchema(dispatch.inputSchema);
    expect(await wrapper.validate?.({
      toolName: "crop_image",
      input: { arguments: input },
    })).toMatchObject({ success: true, value: { toolName: "crop_image", input } });
    expect(await wrapper.validate?.({
      toolName: "crop_image",
      input: { arguments: { ...input, callbackMode: "endLoop" } },
    })).toMatchObject({ success: false });
  });

  it("checks the filter-selected image model for references and prompt length", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.CUSTOMER],
    };
    const toolExecutionContext: ToolExecutionContext = {
      ...rootlessToolExecutionContext(),
      resolvedMediaSelections: {
        imageGenModelSelection: { selectionType: ModelSelectionType.FILTERS },
        musicGenModelSelection: DEFAULT_MUSIC_GEN_MODEL_SELECTION,
        videoGenModelSelection: DEFAULT_VIDEO_GEN_MODEL_SELECTION,
      },
    };
    const editor = imageModels.getImageGenModelById(ImageGenModelId.QWEN_EDIT);
    if (!editor) {
      expect.unreachable("The Qwen editor must be in the image model catalog");
      return;
    }
    const select = spyOn(imageModels, "getBestImageGenModel").mockReturnValue(
      imageModels.getImageGenModelById(ImageGenModelId.CHROMA) ?? null,
    );
    const options = spyOn(imageModels, "filterImageGenModels").mockReturnValue([
      editor,
    ]);
    try {
      const tools = await loadTools({
        requestedTools: [IMAGE_GEN_ALIAS],
        nativeToolAliases: [IMAGE_GEN_ALIAS],
        locale: defaultLocale,
        logger: createEndpointLogger(false, defaultLocale),
        systemPrompt: "offline fixture",
        toolExecutionContext,
        user,
      });
      const native = tools.tools?.[IMAGE_GEN_ALIAS];
      const wrapped = tools.tools?.["execute-tool"];
      if (!native || !wrapped) {
        expect.unreachable("Both image tool forms must be available");
      }
      const nativeSchema = asSchema(native.inputSchema);
      const wrappedSchema = asSchema(wrapped.inputSchema);
      const input = {
        prompt: "Fixture prompt",
        inputMediaUrl: "https://example.test/fixture.png",
      };
      const overLimit = {
        prompt: "x".repeat(
          getImagePromptLimit(ImageGenModelId.CHROMA, false) + 1,
        ),
      };
      for (const [schema, args] of [
        [nativeSchema, input],
        [wrappedSchema, { toolName: IMAGE_GEN_ALIAS, input }],
      ] as const) {
        const checked = await schema.validate?.(args);
        expect(checked?.success).toBe(false);
        const message = checked?.success === false ? checked.error.message : "";
        expect(message).toContain("Choose which model to use for your image");
        expect(message).toContain(editor.name);
        expect(message).toContain(editor.id);
        expect(message).toMatch(/[\d.,]+ credits at default settings/);
      }
      const checked = await nativeSchema.validate?.(overLimit);
      expect(checked?.success).toBe(false);
      expect(checked?.success === false && checked.error.message).toContain(
        "takes prompts up to",
      );
      expect(
        await wrappedSchema.validate?.({
          toolName: IMAGE_GEN_ALIAS,
          input: { ...input, model: ImageGenModelId.FLUX_2_PRO },
        }),
      ).toMatchObject({ success: true });
    } finally {
      options.mockRestore();
      select.mockRestore();
    }
  });

  it("explains unsupported image generation arguments", () => {
    const schema = z.object({
      prompt: z.string(),
      model: z.string().optional(),
      aspectRatio: z.string().optional(),
      inputMediaUrl: z.string().optional(),
    });
    const validator = rawToolArgumentSchema(
      toolInputToJsonSchema(schema),
      schema,
    );
    expect(
      validator.safeParse({
        input: '{"prompt":"unfinished fixture',
        inputMediaUrl: "https://example.test/fixture.png",
      }).error?.message,
    ).toContain("Send the complete prompt as prompt alongside inputMediaUrl");
    const result = validator.safeParse({
      prompt: "A paper kite",
      tryAgain: true,
      result: {},
    });
    expect(result.error?.issues[0]?.message).toContain(
      "Omit tryAgain. A generate_image call submits the prompt as a new request",
    );
    expect(result.error?.issues[0]?.message).toContain(
      "Omit result. The tool returns its result after the call",
    );
    expect(
      validator.safeParse({ prompt: "Offline fixture", nsfw: true }).error
        ?.message,
    ).toContain("Omit nsfw. The selected image model and the user's consent");
  });

  it.each(["input", "toolParams"])(
    "redirects execution fields in tool-help's %s to the target tool",
    (field) => {
      const schema = z.object({
        query: z.string().optional(),
        toolName: z.string().optional(),
      });
      const validator = rawToolArgumentSchema(
        toolInputToJsonSchema(schema),
        schema,
      );
      expect(
        validator.safeParse({
          toolName: "describe_video",
          [field]: { fileUrl: "https://a.b/v.mp4" },
        }).error?.message,
      ).toContain("This tool only describes tools. To run describe_video");
    },
  );

  it.each(["toolName2", "toolname"])(
    "keeps lookup names separate when the model uses %s",
    async (extraName) => {
      const user: JwtPrivatePayloadType = {
        isPublic: false,
        id: crypto.randomUUID(),
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.CUSTOMER],
      };
      expect(
        await modelTargetIssues(
          "tool-help",
          { toolName: "cortex-read", [extraName]: "cortex-list" },
          user,
        ),
      ).toEqual([
        expect.stringContaining(
          "Send one toolName per lookup. Call tool-help separately for each exact name",
        ),
      ]);
    },
  );

  it("points a URL-only dispatch to the missing target without guessing it", () => {
    expect(
      argumentsSchema.safeParse({ input: { url: "https://example.test/" } })
        .error?.message,
    ).toContain(
      "Keep url inside input and put the exact tool name from the catalog in the outer toolName",
    );
  });

  it("keeps a native contact request with nested fields invalid", () => {
    const schema = z.object({
      name: z.string(),
      category: z.string(),
      message: z.string(),
    });
    const validator = rawToolArgumentSchema(
      toolInputToJsonSchema(schema),
      schema,
    );
    const result = validator.safeParse({
      input: { category: "support", message: "Example support request" },
    });
    expect(result.error?.message).toContain(
      "Send the user's name, category, and message at the top level. Ask for confirmation",
    );
  });

  it("tells a model to omit a model field the tool does not take", () => {
    const schema = z.object({
      fileUrl: z.string(),
      context: z.string().optional(),
    });
    const validator = rawToolArgumentSchema(
      toolInputToJsonSchema(schema),
      schema,
    );
    expect(
      validator.safeParse({ fileUrl: "https://a.b/v.mp4", model: "x" }).error
        ?.message,
    ).toContain(
      "Omit model. This tool uses the model set in the user's settings",
    );
  });

  it("names the Cortex Search fields for limits and folder filters", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.CUSTOMER],
    };
    expect(
      await modelTargetIssues(
        "cortex-search",
        { query: "example", path: "/documents", maxLines: 5 },
        user,
      ),
    ).toEqual([
      expect.stringContaining(
        "Use maxResults to limit the number of search matches",
      ),
    ]);
    expect(
      await modelTargetIssues(
        "cortex-search",
        { query: "example", scope: "workspace-only" },
        user,
      ),
    ).toEqual([
      expect.stringContaining(
        "Omit scope. Send the exact Cortex folder path in path",
      ),
    ]);
    expect(
      await modelTargetIssues(
        "cortex-search",
        { query: "example", path: "/documents", maxResults: 5 },
        user,
      ),
    ).toEqual([]);
  });

  it("tells a model the tool has no sort option", () => {
    const schema = z.object({ query: z.string().optional() });
    const validator = rawToolArgumentSchema(
      toolInputToJsonSchema(schema),
      schema,
    );
    expect(
      validator.safeParse({ query: "glm", sort: "price" }).error?.message,
    ).toContain("Omit sort. This tool has no sort option");
  });

  it("names an empty required string instead of a length rule", () => {
    // prod 2026-12-19 i_0nudgS: glm-5.3 sent cortex-edit { path: "", ... }.
    const schema = z.object({
      path: z.string().min(1),
      newContent: z.string().optional(),
    });
    const validator = rawToolArgumentSchema(
      toolInputToJsonSchema(schema),
      schema,
    );
    const message = validator.safeParse({ path: "", newContent: "x" }).error
      ?.message;
    expect(message).toContain("path is empty. Send the path itself");
    expect(message).not.toContain("Too small");
  });

  it("tells a model to omit a threadId the route fills in itself", () => {
    // prod 2026-12-19 zijjnLxH: qwen4 sent rename-thread { threadId, description }.
    const schema = z.object({
      title: z.string().optional(),
      description: z.string().optional(),
    });
    const validator = rawToolArgumentSchema(
      toolInputToJsonSchema(schema),
      schema,
    );
    expect(
      validator.safeParse({ threadId: "t-1", description: "Trip plans" }).error
        ?.message,
    ).toContain(
      "Omit threadId. This tool always renames the current conversation",
    );
  });

  it("explains how to correct an invented threadTitleChanged argument", () => {
    const schema = z.object({
      title: z.string().optional(),
      description: z.string().optional(),
      userRequested: z.boolean().optional(),
    });
    const validator = rawToolArgumentSchema(
      toolInputToJsonSchema(schema),
      schema,
    );
    const input = {
      title: "Trip plans",
      description: "Comparing overnight trains.",
    };
    expect(
      validator.safeParse({ ...input, threadTitleChanged: true }).error
        ?.message,
    ).toContain(
      "Omit threadTitleChanged. Use title and description to rename the conversation",
    );
    expect(validator.safeParse({ ...input, userRequested: true }).success).toBe(
      true,
    );
  });

  it("explains the single input object for a rename and endLoop", () => {
    const schema = z.object({
      title: z.string().optional(),
      description: z.string().optional(),
      userRequested: z.boolean().optional(),
    });
    const validator = rawToolArgumentSchema(
      toolInputToJsonSchema(schema),
      schema,
    );
    const input = {
      title: "Trip plans",
      withToolName: "another tool",
      input2: { description: "Comparing trains." },
      callbackMode: "endLoop",
    };
    const rejected = validator.safeParse(input);
    expect(rejected.success).toBe(false);
    expect(rejected.error?.issues[0]?.message).toContain(
      'put toolName: "rename-thread" and any callbackMode beside input',
    );
    expect(
      validator.safeParse({
        title: input.title,
        description: input.input2.description,
      }).success,
    ).toBe(true);
  });

  it("gives a brief-preview correction before dispatching an overlong thread rename", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const title = "Fixture title";
    const description = "x".repeat(1001);
    expect(
      await modelTargetIssues("rename-thread", { title, description }, user),
    ).toEqual([
      "input.description: Write a short thread preview of at most 1000 characters. Omit description if you are only changing the title.",
    ]);
    expect(await modelTargetIssues("rename-thread", { title }, user)).toEqual(
      [],
    );
    expect(
      await modelTargetIssues(
        "rename-thread",
        {
          title,
          description: description.slice(0, -1),
        },
        user,
      ),
    ).toEqual([]);
  });

  it("explains the folder field when a chat-list alias is not a known root", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const folderId = crypto.randomUUID();
    const issues = await modelTargetIssues(
      "agent-chat-threads",
      { folderId, limit: 10 },
      user,
    );
    expect(issues.join(" ")).toContain(
      "Use subFolderId for the exact ID of a saved folder",
    );
    expect(issues.join(" ")).not.toContain(folderId);
  });

  it("explains how to correct edit fields sent to a read tool", () => {
    const schema = z.object({
      path: z.string(),
      startLine: z.number().optional(),
      maxLines: z.number().optional(),
    });
    const validator = rawToolArgumentSchema(
      toolInputToJsonSchema(schema),
      schema,
    );
    const path = "/documents/notes/plan.md";
    expect(
      validator.safeParse({ path, find: "draft", replace: "final" }).error
        ?.message,
    ).toContain(
      "To replace text, call cortex-edit with path, find and replace.",
    );
    expect(
      validator.safeParse({ path, find: "draft", maxLines: 5 }).error?.message,
    ).toContain(
      "Omit find. To locate text, call cortex-search with query if that tool is available.",
    );
    expect(validator.safeParse({ path, maxLines: 5 }).success).toBe(true);
    expect(
      validator.safeParse({ path, startLine: 3, maxLines: 5 }).success,
    ).toBe(true);
  });

  it("points malformed video reference fields to the supported duration and frame roles", () => {
    const schema = z.object({
      prompt: z.string(),
      aspectRatio: z.string().optional(),
      duration: z.number().optional(),
      frameReferences: z.array(z.object({ url: z.string() })).optional(),
    });
    const validator = rawToolArgumentSchema(
      toolInputToJsonSchema(schema),
      schema,
    );
    const result = validator.safeParse({
      prompt: "Offline video fixture",
      durationSeconds: 4,
      firstFrame: "https://example.test/first.png",
      lastFrame: "https://example.test/last.png",
      inputMediaUrl: "https://example.test/reference.png",
      imageUrls: ["https://example.test/frame-a.png"],
    });
    expect(result.error?.message).toContain("Use duration in seconds");
    expect(result.error?.issues[0]?.message).toContain(
      "Put each media URL in frameReferences as { url, role }",
    );
    for (const role of ["first", "last", "reference"]) {
      expect(result.error?.issues[0]?.message).toContain(
        `frameReferences with role: "${role}"`,
      );
    }
    expect(
      validator.safeParse({
        prompt: "Offline video fixture",
        frameReferences: [{ url: "https://example.test/first.png" }],
        inputMediaUrl: "https://example.test/guide.png",
      }).error?.message,
    ).toContain(
      "Remove inputMediaUrl. Keep each intended asset and its role in frameReferences.",
    );
  });

  it("points a separate source video argument to one reference entry", () => {
    const schema = z.object({
      prompt: z.string(),
      duration: z.number().optional(),
      frameReferences: z
        .array(z.object({ url: z.string(), role: z.string() }))
        .optional(),
    });
    const validator = rawToolArgumentSchema(
      toolInputToJsonSchema(schema),
      schema,
    );
    const sourceVideoUrl = "https://example.test/clip.mp4";
    const input = {
      prompt: "Extend the clip",
      frameReferences: [{ url: sourceVideoUrl, role: "reference" }],
    };
    const invalid = validator.safeParse({ ...input, sourceVideoUrl });
    expect(invalid.error?.issues[0]?.message).toContain(
      'Put the source video in frameReferences with role: "reference" exactly once. Omit sourceVideoUrl.',
    );
    expect(validator.safeParse(input).success).toBe(true);
  });

  it("guides image generation callers to omit unknown maxLength", () => {
    const schema = z.object({
      prompt: z.string(),
      model: z.string().optional(),
      aspectRatio: z.string().optional(),
      inputMediaUrl: z.string().optional(),
    });
    const validator = rawToolArgumentSchema(
      toolInputToJsonSchema(schema),
      schema,
    );
    const input = {
      prompt: "A lantern in the rain",
      aspectRatio: "16:9",
    };
    const invalid = validator.safeParse({ ...input, maxLength: 2000 });
    expect(invalid.error?.issues[0]?.message).toContain(
      "Omit maxLength. Image generation takes prompt and optional model, aspectRatio, and inputMediaUrl",
    );
    const invalidAnnotation = validator.safeParse({
      ...input,
      aspectRatio_note: "Keep the composition centered",
    });
    expect(invalidAnnotation.error?.issues[0]?.message).toContain(
      "Put any additional instruction in a supported text field and omit aspectRatio_note",
    );
    const invalidOutputRatio = validator.safeParse({
      ...input,
      outputAspectRatio: "16:9",
    });
    expect(invalidOutputRatio.error?.issues[0]?.message).toContain(
      "Omit outputAspectRatio. Use aspectRatio to set the output shape; outputAspectRatio is returned in the result",
    );
    const invalidSecondRef = validator.safeParse({
      ...input,
      inputMediaUrl: "https://example.test/one.png",
      referenceMediaUrl: "https://example.test/two.png",
    });
    expect(invalidSecondRef.error?.issues[0]?.message).toContain(
      "Omit referenceMediaUrl. Image editing accepts only one reference image in inputMediaUrl",
    );
    const invalidAliasRef = validator.safeParse({
      ...input,
      referenceImageUrl: "https://example.test/one.png",
    });
    expect(invalidAliasRef.error?.issues[0]?.message).toContain(
      "Use inputMediaUrl with one image URL as a string",
    );
    expect(validator.safeParse(input).success).toBe(true);
  });

  it("guides models callers to use the declared filters (prod 93s-qzbQ2Q9Peqhe)", () => {
    const schema = z.object({
      query: z.string().optional(),
      modelType: z.enum(["text", "image", "video", "audio"]).optional(),
      contentLevel: z.enum(["mainstream", "open", "uncensored"]).optional(),
      intelligence: z.enum(["quick", "smart", "brilliant"]).optional(),
    });
    const validator = rawToolArgumentSchema(
      toolInputToJsonSchema(schema),
      schema,
    );
    const invalid = validator.safeParse({
      query: "uncensored",
      modelType: "text",
      pageSize: 60,
    });
    expect(invalid.error?.issues[0]?.message).toContain(
      "Omit pageSize. models returns a fixed number per page; set page for the next ones, or narrow with query, modelType, inputType, contentLevel, or intelligence",
    );
    const [wrappedIssue] = unknownToolFields(
      toolInputToJsonSchema(schema),
      { toolName: "models", category: "image", filter: "edit", modelType: "image" },
      "input",
    );
    expect(wrappedIssue).toContain("Put only model filters in models input");
    expect(wrappedIssue).toContain("query for search text");
    expect(wrappedIssue).toContain("put toolName beside input");
    expect(
      validator.safeParse({ query: "uncensored", modelType: "text" }).success,
    ).toBe(true);
  });

  it("checks nested objects and arrays while allowing free-form record keys", () => {
    const schema = toolInputToJsonSchema(
      z.object({
        entries: z.array(rename),
        labels: z.record(z.string(), z.string()),
      }),
    );
    expect(
      unknownToolFields(
        schema,
        { entries: [{ title: "OK", extra: true }], labels: { custom: "OK" } },
        "input",
      ),
    ).toEqual([
      "Unknown key 'extra' in input.entries[0]. Expected { title: string, description?: string }",
    ]);
    expect(
      unknownToolFields(
        schema,
        { entries: '[{"title":"OK","extra":true}]' },
        "input",
      ),
    ).toHaveLength(1);
  });

  it("retains a conflicting nested envelope for the model to correct", () => {
    const ambiguous = {
      input: {
        toolName: "rename-thread",
        input: { title: "Plans" },
        title: "Conflicting title",
      },
    };
    expect(normalizeExecuteToolArgs(ambiguous)).toEqual(ambiguous);
    expect(argumentsSchema.safeParse(ambiguous).success).toBe(false);
  });

  it("explains how to correct a self-target with incomplete serialized input", () => {
    const incomplete = {
      toolName: "execute-tool",
      input: '{"input":{"prompt":"private fixture',
    };
    expect(normalizeExecuteToolArgs(incomplete)).toEqual(incomplete);
    const result = argumentsSchema.safeParse(incomplete);
    expect(result.error?.message).toContain(
      "Send the actual target's exact name as toolName",
    );
    expect(result.error?.message).not.toContain("private fixture");
  });

  it("joins the explicit model and a single nested prompt for a local image call", () => {
    const request = {
      toolName: "generate_image",
      input: { model: ImageGenModelId.CHROMA, input: { prompt: "An orchard" } },
    };
    const repaired = {
      toolName: "generate_image",
      input: { model: ImageGenModelId.CHROMA, prompt: "An orchard" },
    };
    expect(normalizeExecuteToolArgs(request)).toEqual(repaired);
    const remote = { ...request, instanceId: "fixture-peer" };
    expect(normalizeExecuteToolArgs(remote)).toEqual(remote);
    const conflict = {
      ...request,
      input: { ...request.input, prompt: "A harbor" },
    };
    expect(normalizeExecuteToolArgs(conflict)).toEqual(conflict);
  });

  it("validates remote input against the receiver's AI fields while accepting a server-supplied threadId", async () => {
    const user: JWTPublicPayloadType = {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    };
    const input = {
      threadId: crypto.randomUUID(),
      title: "Plans",
      name: "Typo",
    };
    const issues = await modelTargetIssues(
      "rename-thread",
      input,
      user,
      "remote-dispatch",
    );
    expect(issues).toEqual([
      "Unknown key 'name' in input. Expected { title?: string, description?: string, userRequested?: boolean }",
    ]);
  });

  it("guides the model when input is duplicated as inputinput", () => {
    const schema = toolInputToJsonSchema(dispatch);
    const issues = unknownToolFields(
      schema,
      { toolName: "rename-thread", inputinput: { title: "Summary" } },
      "arguments",
    );
    expect(issues).toEqual([
      "Unknown key 'inputinput' in arguments. Expected { toolName: string, input?: object, callbackMode?: wait|detach|wakeUp|endLoop|approve }. Use 'input' (not 'inputinput') for the target tool's fields",
    ]);
  });

  it("explains how to replace a copied template or empty dispatcher call", () => {
    for (const payload of ['{"toolName": "...", "input": {...}}]}', {}]) {
      const result = argumentsSchema.safeParse(payload);
      expect(result.success).toBe(false);
      expect(result.error?.message).toContain(
        "requires both toolName (the exact target name from the catalog) and input",
      );
    }
  });

  it("asks the model for a skill ID before dispatching ai-run with a display name or path", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const prompt = "Offline fixture";
    const malformedIds = ["Custom skill display name", "/skills/example.md"];
    for (const skill of malformedIds) {
      const issues = await modelTargetIssues("ai-run", { prompt, skill }, user);
      expect(issues).toEqual([
        "Use the exact skill ID returned by skills, such as 'thea' or 'thea__uncensored'.",
      ]);
    }
    for (const input of [
      { prompt, skill: "thea__uncensored" },
      { prompt, skill: "devil'sAdvocate" },
      { prompt, skill: "gemini-4-carbon" },
      { prompt, skill: crypto.randomUUID() },
      { prompt, favoriteId: "thea-cheap", skill: malformedIds[0] },
    ]) {
      expect(await modelTargetIssues("ai-run", input, user)).toEqual([]);
    }
  });

  it("redacts secrets in open-ended data and in validation messages", () => {
    const raw = {
      toolName: "rename-thread",
      input: {
        name: "private text",
        headers: { authorization: "Bearer private" },
        apiKey: 1234,
      },
      callbackMode: "endLoop",
    };
    expect(toolArgsForLog(raw)).toEqual({
      toolName: "rename-thread",
      input: {
        name: "[redacted]",
        headers: { authorization: "[redacted]" },
        apiKey: "[redacted]",
      },
      callbackMode: "endLoop",
    });
    expect(safeToolIssues("name: rejected private text", raw)).toBe(
      "name: rejected [redacted]",
    );
  });

  it("keeps a text used as a field name out of the log (prod 7EKdNcoh)", () => {
    const story = "Anna opened the door.\n\nNobody was there. ".repeat(20);
    const raw = {
      toolName: "run_code",
      input: { code: "1 + 1", [story]: "2 + 2" },
    };
    const name = `[text as field name, ${story.length} chars]`;
    expect(toolArgsForLog(raw)).toEqual({
      toolName: "run_code",
      input: { code: "[redacted]", [name]: "[redacted]" },
    });
    expect(safeToolIssues(`input: Unknown key '${story}' in input.`, raw)).toBe(
      `input: Unknown key '${name}' in input.`,
    );
    expect(argumentKeyPaths(JSON.stringify(raw))).toEqual([
      "toolName",
      "input",
      "input.code",
      `input.${name}`,
    ]);
    expect(serializeLogRecord({ args: { [story]: 1 } })).toEqual({
      args: { [name]: 1 },
    });
  });

  it("refuses thread-media-list before dispatch in incognito chats (prod XHxLcEzE)", async () => {
    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserRole.CUSTOMER],
    };
    const incognitoContext = {
      locale: defaultLocale,
      platform: Platform.AI,
      user,
      logger: createEndpointLogger(false, defaultLocale),
      toolExecutionContext: {
        ...rootlessToolExecutionContext(),
        rootFolderId: DefaultFolderId.INCOGNITO,
        threadId: crypto.randomUUID(),
      },
    };
    const incognitoIssues = await modelTargetIssues(
      "thread-media-list",
      {},
      user,
      "model",
      incognitoContext,
    );
    expect(incognitoIssues).toHaveLength(1);
    expect(incognitoIssues[0]).toMatch(/incognito/i);

    const privateIssues = await modelTargetIssues(
      "thread-media-list",
      {},
      user,
      "model",
      {
        ...incognitoContext,
        toolExecutionContext: {
          ...incognitoContext.toolExecutionContext,
          rootFolderId: DefaultFolderId.PRIVATE,
        },
      },
    );
    expect(privateIssues).toEqual([]);
  });

  it("decodes a stringified object missing only its final closing brace (prod 8iUbp1fJMVnULXlb)", () => {
    const strictRunCode = {
      toolName: "run_code",
      input: '{"code": "import math\\nprint(math.pi, \'ok\')"',
    };
    expect(normalizeExecuteToolArgs(strictRunCode)).toEqual({
      toolName: "run_code",
      input: { code: "import math\nprint(math.pi, 'ok')" },
    });

    const looseRunCode = {
      toolName: "run_code",
      input: "{\"code\": \"import re\nprint(re.findall(r'\\d+', 'a1'))\"",
    };
    expect(normalizeExecuteToolArgs(looseRunCode)).toEqual({
      toolName: "run_code",
      input: { code: "import re\nprint(re.findall(r'\\d+', 'a1'))" },
    });

    // Truncated string or trailing escaped quote must NOT be repaired.
    const truncated = {
      toolName: "run_code",
      input: '{"code": "print(\'unfinished',
    };
    expect(normalizeExecuteToolArgs(truncated)).toEqual(truncated);

    const escapedQuote = {
      toolName: "run_code",
      input: '{"code": "x = \\"',
    };
    expect(normalizeExecuteToolArgs(escapedQuote)).toEqual(escapedQuote);
  });

  it("includes string length bounds in validation Expected summaries (prod DfQuFVYHP8LDLcd4)", () => {
    const schema = z.object({
      name: z.string().min(2).max(100),
      description: z.string().min(10).max(500),
    });
    const validator = rawToolArgumentSchema(
      toolInputToJsonSchema(schema),
      schema,
    );
    const result = validator.safeParse({
      name: "Helper",
      description: "x".repeat(501),
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const message = result.error.issues[0]?.message ?? "";
      expect(message).toContain("description: string (10–500 characters)");
      expect(message).toContain("name: string (2–100 characters)");
    }
  });

  it("keeps Cortex reads, edits and keyword searches distinct when fields are mixed", () => {
    const readSchema = toolInputToJsonSchema(
      z.object({
        path: z.string(),
        startLine: z.number().optional(),
        endLine: z.number().optional(),
        maxLines: z.number().optional(),
      }),
    );
    const searchSchema = toolInputToJsonSchema(
      z.object({
        path: z.string().optional(),
        query: z.string(),
        maxResults: z.number().optional(),
      }),
    );
    const path = "/documents/notes/plan.md";
    for (const scope of ["arguments", "input"]) {
      expect(
        unknownToolFields(
          readSchema,
          { path, startLine: 3, endLine: 5, newContent: "Fixture text" },
          scope,
        )[0],
      ).toContain("call cortex-edit with path, find and replace");
      expect(
        unknownToolFields(
          searchSchema,
          { path, startLine: 3, maxLines: 5 },
          scope,
        )[0],
      ).toContain("call cortex-read with path, startLine, and maxLines");
      expect(
        unknownToolFields(
          searchSchema,
          { path, query: "fixture keyword", maxLines: 5 },
          scope,
        )[0],
      ).toContain("Use maxResults to limit the number of search matches");
    }
  });

  it("guides cortex-read callers to omit maxLines instead of sending 0 (prod 3ve3X3yWmGZx6KkF)", () => {
    const schema = z.object({
      path: z.string(),
      startLine: z.coerce.number().int().min(1).optional(),
      maxLines: z.coerce.number().int().min(1).max(10000).optional(),
    });
    const validator = rawToolArgumentSchema(
      toolInputToJsonSchema(schema),
      schema,
    );
    const result = validator.safeParse({
      path: "/documents/notes/plan.md",
      maxLines: 0,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const message = result.error.issues[0]?.message ?? "";
      expect(message).toContain(
        "Omit maxLines to read the whole file, or set maxLines to at least 1.",
      );
    }
  });
});

describe("matchEnumKeyValues", () => {
  const properties = {
    provider: {
      type: "string" as const,
      enum: [
        "enums.provider.AUTO",
        "enums.provider.MOJEEK",
        "enums.provider.KAGI",
      ],
    },
    maxResults: { type: "number" as const },
  };

  it("maps an enum key's last segment, case ignored (prod n8uVLo2C)", () => {
    expect(
      matchEnumKeyValues(properties, { provider: "mojeek", maxResults: 8 }),
    ).toEqual({
      provider: "enums.provider.MOJEEK",
      maxResults: 8,
    });
  });

  it("leaves exact keys, unknown names and non-key enums alone", () => {
    const exact = { provider: "enums.provider.KAGI" };
    const unknown = { provider: "bing" };
    expect(matchEnumKeyValues(properties, exact)).toBe(exact);
    expect(matchEnumKeyValues(properties, unknown)).toBe(unknown);
    const plain = { mode: "fast" };
    expect(
      matchEnumKeyValues(
        { mode: { type: "string", enum: ["Fast", "slow"] } },
        plain,
      ),
    ).toBe(plain);
  });
});
