/* eslint-disable i18next/no-literal-string */
import "server-only";

import { coreEnv } from "next-vibe/core/env";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import type { SystemPromptFragment } from "../ai-stream/system-prompt/types";
import { isFixtureRun } from "../ai-stream/testing/fixture-run";
import { parseSkillId } from "../chat/slugify";
import { localProjectRules } from "./project-rules";

/** The skill whose persona is the shared project rules (AGENTS.md). */
const PROJECT_RULES_SKILL_ID = "vibe-coder";

/** Adds AGENTS.local.md behind the vibe-coder skill, for admins only. */
export const localProjectRulesFragment: SystemPromptFragment = {
  id: "local-project-rules",
  placement: "leading",
  // Directly behind the skill (600), so the local rules have the last word.
  priority: 605,
  build: async (params) => {
    const { user, skillId, toolExecutionContext } = params;
    if (
      !skillId ||
      parseSkillId(skillId).skillId !== PROJECT_RULES_SKILL_ID ||
      user.isPublic ||
      !user.roles.includes(UserPermissionRole.ADMIN) ||
      // Others read along in these folders.
      params.isExposedFolder ||
      // The caller's own prompt and project are in charge.
      params.suppressSelfIdentity ||
      // Recordings of provider requests are committed.
      (await isFixtureRun({
        fixtureScopeId: toolExecutionContext.fixtureScopeId,
        threadId: params.threadId ?? toolExecutionContext.threadId,
        parentThreadId: toolExecutionContext.parentThreadId,
      }))
    ) {
      return null;
    }
    return localProjectRules(coreEnv.PROJECT_ROOT ?? process.cwd());
  },
};
