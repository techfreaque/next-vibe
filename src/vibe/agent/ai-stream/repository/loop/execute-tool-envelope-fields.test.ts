import { expect, it } from "bun:test";
import { unknownToolFields } from "next-vibe/platforms/ai/tool-arguments";

import { unwrapSelfToolEnvelope } from "./execute-tool-args";

it("joins a native edit's disjoint outer fields with its serialized input", () => {
  const allowedFields = ["path", "find", "replace"];
  const input = {
    toolName: "cortex-edit",
    input: '{"path":"/documents/example.md"}',
    find: "draft",
    replace: "final",
  };
  expect(unwrapSelfToolEnvelope("cortex-edit", allowedFields, input)).toEqual({
    path: "/documents/example.md",
    find: "draft",
    replace: "final",
  });
  const conflict = {
    ...input,
    input: '{"path":"/documents/example.md","find":"other"}',
  };
  expect(unwrapSelfToolEnvelope("cortex-edit", allowedFields, conflict)).toBe(
    conflict,
  );
});

it("identifies a different target inside a serialized envelope without retargeting the call", () => {
  const input = {
    toolName: "cortex-write",
    input: '{"path":"/documents/example.md","content":"fixture"}',
  };
  expect(unwrapSelfToolEnvelope("cortex-edit", ["path"], input)).toBe(input);
  const issues = unknownToolFields(
    {
      type: "object",
      properties: { path: { type: "string" } },
      additionalProperties: false,
    },
    input,
    "arguments",
  );
  expect(issues.join(" ")).toContain(
    "To run cortex-write, call that tool directly",
  );
});
