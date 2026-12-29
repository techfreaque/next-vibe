import "server-only";

/**
 * A skill's guardrails bind the assistant that runs with it, so the assistant
 * may add rules but never drop one: not by an update, not by deleting or
 * renaming the skill, not through its /skills file. Only the user in person
 * can.
 */
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import {
  markHttpRefusalReported,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";

import { scopedTranslation as cortexTranslation } from "../../cortex/i18n";
import {
  CortexRevisionSource,
  type CortexRevisionSourceValue,
} from "../../cortex/revisions/enum";
import type { SkillToolGuardrails } from "../db";

type Guardrails = SkillToolGuardrails | null | undefined;

/** Every rule as text, so two sets can be compared rule by rule. */
function ruleSet(guardrails: Guardrails): Set<string> {
  return new Set(
    Object.entries(guardrails ?? {}).flatMap(([kind, rules]) =>
      rules.map((rule) => {
        const parts = Object.entries(rule)
          // The reason is only shown; rewording it loosens nothing.
          .filter(([key, value]) => key !== "reason" && value !== undefined)
          .toSorted(([a], [b]) => a.localeCompare(b));
        return JSON.stringify([kind, parts]);
      }),
    ),
  );
}

export function hasGuardrails(guardrails: Guardrails): boolean {
  return ruleSet(guardrails).size > 0;
}

/** The rules of several skills together. */
export function combineGuardrails(
  sets: readonly Guardrails[],
): SkillToolGuardrails | null {
  const given = sets.filter((set) => set !== null && set !== undefined);
  if (given.length < 2) {
    return given[0] ?? null;
  }
  return {
    forbiddenTools: given.flatMap((set) => set.forbiddenTools ?? []),
    forbiddenArgPatterns: given.flatMap(
      (set) => set.forbiddenArgPatterns ?? [],
    ),
    requiredOrder: given.flatMap((set) => set.requiredOrder ?? []),
    protectedPaths: given.flatMap((set) => set.protectedPaths ?? []),
    verbatimFragments: given.flatMap((set) => set.verbatimFragments ?? []),
  };
}

/** Null when `actor` may turn `before` into `after`. */
export function refuseLoosenedGuardrails(
  locale: CountryLanguage,
  actor: CortexRevisionSourceValue,
  before: Guardrails,
  after: Guardrails,
): ErrorResponseType | null {
  if (actor === CortexRevisionSource.USER) {
    return null;
  }
  const kept = ruleSet(after);
  if ([...ruleSet(before)].every((rule) => kept.has(rule))) {
    return null;
  }
  const { t } = cortexTranslation.scopedT(locale);
  const refusal = withRouteFailureSource(
    fail({
      message: t("refused.skillRules"),
      errorType: ErrorResponseTypes.FORBIDDEN,
    }),
    "handler-result",
    "skill-guardrails-protected",
  );
  markHttpRefusalReported(refusal);
  return refusal;
}
