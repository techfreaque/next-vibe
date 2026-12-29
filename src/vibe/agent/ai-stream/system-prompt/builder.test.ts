import { describe, expect, it, mock, spyOn } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import * as envAvailability from "../../availability/env-availability";
import { PRICE_TIER_STANDARD_MAX_CREDITS } from "../../models/models";
import { NO_SKILL_ID } from "../../skills/constants";
import { ChatFavoritesRepository } from "../../skills/favorites/repository";
import { favoritesFragment } from "../../skills/favorites/system-prompt";
import { ChatModelId, getChatModelById } from "../models";
import {
  buildSystemPrompt,
  formatAbsoluteTimestamp,
  type SystemPromptParams,
  usesPlainHeadlessPrompt,
} from "./builder";
import type { SystemPromptServerParams } from "./types";

// Prompt rendering uses the model catalog without any remote inference connections.
void mock.module("next-vibe/remote-connection/inference-state", () => ({
  getInstanceInferenceState: async (): Promise<{
    hasSystem: boolean;
    forceSystem: boolean;
  }> => ({ hasSystem: false, forceSystem: false }),
  invalidateInstanceInferenceState: (): void => undefined,
}));

const params: SystemPromptParams = {
  toolExecutionContext: rootlessToolExecutionContext(),
  skillId: null,
  user: { isPublic: true, leadId: crypto.randomUUID(), roles: [] },
  logger: createEndpointLogger(false, defaultLocale),
  locale: defaultLocale,
  rootFolderId: DefaultFolderId.INCOGNITO,
  subFolderId: null,
  callMode: false,
  subAgentDepth: 0,
  threadId: crypto.randomUUID(),
  incognitoThreadTitle: "New Chat",
  mediaCapabilities: {
    nativeOutputs: ["text", "image"],
    imageGenModelName: "MAI Image 2.7",
    imageGenPromptLimit: { maxChars: 1500, maxEditChars: 32000 },
    musicGenModelName: null,
    videoGenModelName: null,
    imageGenIsSameAsChatModel: false,
    musicGenIsSameAsChatModel: false,
    videoGenIsSameAsChatModel: false,
    videoGenCapabilities: null,
  },
};

it("formats successive history timestamps in the current turn's timezone", () => {
  const winter = new Date("2026-11-29T03:00:00Z");
  const summer = new Date("2026-06-29T03:15:00Z");
  expect(formatAbsoluteTimestamp(winter, "Europe/Vienna", params.logger)).toBe(
    "Nov 29, 04:00",
  );
  expect(formatAbsoluteTimestamp(summer, "Europe/Vienna", params.logger)).toBe(
    "Jun 29, 05:15",
  );
  expect(formatAbsoluteTimestamp(winter, "UTC", params.logger)).toBe(
    "Nov 29, 03:00",
  );
});

describe("system prompt tool availability", () => {
  it("uses the conversational base for a plain headless Liberty turn", async () => {
    const liberty = getChatModelById(ChatModelId.FREEDOMGPT_LIBERTY);
    const plainHeadless = usesPlainHeadlessPrompt(liberty, NO_SKILL_ID);
    expect(plainHeadless).toBe(true);
    expect(usesPlainHeadlessPrompt(liberty, "explicit-skill")).toBe(false);

    const result = await buildSystemPrompt({
      ...params,
      headless: true,
      toolsDisabled: true,
      plainHeadless,
      extraInstructions: "Answer in one sentence.",
    });
    expect(result.systemPrompt).toContain("# Formatting Instructions");
    expect(result.systemPrompt).toContain("Answer in one sentence.");
    expect(result.systemPrompt).not.toContain("Automated Execution Context");
    expect(result.systemPrompt).not.toContain("tool-help");
    expect(result.systemPrompt.length).toBeLessThan(1500);
    expect(result.trailingSystemMessage).toBe("");

    const received = await buildSystemPrompt({
      ...params,
      headless: true,
      systemPromptOverride: result.systemPrompt,
    });
    expect(received).toEqual(result);
  });

  it("asks a tool-free image model for native output without advertising tools", async () => {
    const { systemPrompt, trailingSystemMessage } = await buildSystemPrompt({
      ...params,
      toolsDisabled: true,
    });

    expect(systemPrompt).toContain("Native output formats: image");
    expect(systemPrompt).not.toContain("generate_image");
    expect(systemPrompt).not.toContain("tool-help");
    expect(systemPrompt).not.toContain("## Web");
    expect(trailingSystemMessage).not.toContain("rename-thread");
  });

  it("names no tool to a signed-in run without tools", async () => {
    const { systemPrompt, trailingSystemMessage } = await buildSystemPrompt({
      ...params,
      user: {
        isPublic: false,
        id: crypto.randomUUID(),
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.CUSTOMER],
      },
      rootFolderId: DefaultFolderId.BACKGROUND,
      headless: true,
      excludeMemories: true,
      toolsDisabled: true,
    });
    const prompt = `${systemPrompt}\n${trailingSystemMessage ?? ""}`;
    expect(prompt).not.toMatch(/cortex-|contact-form|favorite-|execute-tool/);
    expect(prompt).not.toContain("## Cortex");
  });

  it("advertises configured tools and renaming when tools are available", async () => {
    const { systemPrompt, trailingSystemMessage } =
      await buildSystemPrompt(params);

    expect(systemPrompt).toContain("generate_image");
    expect(systemPrompt).toContain("tool-help");
    expect(systemPrompt).toContain("## Web");
    expect(systemPrompt).toContain('{"query":"search terms"}');
    expect(systemPrompt).toContain('{"url":"https://example.com/article"}');
    expect(systemPrompt).toContain(
      "Never call `fetch-url` without a `url`: to search the web, use `web-search` instead.",
    );
    expect(systemPrompt).toContain(
      "For a chat attachment, use the attachment in the conversation.",
    );
    expect(systemPrompt).toContain(
      "Write a prompt of at most 1500 characters (32000 when editing with `inputMediaUrl`).",
    );
    expect(systemPrompt).toContain("For edits, set `inputMediaUrl`");
    expect(systemPrompt).toContain("ask before substituting a layout");
    expect(systemPrompt).toContain("Arrange existing images side by side");
    expect(systemPrompt).toContain('{"prompt":"a description of the video"}');
    expect(systemPrompt).toContain(
      "Inspect an image using the configured vision model.",
    );
    expect(systemPrompt).toContain("Use `context` to focus the inspection");
    expect(systemPrompt).toContain("`text-to-speech`");
    expect(systemPrompt).toContain("Speak text using the configured voice");
    expect(systemPrompt).not.toContain("transcribe_audio");
    expect(trailingSystemMessage).toContain("rename-thread");
  });

  /** The keys of this machine must not decide what the prompt offers. */
  async function withImageProviders<T>(
    available: boolean,
    run: () => Promise<T>,
  ): Promise<T> {
    const real = await envAvailability.getEnvAvailability();
    const availability = spyOn(
      envAvailability,
      "getEnvAvailability",
    ).mockResolvedValue({
      ...real,
      openRouter: available,
      openAiImages: false,
      replicate: false,
      falAi: false,
      modelsLab: false,
      aimlApi: false,
      veniceAI: false,
      nanoGPT: false,
      openUncensored: false,
      uncensoredAI: false,
      freedomGPT: false,
      gabAI: false,
      unbottledSystem: false,
      unbottledForce: false,
      heldRoutes: undefined,
    });
    try {
      return await run();
    } finally {
      availability.mockRestore();
    }
  }

  it("promises no edit model where none is available", async () => {
    const { systemPrompt } = await withImageProviders(false, () =>
      buildSystemPrompt({
        ...params,
        mediaCapabilities: {
          nativeOutputs: ["text"],
          imageGenModelName: "Chroma",
          musicGenModelName: null,
          videoGenModelName: null,
          imageGenIsSameAsChatModel: false,
          musicGenIsSameAsChatModel: false,
          videoGenIsSameAsChatModel: false,
          videoGenCapabilities: null,
          imageGenReference: {
            accepted: false,
            referenceModels: ["flux-2-pro", "qwen-edit"],
          },
        },
      }),
    );
    expect(systemPrompt).toContain(
      "The configured image model (Chroma) takes no reference image. No image model available here can edit an existing picture",
    );
    expect(systemPrompt).not.toContain("A model that can edit");
    expect(systemPrompt).not.toContain("flux-2-pro");
  });

  it("says up front that the configured image model takes no reference image", async () => {
    // Prod 2026-12-19: 25+ generate_image calls a day sent a reference to
    // chroma / z-image-base and were refused; the refusal was the first time
    // the model heard which models take one.
    const media = {
      nativeOutputs: ["text"],
      imageGenModelName: "Chroma",
      imageGenCreditCost: 97,
      musicGenModelName: null,
      videoGenModelName: null,
      imageGenIsSameAsChatModel: false,
      musicGenIsSameAsChatModel: false,
      videoGenIsSameAsChatModel: false,
      videoGenCapabilities: null,
    };
    const { systemPrompt } = await withImageProviders(true, () =>
      buildSystemPrompt({
        ...params,
        mediaCapabilities: {
          ...media,
          imageGenReference: {
            accepted: false,
            referenceModels: ["flux-2-pro", "qwen-edit"],
          },
        },
      }),
    );
    expect(systemPrompt).toContain(
      "The configured image model (Chroma) takes no reference image",
    );
    expect(systemPrompt).toContain(
      "look up compatible image models and their prices",
    );
    expect(systemPrompt).toContain(
      "Ask the person to pick one before calling generate_image",
    );
    expect(systemPrompt).not.toContain("A model that can edit");
    expect(systemPrompt).not.toContain("97 credits per image");
    expect(systemPrompt.indexOf("takes no reference image")).toBeLessThan(
      systemPrompt.indexOf("ask before substituting a layout"),
    );
    // Never "To edit an image, set inputMediaUrl" next to that (pX4qwO0C).
    expect(systemPrompt).not.toContain("For edits, set `inputMediaUrl`");

    const { systemPrompt: accepting } = await buildSystemPrompt({
      ...params,
      mediaCapabilities: {
        ...media,
        imageGenReference: { accepted: true, referenceModels: ["flux-2-pro"] },
      },
    });
    expect(accepting).not.toContain("takes no reference image");
    expect(accepting).toContain("For edits, set `inputMediaUrl`");
  });

  it("says up front when the configured video model requires a start image", async () => {
    // Prod 2026-12-22 (e-pqvneVeOY5cYj5, 36 occ): Wan 2.2 Enhanced Uncensored
    // is image-to-video only; the media prompt told models to send only
    // {"prompt":"..."} and never mentioned that a start image is required.
    const media = {
      nativeOutputs: ["text"],
      imageGenModelName: null,
      musicGenModelName: null,
      videoGenModelName: "Wan 2.2 Enhanced Uncensored",
      imageGenIsSameAsChatModel: false,
      musicGenIsSameAsChatModel: false,
      videoGenIsSameAsChatModel: false,
    };
    const { systemPrompt: i2vPrompt } = await buildSystemPrompt({
      ...params,
      mediaCapabilities: {
        ...media,
        videoGenCapabilities: {
          requiresImage: true,
          supportedFrameImages: ["first_frame"],
        },
      },
    });
    expect(i2vPrompt).toContain(
      "The configured video model (Wan 2.2 Enhanced Uncensored) animates a start image and cannot generate from text alone.",
    );
    expect(i2vPrompt).toContain(
      '"frameReferences":[{"url":"<exact image URL>","role":"first"}]',
    );
    expect(i2vPrompt).not.toContain(
      'When calling the tool, send `{"prompt":"a description of the video"}` in `input`.',
    );

    const { systemPrompt: t2vPrompt } = await buildSystemPrompt({
      ...params,
      mediaCapabilities: {
        ...media,
        videoGenModelName: "Wan 2.2 Ultra",
        videoGenCapabilities: {
          requiresImage: false,
        },
      },
    });
    expect(t2vPrompt).toContain(
      'When calling the tool, send `{"prompt":"a description of the video"}` in `input`.',
    );
    expect(t2vPrompt).not.toContain(
      "animates a start image and cannot generate from text alone",
    );
  });

  it("says where the configured media model was chosen (T-38)", async () => {
    const modelSources = {
      image: "studio",
      music: "system",
      video: "ownSkill",
    } as const;
    const { systemPrompt } = await buildSystemPrompt({
      ...params,
      mediaCapabilities: {
        nativeOutputs: ["text"],
        imageGenModelName: "Chroma",
        musicGenModelName: null,
        videoGenModelName: "Veo 3.1",
        modelSources,
        imageGenIsSameAsChatModel: false,
        musicGenIsSameAsChatModel: false,
        videoGenIsSameAsChatModel: false,
        videoGenCapabilities: null,
      },
    });
    expect(systemPrompt).toContain(
      "Images via Chroma Model choice comes from: the default the user saved in the Studio.",
    );
    expect(systemPrompt).toContain(
      "Video via Veo 3.1 Model choice comes from: the user's own skill.",
    );
    // No model, no origin.
    expect(systemPrompt).not.toContain("nothing else is set");
  });

  it("names only tools the skill whitelist lets the model call", async () => {
    // Prod 2026-12-11: skills without describe_image followed the media and
    // web sections and were refused by the execute-tool permission cascade.
    const toolExecutionContext = rootlessToolExecutionContext();
    toolExecutionContext.availableToolsOverride = [
      { toolId: "web-search", requiresConfirmation: false },
    ];
    const { systemPrompt } = await buildSystemPrompt({
      ...params,
      toolExecutionContext,
    });

    expect(systemPrompt).toContain('{"query":"search terms"}');
    expect(systemPrompt).toContain(
      "For a chat attachment, use the attachment in the conversation.",
    );
    expect(systemPrompt).not.toContain("describe_image");
    expect(systemPrompt).not.toContain('{"url":"https://example.com/article"}');
    expect(systemPrompt).not.toContain("generate_image");
    expect(systemPrompt).not.toContain("generate_video");
    expect(systemPrompt).not.toContain("`text-to-speech`");
    expect(systemPrompt).toContain(
      "- Images: generate natively in your response",
    );
  });

  it("enforces a default skill's whitelist when skillId carries a variant suffix", async () => {
    // Prod 2026-12-14 (f6ryVxv0g1PM6PFg / IY1NwDjdfc4BuNwo / ZgTUEMxFBq55s1q0):
    // merged "slug__variant" ids missed DEFAULT_SKILLS lookup inside
    // resolveAgentContext, so promptToolFilter advertised describe_image,
    // concat_image and Cortex writes that execute-tool then refused.
    const uncensoredPrompt = await buildSystemPrompt({
      ...params,
      skillId: "uncensored-agent__kimi",
      toolExecutionContext: rootlessToolExecutionContext(),
    });
    expect(uncensoredPrompt.systemPrompt).toContain("generate_image");
    expect(uncensoredPrompt.systemPrompt).toContain("`models`");
    expect(uncensoredPrompt.systemPrompt).not.toContain(
      "discover more tools when a task needs something you do not have pinned",
    );
    expect(uncensoredPrompt.systemPrompt).not.toContain("describe_image");
    expect(uncensoredPrompt.systemPrompt).not.toContain("concat_image");
    expect(uncensoredPrompt.systemPrompt).not.toContain(
      "When writing to Cortex",
    );

    const gameMasterPrompt = await buildSystemPrompt({
      ...params,
      skillId: "game-master__kimi",
      toolExecutionContext: rootlessToolExecutionContext(),
    });
    expect(gameMasterPrompt.systemPrompt).toContain("generate_image");
    expect(gameMasterPrompt.systemPrompt).not.toContain("describe_image");
    expect(gameMasterPrompt.systemPrompt).not.toContain("concat_image");
    expect(gameMasterPrompt.systemPrompt).not.toContain(
      "When writing to Cortex",
    );
  });

  it("keeps unsupported dispatch modes out of the guest rename prompt", async () => {
    const { systemPrompt, trailingSystemMessage } =
      await buildSystemPrompt(params);

    expect(systemPrompt).not.toContain("callbackMode");
    expect(trailingSystemMessage).toContain("include only toolName and input");
    expect(trailingSystemMessage).not.toContain("endLoop");
  });

  it("only advertises favorite and skill actions the current turn can call", async () => {
    const toolExecutionContext = rootlessToolExecutionContext();
    toolExecutionContext.availableToolsOverride = [
      { toolId: "favorite-create", requiresConfirmation: false },
    ];
    const privateParams: SystemPromptServerParams = {
      ...params,
      user: {
        isPublic: false,
        id: crypto.randomUUID(),
        leadId: params.user.leadId,
        roles: [UserPermissionRole.CUSTOMER],
      },
      rootFolderId: DefaultFolderId.PRIVATE,
      callMode: false,
      isIncognito: false,
      isExposedFolder: false,
      toolExecutionContext,
    };
    const loadFavorites = spyOn(ChatFavoritesRepository, "loadFavoritesItems");
    try {
      loadFavorites.mockResolvedValue([
        {
          id: "writing",
          name: "Writing",
          skillId: "writer",
          characterName: "Writer",
          modelId: null,
          modelInfo: "Fast models",
          isActive: true,
          position: 0,
          useCount: 0,
          lastUsedAt: null,
        },
      ]);
      const summary = await favoritesFragment.build(privateParams);
      expect(summary).toContain("[writing] Writing");
      expect(summary).toContain("`favorite-create`");
      expect(summary).not.toContain("`favorites`");
      expect(summary).not.toContain("`skill-create`");

      loadFavorites.mockResolvedValue([]);
      const setup = await favoritesFragment.build(privateParams);
      expect(setup).toContain("`favorite-create`");
      expect(setup).not.toContain("`skills`");
      expect(setup).not.toContain("`skill-create`");

      const toolFree = await favoritesFragment.build({
        ...privateParams,
        toolsDisabled: true,
      });
      expect(toolFree).not.toContain("Quick setup");
      expect(toolFree).not.toContain("`favorite-create`");
    } finally {
      loadFavorites.mockRestore();
    }
  });

  it("keeps role checks and tool discovery when Uncensored Coder inherits tools", async () => {
    // Prod 2026-12-22 Ni1CVsKKvJJj_y9Y: promptToolFilter checked the skill
    // whitelist without endpoint allowedRoles, so webFragment advertised
    // run_code to guests on uncensored-coder and DeepSeek hit 403 insufficientRoles.
    const guestDefault = await buildSystemPrompt({
      ...params,
      skillId: null,
      toolExecutionContext: rootlessToolExecutionContext(),
    });
    expect(guestDefault.systemPrompt).not.toContain("`run_code`");
    expect(guestDefault.systemPrompt).toContain(
      "Making files (xlsx, docx, pdf, csv, charts) or running code needs a free account.",
    );

    const guestCoder = await buildSystemPrompt({
      ...params,
      skillId: "uncensored-coder__deepseek",
      toolExecutionContext: rootlessToolExecutionContext(),
    });
    expect(guestCoder.systemPrompt).not.toContain("`run_code`");
    expect(guestCoder.systemPrompt).toContain(
      "Making files (xlsx, docx, pdf, csv, charts) or running code needs a free account.",
    );

    const customerCoder = await buildSystemPrompt({
      ...params,
      skillId: "uncensored-coder__deepseek",
      user: {
        isPublic: false,
        id: crypto.randomUUID(),
        leadId: params.user.leadId,
        roles: [UserPermissionRole.CUSTOMER],
      },
      rootFolderId: DefaultFolderId.PRIVATE,
      toolExecutionContext: rootlessToolExecutionContext(),
    });
    expect(customerCoder.systemPrompt).not.toContain("## Media tools");
    expect(customerCoder.systemPrompt).toContain(
      "Native output formats: image",
    );
    expect(customerCoder.systemPrompt).toContain("`tool-help`");
    const { ExecuteToolGuards } =
      await import("next-vibe/execute-tool/repository/guards");
    const customer = {
      isPublic: false as const,
      id: crypto.randomUUID(),
      leadId: params.user.leadId,
      roles: [UserPermissionRole.CUSTOMER],
    };
    const toolPermissions = (
      skillId: string,
    ): ReturnType<typeof ExecuteToolGuards.resolveToolPermissions> =>
      ExecuteToolGuards.resolveToolPermissions({
        skillId,
        favoriteId: undefined,
        logger: params.logger,
        user: customer,
        rootFolderId: DefaultFolderId.PRIVATE,
        applyAiPreferences: false,
      });
    const [coderTools, uncensoredCoderTools] = await Promise.all([
      toolPermissions("coder"),
      toolPermissions("uncensored-coder__deepseek"),
    ]);
    expect(uncensoredCoderTools.availableTools).toEqual(
      coderTools.availableTools,
    );
    expect(
      ExecuteToolGuards.checkToolPermission(
        "describe_image",
        uncensoredCoderTools,
      ),
    ).toBeNull();
    expect(customerCoder.systemPrompt).toContain("`run_code`");
    expect(customerCoder.systemPrompt).not.toContain(
      "Making files (xlsx, docx, pdf, csv, charts) or running code needs a free account.",
    );
    expect(customerCoder.systemPrompt).toContain(
      "For a file stored in this chat, pass its /api/ link exactly as shown, without adding a domain",
    );
    expect(customerCoder.systemPrompt).toContain(
      "GET only: it reads public web pages or files and does not accept `method`, `headers`, or `body`.",
    );
  });

  it("keeps concise media guidance and one shared rule for file references", async () => {
    const { systemPrompt } = await buildSystemPrompt(params);
    const media = systemPrompt
      .split("## Media tools")[1]
      ?.split("# Formatting Instructions")[0];
    expect(media).toBeDefined();
    expect(media?.length).toBeLessThan(3_500);
    expect(media).toContain(
      'use a name from the list "Files in this chat"',
    );
    expect(media).toContain("Check supported `frameReferences` roles");
    for (const alias of [
      "describe_audio",
      "describe_video",
      "generate_image",
      "generate_video",
    ]) {
      expect(
        media
          ?.split("\n")
          .filter((line) => line.startsWith("- `" + alias + "`")),
      ).toHaveLength(1);
    }
    expect(media).toContain("Share its `markdownLink` verbatim");
    const output = systemPrompt.split("# Formatting Instructions")[1];
    expect(output).toContain("Keep the original file ID, thread or storage namespace");
    expect(output).toContain("returned no file, say so and leave out the link");
  });

  it("guides interactive turns to confirm ambiguous expensive generations using catalog prices and omits it when headless", async () => {
    const expensiveVideoCost = PRICE_TIER_STANDARD_MAX_CREDITS + 41;
    const expensiveMusicCost = PRICE_TIER_STANDARD_MAX_CREDITS + 12.5;
    const cheapImageCost = PRICE_TIER_STANDARD_MAX_CREDITS;
    const media = {
      nativeOutputs: ["text"],
      imageGenModelName: "Budget Image",
      imageGenCreditCost: cheapImageCost,
      musicGenModelName: "Pro Music",
      musicGenCreditCost: expensiveMusicCost,
      videoGenModelName: "Pro Video",
      videoGenCreditCost: expensiveVideoCost,
      imageGenIsSameAsChatModel: false,
      musicGenIsSameAsChatModel: false,
      videoGenIsSameAsChatModel: false,
      videoGenCapabilities: null,
    };

    const { systemPrompt } = await buildSystemPrompt({
      ...params,
      mediaCapabilities: media,
    });

    expect(systemPrompt).toContain("**Confirm before heavy spend:**");
    expect(systemPrompt).toContain("**Do it in chat:**");
    expect(systemPrompt).toContain("attach the photo and say what to change");
    expect(systemPrompt).not.toContain("/create/");
    expect(systemPrompt).not.toContain("/models/guide");
    expect(systemPrompt).toContain(
      `above ${String(PRICE_TIER_STANDARD_MAX_CREDITS)} credits`,
    );
    expect(systemPrompt).toContain("Proceed with clear requests.");
    expect(systemPrompt).toContain(
      `Costs about ${String(expensiveVideoCost)} credits per default clip.`,
    );
    expect(systemPrompt).toContain(
      `Costs about ${expensiveMusicCost.toFixed(1)} credits per clip.`,
    );
    expect(systemPrompt).toContain(
      `Costs about ${String(cheapImageCost)} credits per image.`,
    );
    expect(systemPrompt).toContain(
      "give a brief plan and credit estimate and ask one question",
    );

    const { systemPrompt: headlessPrompt } = await buildSystemPrompt({
      ...params,
      headless: true,
      mediaCapabilities: media,
    });
    expect(headlessPrompt).not.toContain("**Confirm before heavy spend:**");
    expect(headlessPrompt).not.toContain("**Do it in chat:**");
    expect(headlessPrompt).not.toContain("Costs about");
    expect(headlessPrompt).not.toContain("approximate credit cost");
  });
});

describe("skill language precedence (T-208)", () => {
  it("defers platform language rules and trailing English context to the active skill", async () => {
    const { SkillsRepository } = await import("../../skills/repository");
    const baseSkill = await SkillsRepository.getSkillById(
      { id: "writer" },
      params.user,
      params.logger,
      "en-GLOBAL",
    );
    expect(baseSkill.success).toBe(true);
    if (!baseSkill.success) {
      return;
    }
    const getSkillById = spyOn(SkillsRepository, "getSkillById");
    try {
      getSkillById.mockResolvedValue({
        ...baseSkill,
        data: {
          ...baseSkill.data,
          systemPrompt: "Du bist Mia. Antworte IMMER auf Deutsch.",
        },
      });

      const { systemPrompt, trailingSystemMessage } = await buildSystemPrompt({
        ...params,
        locale: "en-GLOBAL",
        skillId: "custom-mia",
        toolExecutionContext: rootlessToolExecutionContext(),
      });

      expect(systemPrompt).toContain(
        "If your active role/skill (under `## Your Role`) specifies a response language, ALWAYS follow that rule",
      );
      expect(systemPrompt).toContain("**UI locale (fallback only):**");
      expect(systemPrompt).toContain(
        "Follow the persona, language, and style instructions below as your primary rules.",
      );
      expect(systemPrompt).toContain(
        "Du bist Mia. Antworte IMMER auf Deutsch.",
      );
      expect(trailingSystemMessage).toContain(
        "this system block is written in English for internal reference only; keep responding in the language and persona required by your active role/skill and the conversation.",
      );
    } finally {
      getSkillById.mockRestore();
    }
  });

  it("defers headless output language to the active skill or task", async () => {
    const { systemPrompt } = await buildSystemPrompt({
      ...params,
      locale: "en-GLOBAL",
      headless: true,
      toolExecutionContext: rootlessToolExecutionContext(),
    });

    expect(systemPrompt).toContain(
      "Respond in English (en-GLOBAL) unless your active role/skill or the task explicitly specifies otherwise.",
    );
  });

  it("instructs history compaction to preserve the conversation language", async () => {
    const { buildCompactingInstructions } =
      await import("../repository/compacting/core");
    const instructions = buildCompactingInstructions();
    expect(instructions).toContain(
      "Write the summary in the same language as the conversation",
    );
  });
});
