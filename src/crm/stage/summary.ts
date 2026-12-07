import "server-only";

import type { CrmStage } from "../db";
import type { CrmT } from "../i18n";
import { stageDisplayName } from "../shared/access";

/** Stage summary for responses, named in the viewer's locale. */
export function stageSummary(
  stage: CrmStage,
  t: CrmT,
): {
  id: string;
  companyId: string;
  name: string;
  sequence: number;
  probability: number;
  isWonStage: boolean;
  isFolded: boolean;
  isActive: boolean;
} {
  return {
    id: stage.id,
    companyId: stage.companyId,
    name: stageDisplayName(stage, t),
    sequence: stage.sequence,
    probability: stage.probability,
    isWonStage: stage.isWonStage,
    isFolded: stage.isFolded,
    isActive: stage.isActive,
  };
}
