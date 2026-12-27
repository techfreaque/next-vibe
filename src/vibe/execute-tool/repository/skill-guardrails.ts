/**
 * Skill Tool Guardrails & Protected Cortex Files Gate
 *
 * Platform-enforced pre-execution checks for AI tool calls.
 * Never depends on model obedience:
 * 1. Skill tool guardrails:
 *    - forbiddenTools: hard-blocked tools with explicit reason
 *    - requiredOrder: tool B only after tool A succeeded in this turn
 *    - forbiddenArgPatterns: regex/substring patterns blocked on specific fields or full input
 *    - verbatimFragments: protected text fragments that must appear unchanged in matching tool args
 * 2. Protected Cortex files/folders:
 *    - The Cortex store (agent/cortex/store.ts) holds the rule and enforces it
 *      for every writer. Here cortex-write, cortex-edit, cortex-move and
 *      cortex-delete ask it before they run.
 *    - "block" -> typed FORBIDDEN error (cannot be bypassed by approve or isConfirmedReExecution)
 *    - "confirm" -> routes through the existing tool confirmation gate (APPROVE / waitingForConfirmation)
 */

import "server-only";

import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import {
  CORTEX_DELETE_ALIAS,
  CORTEX_EDIT_ALIAS,
  CORTEX_MOVE_ALIAS,
  CORTEX_WRITE_ALIAS,
} from "../../agent/cortex/constants";
import { CortexProtectionMode } from "../../agent/cortex/enum";
import {
  normalizePath,
  normalizeToCanonicalPath,
} from "../../agent/cortex/repository";
import type { CortexTarget } from "../../agent/cortex/store";
import type {
  SkillForbiddenArgPatternRule,
  SkillToolGuardrails,
} from "../../agent/skills/db";
import { resolveFavoriteConfig } from "../../agent/skills/favorites/repository";
import { combineGuardrails } from "../../agent/skills/guardrail-changes";
import {
  resolveSkillGuardrails,
  skillChangesFilesUnasked,
} from "../../agent/skills/resolver";
import { getPreferredName } from "../../core/core-utils/path";
import type { ResponseType } from "../../core/route/response.schema";
import { ErrorResponseTypes, fail } from "../../core/route/response.schema";
import type { WidgetData } from "../../core/utils/json";
import type { JwtPayloadType } from "../../identity/auth/types";
import { withRouteFailureSource } from "../../logger/security-event";
import type { EndpointLogger } from "../../logger/types";
import type { AiT } from "../../platforms/ai/i18n";
import { Platform } from "../../platforms/platforms";

const CORTEX_MUTATION_TOOLS = new Set<string>([
  CORTEX_WRITE_ALIAS,
  CORTEX_EDIT_ALIAS,
  CORTEX_MOVE_ALIAS,
  CORTEX_DELETE_ALIAS,
]);

const DEFAULT_VERBATIM_TOOLS = new Set<string>([
  CORTEX_WRITE_ALIAS,
  CORTEX_EDIT_ALIAS,
]);

export type GuardrailEvaluationResult =
  | { kind: "allow" }
  | {
      kind: "block";
      ruleType:
        | "forbidden_tool"
        | "required_order"
        | "forbidden_arg_pattern"
        | "verbatim_fragment"
        | "protected_cortex_path";
      response: ResponseType<never>;
    }
  | {
      kind: "require_confirmation";
      matchedPath: string;
      reason?: string;
    };

/** Compare tool identifiers by preferred canonical alias/name. */
function toolMatches(ruleToolId: string, canonicalToolName: string): boolean {
  const trimmed = ruleToolId.trim();
  if (trimmed === "*") {
    return true;
  }
  return (
    trimmed === canonicalToolName ||
    getPreferredName(trimmed) === canonicalToolName
  );
}

/** Extract a dot-path field value from an input object, or undefined if absent. */
function getFieldByPath(
  input: Record<string, WidgetData>,
  fieldPath: string,
): WidgetData | undefined {
  const segments = fieldPath
    .split(".")
    .map((s) => s.trim())
    .filter(Boolean);
  let current: WidgetData | undefined = input;
  for (const segment of segments) {
    if (
      current === null ||
      current === undefined ||
      typeof current !== "object" ||
      Array.isArray(current) ||
      current instanceof Date ||
      !Object.hasOwn(current, segment)
    ) {
      return undefined;
    }
    current = current[segment];
  }
  return current;
}

/** Convert an argument value to a searchable string. */
function stringifyArgValue(value: WidgetData | undefined): string {
  if (value === undefined || value === null) {
    return "";
  }
  if (typeof value === "string") {
    return value;
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  try {
    return JSON.stringify(value);
  } catch {
    return "";
  }
}

/** Test a forbidden argument pattern rule against target text. */
function matchesArgPattern(
  rule: SkillForbiddenArgPatternRule,
  text: string,
): boolean {
  if (!text) {
    return false;
  }
  const flags = rule.caseInsensitive ? "i" : "";
  try {
    const regex = new RegExp(rule.pattern, flags);
    return regex.test(text);
  } catch {
    return rule.caseInsensitive
      ? text.toLowerCase().includes(rule.pattern.toLowerCase())
      : text.includes(rule.pattern);
  }
}

/** Collect all string values recursively from a tool input object. */
function collectStringValues(value: WidgetData | undefined): string[] {
  if (value === undefined || value === null) {
    return [];
  }
  if (typeof value === "string") {
    return [value];
  }
  if (Array.isArray(value)) {
    const out: string[] = [];
    for (const item of value) {
      out.push(...collectStringValues(item));
    }
    return out;
  }
  if (typeof value === "object" && !(value instanceof Date)) {
    const out: string[] = [];
    for (const key of Object.keys(value)) {
      if (Object.hasOwn(value, key)) {
        out.push(...collectStringValues(value[key]));
      }
    }
    return out;
  }
  return [];
}

/** What a mutating Cortex tool call would change, in canonical paths. */
export function extractCortexMutationTargets(
  canonicalToolName: string,
  input: Record<string, WidgetData>,
  locale: CountryLanguage,
): CortexTarget[] {
  if (!CORTEX_MUTATION_TOOLS.has(canonicalToolName)) {
    return [];
  }
  const isMove = canonicalToolName === CORTEX_MOVE_ALIAS;
  return (isMove ? [input.from, input.to] : [input.path])
    .filter((raw) => typeof raw === "string")
    .filter((raw) => raw.trim() !== "")
    .map((raw) => ({
      path: normalizeToCanonicalPath(normalizePath(raw.trim()), locale),
      // Moving or deleting a folder changes everything in it.
      subtree: isMove || canonicalToolName === CORTEX_DELETE_ALIAS,
    }));
}

/** What the user of the calling chat said about the files of a remote call. */
export async function callerFileWord(params: {
  toolName: string;
  input: Record<string, WidgetData>;
  user: JwtPayloadType;
  locale: CountryLanguage;
  toolExecutionContext: ToolExecutionContext;
}): Promise<ToolExecutionContext["callerFileWord"]> {
  const { input, user, locale, toolExecutionContext } = params;
  const toolName = getPreferredName(params.toolName);
  // A move asks for the file it takes away, not for the place it goes to.
  const [target] = extractCortexMutationTargets(toolName, input, locale);
  if (
    !target ||
    (await changesFilesUnasked({
      favoriteId: toolExecutionContext.favoriteId,
      skillId: toolExecutionContext.skillId,
      user,
    }))
  ) {
    return undefined;
  }
  const { fileWordFor } =
    await import("../../agent/cortex/_shared/change-scope");
  return await fileWordFor(
    db,
    toolExecutionContext,
    [target.path],
    toolName === CORTEX_MOVE_ALIAS
      ? "move"
      : toolName === CORTEX_DELETE_ALIAS
        ? "delete"
        : "change",
  );
}

/** Pure evaluator for skill toolGuardrails (no DB access). */
export function evaluateSkillToolGuardrails(params: {
  guardrails: SkillToolGuardrails | null | undefined;
  toolName: string;
  input: Record<string, WidgetData>;
  executedToolsInTurn: Set<string> | undefined;
  t: AiT;
}): GuardrailEvaluationResult {
  const { guardrails, toolName, input, executedToolsInTurn, t } = params;
  if (!guardrails) {
    return { kind: "allow" };
  }

  const canonicalToolName = getPreferredName(toolName);

  // 1. Forbidden tools
  for (const rule of guardrails.forbiddenTools ?? []) {
    if (toolMatches(rule.toolId, canonicalToolName)) {
      const reason =
        rule.reason?.trim() ||
        t("executeTool.post.errors.guardrailForbiddenTool.defaultReason");
      return {
        kind: "block",
        ruleType: "forbidden_tool",
        response: withRouteFailureSource(
          fail({
            message: t("executeTool.post.errors.guardrailForbiddenTool.title", {
              toolName: canonicalToolName,
              reason,
            }),
            errorType: ErrorResponseTypes.FORBIDDEN,
          }),
          "endpoint-access",
          "guardrail-forbidden-tool",
          { toolName: canonicalToolName },
        ),
      };
    }
  }

  // 2. Required tool order (tool B only after tool A succeeded in this turn)
  for (const rule of guardrails.requiredOrder ?? []) {
    if (!toolMatches(rule.toolId, canonicalToolName)) {
      continue;
    }
    const requiredCanonical = getPreferredName(rule.mustFollow.trim());
    const alreadyRan =
      executedToolsInTurn?.has(requiredCanonical) === true ||
      executedToolsInTurn?.has(rule.mustFollow.trim()) === true;
    if (!alreadyRan) {
      const reason =
        rule.reason?.trim() ||
        t("executeTool.post.errors.guardrailRequiredOrder.defaultReason", {
          requiredTool: requiredCanonical,
        });
      return {
        kind: "block",
        ruleType: "required_order",
        response: withRouteFailureSource(
          fail({
            message: t("executeTool.post.errors.guardrailRequiredOrder.title", {
              toolName: canonicalToolName,
              requiredTool: requiredCanonical,
              reason,
            }),
            errorType: ErrorResponseTypes.FORBIDDEN,
          }),
          "endpoint-access",
          "guardrail-required-order",
          {
            toolName: canonicalToolName,
            requiredTool: requiredCanonical,
          },
        ),
      };
    }
  }

  // 3. Forbidden argument patterns
  for (const rule of guardrails.forbiddenArgPatterns ?? []) {
    if (!toolMatches(rule.toolId, canonicalToolName)) {
      continue;
    }
    const targetText = rule.field?.trim()
      ? stringifyArgValue(getFieldByPath(input, rule.field.trim()))
      : stringifyArgValue(input);
    if (matchesArgPattern(rule, targetText)) {
      const reason =
        rule.reason?.trim() ||
        t("executeTool.post.errors.guardrailForbiddenArgPattern.defaultReason");
      const fieldName = rule.field?.trim() || "*";
      return {
        kind: "block",
        ruleType: "forbidden_arg_pattern",
        response: withRouteFailureSource(
          fail({
            message: t(
              "executeTool.post.errors.guardrailForbiddenArgPattern.title",
              {
                toolName: canonicalToolName,
                field: fieldName,
                pattern: rule.pattern,
                reason,
              },
            ),
            errorType: ErrorResponseTypes.FORBIDDEN,
          }),
          "endpoint-access",
          "guardrail-forbidden-arg-pattern",
          { toolName: canonicalToolName, field: fieldName },
        ),
      };
    }
  }

  // 4. Verbatim fragments (must appear unchanged in targeted tool string args)
  for (const rule of guardrails.verbatimFragments ?? []) {
    const targeted =
      rule.toolIds && rule.toolIds.length > 0
        ? rule.toolIds.some((id) => toolMatches(id, canonicalToolName))
        : DEFAULT_VERBATIM_TOOLS.has(canonicalToolName);
    if (!targeted) {
      continue;
    }
    const stringValues = collectStringValues(input);
    const hasExactMatch = stringValues.some((val) =>
      val.includes(rule.fragment),
    );
    if (!hasExactMatch) {
      const label = rule.label?.trim() || rule.fragment.slice(0, 60);
      const reason =
        rule.reason?.trim() ||
        t("executeTool.post.errors.guardrailVerbatimFragment.defaultReason");
      return {
        kind: "block",
        ruleType: "verbatim_fragment",
        response: withRouteFailureSource(
          fail({
            message: t(
              "executeTool.post.errors.guardrailVerbatimFragment.title",
              {
                toolName: canonicalToolName,
                label,
                reason,
              },
            ),
            errorType: ErrorResponseTypes.FORBIDDEN,
          }),
          "endpoint-access",
          "guardrail-verbatim-fragment",
          { toolName: canonicalToolName },
        ),
      };
    }
  }

  return { kind: "allow" };
}

interface ActiveSkill {
  favoriteId: string | undefined;
  skillId: string | undefined;
  user: JwtPayloadType;
}

/** The skill of a run and the one behind its favorite. */
async function activeSkillIds(params: ActiveSkill): Promise<Set<string>> {
  const { favoriteId, skillId, user } = params;
  const userId = user.isPublic ? undefined : user.id;
  const favorite = favoriteId
    ? await resolveFavoriteConfig(favoriteId, userId)
    : null;
  return new Set(
    [skillId, favorite?.skillId].filter(
      (id) => id !== undefined && id !== null,
    ),
  );
}

/** The job of the skill is to tend the files: it does not ask for each list. */
export async function changesFilesUnasked(
  params: ActiveSkill,
): Promise<boolean> {
  // The skill the run started with: pointing the favorite at another one
  // during the turn gives nothing.
  const [active] = await activeSkillIds(params);
  return active !== undefined && skillChangesFilesUnasked(active);
}

/**
 * The rules that bind this turn: those of the skill it started with and those
 * of the favorite as it is now. Both, so a turn cannot drop its rules by
 * pointing the favorite at another skill.
 */
export async function resolveActiveSkillGuardrails(
  params: ActiveSkill,
): Promise<SkillToolGuardrails | null> {
  const skillIds = await activeSkillIds(params);
  const sets = await Promise.all(
    [...skillIds].map((id) => resolveSkillGuardrails(id)),
  );
  return combineGuardrails(sets);
}

/**
 * Full pre-execution guardrail evaluation for AI tool calls:
 * 1. Skill tool guardrails (forbidden tools, required order, arg patterns, verbatim)
 * 2. Protected Cortex file/folder gate (block vs confirm)
 */
export async function evaluateToolGuardrails(params: {
  toolName: string;
  input: Record<string, WidgetData>;
  user: JwtPayloadType;
  locale: CountryLanguage;
  toolExecutionContext: ToolExecutionContext;
  logger: EndpointLogger;
  t: AiT;
}): Promise<GuardrailEvaluationResult> {
  const { toolName, input, user, locale, toolExecutionContext, logger, t } =
    params;

  const canonicalToolName = getPreferredName(toolName);
  const guardrails = await resolveActiveSkillGuardrails({
    favoriteId: toolExecutionContext.favoriteId,
    skillId: toolExecutionContext.skillId,
    user,
  });

  // 1. Evaluate skill tool guardrails
  const skillResult = evaluateSkillToolGuardrails({
    guardrails,
    toolName: canonicalToolName,
    input,
    executedToolsInTurn: toolExecutionContext.executedToolsInTurn,
    t,
  });
  if (skillResult.kind !== "allow") {
    logger.info("[SkillGuardrails] Tool call blocked by skill guardrail", {
      toolName: canonicalToolName,
      ruleType: skillResult.kind === "block" ? skillResult.ruleType : null,
      skillId: toolExecutionContext.skillId ?? null,
    });
    return skillResult;
  }

  // 2. Evaluate protected Cortex paths for mutating Cortex tools
  if (CORTEX_MUTATION_TOOLS.has(canonicalToolName) && !user.isPublic) {
    // The store checks again when it writes; asking first is what opens the
    // confirmation dialog.
    const { cortexCaller, previewCortexProtection } =
      await import("../../agent/cortex/store");
    const protection = await previewCortexProtection(
      await cortexCaller({
        userId: user.id,
        user,
        locale,
        toolExecutionContext,
        platform: Platform.AI,
      }),
      extractCortexMutationTargets(canonicalToolName, input, locale),
    );

    if (protection?.mode === CortexProtectionMode.BLOCK) {
      const matchedPath = protection.path;
      const reason =
        protection.reason?.trim() ||
        t("executeTool.post.errors.guardrailProtectedPath.defaultReason");
      logger.info("[SkillGuardrails] Cortex mutation blocked (protected)", {
        toolName: canonicalToolName,
        matchedPath,
      });
      return {
        kind: "block",
        ruleType: "protected_cortex_path",
        response: withRouteFailureSource(
          fail({
            message: t("executeTool.post.errors.guardrailProtectedPath.title", {
              toolName: canonicalToolName,
              path: matchedPath,
              reason,
            }),
            errorType: ErrorResponseTypes.FORBIDDEN,
          }),
          "endpoint-access",
          "guardrail-protected-path",
          { toolName: canonicalToolName },
        ),
      };
    }

    if (
      protection?.mode === CortexProtectionMode.CONFIRM &&
      toolExecutionContext.isConfirmedReExecution !== true
    ) {
      const matchedPath = protection.path;
      logger.info(
        "[SkillGuardrails] Cortex mutation requires user confirmation",
        {
          toolName: canonicalToolName,
          matchedPath,
        },
      );
      return {
        kind: "require_confirmation",
        matchedPath,
        reason: protection.reason,
      };
    }
  }

  return { kind: "allow" };
}
