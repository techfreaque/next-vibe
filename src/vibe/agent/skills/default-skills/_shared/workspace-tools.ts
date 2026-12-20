import {
  CORTEX_EDIT_ALIAS,
  CORTEX_LIST_ALIAS,
  CORTEX_MKDIR_ALIAS,
  CORTEX_MOVE_ALIAS,
  CORTEX_READ_ALIAS,
  CORTEX_SEARCH_ALIAS,
  CORTEX_WRITE_ALIAS,
} from "../../../cortex/constants";
import { type SkillToolConfigItem, tool } from "../../constants";

const publish = [CORTEX_LIST_ALIAS, CORTEX_READ_ALIAS, CORTEX_WRITE_ALIAS];
const edit = [...publish, CORTEX_EDIT_ALIAS];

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
};

export function workspaceTools(
  capability: keyof typeof workspaceCapabilities,
): SkillToolConfigItem[] {
  return workspaceCapabilities[capability].map((alias) => tool(alias));
}
