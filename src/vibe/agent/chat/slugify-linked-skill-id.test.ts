import { describe, expect, it } from "bun:test";

import { linkedSkillId } from "./slugify";

describe("linkedSkillId", () => {
  it("drops what a link reader glued to a skill address", () => {
    for (const raw of [
      "uncensored-agent.md",
      "uncensored-agent...",
      "uncensored-agent):",
    ]) {
      expect(linkedSkillId(raw)).toBe("uncensored-agent");
    }
    expect(linkedSkillId("coder__budget.md")).toBe("coder__budget");
  });

  it("leaves other addresses alone", () => {
    for (const raw of ["coder", "wp-login.php", "readme.mdx", ".md"]) {
      expect(linkedSkillId(raw)).toBe(raw);
    }
  });
});
