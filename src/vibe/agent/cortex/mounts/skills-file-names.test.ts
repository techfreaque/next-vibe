import { expect, it, mock } from "bun:test";

void mock.module("next-vibe/database", () => ({
  db: {},
  trackPendingDbWork: (): void => undefined,
}));

it("names skill variant files by their merged skill id", async () => {
  const { variantFileName } = await import("./skills");
  expect(variantFileName("sample", "uncensored-cheap")).toBe(
    "sample__uncensored-cheap.md",
  );
  expect(variantFileName("sample", "default")).toBe("sample.md");
  expect(variantFileName("sample", null)).toBe("sample.md");
});

it("matches canonical and legacy variant file names to their skill", async () => {
  const { variantSuffixForSlug } = await import("./skills");
  expect(variantSuffixForSlug("sample__uncensored-cheap", "sample")).toBe(
    "uncensored-cheap",
  );
  expect(variantSuffixForSlug("sample-uncensored-cheap", "sample")).toBe(
    "uncensored-cheap",
  );
  expect(variantSuffixForSlug("sample", "sample")).toBeNull();
  expect(variantSuffixForSlug("other-cheap", "sample")).toBeNull();
});

it("derives a renamed skill's slug without eating dashes of the name", async () => {
  const { baseSlugFromFileName } = await import("./skills");
  expect(baseSlugFromFileName("new-name__fast", ["fast"])).toBe("new-name");
  expect(baseSlugFromFileName("new-name-fast", ["fast"])).toBe("new-name");
  expect(baseSlugFromFileName("my-new-skill", ["fast"])).toBe("my-new-skill");
});
