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
 *    - Checked on cortex-write, cortex-edit, cortex-move, cortex-delete
 *    - Combines cortex_nodes.protection_mode (exact + ancestor folder inheritance)
 *      with skill toolGuardrails.protectedPaths (prefix match), strictest wins (block > confirm > none)
 *    - "block" -> typed FORBIDDEN error (cannot be bypassed by approve or isConfirmedReExecution)
 *    - "confirm" -> routes through the existing tool confirmation gate (APPROVE / waitingForConfirmation)
 */

import "server-only";

import { and, eq, inArray, ne } from "drizzle-orm";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";

import { parseSkillId } from "../../agent/chat/slugify";
import {
  CORTEX_DELETE_ALIAS,
  CORTEX_EDIT_ALIAS,
  CORTEX_MOVE_ALIAS,
  CORTEX_WRITE_ALIAS,
} from "../../agent/cortex/constants";
import { cortexNodes } from "../../agent/cortex/db";
import {
  CortexProtectionMode,
  type CortexProtectionModeValue,
} from "../../agent/cortex/enum";
import {
  normalizePath,
  normalizeToCanonicalPath,
} from "../../agent/cortex/repository";
import { DEFAULT_SKILLS } from "../../agent/skills/config";
import { NO_SKILL_ID } from "../../agent/skills/constants";
import type {
  SkillForbiddenArgPatternRule,
  SkillProtectedPathRule,
  SkillToolGuardrails,
} from "../../agent/skills/db";
import { resolveSkillFavoriteContext } from "../../agent/skills/resolver";
import { getPreferredName } from "../../core/core-utils/path";
import type { ResponseType } from "../../core/route/response.schema";
import { ErrorResponseTypes, fail } from "../../core/route/response.schema";
import type { WidgetData } from "../../core/utils/json";
import type { JwtPayloadType } from "../../identity/auth/types";
import { withRouteFailureSource } from "../../logger/security-event";
import type { EndpointLogger } from "../../logger/types";
import type { AiT } from "../../platforms/ai/i18n";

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

/** Return the path and every ancestor directory path (excluding "/"). */
export function getPathAndAncestors(canonicalPath: string): string[] {
  const normalized = normalizePath(canonicalPath);
  if (normalized === "/") {
    return [];
  }
  const segments = normalized.split("/").filter(Boolean);
  const paths: string[] = [];
  let current = "";
  for (const segment of segments) {
    current += `/${segment}`;
    paths.push(current);
  }
  return paths;
}

/** Extract canonical Cortex paths targeted by a mutating Cortex tool call. */
export function extractCortexMutationPaths(
  canonicalToolName: string,
  input: Record<string, WidgetData>,
  locale: CountryLanguage,
): string[] {
  const rawPaths: string[] = [];
  if (canonicalToolName === CORTEX_MOVE_ALIAS) {
    if (typeof input.from === "string" && input.from.trim()) {
      rawPaths.push(input.from.trim());
    }
    if (typeof input.to === "string" && input.to.trim()) {
      rawPaths.push(input.to.trim());
    }
  } else if (CORTEX_MUTATION_TOOLS.has(canonicalToolName)) {
    if (typeof input.path === "string" && input.path.trim()) {
      rawPaths.push(input.path.trim());
    }
  }
  return rawPaths.map((raw) =>
    normalizeToCanonicalPath(normalizePath(raw), locale),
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

/** Rank protection modes so strictest wins (block > confirm > none). */
function protectionRank(mode: CortexProtectionModeValue): number {
  if (mode === CortexProtectionMode.BLOCK) {
    return 2;
  }
  if (mode === CortexProtectionMode.CONFIRM) {
    return 1;
  }
  return 0;
}

/** Resolve active skill's toolGuardrails from default or custom skills. */
export async function resolveActiveSkillGuardrails(params: {
  favoriteId: string | undefined;
  skillId: string | undefined;
  user: JwtPayloadType;
}): Promise<SkillToolGuardrails | null> {
  const { favoriteId, skillId, user } = params;
  if (!favoriteId && !skillId) {
    return null;
  }
  const ctx = await resolveSkillFavoriteContext({
    favoriteId,
    skillId,
    userId: user.isPublic ? undefined : user.id,
  });
  const rawSkillId = ctx.favorite?.skillId ?? skillId;
  const effectiveSkillId = rawSkillId
    ? parseSkillId(rawSkillId).skillId
    : NO_SKILL_ID;
  if (effectiveSkillId === NO_SKILL_ID) {
    return null;
  }
  const defaultSkill = DEFAULT_SKILLS.find((s) => s.id === effectiveSkillId);
  if (defaultSkill) {
    return defaultSkill.toolGuardrails ?? null;
  }
  return ctx.customSkill?.toolGuardrails ?? null;
}

/**
 * Resolve effective Cortex protection for a set of canonical paths, combining:
 * 1. cortex_nodes.protection_mode on the exact path or any ancestor folder
 * 2. skill toolGuardrails.protectedPaths prefix rules
 * Strictest wins: BLOCK > CONFIRM > NONE.
 */
export async function resolveEffectiveCortexProtection(params: {
  userId: string;
  targetPaths: string[];
  skillProtectedPaths: SkillProtectedPathRule[] | undefined;
}): Promise<{
  mode: CortexProtectionModeValue;
  matchedPath: string | null;
  reason?: string;
}> {
  const { userId, targetPaths, skillProtectedPaths } = params;
  if (targetPaths.length === 0) {
    return { mode: CortexProtectionMode.NONE, matchedPath: null };
  }

  let bestMode: CortexProtectionModeValue = CortexProtectionMode.NONE;
  let bestPath: string | null = null;
  let bestReason: string | undefined;

  // 1. Check skill-level protectedPaths prefix rules
  for (const target of targetPaths) {
    for (const rule of skillProtectedPaths ?? []) {
      const normalizedPrefix = normalizePath(rule.pathPrefix);
      const matches =
        target === normalizedPrefix ||
        target.startsWith(`${normalizedPrefix}/`);
      if (!matches) {
        continue;
      }
      const candidateMode =
        rule.mode === "block"
          ? CortexProtectionMode.BLOCK
          : CortexProtectionMode.CONFIRM;
      if (protectionRank(candidateMode) > protectionRank(bestMode)) {
        bestMode = candidateMode;
        bestPath = normalizedPrefix;
        bestReason = rule.reason;
      }
    }
  }

  // Short-circuit DB query if already hard-blocked by skill rule
  if (bestMode === CortexProtectionMode.BLOCK) {
    return { mode: bestMode, matchedPath: bestPath, reason: bestReason };
  }

  // 2. Check cortex_nodes metadata on exact path + all ancestor directories
  const candidatePaths = new Set<string>();
  for (const target of targetPaths) {
    for (const ancestor of getPathAndAncestors(target)) {
      candidatePaths.add(ancestor);
    }
  }

  if (candidatePaths.size > 0) {
    const protectedNodes = await db
      .select({
        path: cortexNodes.path,
        protectionMode: cortexNodes.protectionMode,
      })
      .from(cortexNodes)
      .where(
        and(
          eq(cortexNodes.userId, userId),
          eq(cortexNodes.isDeleted, false),
          ne(cortexNodes.protectionMode, CortexProtectionMode.NONE),
          inArray(cortexNodes.path, [...candidatePaths]),
        ),
      );

    for (const node of protectedNodes) {
      if (protectionRank(node.protectionMode) > protectionRank(bestMode)) {
        bestMode = node.protectionMode;
        bestPath = node.path;
        bestReason = undefined;
      }
    }
  }

  return { mode: bestMode, matchedPath: bestPath, reason: bestReason };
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
    const targetPaths = extractCortexMutationPaths(
      canonicalToolName,
      input,
      locale,
    );
    const protection = await resolveEffectiveCortexProtection({
      userId: user.id,
      targetPaths,
      skillProtectedPaths: guardrails?.protectedPaths,
    });

    if (protection.mode === CortexProtectionMode.BLOCK) {
      const matchedPath = protection.matchedPath ?? targetPaths[0] ?? "/";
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
      protection.mode === CortexProtectionMode.CONFIRM &&
      toolExecutionContext.isConfirmedReExecution !== true
    ) {
      const matchedPath = protection.matchedPath ?? targetPaths[0] ?? "/";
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
