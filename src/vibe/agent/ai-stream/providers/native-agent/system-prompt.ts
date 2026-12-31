/* eslint-disable i18next/no-literal-string */
import "server-only";

import { coreEnv } from "next-vibe/core/env";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { parseSkillId } from "../../../chat/slugify";
import {
  CORTEX_EDIT_ALIAS,
  CORTEX_EXEC_ALIAS,
  CORTEX_READ_ALIAS,
  CORTEX_WRITE_ALIAS,
} from "../../../cortex/constants";
import type { SystemPromptFragment } from "../../system-prompt/types";
import { isFixtureRun } from "../../testing/fixture-run";
import type { NativeSandboxMode, ProjectFolder } from "./options/schema";
import { localProjectRules, projectRules } from "./project-rules";

/** The skill whose persona is the shared project rules (AGENTS.md). */
const PROJECT_RULES_SKILL_ID = "vibe-coder";

/** What the access of the folder means for the tools of this turn. */
const ACCESS: Record<NativeSandboxMode, string> = {
  "read-only":
    "You may read files and run commands that only look at things. Nothing can be written and commands have no network.",
  "workspace-write":
    "You may change files in this folder, except in `.git`. Commands write nowhere else but `/tmp` and have no network: no installs, downloads, commits or pushes. If the task needs one, say so in your answer.",
  "danger-full-access":
    "Commands run with all rights of the person who runs this computer, network included.",
};

async function describeFolder(
  { path, sandbox }: ProjectFolder,
  userId: string,
): Promise<string> {
  const { localMachinePath } = await import("../../../cortex/mounts/machines");
  const machine = await localMachinePath(userId);
  return `## Project folder

You work in \`${path}\` on this computer. ${ACCESS[sandbox]}

- Commands: \`${CORTEX_EXEC_ALIAS}\` with path \`${machine}\`. The terminal starts in the folder and stays open for this chat.
- Files: \`${CORTEX_READ_ALIAS}\`, \`${CORTEX_EDIT_ALIAS}\` and \`${CORTEX_WRITE_ALIAS}\` with paths below \`${machine}${path}/\`.`;
}

/**
 * Names the folder of the turn and loads the rules of the project in it.
 * Without a folder, the vibe-coder skill gets AGENTS.local.md of this one.
 * For admins only.
 */
export const localProjectRulesFragment: SystemPromptFragment = {
  id: "local-project-rules",
  placement: "leading",
  // Directly behind the skill (600), so the local rules have the last word.
  priority: 605,
  build: async (params) => {
    const { user, skillId, toolExecutionContext } = params;
    const folder = toolExecutionContext.projectFolder;
    // The persona of that skill is AGENTS.md of this installation.
    const isProjectSkill =
      !!skillId && parseSkillId(skillId).skillId === PROJECT_RULES_SKILL_ID;
    if (
      (!folder && !isProjectSkill) ||
      user.isPublic ||
      !user.roles.includes(UserPermissionRole.ADMIN) ||
      // The caller's own prompt and project are in charge.
      params.suppressSelfIdentity
    ) {
      return null;
    }
    const mayQuoteRules =
      // Others read along in these folders.
      !params.isExposedFolder &&
      // Recordings of provider requests are committed.
      !(await isFixtureRun({
        fixtureScopeId: toolExecutionContext.fixtureScopeId,
        threadId: params.threadId ?? toolExecutionContext.threadId,
        parentThreadId: toolExecutionContext.parentThreadId,
      }));
    const installation = coreEnv.PROJECT_ROOT ?? process.cwd();
    if (!folder) {
      return mayQuoteRules ? localProjectRules(installation) : null;
    }
    return [
      await describeFolder(folder, user.id),
      ...(mayQuoteRules
        ? projectRules(folder.path, isProjectSkill ? installation : null)
        : []),
    ].join("\n\n");
  },
};
