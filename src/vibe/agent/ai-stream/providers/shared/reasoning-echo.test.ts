import { describe, expect, it } from "bun:test";

import { reasoningEchoRelation } from "./reasoning-echo";

const plan =
  "Flow wants me to look at the open tickets first. Let me search the ticket list now.";

describe("reasoningEchoRelation", () => {
  it("detects a verbatim echo, ignoring whitespace differences", () => {
    expect(reasoningEchoRelation(plan, plan)).toBe("echo");
    expect(reasoningEchoRelation(`\n${plan}  `, plan.replace(". ", ".\n"))).toBe(
      "echo",
    );
  });

  it("holds a content prefix of the reasoning", () => {
    expect(reasoningEchoRelation("Flow wants me", plan)).toBe("prefix");
  });

  it("leaves real answers and short reasoning alone", () => {
    expect(reasoningEchoRelation("Here are your tickets.", plan)).toBe("none");
    expect(reasoningEchoRelation("Hi", "Hi there")).toBe("none");
    expect(reasoningEchoRelation("", plan)).toBe("none");
  });
});
