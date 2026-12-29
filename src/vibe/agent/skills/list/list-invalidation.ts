import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";
import { SharedCollection } from "next-vibe/realtime/core/account-collection";
import {
  publishAccountCollectionChange,
  publishSharedCollectionChange,
} from "next-vibe/realtime/core/account-collection-publisher";

import { publishAccountToolsChange } from "../../../help-tool/list-invalidation";
import { publishCortexListChange } from "../../cortex/list/list-invalidation";
import { SKILLS_COLLECTION } from "../constants";
import type { customSkills } from "../db";
import { SkillOwnershipType, SkillStatus } from "../enum";

type SkillVisibility = Pick<
  typeof customSkills.$inferSelect,
  "userId" | "ownershipType" | "status" | "reportCount"
>;

function isListed(skill: SkillVisibility): boolean {
  return (
    skill.ownershipType === SkillOwnershipType.PUBLIC &&
    skill.status !== SkillStatus.UNLISTED
  );
}

export function publishSkillListChange(
  skill: SkillVisibility,
  logger: EndpointLogger,
  previous = skill,
): void {
  publishAccountCollectionChange(skill.userId, SKILLS_COLLECTION, logger);
  publishCortexListChange(skill.userId, logger);
  publishAccountToolsChange(skill.userId, logger);
  if (isListed(skill) || isListed(previous)) {
    publishSharedCollectionChange(SharedCollection.SKILLS, logger);
  }
  if (skill.reportCount > 0 || previous.reportCount > 0) {
    publishSharedCollectionChange(SharedCollection.SKILL_MODERATION, logger);
  }
}
