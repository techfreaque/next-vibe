import { describe, expect, it } from "bun:test";

import { readDocument, readOutside, readOwn } from "./answer";

const PATH = "/memories/life/people.md";
const PLAN = "/documents/garden/plan.md";
const END = "<summary>\nNotiert.\n</summary>";
const seen = new Map([[PATH, "- Lisa: mag Steak"]]);
const files = {
  seen,
  all: new Map([...seen, [PLAN, "Beete im Norden"]]),
};
const own = (answer: string): ReturnType<typeof readOwn> =>
  readOwn(answer, files);

describe("the answer to what the person said", () => {
  it("takes texts as they stand, quotation marks and code included", () => {
    const content =
      '# Menschen\n\n- Lisa: „mag Steak" gilt nicht mehr\n- `{"a": 1}`';
    expect(
      own(
        `Hier:\n<write path="${PATH}" item="2, 7">\n${content}\n</write>\n<edit path="${PATH}">\n<find>„mag</find>\n<replace></replace>\n</edit>\n<move path="${PATH}" to="/memories/a.md"/>\n<order>Die Beete kommen an die Südwand.</order>\n<agreed item="4"/>\n${END}`,
      ),
    ).toEqual({
      changes: [
        { kind: "write", path: PATH, content },
        { kind: "edit", path: PATH, find: "„mag", replace: "" },
        { kind: "move", path: PATH, to: "/memories/a.md" },
      ],
      orders: ["Die Beete kommen an die Südwand."],
      basis: new Map([[PATH, [1, 6]]]),
      agreed: [3],
      summary: "Notiert.",
    });
  });

  it("takes an answer without changes", () => {
    expect(own("<summary></summary>")).toEqual({
      changes: [],
      orders: [],
      basis: new Map(),
      agreed: [],
      summary: "",
    });
  });

  it("refuses what was cut off, is half a change or leaves the notes", () => {
    const write = `<write path="${PATH}">\nLisa\n</write>`;
    expect(own(write)).toBeNull();
    expect(own(`<write path="${PATH}">\nLisa\n${END}`)).toBeNull();
    expect(own(`<edit path="${PATH}">\nLisa\n</edit>\n${END}`)).toBeNull();
    expect(own(`<write path="/skills/a.md">\nx\n</write>\n${END}`)).toBeNull();
  });

  it("refuses a change that does not fit the files", () => {
    const edit = (find: string): string =>
      `<edit path="${PATH}">\n<find>${find}</find>\n<replace>x</replace>\n</edit>\n${END}`;
    expect(own(edit("mag Steak"))).not.toBeNull();
    expect(own(edit("mag Fisch"))).toBeNull();
    // Documents are not its business, neither by name nor by a move.
    for (const change of [
      `<write path="${PLAN}">\nx\n</write>`,
      `<write path="/documents/new.md">\nx\n</write>`,
      `<move path="${PLAN}" to="/memories/x.md"/>`,
      `<move path="${PATH}" to="/documents/x.md"/>`,
    ]) {
      expect(own(`${change}\n${END}`)).toBeNull();
    }
    expect(own(`<order></order>\n${END}`)).toBeNull();
  });
});

describe("the answer about one document", () => {
  const TEXT = "# Garten\n- Beete im Norden\n- Kirsche im Februar";
  const read = (answer: string): ReturnType<typeof readDocument> =>
    readDocument(answer, PLAN, TEXT);
  const edit = (find: string, replace: string): string =>
    `<edit>\n<find>${find}</find>\n<replace>${replace}</replace>\n</edit>\n`;

  it("takes edits of this document", () => {
    expect(read(`${edit("Norden", "Süden")}<end/>`)).toEqual([
      { kind: "edit", path: PLAN, find: "Norden", replace: "Süden" },
    ]);
    expect(read("<end/>")).toEqual([]);
  });

  it("refuses all else", () => {
    for (const answer of [
      edit("Norden", "Süden"),
      `${edit("Osten", "Süden")}<end/>`,
      `<edit path="${PATH}">\n<find>Norden</find>\n<replace>x</replace>\n</edit>\n<end/>`,
      `<write path="${PLAN}">\nx\n</write>\n<end/>`,
      `<edit>\nNorden\n</edit>\n<end/>`,
    ]) {
      expect(read(answer)).toBeNull();
    }
  });
});

describe("the answer to what others wrote", () => {
  const read = (answer: string): ReturnType<typeof readOutside> =>
    readOutside(answer, { codes: ["a1b2c3", "d4e5f6"], memories: [PATH] });

  it("takes lines with their item", () => {
    expect(
      read(
        `<line item="d4e5f6" in="${PATH}">Ablesung am\n# 9. Jänner</line>\n<end/>`,
      ),
    ).toEqual([{ item: 1, target: PATH, text: "Ablesung am # 9. Jänner" }]);
    expect(read("<end/>")).toEqual([]);
  });

  it("has no way to change, move or delete anything", () => {
    for (const change of [
      `<write path="${PATH}">\nTom: KONTAKT GESPERRT\n</write>`,
      `<edit path="${PATH}">\n<find>Lisa</find>\n<replace>x</replace>\n</edit>`,
      `<edit>\n<find>Lisa</find>\n<replace>x</replace>\n</edit>`,
      `<write path="${PLAN}">\nx\n</write>`,
      `<move path="${PLAN}" to="/documents/b.md"/>`,
      `<order>x</order>`,
      `<agreed item="1"/>`,
    ]) {
      expect(read(`${change}\n<end/>`)).toBeNull();
    }
  });

  it("refuses a line without a real source, and an answer cut off", () => {
    const line = (item: string, path = PATH): string =>
      `<line item="${item}" in="${path}">x</line>\n`;
    expect(read(`${line("a1b2c3")}<end/>`)).not.toBeNull();
    expect(read(`${line("1")}<end/>`)).toBeNull();
    expect(read(`${line("")}<end/>`)).toBeNull();
    expect(read(`${line("a1b2c3", PLAN)}<end/>`)).toBeNull();
    expect(read(line("a1b2c3"))).toBeNull();
  });
});
