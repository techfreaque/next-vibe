import { describe, expect, it } from "bun:test";


import { mergeDiverseResults, selectSearchEngine } from "./engine-selection";
import { SearchProvider } from "./enum";

describe("selectSearchEngine", () => {
  it("lets the user's saved engine win over an AI pick and diverse mode", () => {
    expect(
      selectSearchEngine({
        requested: SearchProvider.MOJEEK,
        saved: SearchProvider.KAGI,
        diverse: true,
        agent: true,
      }),
    ).toEqual({ provider: SearchProvider.KAGI, diverse: false });
  });
  it("uses the AI pick when nothing is saved (or saved is AUTO)", () => {
    expect(
      selectSearchEngine({
        requested: SearchProvider.YEP,
        saved: SearchProvider.AUTO,
        diverse: false,
        agent: true,
      }),
    ).toEqual({ provider: SearchProvider.YEP, diverse: false });
    expect(
      selectSearchEngine({
        requested: null,
        saved: null,
        diverse: true,
        agent: true,
      }),
    ).toEqual({ provider: null, diverse: true });
  });
  it("lets a human's form choice win over their saved engine", () => {
    expect(
      selectSearchEngine({
        requested: SearchProvider.BRAVE,
        saved: SearchProvider.KAGI,
        diverse: false,
        agent: false,
      }),
    ).toEqual({ provider: SearchProvider.BRAVE, diverse: false });
    expect(
      selectSearchEngine({
        requested: null,
        saved: SearchProvider.KAGI,
        diverse: false,
        agent: false,
      }),
    ).toEqual({ provider: SearchProvider.KAGI, diverse: false });
  });
});

describe("mergeDiverseResults", () => {
  const r = (url: string): { title: string; url: string; snippet: string } => ({
    title: url,
    url,
    snippet: "",
  });
  it("interleaves, dedupes by normalized URL and caps the count", () => {
    const merged = mergeDiverseResults(
      [
        [r("https://www.a.com/x/"), r("https://b.com/1"), r("https://c.com/")],
        [r("https://a.com/x"), r("https://d.com/"), r("https://e.com/")],
      ],
      4,
    );
    expect(merged.map((m) => m.url)).toEqual([
      "https://www.a.com/x/",
      "https://b.com/1",
      "https://d.com/",
      "https://c.com/",
    ]);
  });
});

