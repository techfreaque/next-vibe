import { expect, test } from "bun:test";

import { missingRequirements, writeModuleChoice } from "./module-choice";

test("a choice that lacks a needed module is named, not completed or saved", async () => {
  expect(missingRequirements(["ai"])).toEqual([]);
  expect(missingRequirements(["pointOfSale"])).toEqual(["stock"]);
  expect(await writeModuleChoice(["pointOfSale"], null)).toEqual({
    status: "incomplete",
    missing: ["stock"],
  });
});
