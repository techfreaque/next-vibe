/**
 * Effective compact trigger for one stream.
 *
 * Cascade: favorite → built-in skill (variant, then skill) → custom skill →
 * global default, always capped by getModelCompactTriggerCap (70% of the
 * model's window, lower on slow single-lane routes).
 */

import { getBuiltInCompactTrigger } from "../../../skills/resolve/compact-trigger";
import type { ChatModelOption } from "../../models";
import {
  COMPACT_TRIGGER,
  getModelCompactTriggerCap,
} from "../run-state/constants";

export function resolveEffectiveCompactTrigger(params: {
  modelConfig: Pick<ChatModelOption, "contextWindow"> &
    Partial<Pick<ChatModelOption, "apiProvider" | "providerModel">>;
  favorite: { compactTrigger?: number | null } | null;
  customSkill: { compactTrigger?: number | null } | null;
  skill: string | undefined;
}): number {
  const { modelConfig, favorite, customSkill, skill } = params;
  const configured =
    favorite?.compactTrigger ??
    getBuiltInCompactTrigger(skill) ??
    (skill ? customSkill?.compactTrigger : null) ??
    COMPACT_TRIGGER;
  return Math.min(configured, getModelCompactTriggerCap(modelConfig));
}
