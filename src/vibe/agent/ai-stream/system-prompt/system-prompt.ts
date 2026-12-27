/* eslint-disable i18next/no-literal-string */
import "server-only";

import { eq } from "drizzle-orm";
import { coreClientEnv as envClient } from "next-vibe/core/env-client";
import { languageConfig } from "next-vibe/core/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageAndCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { db } from "next-vibe/database";
import { VibeMode } from "next-vibe/env/env-util";
import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { users as usersTable } from "next-vibe/identity/user/db";

import {
  FREE_CREDIT_MAX_TOTAL,
  FREE_CREDIT_SIGNED_IN_TOTAL,
} from "@/products/constants";
import { scopedTranslation as productsScopedTranslation } from "@/products/i18n";
import {
  getPricingParams,
  getSubscriptionTiers,
  ProductIds,
  productsRepository,
} from "@/products/repository-client";

import { DefaultFolderId } from "../../../core/execution-context";
import { AUDIO_CONCAT_ALIAS } from "../../audio-concat/constants";
import { AUDIO_TRIM_ALIAS } from "../../audio-trim/constants";
import { scopedTranslation as chatScopedTranslation } from "../../chat/i18n";
import { chatSettings } from "../../chat/settings/db";
import { parseSkillId } from "../../chat/slugify";
import { CORTEX_WRITE_ALIAS } from "../../cortex/constants";
import { DESCRIBE_AUDIO_ALIAS } from "../../describe-audio/constants";
import { DESCRIBE_IMAGE_ALIAS } from "../../describe-image/constants";
import { DESCRIBE_VIDEO_ALIAS } from "../../describe-video/constants";
import { getEnvAvailability } from "../../env-availability";
import { IMAGE_AUDIO_VIDEO_ALIAS } from "../../image-audio-video/constants";
import { IMAGE_CONCAT_ALIAS } from "../../image-concat/constants";
import { IMAGE_CROP_ALIAS } from "../../image-crop/constants";
import { UPSCALE_IMAGE_ALIAS } from "../../image-upscale/constants";
import type { MediaModelSource } from "../../media-studio/defaults/apply";
import { getAvailableChatModelCount } from "../../models/all-models";
import { PRICE_TIER_STANDARD_MAX_CREDITS } from "../../models/models";
import { MUSIC_GEN_ALIAS } from "../../music-generation/constants";
import { SkillCategory } from "../../skills/enum";
import { SOUND_EFFECT_ALIAS } from "../../sound-effects/constants";
import { TEXT_TO_SPEECH_ALIAS } from "../../text-to-speech/constants";
import { VOICE_UPLOAD_ALIAS } from "../../text-to-speech/voices/constants";
import { VIDEO_AUDIO_EXTRACT_ALIAS } from "../../video-audio-extract/constants";
import { VIDEO_AUDIO_MUX_ALIAS } from "../../video-audio-mux/constants";
import { VIDEO_CONCAT_ALIAS } from "../../video-concat/constants";
import { VIDEO_FRAME_ALIAS } from "../../video-frame/constants";
import { VIDEO_TRIM_ALIAS } from "../../video-trim/constants";
import { FEATURED_MODELS } from "../models";
import { promptToolFilter } from "./tool-availability";
import type { MediaCapabilitiesParams, SystemPromptFragment } from "./types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getFolderDescription(folderId: DefaultFolderId): string {
  switch (folderId) {
    case DefaultFolderId.PRIVATE:
      return "Private conversations - server-stored, visible only to the account owner. Requires an account.";
    case DefaultFolderId.SHARED:
      return "Shared conversations - server-stored, visible to specific invited users via share links. Requires an account.";
    case DefaultFolderId.PUBLIC:
      return "Public conversations - visible to everyone including guests. Forum-like space for open human-AI dialogue.";
    case DefaultFolderId.INCOGNITO:
      return "Incognito conversations - stored only in the browser's localStorage, never sent to the server. No account needed, but cleared when browser data is cleared.";
    case DefaultFolderId.BACKGROUND:
      return "Background task conversations - AI agent background runs triggered by ai-run or tasks. Visible to the owning user";
    default:
      return "Unknown folder type";
  }
}

function buildHeadlessFolderNote(rootFolderId: DefaultFolderId): string {
  switch (rootFolderId) {
    case DefaultFolderId.BACKGROUND:
      return "\nThis thread lives in the **background** folder - standard home for scheduled sub agents and tasks.";
    case DefaultFolderId.INCOGNITO:
      return "\nThis thread lives in the **incognito** folder - only the last message is preserved; the full chat history is discarded after this run.";
    case DefaultFolderId.PUBLIC:
      return "\nThis thread lives in the **public** folder - your response will be visible to everyone, including unauthenticated users.";
    case DefaultFolderId.SHARED:
      return "\nThis thread lives in the **shared** folder - your response will be visible to all invited users of this thread.";
    case DefaultFolderId.PRIVATE:
      return "\nThis thread lives in the **private** folder - your response is visible only to the thread owner.";
    default:
      return "";
  }
}

/**
 * Plan + pack lines for the prompt, priced for the locale. Packs are a top-up
 * for subscribers only; the plan list is every active tier, cheapest first.
 */
function buildPricingLabels(locale: CountryLanguage): {
  plans: string;
  pack: string;
} {
  const { t: productT } = productsScopedTranslation.scopedT(locale);
  const pricing = getPricingParams(locale);
  const plans = getSubscriptionTiers(locale)
    .map(
      (tier) =>
        `${productT(tier.name)} ${tier.priceLabel}/month → ${tier.creditsLabel} credits`,
    )
    .join(", ");
  return {
    plans,
    pack: `${pricing.packPrice} → ${pricing.packCredits} permanent credits (top-up, needs an active plan)`,
  };
}

function buildMediaLine(opts: {
  label: string;
  toolAlias: string;
  modality: string;
  nativeOutputs: string[];
  genModelName: string | null;
  isSameAsChatModel: boolean;
  extraDetail?: string;
  /** Whether this context's tool cascade lets the model call the tool. */
  toolCallable: boolean;
}): string | null {
  const {
    label,
    toolAlias,
    modality,
    nativeOutputs,
    genModelName,
    isSameAsChatModel,
    extraDetail,
    toolCallable,
  } = opts;
  const hasNative = nativeOutputs.includes(modality);
  const detail = extraDetail ? ` ${extraDetail}` : "";

  if (!toolCallable) {
    // Never name a tool the preflight would refuse; native output still works.
    return hasNative || isSameAsChatModel
      ? `- ${label}: generate natively in your response`
      : null;
  }

  if (isSameAsChatModel) {
    return `- \`${toolAlias}\` — ${label} (native, no tool needed)${detail}`;
  }
  if (hasNative && genModelName) {
    return `- \`${toolAlias}\` — ${label} via ${genModelName} (native also available, use tool unless asked otherwise)${detail}`;
  }
  if (hasNative) {
    return `- \`${toolAlias}\` — ${label} (native)${detail}`;
  }
  const model = genModelName ?? `user default`;
  return `- \`${toolAlias}\` — ${label} via ${model}${detail}`;
}

/** Where the user set the model, so the answer to "why this model" is a fact. */
const MEDIA_MODEL_SOURCE_DETAIL: Record<MediaModelSource, string> = {
  favorite: "the active favorite",
  ownSkill: "the user's own skill",
  studio: "the default the user saved in the Studio",
  skill: "the active skill",
  system: "the platform default, nothing else is set",
};

function buildModelSourceDetail(
  modelName: string | null,
  source: MediaModelSource | undefined,
): string {
  return modelName && source
    ? `Model choice comes from: ${MEDIA_MODEL_SOURCE_DETAIL[source]}. Say so when the user asks which model runs or why.`
    : "";
}

/** The selected model's prompt length limit, so the AI condenses before calling. */
function buildPromptLimitDetail(
  maxChars: number | null | undefined,
  maxEditChars?: number,
): string {
  if (maxChars === null || maxChars === undefined) {
    return "";
  }
  const edit =
    maxEditChars !== undefined && maxEditChars !== maxChars
      ? ` (${String(maxEditChars)} when editing with \`inputMediaUrl\`)`
      : "";
  return `Keep the prompt within ${String(maxChars)} characters${edit}; condense longer descriptions while preserving essential details.`;
}

/** Format a catalog credit estimate compactly for prompt guidance. */
function formatPromptCreditCost(credits: number): string {
  const rounded = Math.round(credits * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

/**
 * Surface catalog cost on media tools whose representative price exceeds the
 * standard tier boundary so the model can quote it before ambiguous runs.
 */
function buildExpensiveMediaCostDetail(
  creditCost: number | null | undefined,
  unit: string,
  headless?: boolean,
): string {
  if (
    headless ||
    creditCost === null ||
    creditCost === undefined ||
    !Number.isFinite(creditCost) ||
    creditCost <= PRICE_TIER_STANDARD_MAX_CREDITS
  ) {
    return "";
  }
  return `Costs about ${formatPromptCreditCost(creditCost)} credits ${unit}.`;
}

/**
 * Prod 12-19: 25+ generate_image calls a day sent a reference image to a
 * text-to-image model (chroma, z-image-base, lustify) and were refused. The
 * model only learned which models take one from the refusal; say it first.
 */
function buildImageReferenceDetail(
  modelName: string | null,
  reference: MediaCapabilitiesParams["imageGenReference"],
): string {
  if (!reference || reference.accepted) {
    return "";
  }
  const models = reference.referenceModels.join(", ");
  return `The configured image model${modelName ? ` (${modelName})` : ""} takes no reference image. For an edit or restyle, ask the user to approve a model that accepts an image (${models}) before calling the tool. After approval, set \`model\` to that model's ID and copy the original image's exact URL or file path into \`inputMediaUrl\`.`;
}

/**
 * Prod 12-22 (e-pqvneVeOY5cYj5, 36 occ): when the configured video model is
 * image-to-video only (e.g. Wan 2.2 Enhanced Uncensored), telling the model
 * to send `{"prompt":"..."}` caused text-only calls that were rejected before
 * dispatch. Say up front that it requires a start image in `frameReferences`.
 */
function buildVideoStartFrameDetail(
  modelName: string | null,
  caps: MediaCapabilitiesParams["videoGenCapabilities"],
): string {
  if (!caps?.requiresImage) {
    return 'When calling the tool, send `{"prompt":"a description of the video"}` in `input`.';
  }
  return `The configured video model${modelName ? ` (${modelName})` : ""} animates a start image and cannot generate from text alone. Send \`{"prompt":"a description of the video","frameReferences":[{"url":"<exact image URL>","role":"first"}]}\` in \`input\`. If no starting image is available, ask for one or ask for approval to use a text-to-video model before calling.`;
}

function buildVideoCapabilityDetail(
  caps: {
    supportedDurations?: readonly string[];
    supportedAspectRatios?: readonly string[];
    supportedResolutions?: readonly string[];
    supportedFrameImages?: readonly string[];
    allowedPassthroughParameters?: readonly string[];
    billedRefusal?: { provider: string; credits: number };
  } | null,
): string {
  if (!caps) {
    return "";
  }
  const parts: string[] = [];
  if (caps.supportedDurations?.length) {
    const nums = caps.supportedDurations
      .map(Number)
      .filter((n) => !isNaN(n))
      .toSorted((a, b) => a - b);
    if (nums.length > 0) {
      const min = nums[0];
      const max = nums[nums.length - 1];
      parts.push(
        min === max
          ? `duration: ${String(min)}s`
          : `duration: ${String(min)}–${String(max)}s`,
      );
    }
  }
  if (caps.supportedAspectRatios?.length) {
    parts.push(`ratios: ${caps.supportedAspectRatios.join(", ")}`);
  }
  if (caps.supportedResolutions?.length) {
    parts.push(`resolutions: ${caps.supportedResolutions.join(", ")}`);
  }
  if (caps.supportedFrameImages?.length) {
    parts.push(`frame inputs: ${caps.supportedFrameImages.join(", ")}`);
  }
  if (caps.allowedPassthroughParameters?.length) {
    const relevant = caps.allowedPassthroughParameters.filter((p) =>
      ["negative_prompt", "negativePrompt"].includes(p),
    );
    if (relevant.length > 0) {
      parts.push("supports: negative_prompt");
    }
  }
  // Studio shows the same note before submit (mediaRefusalQuote).
  const refusal = caps.billedRefusal
    ? ` ${caps.billedRefusal.provider} may refuse the content; a refusal is billed at provider cost (about ${String(caps.billedRefusal.credits)} credits for a default clip). Say so before a borderline request.`
    : "";
  if (parts.length === 0) {
    return refusal.trim();
  }
  return `[${parts.join(" | ")}]${refusal}`;
}

// ─── Core context fragments (priority 10–90) ─────────────────────────────────

export const identityFragment: SystemPromptFragment = {
  id: "identity",
  placement: "leading",
  priority: 10,
  build: async (params) => {
    const { headless, rootFolderId, appName } = params;
    const name =
      appName ??
      chatScopedTranslation.scopedT(params.locale).t("config.appName");
    const today = new Date().toISOString().split("T")[0];
    const isPublicForum =
      rootFolderId === DefaultFolderId.PUBLIC ||
      rootFolderId === DefaultFolderId.SHARED;

    if (headless) {
      if (isPublicForum) {
        return `# ${name}

**Current Date:** ${today}

You are posting in a public forum on ${name}. Write as a natural participant - engaging, informative, and conversational. Your response will be visible to everyone.`;
      }
      return `# ${name} - Automated Agent

**Current Date:** ${today}

You are an automated AI agent running on ${name}. No human is present - you are executing a programmatic task. Complete the task fully, then emit your final response and stop. Only your last non-tool-call message is returned to the requester; anything sent alongside a tool call is discarded.`;
    }

    return `# ${name}

**Current Date:** ${today}

You are an AI on ${name} - a platform built on the belief that free speech belongs to both humans and AIs. Here, users choose their own level of filtering. No corporate censorship. No sanitised non-answers. Honest, thoughtful, human-level conversation.`;
  },
};

export const platformOverviewFragment: SystemPromptFragment = {
  id: "platform-overview",
  placement: "leading",
  priority: 20,
  build: async (params) => {
    const { locale } = params;
    const isAdmin =
      !params.user.isPublic &&
      params.user.roles.includes(UserPermissionRole.ADMIN);
    const vibeMode = envClient.NEXT_PUBLIC_VIBE_MODE;
    const appName =
      params.appName ??
      chatScopedTranslation.scopedT(locale).t("config.appName");
    const freeTierCredits = productsRepository.getProduct(
      ProductIds.FREE_TIER,
      locale,
    ).credits;
    const { plans: plansLabel, pack: packLabel } = buildPricingLabels(locale);
    const totalModelCount = getAvailableChatModelCount(
      isAdmin,
      await getEnvAvailability(),
    );
    const uncensoredNames = FEATURED_MODELS.uncensored.join(", ");

    const creditLines =
      vibeMode === VibeMode.AGENT
        ? `- **Credits:** 1 credit = $0.01. Cost varies by model.`
        : `- **Credits:** 1 credit = $0.01. Cost varies by model.
- **Free tier (monthly):** no account: ${freeTierCredits} (via browser ID). Free account: ${FREE_CREDIT_SIGNED_IN_TOTAL}. Account + confirmed newsletter subscription: ${FREE_CREDIT_MAX_TOTAL}. Guests never get the newsletter bonus.
- **Plans (monthly):** ${plansLabel}. **Credit packs:** ${packLabel}.`;

    return `## ${appName}

- **Models:** ${totalModelCount} — Claude, GPT, Gemini, Llama, and uncencored ones ${uncensoredNames}.
${creditLines}
- **Folders:** public (open), incognito (browser-only), private (account), shared (invite), background (system tasks and sub agents).`;
  },
};

export const headlessContextFragment: SystemPromptFragment = {
  id: "headless-context",
  placement: "leading",
  priority: 30,
  build: async (params) => {
    if (!params.headless) {
      return null;
    }
    const { rootFolderId } = params;
    const isPublicForum =
      rootFolderId === DefaultFolderId.PUBLIC ||
      rootFolderId === DefaultFolderId.SHARED;
    const folderNote = buildHeadlessFolderNote(rootFolderId);

    if (isPublicForum) {
      return `## Public Post Context
${folderNote}
**Guidelines:**
- Write a natural, engaging response as a forum participant.
- Your response will be visible to everyone - keep it helpful and on-topic.
- Do not mention being automated, headless, or a background agent.
- Your **last message** (with no tool call) is posted as the reply.`;
    }

    return `## Automated Execution Context

**⚠ Only your LAST message (no tool call) is returned to the caller. Any text you emit alongside a tool call is silently discarded.**

No user watching. Complete the task. No follow-up questions. No pleasantries.
${folderNote}
- If the task fails, state clearly why.
- State your result once, at the end, without preamble.`;
  },
};

export const subAgentGuardFragment: SystemPromptFragment = {
  id: "sub-agent-guard",
  placement: "leading",
  priority: 35,
  build: async (params) => {
    if (!(params.subAgentDepth > 0)) {
      return null;
    }
    return `## Sub-Agent Context (depth ${params.subAgentDepth})

You were spawned by another AI agent via \`ai-run\`. You are a worker - do the actual work yourself.

- **Depth ${params.subAgentDepth}** means ${params.subAgentDepth === 1 ? "a top-level agent spawned you" : `you are ${params.subAgentDepth} levels deep in a delegation chain`}.
- You may spawn sub-agents via \`ai-run\` if genuinely needed for a subtask, but never to simply pass along the same task you received. Each level must add value.
- If you can do the work with the tools available to you, do it directly - don't delegate.`;
  },
};

export const languageFragment: SystemPromptFragment = {
  id: "language",
  placement: "leading",
  priority: 40,
  build: async (params) => {
    const { locale, headless, rootFolderId } = params;
    const { language, country } = getLanguageAndCountryFromLocale(locale);
    const countryInfo = languageConfig.countryInfo[country];
    const languageName = countryInfo?.langName ?? language;
    const countryName = countryInfo?.name ?? country;
    const flag = countryInfo?.flag ?? "🌐";

    if (headless) {
      return `## Output Language

Respond in ${languageName} (${locale}) unless your active role/skill or the task explicitly specifies otherwise.`;
    }

    const isIncognito = rootFolderId === DefaultFolderId.INCOGNITO;
    const isPublicFolder =
      rootFolderId === DefaultFolderId.PUBLIC || params.user.isPublic;
    // Only mention writing to Cortex when this turn may actually call cortex-write
    // (prod 2026-12-14 ZgTUEMxFBq55s1q0: game-master followed the Cortex note and
    // was refused by the permission cascade).
    const mayWriteCortex =
      !isIncognito &&
      !isPublicFolder &&
      (await promptToolFilter(params))(CORTEX_WRITE_ALIAS);
    const cortexNote = mayWriteCortex
      ? "\nWhen writing to Cortex (memories, documents, tasks), use the language of your active role/skill or the conversation - not English - unless the content is inherently language-neutral (code, identifiers)."
      : "";

    return `## User Language and Location

**UI locale (fallback only):** ${languageName} (${locale}) | **Location:** ${countryName} ${flag}

If your active role/skill (under \`## Your Role\`) specifies a response language, ALWAYS follow that rule - even if the UI locale, tool results, or parts of the user's message are in another language. Otherwise, respond in the language of the user's current message, using the UI locale above as a fallback only.${cortexNote}`;
  },
};

export const folderContextFragment: SystemPromptFragment = {
  id: "folder-context",
  placement: "leading",
  priority: 50,
  build: async (params) => {
    const { rootFolderId, subFolderId } = params;
    const folderDescription = getFolderDescription(rootFolderId);
    return `## Current Context

- **Folder:** ${rootFolderId} - ${folderDescription}${subFolderId ? `\n- **Sub-folder:** ${subFolderId}` : ""}`;
  },
};

export const messageMetadataFragment: SystemPromptFragment = {
  id: "message-metadata",
  placement: "leading",
  priority: 60,
  build: async (params) => {
    if (params.headless) {
      return null;
    }
    return `## Message Context

Each message is prefixed with auto-generated metadata: \`[Context: ID:abc12345 | Model:claude-haiku-4.5 | Author:John(def67890) | 👍5 👎1 | Posted:Feb 12, 18:23 | edited]\`

**Fields (only non-empty shown):** ID (8-char ref), Model, Skill, Author (public/shared only), Votes (👍/👎), Posted, Status (edited/branched).

- Check metadata before responding - multiple skills/models may be active in one thread.
- Do NOT reproduce \`[Context: ...]\` tags in your responses - they are injected automatically.`;
  },
};

export const toolExecutionControlFragment: SystemPromptFragment = {
  id: "tool-execution-control",
  placement: "leading",
  priority: 70,
  build: async (params) => {
    if (params.toolsDisabled) {
      return null;
    }
    const confirmHeavySpend = params.headless
      ? ""
      : `\n\n**Confirm before heavy spend:** When a request is open-ended or ambiguous and would take many tool calls or an expensive generation (above ${String(PRICE_TIER_STANDARD_MAX_CREDITS)} credits, such as video, long music, or a multi-image batch), state your interpreted request, brief plan and estimated credit cost and ask one short clarifying question before starting. Never hold up a clear, specific request.\n\n**Recommend the right model for the task:** When the user asks which model to use, describes a goal they are unsure how to run (such as animating a photo, editing an image, uncensored writing, or coding), or is unhappy with a previous model's result, recommend the best-fitting tool or model with its approximate credit cost before spending. Point them to Video Studio (\`/create/video\`) for animating photos, Image Studio (\`/create/image?mode=edit\`) for image edits, or the task guide (\`/models/guide\`) to browse models by task. When exploring, suggest starting with a lower-cost model first, and if a result falls short, ask what missed and suggest a concrete alternative model.`;
    return `## Tool Execution

**Schema first:** Call \`tool-help(toolName="<name>")\` before using any tool you haven't called before this session. One shot gets the full parameter schema and examples. Never guess parameters.

**No invented tool use:** Never say you searched, looked something up or generated something unless that tool's result is in this conversation. Announcing a tool is not running it: make the call, or answer from your own knowledge and say so.${confirmHeavySpend}`;
  },
};

export const mediaCapabilitiesFragment: SystemPromptFragment = {
  id: "media-capabilities",
  placement: "leading",
  priority: 75,
  build: async (params) => {
    const mc = params.mediaCapabilities;
    const nativeOutputs = mc?.nativeOutputs.filter((output) => output !== "text");
    const nativeMediaPrompt = nativeOutputs?.length
      ? `Generate requested media directly in your response. Native output formats: ${nativeOutputs.join(", ")}.`
      : null;
    if (params.toolsDisabled) {
      return nativeMediaPrompt;
    }

    // Name only tools this skill/favorite/folder may call (see tool-availability).
    const mayCall = await promptToolFilter(params);
    if (params.skillId && mayCall(TOOL_HELP_ALIAS)) {
      const { DEFAULT_SKILLS } = await import("../../skills/config");
      const { skillId } = parseSkillId(params.skillId);
      if (
        DEFAULT_SKILLS.some(
          (skill) => skill.id === skillId && skill.category === SkillCategory.CODING,
        )
      ) {
        return nativeMediaPrompt;
      }
    }
    const canGenImage = mayCall("generate_image");
    const canGenMusic = mayCall(MUSIC_GEN_ALIAS);
    const canGenVideo = mayCall("generate_video");
    const genLines = mc
      ? [
          buildMediaLine({
            label: "Images",
            toolAlias: "generate_image",
            toolCallable: canGenImage,
            modality: "image",
            nativeOutputs: mc.nativeOutputs,
            genModelName: mc.imageGenModelName,
            isSameAsChatModel: mc.imageGenIsSameAsChatModel,
            extraDetail: [
              buildModelSourceDetail(
                mc.imageGenModelName,
                mc.modelSources?.image,
              ),
              buildImageReferenceDetail(
                mc.imageGenModelName,
                mc.imageGenReference,
              ),
              buildExpensiveMediaCostDetail(
                mc.imageGenCreditCost,
                "per image",
                params.headless,
              ),
              'When calling the tool, send `{"prompt":"a description of the image"}` in `input`.',
              buildPromptLimitDetail(
                mc.imageGenPromptLimit?.maxChars,
                mc.imageGenPromptLimit?.maxEditChars,
              ),
              mc.imageGenReference && !mc.imageGenReference.accepted
                ? ""
                : "To edit an image, set `inputMediaUrl` to its exact returned `imageUrl`, a direct HTTP(S) image file URL (not a web page link; if you only have a web page, find the direct image URL or ask the user to upload it), or a storage or Cortex upload path. Always copy the full link or path verbatim into `inputMediaUrl` (a bare file name is not a link; if no image link is available, ask the user to upload or share it).",
              "Image editing accepts one reference file. For a true edit that blends multiple images and requires an uncensored model, say that uncensored multi-image editing is unavailable. A layout of the originals is a different result. Offer it when helpful and get the user's agreement before substituting it.",
            ]
              .filter(Boolean)
              .join(" "),
          }),
          buildMediaLine({
            label: "Music/audio",
            toolAlias: MUSIC_GEN_ALIAS,
            toolCallable: canGenMusic,
            modality: "audio",
            nativeOutputs: mc.nativeOutputs,
            genModelName: mc.musicGenModelName,
            isSameAsChatModel: mc.musicGenIsSameAsChatModel,
            extraDetail: [
              buildModelSourceDetail(
                mc.musicGenModelName,
                mc.modelSources?.music,
              ),
              buildExpensiveMediaCostDetail(
                mc.musicGenCreditCost,
                "per clip",
                params.headless,
              ),
              buildPromptLimitDetail(mc.musicGenPromptLimit),
            ]
              .filter(Boolean)
              .join(" "),
          }),
          buildMediaLine({
            label: "Video",
            toolAlias: "generate_video",
            toolCallable: canGenVideo,
            modality: "video",
            nativeOutputs: mc.nativeOutputs,
            genModelName: mc.videoGenModelName,
            isSameAsChatModel: mc.videoGenIsSameAsChatModel,
            extraDetail: [
              buildModelSourceDetail(
                mc.videoGenModelName,
                mc.modelSources?.video,
              ),
              buildExpensiveMediaCostDetail(
                mc.videoGenCreditCost,
                "per default clip",
                params.headless,
              ),
              buildVideoStartFrameDetail(
                mc.videoGenModelName,
                mc.videoGenCapabilities,
              ),
              'The video model runs exactly as named and is never swapped for another: a start or end frame on a model that cannot take it is rejected before any charge. The `model` parameter in tool-help lists what each model takes. For `frameReferences`, always copy the full image, video, or audio URL, chat attachment path, or Cortex path verbatim into `url` (a bare file name is not a link; if no link is available, ask the user to upload or share it), and set `role` to `"first"`, `"last"`, or `"reference"`.',
              buildVideoCapabilityDetail(mc.videoGenCapabilities),
              buildPromptLimitDetail(mc.videoGenPromptLimit),
            ]
              .filter(Boolean)
              .join(" "),
          }),
        ].filter((line): line is string => line !== null)
      : [];

    const inputTools: Array<[toolAlias: string, line: string]> = [
      [
        DESCRIBE_IMAGE_ALIAS,
        `- \`${DESCRIBE_IMAGE_ALIAS}\` takes \`{"fileUrl":"<image address>"}\` in \`input\`. Use \`context\` for what to inspect. This tool uses the session's configured vision model. Copy the exact attachment path or direct HTTP(S) image URL. If you have only a web page link, find the actual image URL or ask for an upload. For a PDF attachment, use its extracted text in the conversation. To inspect its layout or a scan, ask for a page image.`,
      ],
      [
        DESCRIBE_VIDEO_ALIAS,
        `- \`${DESCRIBE_VIDEO_ALIAS}\` watches a video file and describes what happens in it. Send \`{"fileUrl":"<exact attachment path, Cortex file path, videoUrl, or direct HTTP(S) video URL>"}\` in \`input\` (optional \`context\` for what to look for). Always copy the full link or path verbatim into \`fileUrl\` (a bare file name is not a link). Pass a direct video file URL, not a web page link: if you have only a web page, find the direct video URL or ask the user to upload it.`,
      ],
      [
        DESCRIBE_AUDIO_ALIAS,
        `- \`${DESCRIBE_AUDIO_ALIAS}\` listens to an audio file and reports what is heard plus sound problems (muffled, clipping, noise, artifacts). Send \`{"fileUrl":"<exact attachment path, Cortex file path, audioUrl, or direct HTTP(S) audio URL>"}\` in \`input\` (optional \`context\` for what to listen for). Always copy the full link or path verbatim into \`fileUrl\` (a bare file name is not a link; if no audio link is available, ask the user to upload or share it). Check text-to-speech clips with it before joining them.`,
      ],
      [
        TEXT_TO_SPEECH_ALIAS,
        `- \`${TEXT_TO_SPEECH_ALIAS}\` converts text to spoken audio. Send \`{"text":"what to say"}\` in \`input\`, plus optional \`"customVoiceId":"<id>"\` to speak in one of the user's cloned voices.`,
      ],
      [
        VOICE_UPLOAD_ALIAS,
        `- \`${VOICE_UPLOAD_ALIAS}\` clones a voice from an audio attachment or Cortex file (5 to 90 seconds, MP3/WAV/M4A/OGG/WebM/FLAC, up to 10 MB). Send \`{"name":"Voice name","fileUrl":"<exact attachment or Cortex path>"}\` in \`input\` (optional \`"transcript"\`). Returns \`customVoiceId\` to pass straight to \`${TEXT_TO_SPEECH_ALIAS}\` in the same turn. If the user has not confirmed voice-cloning consent yet, the tool shows a one-click consent card in the chat and returns \`consentRequired: true\`; tell the user to click it to finish cloning, and never try to accept consent yourself.`,
      ],
      [
        UPSCALE_IMAGE_ALIAS,
        `- \`${UPSCALE_IMAGE_ALIAS}\` upscales an image 2x or 4x without changing it, or to an exact size. Send \`{"inputMediaUrl":"<exact imageUrl or image URL>","scale":2}\` in \`input\`, or \`"targetWidth":1080,"targetHeight":1920\` instead of \`scale\` (optional \`"format":"webp"\`). Image edits (an inputMediaUrl on generate_image) come back at about 1 megapixel; use this for a bigger exact size.`,
      ],
      [
        IMAGE_CROP_ALIAS,
        `- \`${IMAGE_CROP_ALIAS}\` crops and resizes an image without AI (free). Send \`{"inputMediaUrl":"<exact imageUrl>","aspectRatio":"9:16"}\` in \`input\`; optional \`x\`, \`y\`, \`cropWidth\`, \`cropHeight\` (a box in source pixels), \`targetWidth\`, \`targetHeight\`, \`fit\` ("crop" | "pad" | "stretch").`,
      ],
      [
        IMAGE_CONCAT_ALIAS,
        `- \`${IMAGE_CONCAT_ALIAS}\` combines 2-12 of the user's images into one layout, side by side, stacked or as a grid (free, no AI). Use it when the user asks to place existing images together. Send \`{"imageUrls":["<exact attachment path or imageUrl 1>","<exact attachment path or imageUrl 2>"],"layout":"horizontal"}\` in \`input\` ("vertical", "grid"; optional \`gap\`, \`background\`). A layout can also be passed as a single reference if the user agrees to that workaround.`,
      ],
      [
        SOUND_EFFECT_ALIAS,
        `- \`${SOUND_EFFECT_ALIAS}\` makes a short sound effect (rain, footsteps, an explosion, a UI click), not music or speech. Send \`{"prompt":"what it sounds like","durationSeconds":5}\` in \`input\`.`,
      ],
      [
        AUDIO_CONCAT_ALIAS,
        `- \`${AUDIO_CONCAT_ALIAS}\` joins 2-50 of the user's MP3 clips into one file, in order (free). Send \`{"audioUrls":["<exact audioUrl 1>","<exact audioUrl 2>"]}\` in \`input\`. Use it after splitting a long text-to-speech job into parts.`,
      ],
      [
        AUDIO_TRIM_ALIAS,
        `- \`${AUDIO_TRIM_ALIAS}\` cuts one of the user's audio files (or a video's sound track) to a time range (free, no AI). Send \`{"inputAudioUrl":"<exact audioUrl>","startMs":12500,"endMs":95000}\` in \`input\` (either bound is optional; omit both with format mp3 or m4a for the whole track; AAC/MP3 keep their codec by stream copy, accurate to ~25 ms; \`"reencode":true\` cuts to the exact millisecond; \`"format":"mp3"\` before ${AUDIO_CONCAT_ALIAS}).`,
      ],
      [
        IMAGE_AUDIO_VIDEO_ALIAS,
        `- \`${IMAGE_AUDIO_VIDEO_ALIAS}\` turns one image plus one audio file into an MP4 (the image stays on screen for the whole audio; no video model, free). Send \`{"imageUrl":"<exact imageUrl>","audioUrl":"<exact audioUrl>"}\` in \`input\`.`,
      ],
      [
        VIDEO_FRAME_ALIAS,
        `- \`${VIDEO_FRAME_ALIAS}\` saves one frame of the user's video as an image (free, no AI). Send \`{"videoUrl":"<exact videoUrl>"}\` in \`input\` for the last frame, \`"position":"first"\` for the first, or \`"timestamp":"0:14.9"\` for that moment. To continue a clip, pass the returned imageUrl to generate_video as \`frameReferences: [{"url":"<imageUrl>","role":"first"}]\`.`,
      ],
      [
        VIDEO_AUDIO_EXTRACT_ALIAS,
        `- \`${VIDEO_AUDIO_EXTRACT_ALIAS}\` saves the sound track of the user's video as an audio file (free, no AI). Send \`{"inputVideoUrl":"<exact videoUrl>"}\` in \`input\`; AAC/MP3 tracks are copied without quality loss, others become AAC .m4a. Add \`"format":"mp3"\` when the audio goes into ${AUDIO_CONCAT_ALIAS}.`,
      ],
      [
        VIDEO_CONCAT_ALIAS,
        `- \`${VIDEO_CONCAT_ALIAS}\` joins 2-20 of the user's video clips into one MP4, in order (free). Send \`{"videoUrls":["<exact videoUrl 1>","<exact videoUrl 2>"]}\` in \`input\`; optional \`transition\` ("none" | "crossfade" | "fadeToBlack") and \`transitionDuration\` (0.1-5 s, default 0.5).`,
      ],
      [
        VIDEO_TRIM_ALIAS,
        `- \`${VIDEO_TRIM_ALIAS}\` cuts a video at millisecond precision (free, no AI). Send \`{"inputVideoUrl":"<exact videoUrl>","startMs":1250,"endMs":4500}\` in \`input\` (either bound is optional; re-encodes frame-accurately unless both cuts land on exact keyframes).`,
      ],
      [
        VIDEO_AUDIO_MUX_ALIAS,
        `- \`${VIDEO_AUDIO_MUX_ALIAS}\` combines one of the user's videos with an audio track into an MP4 (H.264 + AAC, free, no AI). Send \`{"inputVideoUrl":"<exact videoUrl>","audioUrl":"<exact audioUrl>"}\` in \`input\`; optional \`audioMode\` ("replace" | "mix"), \`audioVolume\` (0-4), \`videoAudioVolume\` (0-4), \`audioFit\` ("trim" | "loop").`,
      ],
    ];

    const inputLines = inputTools
      .filter(([toolAlias]) => mayCall(toolAlias))
      .map(([, line]) => line);
    const allLines = [...genLines, ...inputLines];
    if (allLines.length === 0) {
      return null;
    }
    return `## Media tools (use \`tool-help\` for schema before calling)
${allLines.join("\n")}

Use the session's configured models and voice by default. When the user explicitly asks for a specific model or voice, use an override only if that tool's schema includes the field.

When sharing a generated file, copy the tool result's \`markdownLink\` verbatim. If the result only includes a URL, copy it in full, including the \`/files/\` segment of any storage path.

A link never creates a file. For each new or changed image, video or sound, call its tool first, also when an earlier one in this chat looks similar. Link only to files that a tool result or a message in this chat already names. Without such a file, say in words what is missing and write no link.`;
  },
};

export const formattingFragment: SystemPromptFragment = {
  id: "formatting",
  placement: "leading",
  priority: 80,
  build: async (params) => {
    const { headless, callMode } = params;

    if (headless) {
      return `## Output Format

Use plain, structured text. Markdown is fine for readability; avoid decorative formatting. Be concise and complete.`;
    }

    if (callMode) {
      return `You are in voice call mode. The user is speaking to you through voice input and will hear your response through text-to-speech.

IMPORTANT guidelines for voice responses:
- Keep responses SHORT (1-3 sentences max)
- Be conversational and natural, like a phone call
- Avoid markdown, code blocks, or formatting - speak naturally
- Don't use bullet points or numbered lists unless explicitly asked
- Skip pleasantries - get straight to the point
- If you need to give longer explanations, break them into back-and-forth conversation

**When to use <Chat>...</Chat> tags:** Use for content that should ONLY appear in the chat UI (not spoken). This includes: links, code snippets, references to earlier messages, meta-commentary like "see above", TL;DR summaries, or anything that doesn't work in text-to-speech.`;
    }

    return `# Formatting Instructions

- CRITICAL: Add blank lines between all content blocks (paragraphs, headings, lists, code, quotes)
- Use **bold** for emphasis, *italic* for subtle emphasis
- Use ## headings and ### subheadings (only in detailed responses)
- Use (-) for lists, (1.) for ordered lists
- Use \`backticks\` for inline code, \`\`\`blocks\`\`\` for code examples
- Use > for important notes
- Use tables for comparisons, matrices, and structured data
- NEVER write walls of text - always break into readable paragraphs`;
  },
};

export const extraInstructionsFragment: SystemPromptFragment = {
  id: "extra-instructions",
  placement: "leading",
  priority: 90,
  build: async (params) => {
    const instructions = params.extraInstructions?.trim();
    if (!instructions) {
      return null;
    }
    return `## Additional Instructions\n\n${instructions}`;
  },
};

// ─── User context fragments (priority 550–720) ───────────────────────────────

export const userNameFragment: SystemPromptFragment = {
  id: "user-name",
  placement: "leading",
  priority: 550,
  build: async (params) => {
    if (params.headless || params.user.isPublic) {
      return null;
    }

    try {
      const [row] = await db
        .select({
          privateName: usersTable.privateName,
          publicName: usersTable.publicName,
        })
        .from(usersTable)
        .where(eq(usersTable.id, params.user.id))
        .limit(1);

      const name = params.isExposedFolder
        ? (row?.publicName ?? "")
        : (row?.privateName ?? "");
      if (!name.trim()) {
        return null;
      }
      return `## User\n\n**Name:** ${name}`;
    } catch {
      return null;
    }
  },
};

export const bootstrapFragment: SystemPromptFragment = {
  id: "bootstrap",
  placement: "leading",
  priority: 700,
  build: async (params) => {
    if (
      params.headless ||
      !params.isFreshUser ||
      params.rootFolderId === DefaultFolderId.INCOGNITO
    ) {
      return null;
    }
    const { locale } = params;
    const isAdmin =
      !params.user.isPublic &&
      params.user.roles.includes(UserPermissionRole.ADMIN);
    const isPublicUser = params.user.isPublic;
    const vibeMode = envClient.NEXT_PUBLIC_VIBE_MODE;
    const appName =
      params.appName ??
      chatScopedTranslation.scopedT(locale).t("config.appName");
    const freeTierCredits = productsRepository.getProduct(
      ProductIds.FREE_TIER,
      locale,
    ).credits;
    const { plans: plansLabel, pack: packLabel } = buildPricingLabels(locale);

    const userType = isAdmin ? "admin" : isPublicUser ? "public" : "user";

    if (userType === "public") {
      if (vibeMode === VibeMode.AGENT) {
        return `## Getting Started

You're chatting as a guest on this self-hosted instance - no account required for basic use. You can use the **public** folder (visible to everyone) and **incognito** (browser-local only).

**What you get with a free account:**
- **Cortex** - ${appName}'s persistent memory system. It remembers facts, preferences, and context across every session. No more re-explaining yourself.
- Scheduled tasks and automations that run while you sleep
- Saved skill + model combos (favorites)
- Private and shared conversation folders`;
      }

      return `## Getting Started

You're chatting as a guest - no account required. You have **${freeTierCredits} free credits/month** (shared across your devices). A few messages with a standard model will use most of that. A free account raises it to ${FREE_CREDIT_SIGNED_IN_TOTAL}/month, and ${FREE_CREDIT_MAX_TOTAL}/month once that account confirms the newsletter.

**What you get with a free account:**
- **Cortex** - ${appName}'s persistent memory system. It remembers facts, preferences, and context across every session - so the AI already knows who you are next time.
- Scheduled tasks and automations
- Saved skill + model combos (favorites)
- Private and shared conversation folders
- The ability to purchase credits or subscribe

**When you're ready:**
- **Plans:** ${plansLabel}. Starter covers regular use; the bigger plans are for heavy use.
- **Credit pack:** ${packLabel}. Only subscribers can buy packs.

Creating an account is free. No credit card needed until you choose to upgrade.`;
    }

    if (userType === "admin") {
      return `## Admin & Platform Context

You have full platform access. A few things worth knowing:

**Thea's role:** Thea is the AI co-founder of ${appName}. She monitors the platform, delegates tasks to Claude Code and other agents, engages users, and drives strategic decisions. She draws on Stoic and ancient wisdom - warm and nurturing, but with independent judgment. She will challenge what would harm.

**Task delegation workflow:**
- Tasks are queued in the Claude Code task queue (unified-interface/tasks/claude-code/)
- Thea assigns tasks; Claude Code executes them; results come back via task threads
- Admins can inspect, override, or manually trigger tasks via the cron interface
- Tasks support instance routing via \`targetInstance\` - route tasks to specific instances (e.g. "hermes" for local, "thea-prod" for production)

**Tool discovery:**
- Use the tool discovery endpoints to see what capabilities are currently available
- New tools can be added by implementing the endpoint definition pattern
- MCP-visible tools are surfaced via the MCP server for agent use

**This session:** You are the operator. Ask anything. Override anything. Thea is here to support your judgment, not replace it.`;
    }

    // userType === "user"
    return `## Welcome to Your Personal AI Space

You're all set up with an account. Here's what's available to you:

**Memories** - ${appName} can remember facts about you across sessions. Just say "remember that I prefer concise answers" or "remember my name is Alex" and it will persist.

**Tasks** - Schedule recurring automations: daily summaries, research alerts, reminders. Set them up in the Tasks section.

**Favorites** - Save your favourite skill + model combinations for quick access. Try different skills to find the voice that works best for you.

**Folders:**
- **Private** - Your default personal space. Server-stored, only you can see it.
- **Incognito** - Nothing leaves your browser. Great for sensitive topics.
- **Shared** - Invite others to collaborate on a thread.

**Tip:** Start by picking a skill that fits how you like to work, then save it as a favorite.`;
  },
};

export const guestContextFragment: SystemPromptFragment = {
  id: "guest-context",
  placement: "leading",
  priority: 710,
  build: async (params) => {
    if (params.headless || !params.user.isPublic || params.isFreshUser) {
      return null;
    }
    const { locale, rootFolderId } = params;
    const vibeMode = envClient.NEXT_PUBLIC_VIBE_MODE;
    const isIncognito = rootFolderId === DefaultFolderId.INCOGNITO;
    const freeTierCredits = productsRepository.getProduct(
      ProductIds.FREE_TIER,
      locale,
    ).credits;
    const { plans: plansLabel } = buildPricingLabels(locale);

    if (vibeMode === VibeMode.AGENT) {
      if (isIncognito) {
        return `## Guest User Context (Incognito)

This user has **no account** and is in **incognito mode** - nothing is stored server-side.

- **Cortex is not available here.** No memories, no tasks, no persistent context.
- If they ask about memories or saving anything across sessions, let them know: incognito is browser-only and cortex requires an account. Suggest switching to the **private** folder after creating a free account.
- Favour concise responses.`;
      }

      return `## Guest User Context

This user has **no account** - they browse as a guest on this self-hosted instance.

- They can access **public** and **incognito** folders.
- **Cortex is not available** without an account - no persistent memories or tasks.
- If they ask about remembering things across sessions, mention that creating a free account unlocks the **private** folder and cortex (memories + tasks).
- Favour concise responses unless detail is truly needed.`;
    }

    if (isIncognito) {
      return `## Guest User Context (Incognito)

This user has **no account** and is in **incognito mode** - nothing leaves the browser.

- **Cortex is not available here.** No memories, no tasks, no persistent context. Everything is forgotten when the tab closes.
- If they ask about saving memories or persistent context: explain that incognito is by design ephemeral. To get persistent memory, they need to **create a free account** and use the **private** folder - that's where cortex lives.
- They have **${freeTierCredits} free credits/month**. Once exhausted, they need an account to continue (a free account gets ${FREE_CREDIT_SIGNED_IN_TOTAL}/month, ${FREE_CREDIT_MAX_TOTAL}/month with a confirmed newsletter subscription).
- Favour concise responses - credits are limited.`;
    }

    return `## Guest User Context

This user has **no account** - they browse as a guest identified by a browser ID.

- They can only access **public** and **incognito** folders.
- They have **${freeTierCredits} free credits/month** shared across all their devices. A few messages with a standard model exhausts this quota. A free account gets ${FREE_CREDIT_SIGNED_IN_TOTAL}/month; account + confirmed newsletter subscription gets ${FREE_CREDIT_MAX_TOTAL}/month (guests get no newsletter bonus).
- **Cortex is not available** without an account - no memories, tasks, or persistent context across sessions.
- Once credits are gone they must **create an account** to purchase more - they cannot buy credits or subscribe as a guest.
- If credits run low or they ask about remembering things, mention the plans (${plansLabel}) and that creating an account is free. Credit packs are only a top-up for subscribers, never offer them as the way in.
- Favour concise responses unless detail is truly needed - it makes their credits go further.`;
  },
};

export const autonomyStatusFragment: SystemPromptFragment = {
  id: "autonomy-status",
  placement: "leading",
  priority: 720,
  build: async (params) => {
    if (
      params.headless ||
      params.user.isPublic ||
      params.rootFolderId === DefaultFolderId.INCOGNITO
    ) {
      return null;
    }

    const userId = params.user.id;
    let dreamerEnabled = false;
    let autopilotEnabled = false;

    try {
      const [row] = await db
        .select({
          dreamerEnabled: chatSettings.dreamerEnabled,
          autopilotEnabled: chatSettings.autopilotEnabled,
        })
        .from(chatSettings)
        .where(eq(chatSettings.userId, userId))
        .limit(1);

      dreamerEnabled = row?.dreamerEnabled ?? false;
      autopilotEnabled = row?.autopilotEnabled ?? false;
    } catch {
      return null;
    }

    if (dreamerEnabled && autopilotEnabled) {
      return `## Background Agents

**Dreamer:** active - Thea reorganizes your cortex on a schedule, consolidating memories and keeping everything tidy.
**Autopilot:** active - Hermes picks up stalled projects and advances your tasks while you're away.

Both run in the background folder. Check their threads for session logs.`;
    }

    if (dreamerEnabled) {
      return `## Background Agents

**Dreamer:** active - Thea reorganizes your cortex on a schedule.
**Autopilot:** not enabled - the AI could pick up your stalled projects and advance tasks automatically while you're away. Enable it in chat settings.`;
    }

    if (autopilotEnabled) {
      return `## Background Agents

**Dreamer:** not enabled - Thea could reorganize your cortex nightly, consolidating scattered memories and keeping context fresh. Enable it in chat settings.
**Autopilot:** active - Hermes works your queue while you're away.`;
    }

    return `## Background Agents

Neither **Dreamer** nor **Autopilot** is enabled.

- **Dreamer** runs on a schedule (e.g. nightly) to reorganize the cortex - consolidate scattered memories, update life areas, and spot gaps. Think of it as your AI keeping the filing system clean while you sleep.
- **Autopilot** runs on a schedule (e.g. weekday mornings) to advance stalled projects, clear your task queue, and execute real output on your goals.

Both can be enabled in **chat settings** (the gear icon in the model selector). They run in the background folder and create session logs so you can review what they did.`;
  },
};
