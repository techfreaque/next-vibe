import { describe, expect, it } from "bun:test";

import { describeSummaryShape } from "./summary-shape";

describe("describeSummaryShape", () => {
  it("describes a normal summary without a loop", () => {
    const shape = describeSummaryShape(
      "- The user asked for a shader.\n- The model wrote glow-v4.lua.\n\n- Tests passed.",
    );
    expect(shape).toEqual({
      lines: 3,
      distinctLines: 3,
      topLineRepeats: 1,
      topLineChars: "- The user asked for a shader.".length,
      codeFences: 0,
      openCodeFence: false,
      trailingLoop: null,
    });
  });

  it("names a trailing phrase loop and the repeated line", () => {
    const shape = describeSummaryShape(
      `- Summary start.\n${"- Done and saved.\n".repeat(40)}`,
    );
    expect(shape.lines).toBe(41);
    expect(shape.distinctLines).toBe(2);
    expect(shape.topLineRepeats).toBe(40);
    expect(shape.topLineChars).toBe("- Done and saved.".length);
    expect(shape.trailingLoop).not.toBeNull();
  });

  it("reports repeated lines inside an unclosed code block", () => {
    const shape = describeSummaryShape(
      `- Saved the file:\n\`\`\`lua\n${"local x = 1\n".repeat(30)}`,
    );
    expect(shape.codeFences).toBe(1);
    expect(shape.openCodeFence).toBe(true);
    expect(shape.topLineRepeats).toBe(30);
    // The chat stream's guard never cuts inside a code block.
    expect(shape.trailingLoop).toBeNull();
  });
});
