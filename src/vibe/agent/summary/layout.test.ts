import { expect, test } from "bun:test";
import { getEndpointModule } from "next-vibe/core/installation-modules/catalog";

import { aiSummaryDashboard } from "./layout";

const ids = ({ blocks }: ReturnType<typeof aiSummaryDashboard>): string[] =>
  blocks.map(({ id }) => id);

test("a private installation sees no figures of public chats and community skills", () => {
  expect(ids(aiSummaryDashboard(true))).toContain("moderation");
  const closed = ids(aiSummaryDashboard(false));
  expect(closed).not.toContain("moderation");
  expect(closed).not.toContain("skills");
  expect(closed).toContain("attention");
});

test("the tools for public content belong to the website", () => {
  for (const path of [
    ["vibe", "agent", "refusal-index", "runs"],
    ["vibe", "agent", "chat", "moderation"],
    ["vibe", "agent", "skills", "moderation"],
  ]) {
    expect(getEndpointModule(path)).toBe("website");
  }
  expect(getEndpointModule(["vibe", "agent", "skills"])).toBe("ai");
});
