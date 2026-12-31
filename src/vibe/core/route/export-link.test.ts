import { describe, expect, it } from "bun:test";

import { linkLongExport } from "./export-link";

describe("linkLongExport", () => {
  const path = ["vibe", "export"];

  it("keeps a text a model can read and links both files", () => {
    expect(
      linkLongExport({ json: "{}", markdown: "# A" }, path, "en-US", 10),
    ).toEqual({
      json: "{}",
      jsonUrl: "/api/en-US/vibe/export?download=json",
      markdown: "# A",
      markdownUrl: "/api/en-US/vibe/export?download=markdown",
    });
  });

  it("leaves out only the text that is too long", () => {
    const linked = linkLongExport(
      { json: "x".repeat(11), markdown: "x".repeat(10) },
      path,
      "en-US",
      10,
    );
    expect(linked.json).toBe("");
    expect(linked.markdown).toHaveLength(10);
  });
});
