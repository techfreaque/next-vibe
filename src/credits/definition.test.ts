import { expect, it } from "bun:test";
import { getFullPath } from "next-vibe/core/core-utils/path";

import { getRouteHandler } from "@/generated/routes/handlers";

import definitions from "./definition";

it("resolves the short credits name to the existing balance tool", async () => {
  expect(definitions.GET.aliases).toEqual(["credits-balance", "credits"]);
  expect(getFullPath("credits")).toBe("credits-balance");
  expect(getFullPath("credits_GET")).toBe("credits-balance");
  const handler = await getRouteHandler("credits");
  expect(handler).not.toBeNull();
  expect(handler).toBe(await getRouteHandler("credits-balance"));
});
