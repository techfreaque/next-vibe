import { describe, expect, it } from "bun:test";

import {
  CORTEX_DELETE_ALIAS,
  CORTEX_EDIT_ALIAS,
  CORTEX_LIST_ALIAS,
  CORTEX_MKDIR_ALIAS,
  CORTEX_MOVE_ALIAS,
  CORTEX_READ_ALIAS,
  CORTEX_SEARCH_ALIAS,
  CORTEX_TREE_ALIAS,
  CORTEX_WRITE_ALIAS,
} from "../cortex/constants";
import { COMPANION_SKILLS, DEFAULT_SKILLS } from "./config";
import { type SkillToolConfigItem, tool } from "./constants";
import { workspaceTools } from "./default-skills/_shared/workspace-tools";

const workspaceWhitelists: Partial<Record<string, SkillToolConfigItem[]>> = {
  "deployment-agent": workspaceTools("publish"),
  "public-curator": [...workspaceTools("edit"), tool(CORTEX_DELETE_ALIAS, true)],
  "rebuild-agent": workspaceTools("publish"),
  "research-agent": [...workspaceTools("edit"), tool(CORTEX_DELETE_ALIAS, true)],
  "stats-analyst": workspaceTools("publish"),
  "thea-mama": [
    tool(CORTEX_READ_ALIAS),
    tool(CORTEX_TREE_ALIAS),
    tool(CORTEX_LIST_ALIAS),
    tool(CORTEX_WRITE_ALIAS),
    tool(CORTEX_EDIT_ALIAS),
    tool(CORTEX_DELETE_ALIAS, true),
  ],
  "uncensored-coder": workspaceTools("organize"),
  "vibe-coder": [...workspaceTools("edit"), tool(CORTEX_DELETE_ALIAS, true)],
};

const workspacePins: Partial<Record<string, SkillToolConfigItem[]>> = {
  "code-architect": [
    tool(CORTEX_READ_ALIAS),
    tool(CORTEX_WRITE_ALIAS),
    tool(CORTEX_EDIT_ALIAS),
    tool(CORTEX_LIST_ALIAS),
    tool(CORTEX_SEARCH_ALIAS),
  ],
  "thea-mama": [tool(CORTEX_WRITE_ALIAS), tool(CORTEX_TREE_ALIAS)],
};

describe("default skill Cortex tools", () => {
  it("keeps report, editing and directory permissions distinct", () => {
    const publish = [CORTEX_LIST_ALIAS, CORTEX_READ_ALIAS, CORTEX_WRITE_ALIAS];
    const edit = [...publish, CORTEX_EDIT_ALIAS];
    const organize = [...edit, CORTEX_MOVE_ALIAS, CORTEX_MKDIR_ALIAS, CORTEX_SEARCH_ALIAS];
    for (const [capability, aliases] of [
      ["publish", publish],
      ["edit", edit],
      ["organize", organize],
    ] as const) {
      expect(workspaceTools(capability)).toEqual(aliases.map((alias) => tool(alias)));
    }
  });

  for (const skill of [...DEFAULT_SKILLS, ...COMPANION_SKILLS]) {
    it(`${skill.id} resolves the intended workspace permissions`, () => {
      const isCortex = (item: SkillToolConfigItem): boolean =>
        item.toolId.startsWith("cortex-");
      expect((skill.availableTools ?? []).filter(isCortex)).toEqual(
        workspaceWhitelists[skill.id] ?? [],
      );
      expect((skill.pinnedTools ?? []).filter(isCortex)).toEqual(
        workspacePins[skill.id] ?? [],
      );
      expect((skill.deniedTools ?? []).filter(isCortex)).toEqual([]);
    });
  }
});
