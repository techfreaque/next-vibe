import { expect, it } from "bun:test";

import { describeSummaryShape } from "./summary-shape";

it("counts lines and code fences without judging the text", () => {
  expect(
    describeSummaryShape("- The user asked for a shader.\n\n- Tests passed."),
  ).toEqual({ lines: 2, codeFences: 0, openCodeFence: false });
  expect(
    describeSummaryShape(
      `- Saved the file:\n\`\`\`lua\n${"local x = 1\n".repeat(30)}`,
    ),
  ).toEqual({ lines: 32, codeFences: 1, openCodeFence: true });
});
