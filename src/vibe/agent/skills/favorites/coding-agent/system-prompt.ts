/* eslint-disable i18next/no-literal-string */
import "server-only";

import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { AI_RUN_ALIAS } from "../../../ai-stream/run/constants";
import { promptToolFilter } from "../../../ai-stream/system-prompt/tool-availability";
import type { SystemPromptFragment } from "../../../ai-stream/system-prompt/types";
import { CodingAgentFavoriteRepository } from "./repository";

/** Tells the chat which of the person's own agents takes coding work. */
export const codingAgentFragment: SystemPromptFragment = {
  id: "coding-agent",
  placement: "leading",
  priority: 610,
  build: async (params) => {
    const { user, logger } = params;
    if (user.isPublic || !user.roles.includes(UserPermissionRole.ADMIN)) {
      return null;
    }
    try {
      if (!(await promptToolFilter(params))(AI_RUN_ALIAS)) {
        return null;
      }
      const agents = await CodingAgentFavoriteRepository.readCodingAgents(
        user.id,
      );
      const projectFavorites = agents.length
        ? `

Project-specific subscription favorites are available when the user asks for one:
${agents.map(({ agent }) => `- ${agent.name}: favoriteId \`${agent.id}\`, folder ${agent.cwd}`).join("\n")}`
        : "";
      return `## Coding Agent

Delegate coding work with \`ai-run\` and \`skill: "vibe-coder"\` to use the coding agent from Chat Settings. Pass the full task as the prompt. Name the run if you need to address it again with \`agent-say\`, \`agent-stop\`, or \`agent-list\`.${projectFavorites}`;
    } catch (error) {
      logger.error("Failed to load coding agents for the system prompt", {
        error: error instanceof Error ? error.message : String(error),
      });
      return null;
    }
  },
};
