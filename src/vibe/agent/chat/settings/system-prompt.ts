/* eslint-disable i18next/no-literal-string */
import "server-only";

import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { AI_RUN_ALIAS } from "../../ai-stream/run/constants";
import { promptToolFilter } from "../../ai-stream/system-prompt/tool-availability";
import type { SystemPromptFragment } from "../../ai-stream/system-prompt/types";
import { chatSettings } from "./db";

// ─── Fragment ──────────────────────────────────────────────────────────────────

export const codingAgentSettingFragment: SystemPromptFragment = {
  id: "coding-agent-setting",
  placement: "leading",
  priority: 610,
  build: async (params) => {
    const { user } = params;

    if (user.isPublic || !user.roles.includes(UserPermissionRole.ADMIN)) {
      return null;
    }

    try {
      const rows = await db
        .select({ codingAgent: chatSettings.codingAgent })
        .from(chatSettings)
        .where(eq(chatSettings.userId, user.id))
        .limit(1);

      const codingAgent = rows[0]?.codingAgent ?? null;

      if (codingAgent === null) {
        return null;
      }
      if (!(await promptToolFilter(params))(AI_RUN_ALIAS)) {
        return null;
      }
      return codingAgent === "next-vibe-coder"
        ? `## Coding Agent

When delegating coding work, use the \`ai-run\` tool with the \`vibe-coder\` skill. Pass the full task description as the prompt. The vibe-coder skill carries the full project context and coding conventions.`
        : `## Coding Agent

When delegating coding work, use \`ai-run\` with \`provider\` (\`claude-code\`, \`codex\`, \`antigravity\`, \`open-code\`), which runs on the owner's own subscription. A \`name\` makes it a session you can continue, \`interactiveMode\` opens it in a terminal.
Steer a running agent with \`agent-say\`, end its turn with \`agent-stop\` and read its state with \`agent-list\`. Use \`tool-help\` for full options.`;
    } catch {
      return null;
    }
  },
};
