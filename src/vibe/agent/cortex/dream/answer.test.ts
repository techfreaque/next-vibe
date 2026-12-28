import { describe, expect, it } from "bun:test";

import { readProposal } from "./run";

const PATH = "/memories/life/people.md";
const END = "<summary>\nNotiert.\n</summary>";

describe("the answer of a memory run", () => {
  it("takes texts as they stand, quotation marks and code included", () => {
    const content = '# Menschen\n\n- Lisa: „mag Steak" gilt nicht mehr\n- `{"a": 1}`';
    expect(
      readProposal(
        `Hier:\n<write path="${PATH}">\n${content}\n</write>\n<edit path="${PATH}">\n<find>„mag</find>\n<replace></replace>\n</edit>\n<move path="${PATH}" to="/documents/a.md"/>\n${END}`,
      ),
    ).toEqual({
      changes: [
        { kind: "write", path: PATH, content },
        { kind: "edit", path: PATH, find: "„mag", replace: "" },
        { kind: "move", path: PATH, to: "/documents/a.md" },
      ],
      summary: "Notiert.",
    });
  });

  it("takes an answer without changes", () => {
    expect(readProposal("<summary></summary>")).toEqual({
      changes: [],
      summary: "",
    });
  });

  it("refuses what was cut off, is half a change or leaves the notes", () => {
    const write = `<write path="${PATH}">\nLisa\n</write>`;
    expect(readProposal(write)).toBeNull();
    expect(readProposal(`<write path="${PATH}">\nLisa\n${END}`)).toBeNull();
    expect(
      readProposal(`<edit path="${PATH}">\nLisa\n</edit>\n${END}`),
    ).toBeNull();
    expect(
      readProposal(`<write path="/skills/a.md">\nx\n</write>\n${END}`),
    ).toBeNull();
  });
});
