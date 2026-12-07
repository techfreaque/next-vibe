import { expect, it } from "bun:test";

import {
  isValidSkillLookupId,
  legacyVariantFileSlugCandidates,
  matchLegacyVariantFileId,
  parseSkillId,
} from "./slugify";

it("lists every dash prefix of a legacy cortex file name as a slug candidate", () => {
  expect(legacyVariantFileSlugCandidates("sample-uncensored-cheap")).toEqual([
    "sample",
    "sample-uncensored",
  ]);
  expect(legacyVariantFileSlugCandidates("sample")).toEqual([]);
  expect(legacyVariantFileSlugCandidates("sample__cheap")).toEqual([]);
  expect(legacyVariantFileSlugCandidates("Not A Slug")).toEqual([]);
});

it("resolves a legacy <slug>-<variant> name only to a skill that has that variant", () => {
  const skills = [
    { slug: "sample", variantIds: ["uncensored-cheap"] },
    { slug: "sample-uncensored", variantIds: ["fast"] },
    { slug: null, variantIds: ["cheap"] },
  ];
  expect(matchLegacyVariantFileId("sample-uncensored-cheap", skills)).toEqual({
    skillId: "sample",
    variantId: "uncensored-cheap",
  });
  expect(matchLegacyVariantFileId("sample-uncensored-fast", skills)).toEqual({
    skillId: "sample-uncensored",
    variantId: "fast",
  });
  expect(matchLegacyVariantFileId("sample-missing", skills)).toBeNull();
});

it("keeps merged ids from the canonical cortex file names parseable", () => {
  expect(parseSkillId("sample__uncensored-cheap")).toEqual({
    skillId: "sample",
    variantId: "uncensored-cheap",
  });
  expect(isValidSkillLookupId("sample__uncensored-cheap")).toBe(true);
});
