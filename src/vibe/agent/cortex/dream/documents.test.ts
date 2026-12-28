import "server-only";

import { describe, expect, it } from "bun:test";

import { matchingPart } from "./documents";

describe("the part of a document a request gets", () => {
  it("is the whole of a short one, and none when nothing is shared", () => {
    const text = "# Moving plan\n\n- Boxes: 40";
    expect(matchingPart(text, ["In the moving plan: 14 March."])).toBe(text);
    expect(matchingPart(text, ["Taxes are due."])).toBeNull();
  });

  it("is the matching section of a long one, with the other headings", () => {
    const filler = "Something about the kitchen. ".repeat(120);
    const text = `# House\n\n## Kitchen\n${filler}\n## Garden\nThe fence is red.\n## Roof\n${filler}`;
    const part = matchingPart(text, ["The fence becomes green."]);
    expect(part).toContain("The fence is red.");
    expect(part).toContain("## Kitchen\n(not shown)");
    expect(part?.length).toBeLessThan(200);
  });
});
