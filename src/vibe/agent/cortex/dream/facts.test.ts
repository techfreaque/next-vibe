import "server-only";

import { describe, expect, it } from "bun:test";

import { readOwn } from "./answer";
import { keepFacts, withLineBack, withoutSecrets } from "./facts";

const PEOPLE = "/memories/life/people.md";

/** What the server makes of an answer, message 1 being the first of `said`. */
async function decide(
  before: Record<string, string>,
  answer: string,
  said: string[],
): Promise<{ note: (path?: string) => string | undefined; doubts: string[] }> {
  const files = new Map(Object.entries(before));
  const own = readOwn(`${answer}\n<summary>\nx\n</summary>`, {
    seen: files,
    all: files,
  });
  if (!own) {
    return expect.unreachable("not an answer");
  }
  const { changes, doubts } = await keepFacts({ ...own, before: files, said });
  return {
    // Every change is a write here, or there was nothing to decide.
    note: (path = PEOPLE) =>
      changes.flatMap((change) =>
        change.kind === "write" && change.path === path ? [change.content] : [],
      )[0],
    doubts: doubts.map(({ text }) => text),
  };
}

const write = (content: string, item: string, path = PEOPLE): string =>
  `<write path="${path}" item="${item}">\n${content}\n</write>`;

describe("a fact goes only when the person named what it is about", () => {
  // Memory run on Atlas, 2026-12-28: Tom's help was gone after this.
  for (const [language, tom, left, lisa, vegetarian, said] of [
    [
      "en",
      "- Tom: helps with the move, has a Transporter van",
      "- Tom: has a Transporter van",
      "- Lisa (partner): birthday 3 May, likes steak",
      "- Lisa (partner): birthday 3 May, no meat since New Year",
      [
        "The move to Graz is settled, on 14 March.",
        "No, we do it with friends.",
        "Lisa has not eaten meat since New Year.",
      ],
    ],
    [
      "de",
      "- Tom: hilft beim Umzug, hat einen Transporter",
      "- Tom: hat einen Transporter",
      "- Lisa (Partnerin): Geburtstag 3. Mai, mag Steak",
      "- Lisa (Partnerin): Geburtstag 3. Mai, kein Fleisch seit Neujahr",
      [
        "Der Umzug nach Graz ist fix, am 14. März.",
        "Nein, das machen wir mit Freunden.",
        "Lisa isst seit Neujahr kein Fleisch mehr.",
      ],
    ],
  ] as const) {
    it(`keeps Tom's help and asks (${language})`, async () => {
      const before = { [PEOPLE]: `# P\n\n${lisa}\n${tom}` };
      // The first message shares "move" with the line, but not Tom.
      for (const item of ["2,3", "1,2,3"]) {
        const { note, doubts } = await decide(
          before,
          write(`# P\n\n${vegetarian}\n${left}`, item),
          [...said],
        );
        expect(note()).toBe(`# P\n\n${vegetarian}\n${tom}`);
        expect(doubts).toEqual([tom.slice(2)]);
      }
    });

    it(`lets it go when Tom is named (${language})`, async () => {
      const { doubts } = await decide(
        { [PEOPLE]: `# P\n\n${lisa}\n${tom}` },
        `<edit path="${PEOPLE}" item="1">\n<find>${tom}</find>\n<replace>${left}</replace>\n</edit>`,
        [
          language === "en"
            ? "Tom has no time that day."
            : "Tom hat an dem Tag keine Zeit.",
        ],
      );
      expect(doubts).toEqual([]);
    });
  }

  it("counts neither a bare yes nor a message that was not cited", async () => {
    const before = { [PEOPLE]: "- Tom: has a van" };
    for (const [item, said] of [
      ["1", "Yes, okay."],
      ["1", "Ja, passt."],
      ["", "Tom sold his van."],
      ["7", "Tom sold his van."],
    ] as const) {
      const { doubts } = await decide(before, write("- Ann: new", item), [
        said,
      ]);
      expect(doubts).toEqual(["Tom: has a van"]);
    }
  });

  it("puts a line back in its place, beside what is new", async () => {
    const { note, doubts } = await decide(
      { [PEOPLE]: "# P\n\n- Ann: tall\n- Tom: has a van\n- Zoe: cook\n" },
      write("# P\n\n- Ann: tall\n- Zoe: cook\n- Tom: has a bike", "1"),
      ["What a day."],
    );
    expect(note()).toBe(
      "# P\n\n- Ann: tall\n- Tom: has a van\n- Zoe: cook\n- Tom: has a bike",
    );
    expect(doubts).toEqual(["Tom: has a van"]);
  });

  it("does not ask about a line that only moved or was put in other words", async () => {
    const other = "/memories/tom.md";
    const { doubts } = await decide(
      { [PEOPLE]: "- Tom: has a van, lives in Graz\n- Ann: tall" },
      `${write("- Ann is tall", "1")}\n${write("# Tom\n- Tom lives in Graz\n- Tom has a van", "1", other)}`,
      ["What a day."],
    );
    expect(doubts).toEqual([]);
  });

  it("does not put a note away while something stands only there", async () => {
    const other = "/memories/tom.md";
    const before = { [PEOPLE]: "- Ann: tall", [other]: "- Tom: has a van" };
    const away = `---\narchived: true\n---\n- Tom: has a van`;
    const lost = await decide(
      before,
      `${write("- Ann: tall, 40", "1")}\n${write(away, "1", other)}`,
      ["Ann is 40."],
    );
    expect(lost.note(other)).toBeUndefined();
    expect(lost.note()).toBe("- Ann: tall, 40");
    const merged = await decide(
      before,
      `${write("- Ann: tall\n- Tom: has a van", "1")}\n${write(away, "1", other)}`,
      ["Ann is 40."],
    );
    expect(merged.note(other)).toBe(away);
  });
});

it("puts a removed line back in its place", () => {
  const head = "---\ntags: [a]\n---\n";
  const old = `${head}# People\n\n- Ann: tall\n- Tom: has a van\n- Eva: new`;
  const isTom = (line: string): boolean => line === "- Tom: has a van";
  const back = (text: string): string => withLineBack(text, old, isTom);
  // The note was changed in the meantime: that stays.
  expect(back(`${head}# People\n\n- Ann: tall\n- Eva: old\n- Zoe`)).toBe(
    `${head}# People\n\n- Ann: tall\n- Tom: has a van\n- Eva: old\n- Zoe`,
  );
  expect(back(old)).toBe(old);
});

it("never repeats a password in the text about the night", () => {
  const said = ["My wifi password is Zebra-4471-Kante, by 14 March."];
  expect(
    withoutSecrets("Left out: Zebra-4471-Kante. Move: 14 March 2027.", said),
  ).toBe("Left out: …. Move: 14 March 2027.");
});

it("does not ask about the hints of a template that the first real note replaces", async () => {
  const hint = "<!-- Who matters most? How are things with each? -->";
  const { note, doubts } = await decide(
    { [PEOPLE]: `# P\n\n${hint}` },
    write("# P\n\n- Ana visits on Sundays.", "1"),
    ["My sister Ana visits on Sundays."],
  );
  expect(doubts).toEqual([]);
  expect(note()).toBe("# P\n\n- Ana visits on Sundays.");
});
