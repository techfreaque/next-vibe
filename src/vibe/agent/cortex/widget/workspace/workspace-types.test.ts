import { describe, expect, it } from "bun:test";

import { typedFileName, typedFolderName } from "./entry/entry-name";
import { canEditFormatted, splitHeader } from "./file/file-content";
import { realHref } from "./entry/real-href";
import {
  bestOfEach,
  findLoaded,
  type CortexEntry,
  type Place,
  placeFromSearch,
  placeToSearch,
  readWorkspaceSession,
  similarPaths,
  sortEntries,
  writeWorkspaceSession,
} from "./workspace-types";

const THREAD = "5102b67e-5bcd-4470-b6bd-d2eda7cebd37";

describe("what a reload keeps", () => {
  it("brings open files and folders back", () => {
    const session = {
      files: ["/documents/notes/a.md", "/memories/identity/name.md"],
      expanded: ["/documents", "/documents/notes"],
    };
    expect(readWorkspaceSession(writeWorkspaceSession(session))).toEqual(
      session,
    );
  });

  it("ignores lines it does not know, and starts empty", () => {
    expect(
      readWorkspaceSession(
        "T:/documents/a.md\nX:/nope\nT:relative\n\nE:/documents",
      ),
    ).toEqual({
      files: ["/documents/a.md"],
      expanded: ["/documents"],
    });
    expect(readWorkspaceSession(null)).toEqual({ files: [], expanded: [] });
  });
});

describe("the address of a place", () => {
  it("leads back to the same place", () => {
    const places: Place[] = [
      { view: "start" },
      { view: "browse" },
      { view: "changes" },
      { view: "trash" },
      { view: "search", query: "rent & power" },
      { view: "folder", path: "/documents/projects" },
      { view: "file", path: "/documents/Ä b.md" },
    ];
    for (const place of places) {
      expect(
        placeFromSearch(new URLSearchParams(placeToSearch(place))),
      ).toEqual(place);
    }
  });

  it("shows the start for an address that names nothing", () => {
    expect(
      placeFromSearch(new URLSearchParams("path=notes.md&view=else")),
    ).toEqual({
      view: "start",
    });
  });
});

describe("where a live file leads", () => {
  it("opens the chat or the skill itself", () => {
    expect(realHref(`/threads/private/plan-${THREAD}.md`)).toBe(
      `/threads/private/${THREAD}`,
    );
    expect(realHref("/skills/cooking-helper.md")).toBe("/skill/cooking-helper");
  });

  it("leaves a person's own file here", () => {
    expect(realHref("/documents/skills/a.md")).toBeNull();
    expect(realHref("/threads/private")).toBeNull();
  });
});

describe("typed names", () => {
  it("become paths, and a file without an ending a note", () => {
    expect(typedFolderName(" Tax / 2026 ")).toBe("Tax---2026");
    expect(typedFileName("Shopping list")).toBe("Shopping-list.md");
    expect(typedFileName("costs.csv")).toBe("costs.csv");
  });
});

describe("editing with formatting", () => {
  it("is offered only where nothing can get lost", () => {
    expect(canEditFormatted("# Plan\n\n- one\n- **two**\n")).toBe(true);
    for (const text of [
      "| a | b |\n|---|---|",
      "- [ ] call",
      "```\ncode\n```",
      "![Lisa](/api/a.png)",
      `[Lisa](cortex:${THREAD})`,
    ]) {
      expect(canEditFormatted(text)).toBe(false);
    }
  });

  it("keeps the header out of the editor", () => {
    const text = "---\npinned: true\n---\n\nAlways short.\n";
    expect(splitHeader(text)).toEqual([
      "---\npinned: true\n---\n\n",
      "Always short.\n",
    ]);
    // Four dashes are a header too, a text without one stays whole.
    expect(splitHeader(`-${text}`.replace("\n---\n", "\n----\n"))).toEqual([
      "----\npinned: true\n----\n\n",
      "Always short.\n",
    ]);
    expect(splitHeader("\n\nNo header.")).toEqual(["", "\n\nNo header."]);
  });
});

describe("sorting a folder", () => {
  const entry = (
    name: string,
    nodeType: string,
    size: number,
  ): CortexEntry => ({
    name,
    entryPath: `/documents/${name}`,
    nodeType,
    size,
    updatedAt: undefined,
  });
  const entries = [
    entry("note-10.md", "file", 1),
    entry("note-2.md", "file", 9),
    entry("zoo", "dir", 0),
  ];
  const names = (key: "name" | "size", descending: boolean): string[] =>
    sortEntries(entries, { key, descending }, ({ name }) => name, "en").map(
      ({ name }) => name,
    );

  it("puts folders first and counts numbers as numbers", () => {
    expect(names("name", false)).toEqual(["zoo", "note-2.md", "note-10.md"]);
    expect(names("size", true)).toEqual(["zoo", "note-2.md", "note-10.md"]);
    expect(names("size", false)).toEqual(["zoo", "note-10.md", "note-2.md"]);
  });
});

describe("a file that is not there", () => {
  it("offers files that share a word with it, closest first", () => {
    const paths = [
      "/documents/tax.md",
      "/documents/projects/moving/moving-plan.md",
      "/documents/moving-costs-2025.md",
    ];
    expect(
      similarPaths("/documents/projects/moving-plan.md", paths, "en-US"),
    ).toEqual([paths[1], paths[2]]);
    expect(similarPaths("/documents/recipes.md", paths, "en-US")).toEqual([]);
  });
});

describe("what the search box offers while somebody types", () => {
  const files = [
    {
      path: "/memories/a.md",
      name: "Projects",
      isFolder: false,
      text: "The website goes live in February. Moving the flat to Graz in March",
    },
    { path: "/documents/graz.md", name: "Graz", isFolder: false },
    { path: "/documents/b.md", name: "Recipes", isFolder: false, text: "Rice" },
  ];

  it("names first, then texts with the words around the hit", () => {
    const found = findLoaded("graz", files, "en-US");
    expect(found.map(({ path }) => path)).toEqual([
      "/documents/graz.md",
      "/memories/a.md",
    ]);
    expect(found[0]?.around).toBeUndefined();
    expect(found[1]?.around).toStartWith("… ");
    expect(found[1]?.around).toContain("to Graz in March");
  });

  it("the best memory, document and chat, in the order they were found", () => {
    const hits = [
      "/memories/a.md",
      "/memories/b.md",
      "/memories/c.md",
      "/uploads/d.pdf",
      "/documents/e.md",
      "/documents/f.md",
      "/threads/private/g.md",
    ].map((path) => ({ path }));
    expect(bestOfEach(hits, 5).map(({ path }) => path)).toEqual([
      "/memories/a.md",
      "/memories/b.md",
      "/memories/c.md",
      "/documents/e.md",
      "/threads/private/g.md",
    ]);
    expect(bestOfEach(hits.slice(0, 2), 5)).toEqual(hits.slice(0, 2));
  });

  it("nothing for an empty box", () => {
    expect(findLoaded(" ", files, "en-US")).toEqual([]);
  });
});
