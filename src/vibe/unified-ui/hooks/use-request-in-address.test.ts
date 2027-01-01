import skillsDefinitions from "next-vibe/agent/skills/definition";
import { describe, expect, it } from "vitest";

import { withRequestParams } from "./use-request-in-address";

const skills = skillsDefinitions.GET;

describe("withRequestParams", () => {
  const page = new URLSearchParams("app=hr&arg.year=2026");

  it("keeps the search next to what the address already says", () => {
    expect(
      withRequestParams(page, skills, { search: "Anna" })?.toString(),
    ).toBe("app=hr&arg.year=2026&arg.search=Anna");
  });

  it("replaces a value and drops a cleared one", () => {
    expect(
      withRequestParams(page, skills, { year: 2027 })?.toString(),
    ).toBe("app=hr&arg.year=2027");
    expect(
      withRequestParams(page, skills, { year: undefined })?.toString(),
    ).toBe("app=hr");
  });

  it("leaves long text and secrets out", () => {
    expect(
      withRequestParams(page, skills, { search: "x".repeat(200) }),
    ).toBeUndefined();
    expect(
      withRequestParams(page, skills, { apiKey: "x" }),
    ).toBeUndefined();
  });
});
