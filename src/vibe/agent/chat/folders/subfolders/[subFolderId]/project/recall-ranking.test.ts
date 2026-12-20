import { describe, expect, it } from "vitest";

import { rankProjectExcerpts } from "./recall-ranking";

describe("Project excerpt ranking", () => {
  it("finds a late alias passage and includes a semantic match without word overlap", () => {
    const excerpts = rankProjectExcerpts(
      [
        {
          path: "/documents/projects/example/characters.md",
          name: "characters.md",
          content: `# Characters\n${"Opening material. ".repeat(600)}\n## Black Sable\nLeda used this alias to protect her brother.`,
          embedding: null,
        },
        {
          path: "/documents/projects/example/decoy.md",
          name: "decoy.md",
          content: "Events at the station.",
          embedding: [0, 1],
        },
        {
          path: "/documents/projects/example/plot.txt",
          name: "plot.txt",
          content: "The ferry sails at dawn.",
          embedding: [1, 0],
        },
      ],
      [{ text: "What did Black Sable do?", embedding: [1, 0], weight: 1 }],
    );

    expect(excerpts).toEqual([
      {
        path: "/documents/projects/example/characters.md",
        section: "Characters › Black Sable",
        line: 4,
        text: "Leda used this alias to protect her brother.",
      },
      {
        path: "/documents/projects/example/plot.txt",
        section: "",
        line: 1,
        text: "The ferry sails at dawn.",
      },
    ]);
  });

  it("limits the excerpt count, size and contribution of any one file", () => {
    const files = Array.from({ length: 10 }, (_, index) => ({
      path: `/documents/projects/example/scene-${index}.md`,
      name: `scene-${index}.md`,
      content: `# Meridian\n${"Meridian witnesses the return. ".repeat(100)}`,
      embedding: null,
    }));
    const excerpts = rankProjectExcerpts(files, [
      { text: "Meridian", embedding: null, weight: 1 },
    ]);
    expect(excerpts).toHaveLength(8);
    expect(new Set(excerpts.map(({ path }) => path)).size).toBe(4);
    expect(excerpts.every(({ text }) => text.length <= 600)).toBe(true);
  });
});
