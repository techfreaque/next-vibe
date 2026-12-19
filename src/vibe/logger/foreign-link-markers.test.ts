import { describe, expect, it } from "bun:test";

import { foreignLinkMarkers } from "./global-error-listeners";

describe("foreign link markers", () => {
  it("names the injector by markup and Google Fonts families, never page text", () => {
    expect(
      foreignLinkMarkers({
        id: "ext-font",
        className: "",
        href: "https://fonts.googleapis.com/css2?family=Roboto:wght@400;700&family=Noto+Sans&display=swap",
        getAttributeNames: () => ["rel", "href", "id", "data-ext"],
      }),
    ).toEqual({
      id: "ext-font",
      className: null,
      attributes: "id,data-ext",
      queryKeys: "family,display",
      fontFamilies: "Roboto|Noto Sans",
    });
  });

  it("keeps the markup names when the href does not parse", () => {
    expect(
      foreignLinkMarkers({
        id: "",
        className: "a b",
        href: "",
        getAttributeNames: () => ["rel"],
      }),
    ).toEqual({
      id: null,
      className: "a b",
      attributes: null,
      queryKeys: null,
      fontFamilies: null,
    });
  });
});
