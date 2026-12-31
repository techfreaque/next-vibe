import { AWAIT_TASK_ALIAS } from "next-vibe/execute-tool/await-task/constants";

import {
  AGENT_FOLLOW_ALIAS,
  AGENT_LIST_ALIAS,
  AGENT_SAY_ALIAS,
  AGENT_STOP_ALIAS,
  AI_RUN_ALIAS,
} from "../../../ai-stream/run/constants";
import {
  CORTEX_AUDIT_ALIAS,
  CORTEX_EDIT_ALIAS,
  CORTEX_EXEC_ALIAS,
  CORTEX_LIST_ALIAS,
  CORTEX_MKDIR_ALIAS,
  CORTEX_MOVE_ALIAS,
  CORTEX_PIN_ALIAS,
  CORTEX_PROTECT_ALIAS,
  CORTEX_READ_ALIAS,
  CORTEX_SEARCH_ALIAS,
  CORTEX_TERMINALS_ALIAS,
  CORTEX_WRITE_ALIAS,
} from "../../../cortex/constants";
import {
  SKILLS_LIST_ALIAS,
  type SkillToolConfigItem,
  tool,
} from "../../constants";
import { FAVORITES_LIST_ALIAS } from "../../favorites/constants";

const publish = [CORTEX_LIST_ALIAS, CORTEX_READ_ALIAS, CORTEX_WRITE_ALIAS];
const edit = [
  ...publish,
  CORTEX_EDIT_ALIAS,
  CORTEX_PIN_ALIAS,
  CORTEX_PROTECT_ALIAS,
  CORTEX_AUDIT_ALIAS,
];

// These capabilities fill a skill's allowlist only. Endpoint roles and folder
// permissions still apply. Destructive tools need a separate explicit grant.
const workspaceCapabilities = {
  publish,
  edit,
  organize: [
    ...edit,
    CORTEX_MOVE_ALIAS,
    CORTEX_MKDIR_ALIAS,
    CORTEX_SEARCH_ALIAS,
  ],
  /** Work in a project on a machine. Only admins reach one. */
  machine: [
    ...edit,
    CORTEX_EXEC_ALIAS,
    CORTEX_TERMINALS_ALIAS,
    CORTEX_SEARCH_ALIAS,
  ],
};

export function workspaceTools(
  capability: keyof typeof workspaceCapabilities,
): SkillToolConfigItem[] {
  return workspaceCapabilities[capability].map((alias) => tool(alias));
}

/**
 * Handing work to another agent takes all of these: ai-run needs a skill or a
 * favorite to name, a detached run is collected with await-task, and a running
 * one is messaged, stopped and watched.
 */
export function delegationTools(): SkillToolConfigItem[] {
  return [
    AI_RUN_ALIAS,
    AWAIT_TASK_ALIAS,
    AGENT_SAY_ALIAS,
    AGENT_STOP_ALIAS,
    AGENT_LIST_ALIAS,
    AGENT_FOLLOW_ALIAS,
    SKILLS_LIST_ALIAS,
    FAVORITES_LIST_ALIAS,
  ].map((alias) => tool(alias));
}
