/**
 * Central agent-context resolver (server-only) — THE single source of truth for
 * the favorite → skill → NO_SKILL cascade that drives BOTH the resolved chat
 * model AND the three tool sets (pinned / available / denied).
 *
 * Replaces three parallel, inconsistent cascades:
 *   - ExecuteToolGuards.resolveToolPermissions (execute gate)
 *   - resolveToolConfigCascade (ai-stream setup / schema injection)
 *   - resolveToolCascade (help tool)
 *
 * The three tool SETS, and their meaning:
 *   - pinned:    tools placed directly in the model's context (it SEES them).
 *   - available: tools the model can CALL via the execute-tool meta-tool. The
 *                CALLABLE superset is `pinned ∪ available` — a pinned tool is
 *                always callable (it is loaded as a real AI-SDK tool), so it
 *                must also pass the execute-tool permission gate.
 *   - denied:    blocked entirely. Subtractive; the ONLY way to remove a tool.
 *
 * Cascade per field: favorite → (if null) skill → (if only a model was passed,
 * i.e. the NO_SKILL_ID skill) role-based defaults. A skill's `available` list
 * ADDS to the role-default callable set; it never shrinks below it. Removal is
 * via `denied` only. `null` for available/pinned means "no restriction at any
 * level" (headless / cron / MCP) — preserved for regression-safety.
 */

import "server-only";

import { getPreferredName } from "next-vibe/core/core-utils/path";
import type { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { AWAIT_TASK_ALIAS } from "next-vibe/execute-tool/await-task/constants";
import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CONTACT_FORM_ALIAS } from "@/contact/constants";

import type { ChatModelId } from "../ai-stream/models";
import { FOLDER_DENIED_TOOL_IDS } from "../chat/config";
import {
  getPersonalAiToolDenies,
  readToolPreferences,
} from "../chat/settings/ai-tool-policy";
import type { ToolConfigItem } from "../chat/settings/definition";
import type { ToolPreferences } from "../chat/settings/tool-preferences";
import { parseSkillId } from "../chat/slugify";
import { THREAD_RENAME_ALIAS } from "../chat/threads/rename/constants";
import type { AgentEnvAvailability } from "../env-availability";
import { IMAGE_GEN_ALIAS } from "../image-generation/constants";
import { MODEL_LIST_ALIAS } from "../models/list/constants";
import { MUSIC_GEN_ALIAS } from "../music-generation/constants";
import { TRANSCRIBE_AUDIO_ALIAS } from "../speech-to-text/constants";
import { TEXT_TO_SPEECH_ALIAS } from "../text-to-speech/constants";
import { VIDEO_GEN_ALIAS } from "../video-generation/constants";
import { DEFAULT_SKILLS } from "./config";
import { NO_SKILL_ID } from "./constants";
import type { FavoriteConfig } from "./favorites/db";
import type { CustomSkillConfig, SkillFavoriteContext } from "./resolver";
import { resolveSkillFavoriteContext } from "./resolver";

/**
 * Tools the platform's own system prompt and runtime tell the model to call
 * (not the user's tool choice) - always callable through an availableTools
 * restriction unless explicitly denied (e.g. await-task in INCOGNITO).
 * tool-help filters its output through resolveAgentContext, so it never
 * exposes tools outside the caller's whitelist.
 */
const HOUSEKEEPING_TOOL_IDS: readonly string[] = [
  THREAD_RENAME_ALIAS,
  TOOL_HELP_ALIAS,
  AWAIT_TASK_ALIAS,
];

/**
 * Tools every skill may call through an availableTools restriction, always
 * behind the user's confirmation, unless explicitly denied. Reaching support
 * must never depend on which skill a thread runs (T-146: uncensored-coder's
 * whitelist refused contact-form; the user had to start a new thread).
 */
const CONFIRMED_EVERYWHERE_TOOL_IDS: readonly string[] = [CONTACT_FORM_ALIAS];

/**
 * Media tools whose schemas explicitly instruct the model to call `models`
 * (`MODEL_LIST_ALIAS`) to inspect supported models, capabilities, and voices.
 * Whenever an availableTools whitelist includes any of these, `models`
 * (read-only, public/customer/admin) must also be callable unless explicitly
 * denied; otherwise the model obeys the schema and hits `not_in_whitelist`
 * (prod 2026-12-23: uncensored-agent__kimi on generate_image).
 */
const MEDIA_MODEL_LOOKUP_TRIGGER_TOOL_IDS = new Set<string>(
  [
    IMAGE_GEN_ALIAS,
    VIDEO_GEN_ALIAS,
    MUSIC_GEN_ALIAS,
    TEXT_TO_SPEECH_ALIAS,
    TRANSCRIBE_AUDIO_ALIAS,
  ].map((toolId) => getPreferredName(toolId)),
);

/** A normalized tool config entry (requiresConfirmation always boolean). */
type NormalizedTools = Array<{
  toolId: string;
  requiresConfirmation: boolean;
}> | null;

export interface ResolveAgentContextParams {
  /** Active favorite id (uuid / slug / "skillSlug__variant"). */
  favoriteId?: string | null;
  /**
   * Pre-loaded favorite — callers that already resolved it (ai-stream setup's
   * loadFavoriteOnce) pass it through so the favorite is queried EXACTLY once.
   * Pass `null` for "resolved, none"; leave undefined to resolve from favoriteId.
   */
  favoriteConfig?: FavoriteConfig | null;
  /** Skill id. Absent / NO_SKILL_ID → the NO_SKILL terminal (role defaults). */
  skillId?: string | null;
  /**
   * Pre-resolved favorite + skill + custom-skill context. Callers that already
   * ran resolveSkillFavoriteContext (ai-stream setup) pass it so NOTHING is
   * re-queried. When omitted the resolver runs it from favoriteId/favoriteConfig.
   */
  skillFavoriteContext?: SkillFavoriteContext;
  user: JwtPayloadType;
  /** Folder the conversation lives in — drives the folder-aware role defaults + folder denies. */
  rootFolderId: DefaultFolderId;
  logger: EndpointLogger;
  toolPreferences?: ToolPreferences;
  applyAiPreferences?: boolean;
  /** For symmetry with future model resolution; unused by the tool cascade today. */
  availability?: AgentEnvAvailability;
  locale?: CountryLanguage;
  /** Explicit model passthrough (frontend already resolved it). */
  model?: ChatModelId;
  /**
   * Per-request availableTools override (e.g. from ai-run).
   * null / undefined = inherit from favorite -> skill -> role defaults.
   * Array (including []) = restrict the callable set to these tools (+ pinned).
   */
  availableToolsOverride?: ToolConfigItem[] | null;
  /**
   * Per-request pinnedTools override (e.g. from ai-run).
   * null / undefined = inherit from favorite -> skill -> folder defaults
   * (or, when availableToolsOverride is set, mirror availableToolsOverride
   * so restricted runs do not load disallowed tools into context).
   * Array = always load these exact tools into context.
   */
  pinnedToolsOverride?: ToolConfigItem[] | null;
}

export interface ResolvedAgentContext {
  favoriteConfig: FavoriteConfig | null;
  /** Effective skill id (NO_SKILL_ID when none). */
  skill: string;
  /** Tools shown in context. null = use folder-role defaults (agent mode). */
  pinnedTools: NormalizedTools;
  /**
   * The CALLABLE superset (pinned ∪ available) minus nothing — denied is applied
   * separately by the gate. null = no restriction anywhere (all allowed).
   */
  availableTools: NormalizedTools;
  /** Union of skill + favorite + folder denies. Subtractive block. */
  deniedToolIds: Set<string>;
  promptAppend: string | null;
  memoryLimit: number | null;
  /**
   * The PRE-UNION skill base for available — needed by the help tool to
   * "materialize from null" (toggle-off) without the role-default union.
   */
  cascadeBase: NormalizedTools;
  /** The pre-union skill base for pinned. */
  pinnedBase: NormalizedTools;
}

/** Resolve a default OR custom skill's raw tool config (null for NO_SKILL). */
function resolveSkillToolConfig(
  effectiveSkillId: string,
  customSkill: CustomSkillConfig | null,
): {
  availableTools: ToolConfigItem[] | null;
  pinnedTools: ToolConfigItem[] | null;
  deniedTools: ToolConfigItem[] | null;
} {
  if (effectiveSkillId === NO_SKILL_ID) {
    // NO_SKILL declares no tool config → falls through to the role defaults.
    return { availableTools: null, pinnedTools: null, deniedTools: null };
  }
  const defaultSkill = DEFAULT_SKILLS.find((s) => s.id === effectiveSkillId);
  if (defaultSkill) {
    return {
      availableTools: defaultSkill.availableTools ?? null,
      pinnedTools: defaultSkill.pinnedTools ?? null,
      deniedTools: defaultSkill.deniedTools ?? null,
    };
  }
  // Custom skill — config already loaded by resolveSkillFavoriteContext.
  return {
    availableTools: customSkill?.availableTools ?? null,
    pinnedTools: customSkill?.pinnedTools ?? null,
    deniedTools: customSkill?.deniedTools ?? null,
  };
}

/** Union two tool lists by preferred tool name (requiresConfirmation OR-merged). */
function unionTools(
  a: NormalizedTools,
  b: NormalizedTools,
): Array<{ toolId: string; requiresConfirmation: boolean }> {
  const out = new Map<
    string,
    { toolId: string; requiresConfirmation: boolean }
  >();
  for (const item of a ?? []) {
    const key = getPreferredName(item.toolId);
    const existing = out.get(key);
    if (existing) {
      out.set(key, {
        toolId: existing.toolId,
        requiresConfirmation:
          existing.requiresConfirmation || item.requiresConfirmation,
      });
    } else {
      out.set(key, item);
    }
  }
  for (const item of b ?? []) {
    const key = getPreferredName(item.toolId);
    const existing = out.get(key);
    if (existing) {
      out.set(key, {
        toolId: existing.toolId,
        requiresConfirmation:
          existing.requiresConfirmation || item.requiresConfirmation,
      });
    } else {
      out.set(key, item);
    }
  }
  return [...out.values()];
}

/**
 * Resolve the full agent context for a turn: favorite/skill identity + the three
 * tool sets, driven by ONE favorite → skill → NO_SKILL cascade. Model resolution
 * folds in here in a later step; today callers keep their existing model path.
 */
export async function resolveAgentContext(
  params: ResolveAgentContextParams,
): Promise<ResolvedAgentContext> {
  const {
    favoriteId,
    favoriteConfig,
    skillId,
    skillFavoriteContext,
    user,
    rootFolderId,
    logger,
  } = params;

  // ONE favorite + custom-skill resolution — reuse the caller's when provided so
  // NOTHING is re-queried; otherwise resolve it once here.
  const ctx =
    skillFavoriteContext ??
    (await resolveSkillFavoriteContext({
      favoriteId,
      skillId,
      userId: user.isPublic ? undefined : user.id,
      favorite: favoriteConfig,
    }));

  // Strip any merged "__variant" suffix (e.g. "uncensored-agent__kimi") before
  // looking up default skills; otherwise DEFAULT_SKILLS.find misses and leaves
  // availableTools unrestricted (prod 2026-12-14: promptToolFilter advertised
  // describe_image/concat_image/cortex-write to restricted variant skills).
  const rawSkillId = ctx.favorite?.skillId ?? skillId;
  const effectiveSkillId = rawSkillId
    ? parseSkillId(rawSkillId).skillId
    : NO_SKILL_ID;
  const skillCfg = resolveSkillToolConfig(effectiveSkillId, ctx.customSkill);

  const personalDenies =
    params.applyAiPreferences === false
      ? []
      : await getPersonalAiToolDenies(
          params.toolPreferences ?? (await readToolPreferences(user)),
        );
  const deniedToolIds = new Set(personalDenies);
  for (const t of skillCfg.deniedTools ?? []) {
    deniedToolIds.add(getPreferredName(t.toolId));
  }
  for (const t of ctx.favorite?.deniedTools ?? []) {
    deniedToolIds.add(getPreferredName(t.toolId));
  }
  for (const toolId of FOLDER_DENIED_TOOL_IDS[rootFolderId] ?? []) {
    deniedToolIds.add(getPreferredName(toolId));
  }

  const hasAvailableOverride =
    params.availableToolsOverride !== null &&
    params.availableToolsOverride !== undefined;
  const hasPinnedOverride =
    params.pinnedToolsOverride !== null &&
    params.pinnedToolsOverride !== undefined;

  // ── Cascade bases: request override > favorite > skill (pre-union) ────────
  const favoriteOrSkillPinned =
    ctx.favorite?.pinnedTools !== null &&
    ctx.favorite?.pinnedTools !== undefined
      ? ctx.favorite.pinnedTools
      : skillCfg.pinnedTools;
  const favoriteOrSkillAvailable =
    ctx.favorite?.availableTools !== null &&
    ctx.favorite?.availableTools !== undefined
      ? ctx.favorite.availableTools
      : skillCfg.availableTools;

  // When a request restricts availableTools without also passing pinnedTools,
  // do not inherit wider favorite/skill/default pins (they would leak
  // disallowed tools into context or union them back into availableTools).
  // Load the requested availableTools into context instead ([] = text-only).
  const pinnedBase: NormalizedTools = hasPinnedOverride
    ? (params.pinnedToolsOverride ?? null)
    : hasAvailableOverride
      ? (params.availableToolsOverride ?? null)
      : favoriteOrSkillPinned;
  const cascadeBase: NormalizedTools = hasAvailableOverride
    ? (params.availableToolsOverride ?? null)
    : favoriteOrSkillAvailable;

  // The CALLABLE set is restricted ONLY when a request/skill/favorite explicitly
  // sets an `availableTools` list (cascadeBase). PINNING alone never shrinks it:
  // pins control what the model sees in context, not a call-gate. When nothing
  // sets availableTools, keep null -> "all allowed for the role".
  const pinnedTools: NormalizedTools = pinnedBase;

  let availableTools: NormalizedTools = null;
  if (cascadeBase !== null) {
    // An explicit availableTools list is the TRUTH: it IS the callable set (the
    // caller/user/skill deliberately restricted it). Only PINNED tools are added
    // on top: a pinned tool is loaded into model context so it must also be
    // callable (a pin counts as allowed). Role defaults are NOT unioned in: that
    // would re-expose everything the restriction removed AND clobber the per-tool
    // requiresConfirmation flags the list carries. `null` (no restriction at any
    // level) still means "all allowed for the role".
    availableTools = unionTools(cascadeBase, pinnedBase);
    // System housekeeping the platform itself instructs the model to call every
    // turn (thread-rename fragment). Skip for empty text-only runs where no
    // tools are enabled and the rename fragment is suppressed.
    if (availableTools.length > 0) {
      for (const toolId of HOUSEKEEPING_TOOL_IDS) {
        if (
          !deniedToolIds.has(toolId) &&
          !availableTools.some(
            (tool) => getPreferredName(tool.toolId) === toolId,
          )
        ) {
          availableTools.push({ toolId, requiresConfirmation: false });
        }
      }
      // Media tools tell the model in their schema to inspect capabilities via
      // the read-only `models` tool. Allow it whenever any media tool is in
      // the callable set unless explicitly denied.
      const modelListId = getPreferredName(MODEL_LIST_ALIAS);
      if (
        availableTools.some((tool) =>
          MEDIA_MODEL_LOOKUP_TRIGGER_TOOL_IDS.has(
            getPreferredName(tool.toolId),
          ),
        ) &&
        !deniedToolIds.has(modelListId) &&
        !availableTools.some(
          (tool) => getPreferredName(tool.toolId) === modelListId,
        )
      ) {
        availableTools.push({
          toolId: MODEL_LIST_ALIAS,
          requiresConfirmation: false,
        });
      }
      // Only a skill/favorite whitelist gets them: a request override
      // (ai-run, headless callers) is the caller's own explicit list and has
      // no confirmation UI behind it.
      for (const toolId of hasAvailableOverride
        ? []
        : CONFIRMED_EVERYWHERE_TOOL_IDS) {
        if (
          !deniedToolIds.has(toolId) &&
          !availableTools.some(
            (tool) => getPreferredName(tool.toolId) === toolId,
          )
        ) {
          availableTools.push({ toolId, requiresConfirmation: true });
        }
      }
    }
  }

  const promptAppend = ctx.favorite?.promptAppend ?? null;
  const memoryLimit =
    ctx.favorite?.memoryLimit ?? ctx.customSkill?.memoryLimit ?? null;

  logger.debug("[resolveAgentContext] resolved", {
    skill: effectiveSkillId,
    favoriteId: ctx.favorite?.id ?? null,
    pinned: pinnedTools?.length ?? null,
    available: availableTools?.length ?? null,
    denied: deniedToolIds.size,
  });

  return {
    favoriteConfig: ctx.favorite,
    skill: effectiveSkillId,
    pinnedTools,
    availableTools,
    deniedToolIds,
    promptAppend,
    memoryLimit,
    cascadeBase,
    pinnedBase,
  };
}
