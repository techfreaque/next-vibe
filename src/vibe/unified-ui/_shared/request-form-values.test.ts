import { describe, expect, it } from "bun:test";

import runDefinition from "../../agent/ai-stream/run/definition";
import { requestFormValues } from "./request-form-values";

const schema = runDefinition.POST.formSchema;

describe("the stored input of a call as form values", () => {
  it("keeps an input that fits as it is", () => {
    const input = {
      prompt: "Look it up",
      availableTools: [{ toolId: "web-search", requiresConfirmation: false }],
    };
    expect(requestFormValues(schema, input)).toBe(input);
  });

  it.each([
    ["text", "web-search"],
    ["a list written as text", '[{"toolId":"web-search"}]'],
    ["a list of names", ["web-search"]],
    ["one entry without its list", { toolId: "web-search" }],
    ["a list with a hole", [null]],
    ["a list with an invalid entry field", [{ toolId: 7 }]],
  ])("leaves out %s where the widget lists entries", (_label, availableTools) => {
    expect(
      requestFormValues(schema, { prompt: "Look it up", availableTools }),
    ).toEqual({ prompt: "Look it up" });
  });

  it("omits each malformed list and keeps an explicit empty list", () => {
    const availableTools: [] = [];
    const input = {
      prompt: "Look it up",
      availableTools,
      pinnedTools: { toolId: "web-search" },
      preCalls: { routeId: "web-search" },
    };
    expect(requestFormValues(schema, input)).toEqual({
      prompt: input.prompt,
      availableTools,
    });
  });

  it("keeps other wrong values, which a field can show", () => {
    const input = { prompt: "Look it up", maxTurns: "three", pinnedTools: null };
    expect(requestFormValues(schema, input)).toEqual(input);
  });
});
