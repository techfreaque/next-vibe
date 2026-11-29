import skillsDefinitions from "next-vibe/agent/skills/definition";
import { SkillSourceFilter } from "next-vibe/agent/skills/enum";
import { describe, expect, it } from "vitest";

import {
  buildViewUrl,
  decodeNavigationParams,
  encodeNavigationParams,
  getEndpointPageHref,
  isPlainNavigation,
  NAV_VIEW_PARAM,
} from "./navigation-url-state";

const skills = skillsDefinitions.GET;

describe("widget navigation URL state", () => {
  it("compacts enum values and expands them back", () => {
    const encoded = encodeNavigationParams(skills, {
      data: { sourceFilter: SkillSourceFilter.MY },
    });
    expect(encoded).toEqual({ sourceFilter: "my" });
    const decoded = decodeNavigationParams(
      skills,
      new URLSearchParams("sourceFilter=my&utm_source=x"),
    );
    expect(decoded.data).toEqual({ sourceFilter: SkillSourceFilter.MY });
    expect(decoded.keys).toEqual(["sourceFilter"]);
  });

  it("keeps secret-looking and oversized data out of the URL", () => {
    expect(
      encodeNavigationParams(skills, { data: { query: "x".repeat(500) } }),
    ).toBeNull();
  });

  it("links endpoints with their own page", () => {
    expect(
      getEndpointPageHref(
        skills,
        { data: { sourceFilter: SkillSourceFilter.MY } },
        "en-US",
      ),
    ).toBe("/en-US/skills?sourceFilter=my#manage-skills");
  });

  it("replaces only the params a previous view wrote", () => {
    const url = buildViewUrl(
      "/en-US/user/settings",
      "?utm_source=x&view=old&section=a",
      ["section"],
      { endpoint: skills, params: { query: "abc" } },
    );
    const search = new URL(url, "http://x").searchParams;
    expect(search.get("utm_source")).toBe("x");
    expect(search.get("section")).toBeNull();
    expect(search.get(NAV_VIEW_PARAM)).not.toBeNull();
    expect(search.get("query")).toBe("abc");
    expect(
      buildViewUrl("/p", "?view=old&section=a", ["section"], null),
    ).toBe("/p");
  });

  it("never turns pickers or callback flows into page links", () => {
    const base = { endpoint: skills, params: {}, timestamp: 0 };
    expect(isPlainNavigation(base)).toBe(true);
    expect(isPlainNavigation({ ...base, renderInModal: true })).toBe(false);
    expect(
      isPlainNavigation({ ...base, pickerCallback: (): void => undefined }),
    ).toBe(false);
    expect(isPlainNavigation({ ...base, popNavigationOnSuccess: 1 })).toBe(
      false,
    );
  });
});
