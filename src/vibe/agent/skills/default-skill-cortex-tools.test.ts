/**
 * A default skill that can list, write, edit or delete Cortex files can also
 * read them. Six skills had every Cortex tool except cortex-read, so their
 * models were refused when they read a file before editing it (prod
 * 2026-12-19 O9Ou25Gn / MwbIunhC: research-agent called cortex-read twice).
 */

import { describe, expect, it } from "bun:test";

import {
  CORTEX_DELETE_ALIAS,
  CORTEX_EDIT_ALIAS,
  CORTEX_LIST_ALIAS,
  CORTEX_READ_ALIAS,
  CORTEX_WRITE_ALIAS,
} from "../cortex/constants";
import { COMPANION_SKILLS, DEFAULT_SKILLS } from "./config";

const FILE_TOOLS = new Set<string>([
  CORTEX_LIST_ALIAS,
  CORTEX_WRITE_ALIAS,
  CORTEX_EDIT_ALIAS,
  CORTEX_DELETE_ALIAS,
]);

describe("default skill Cortex tools", () => {
  it("includes cortex-read wherever another Cortex file tool is listed", () => {
    const missing = [...DEFAULT_SKILLS, ...COMPANION_SKILLS]
      .filter((skill) => {
        const ids = (skill.availableTools ?? []).map((item) => item.toolId);
        return (
          ids.some((id) => FILE_TOOLS.has(id)) && !ids.includes(CORTEX_READ_ALIAS)
        );
      })
      .map((skill) => skill.id);
    expect(missing).toEqual([]);
  });
});
