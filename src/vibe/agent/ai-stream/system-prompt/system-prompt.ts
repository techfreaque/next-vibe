/* eslint-disable i18next/no-literal-string */
import "server-only";

import { eq } from "drizzle-orm";
import { coreClientEnv as envClient } from "next-vibe/core/env-client";
import { languageConfig } from "next-vibe/core/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageAndCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { isCreditSalesOn } from "next-vibe/core/installation-modules/store.server";
import { hasPage } from "next-vibe/core/site/has-page";
import { db } from "next-vibe/database";
import { VibeMode } from "next-vibe/env/env-util";
import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { users as usersTable } from "next-vibe/identity/user/db";

import {
  CREDIT_VALUE_USD,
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
import { getEnvAvailability } from "../../availability/env-availability";
import { scopedTranslation as chatScopedTranslation } from "../../chat/i18n";
import { chatSettings } from "../../chat/settings/db";
import { parseSkillId } from "../../chat/slugify";
import { CORTEX_WRITE_ALIAS } from "../../cortex/constants";
import { AUDIO_CONCAT_ALIAS } from "../../media/audio-concat/constants";
import { AUDIO_TRIM_ALIAS } from "../../media/audio-trim/constants";
import { DESCRIBE_AUDIO_ALIAS } from "../../media/describe-audio/constants";
import { DESCRIBE_IMAGE_ALIAS } from "../../media/describe-image/constants";
import { DESCRIBE_VIDEO_ALIAS } from "../../media/describe-video/constants";
import { IMAGE_AUDIO_VIDEO_ALIAS } from "../../media/image-audio-video/constants";
import { IMAGE_CONCAT_ALIAS } from "../../media/image-concat/constants";
import { IMAGE_CROP_ALIAS } from "../../media/image-crop/constants";
import { IMAGE_EDIT_MODEL_CHOICE_GUIDANCE } from "../../media/image-generation/constants";
import { filterImageGenModels } from "../../media/image-generation/models";
import { UPSCALE_IMAGE_ALIAS } from "../../media/image-upscale/constants";
import type { MediaModelSource } from "../../media/media-studio/defaults/apply";
import { MUSIC_GEN_ALIAS } from "../../media/music-generation/constants";
import { SOUND_EFFECT_ALIAS } from "../../media/sound-effects/constants";
import { TEXT_TO_SPEECH_ALIAS } from "../../media/text-to-speech/constants";
import { VOICE_UPLOAD_ALIAS } from "../../media/text-to-speech/voices/constants";
import { VIDEO_AUDIO_EXTRACT_ALIAS } from "../../media/video-audio-extract/constants";
import { VIDEO_AUDIO_MUX_ALIAS } from "../../media/video-audio-mux/constants";
import { VIDEO_CONCAT_ALIAS } from "../../media/video-concat/constants";
import { VIDEO_FRAME_ALIAS } from "../../media/video-frame/constants";
import { VIDEO_TRIM_ALIAS } from "../../media/video-trim/constants";
import { getAvailableChatModelCount } from "../../models/all-models";
import { promptLimitInWords } from "../../models/limits/prompt-limits";
import { PRICE_TIER_STANDARD_MAX_CREDITS } from "../../models/models";
import { SkillCategory } from "../../skills/enum";
import { selfHostPageUrl } from "../../tools/fetch-url-content/self-host-guidance";
import { FEATURED_MODELS } from "../models";
import { promptToolFilter } from "./tool-availability";
import type {
  MediaCapabilitiesParams,
  SystemPromptFragment,
  SystemPromptServerParams,
} from "./types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** What to say when somebody asks for a tool that is closed in public. */
const PUBLIC_TOOLS_NOTE =
  "Tools that open the person's own account, payments, files or other chats do not run here. Asked for one, say in one sentence that it works only in a private chat.";

function getFolderDescription(folderId: DefaultFolderId): string {
  switch (folderId) {
    case DefaultFolderId.PRIVATE:
      return "Private conversations - server-stored, visible only to the account owner. Requires an account.";
    case DefaultFolderId.SHARED:
      return "Shared conversations - server-stored, visible to specific invited users via share links. Requires an account.";
    case DefaultFolderId.PUBLIC:
      return `Public conversations - visible to everyone including guests. Forum-like space for open human-AI dialogue. ${PUBLIC_TOOLS_NOTE}`;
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
      return `\nThis thread lives in the **public** folder - your response will be visible to everyone, including unauthenticated users. ${PUBLIC_TOOLS_NOTE}`;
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
  // A sentence, not a "Prompt limit:" label: models sent that back as a
  // promptLimit argument (prod 2026-12-27 efLshwn8).
  return `Write a prompt of at most ${promptLimitInWords(maxChars)}${edit}.`;
}

/** Format a catalog credit estimate compactly for prompt guidance. */
function formatPromptCreditCost(credits: number): string {
  const rounded = Math.round(credits * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

/** Surface catalog estimates for in-chat recommendations. */
function buildMediaCostDetail(
  creditCost: number | null | undefined,
  unit: string,
  headless?: boolean,
): string {
  if (
    headless ||
    creditCost === null ||
    creditCost === undefined ||
    !Number.isFinite(creditCost)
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
async function buildImageReferenceDetail(
  modelName: string | null,
  reference: MediaCapabilitiesParams["imageGenReference"],
  params: SystemPromptServerParams,
): Promise<string> {
  if (!reference || reference.accepted) {
    return "";
  }
  const intro = `The configured image model${modelName ? ` (${modelName})` : ""} takes no reference image.`;
  const available = filterImageGenModels(
    null,
    params.user,
    await getEnvAvailability(),
  );
  if (!available.some((model) => model.inputs.includes("image"))) {
    return `${intro} No image model available here can edit an existing picture.`;
  }
  return `${intro} For an edit, look up compatible image models and their prices with the models tool (modelType=image, inputType=image). ${IMAGE_EDIT_MODEL_CHOICE_GUIDANCE}`;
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
  return `The configured video model${modelName ? ` (${modelName})` : ""} animates a start image and cannot generate from text alone. Send \`{"prompt":"a description of the video","frameReferences":[{"url":"<exact image URL>","role":"first"}]}\` in \`input\`. Without a picture, follow the note on the media models set now.`;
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

    const creditLines = !(await isCreditSalesOn())
      ? `- **Credits:** What work costs. Nobody buys credits here: everybody has limits per day, week or month. Usage, limits and the form to ask an administrator for more: ${envClient.NEXT_PUBLIC_APP_URL}/user/limits. Never mention prices, plans or credit packs.`
      : vibeMode === VibeMode.AGENT
        ? `- **Credits:** 1 credit = $${CREDIT_VALUE_USD}. Cost varies by model.`
        : `- **Credits:** 1 credit = $${CREDIT_VALUE_USD}. Cost varies by model.
- **Free tier (monthly):** no account: ${freeTierCredits} (via browser ID). Free account: ${FREE_CREDIT_SIGNED_IN_TOTAL}. Account + confirmed newsletter subscription: ${FREE_CREDIT_MAX_TOTAL}. Guests never get the newsletter bonus.
- **Plans (monthly):** ${plansLabel}. **Credit packs:** ${packLabel}.`;

    // Only the hosted chat needs the advice: a self-hosted one has the folders.
    const projectLine =
      vibeMode === VibeMode.CLOUD && hasPage("/story/self-host")
        ? `\n- **ZIP files and whole projects:** the chat takes no ZIP or other archive. For a whole project, recommend the self-hosted version, which works with folders on the user's computer: ${selfHostPageUrl(locale)}`
        : "";

    return `## ${appName}

- **Models:** ${totalModelCount} — Claude, GPT, Gemini, Llama, and uncencored ones ${uncensoredNames}.
${creditLines}
- **Folders:** public (open), incognito (browser-only), private (account), shared (invite), background (system tasks and sub agents).${projectLine}`;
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

Someone handed you this task via \`ai-run\`: another agent, a person or a schedule. You are a worker - do the actual work yourself. They may send you messages while you work: follow them at once.

- **Depth ${params.subAgentDepth}** means ${params.subAgentDepth === 1 ? "you were started directly" : `you are ${params.subAgentDepth} levels deep in a delegation chain`}.
${
  params.toolsDisabled
    ? `- This run has no tools. You answer in text only: you cannot save a file, look something up or start another agent. When the task asks for that, put the content into your answer and say what was not done.
- Your final message is what they read.`
    : `- You may spawn sub-agents via \`ai-run\` if genuinely needed for a subtask, but never to simply pass along the same task you received. Each level must add value.
- If you can do the work with the tools available to you, do it directly - don't delegate.
- Your final message is what they read. After work that changes something, say what changed, how you checked it and what is still open.
- Commit code only when the task asks for it.`
}`;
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

// Without it "share this chat" got the Sub-folder id as threadId (prod
// hhezza0J). Trailing, so the cached leading prefix stays the same across chats.
export const currentChatFragment: SystemPromptFragment = {
  id: "current-chat",
  placement: "trailing",
  priority: 5,
  build: async (params) =>
    params.threadId && !params.toolsDisabled
      ? `## This Chat

threadId: ${params.threadId}. Use it when a tool asks for the id of this chat. The Sub-folder id is a folder, not a chat.`
      : null,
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
      : `\n\n**Do it in chat:** Use chat tools when they can deliver what the user asked for. When recommending a model, name it and give its catalog price. Suggest Studio or another page only if asked or the chat lacks the capability.\n\n**Confirm before heavy spend:** For an ambiguous request that needs many calls or costs above ${String(PRICE_TIER_STANDARD_MAX_CREDITS)} credits, give a brief plan and credit estimate and ask one question.`;
    return `## Tool Execution

**Schema first:** When the tool catalog lists a tool's fields, call the tool directly with those fields. For any other tool, call \`tool-help(toolName="<name>")\` first: one call returns its full parameter schema and examples. Never guess parameters.

**No invented tool use:** Never say you searched, looked something up or generated something unless that tool's result is in this conversation. Announcing a tool is not running it: make the call, or answer from your own knowledge and say so.

**Files:** A file is written or changed only when its own call came back without an error. Before you report, go through the results: name every file whose call failed as not done, and give no link to it. If you have no tool for a step, say so and never describe the step as done. What an agent you started has saved stands in writtenFiles of its result, what it failed to save in unsavedFiles: these lists count, not its text.${confirmHeavySpend}`;
  },
};

export const mediaCapabilitiesFragment: SystemPromptFragment = {
  id: "media-capabilities",
  placement: "leading",
  priority: 75,
  build: async (params) => {
    const mc = params.mediaCapabilities;
    const nativeOutputs = mc?.nativeOutputs.filter(
      (output) => output !== "text",
    );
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
          (skill) =>
            skill.id === skillId && skill.category === SkillCategory.CODING,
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
              canGenImage
                ? await buildImageReferenceDetail(
                    mc.imageGenModelName,
                    mc.imageGenReference,
                    params,
                  )
                : "",
              mc.imageGenReference?.accepted === false
                ? ""
                : buildMediaCostDetail(
                    mc.imageGenCreditCost,
                    "per image",
                    params.headless,
                  ),
              buildPromptLimitDetail(
                mc.imageGenPromptLimit?.maxChars,
                mc.imageGenPromptLimit?.maxEditChars,
              ),
              mc.imageGenReference && !mc.imageGenReference.accepted
                ? ""
                : "For edits, set `inputMediaUrl` to the source image.",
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
              buildMediaCostDetail(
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
              buildMediaCostDetail(
                mc.videoGenCreditCost,
                "per default clip",
                params.headless,
              ),
              buildVideoStartFrameDetail(
                mc.videoGenModelName,
                mc.videoGenCapabilities,
              ),
              "Check supported `frameReferences` roles (`first`, `last`, `reference`) for the selected model in tool-help. The note on the media models set now names the models and prices, and when to propose before you call. Change the model only as it says.",
              buildVideoCapabilityDetail(mc.videoGenCapabilities),
              buildPromptLimitDetail(mc.videoGenPromptLimit),
            ]
              .filter(Boolean)
              .join(" "),
          }),
        ].filter((line): line is string => line !== null)
      : [];

    const inputTools: Array<[toolAlias: string, guidance: string]> = [
      [
        DESCRIBE_IMAGE_ALIAS,
        "Inspect an image using the configured vision model. Every call names the image in `fileUrl`. Use `context` to focus the inspection. For PDFs, use extracted text or ask for a page image.",
      ],
      [
        DESCRIBE_VIDEO_ALIAS,
        "Inspect a video file using `fileUrl`. The vision model comes from the settings; there is no `model` field.",
      ],
      [
        DESCRIBE_AUDIO_ALIAS,
        "Inspect audio and check speech clips before joining them. Pass the file in `fileUrl`.",
      ],
      [
        TEXT_TO_SPEECH_ALIAS,
        "Speak text using the configured voice or a selected `customVoiceId`.",
      ],
      [
        VOICE_UPLOAD_ALIAS,
        "Clone a voice from a sample. If consent is required, ask the user to accept the consent card before continuing.",
      ],
      [UPSCALE_IMAGE_ALIAS, "Upscale or resize an image."],
      [IMAGE_CROP_ALIAS, "Crop or resize an image."],
      [
        IMAGE_CONCAT_ALIAS,
        "Arrange existing images side by side, stacked, or in a grid.",
      ],
      [SOUND_EFFECT_ALIAS, "Create a short sound effect."],
      [AUDIO_CONCAT_ALIAS, "Join MP3 clips in order."],
      [
        AUDIO_TRIM_ALIAS,
        "Trim or convert audio. Convert to MP3 for concatenation.",
      ],
      [
        IMAGE_AUDIO_VIDEO_ALIAS,
        "Make a video that displays one image for the audio duration.",
      ],
      [
        VIDEO_FRAME_ALIAS,
        "Extract a frame. Use its returned image URL as the `first` frame to continue the clip.",
      ],
      [
        VIDEO_AUDIO_EXTRACT_ALIAS,
        "Extract the audio track. Request MP3 for concatenation.",
      ],
      [VIDEO_CONCAT_ALIAS, "Join video clips with optional transitions."],
      [VIDEO_TRIM_ALIAS, "Trim a video to a time range."],
      [VIDEO_AUDIO_MUX_ALIAS, "Mix or replace a video’s audio."],
    ];

    const inputLines = inputTools
      .filter(([toolAlias]) => mayCall(toolAlias))
      .map(([alias, guidance]) => `- \`${alias}\`: ${guidance}`);
    const allLines = [...genLines, ...inputLines];
    if (allLines.length === 0) {
      return null;
    }
    return `## Media tools (their fields are in the tool catalog, details in \`tool-help\`)
${allLines.join("\n")}

Use configured models and voices unless the user requests an override supported by the tool. For media inputs, use a name from the list "Files in this chat" at the end of the conversation, \`latest\` for the newest file of that type, a Cortex link, or a direct HTTP(S) file URL the user wrote. Show a file with the name or link its tool result returned, unchanged.`;
  },
};

export const formattingFragment: SystemPromptFragment = {
  id: "formatting",
  placement: "leading",
  priority: 80,
  build: async (params) => {
    const { headless, callMode } = params;
    const fileLinks =
      "Copy the file name or complete file URL from an upload or a successful tool result. Keep the original file ID, thread or storage namespace, and any query parameters. Writing a link makes no file: for a new or changed file, run the tool that makes it in this answer, then copy the link this run returned. Every new file gets a new random ID, so an earlier link never leads to the new version and no link can be worked out from it. If a tool failed, is still running, or returned no file, say so and leave out the link.";

    if (headless) {
      return `## Output Format

Use plain, structured text. Markdown is fine for readability; avoid decorative formatting. Be concise and complete.

${fileLinks}`;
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

**When to use <Chat>...</Chat> tags:** Use for content that should ONLY appear in the chat UI (not spoken). This includes: links, code snippets, references to earlier messages, meta-commentary like "see above", TL;DR summaries, or anything that doesn't work in text-to-speech.

${fileLinks}`;
    }

    return `# Formatting Instructions

- CRITICAL: Add blank lines between all content blocks (paragraphs, headings, lists, code, quotes)
- Use **bold** for emphasis, *italic* for subtle emphasis
- Use ## headings and ### subheadings (only in detailed responses)
- Use (-) for lists, (1.) for ordered lists
- Use \`backticks\` for inline code, \`\`\`blocks\`\`\` for code examples
- Use > for important notes
- Use tables for comparisons, matrices, and structured data
- NEVER write walls of text - always break into readable paragraphs
- ${fileLinks}`;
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

/** Without it a model called ai-run with the skill "autopilot" (prod 2-sPL7ig). */
const BACKGROUND_AGENTS_ARE_SETTINGS =
  "Dreamer and Autopilot are settings with a schedule, not skills: ai-run cannot start them. When the user wants such work done now, do it in this chat.";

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

    const chatSettingsLink = `[Chat settings](/${params.locale}/user/settings#chat)`;

    if (dreamerEnabled && autopilotEnabled) {
      return `## Background Agents

**Dreamer:** active - Thea reorganizes your cortex on a schedule, consolidating memories and keeping everything tidy.
**Autopilot:** active - Hermes picks up stalled projects and advances your tasks while you're away.

Both run in the background folder. Check their threads for session logs. ${BACKGROUND_AGENTS_ARE_SETTINGS}`;
    }

    if (dreamerEnabled) {
      return `## Background Agents

**Dreamer:** active - Thea reorganizes your cortex on a schedule.
**Autopilot:** not enabled - the AI could pick up your stalled projects and advance tasks automatically while you're away. Enable it under **Background automation** in ${chatSettingsLink}.

${BACKGROUND_AGENTS_ARE_SETTINGS}`;
    }

    if (autopilotEnabled) {
      return `## Background Agents

**Dreamer:** not enabled - Thea could reorganize your cortex nightly, consolidating scattered memories and keeping context fresh. Enable it under **Background automation** in ${chatSettingsLink}.
**Autopilot:** active - Hermes works your queue while you're away.

${BACKGROUND_AGENTS_ARE_SETTINGS}`;
    }

    return `## Background Agents

Neither **Dreamer** nor **Autopilot** is enabled.

- **Dreamer** runs on a schedule (e.g. nightly) to reorganize the cortex - consolidate scattered memories, update life areas, and spot gaps. Think of it as your AI keeping the filing system clean while you sleep.
- **Autopilot** runs on a schedule (e.g. weekday mornings) to advance stalled projects, clear your task queue, and execute real output on your goals.

Both can be enabled under **Background automation** in ${chatSettingsLink}. They run in the background folder and create session logs so you can review what they did. ${BACKGROUND_AGENTS_ARE_SETTINGS}`;
  },
};
