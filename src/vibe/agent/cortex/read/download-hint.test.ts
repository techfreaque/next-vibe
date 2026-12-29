import { describe, expect, it } from "bun:test";

import { translations as fetchUrlEn } from "../../tools/fetch-url-content/i18n/en";
import { translations as runCodeEn } from "../../tools/run-code/i18n/en";
import { translations as readEn } from "./i18n/en";

const LINK_RULE = "[filename](url)";

describe("download link guidance for the model", () => {
  it("tells the model to present download links as markdown links, not code", () => {
    for (const description of [
      readEn.get.description,
      runCodeEn.post.description,
      fetchUrlEn.get.description,
    ]) {
      expect(description).toContain(LINK_RULE);
      expect(description).toContain("never in backticks");
      expect(description).toContain("signed-in browser");
    }
  });
});
