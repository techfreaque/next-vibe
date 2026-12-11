import { describe, expect, it } from "bun:test";

import {
  describeMigrationJournalProblems,
  findMigrationJournalProblems,
} from "./migration-journal";

const journal = (tags: string[]): string =>
  JSON.stringify({ version: "7", entries: tags.map((tag) => ({ tag })) });

describe("findMigrationJournalProblems", () => {
  it("accepts a journal whose every tag has its SQL file", () => {
    expect(
      findMigrationJournalProblems(journal(["0001_a", "0002_b"]), [
        "0001_a.sql",
        "0002_b.sql",
        "meta",
        "README.md",
      ]),
    ).toEqual([]);
  });

  it("names a journal tag without its SQL file and a SQL file without a tag", () => {
    const problems = findMigrationJournalProblems(
      journal(["0001_a", "0002_b"]),
      ["0001_a.sql", "0003_c.sql"],
    );
    expect(problems).toEqual([
      { kind: "missingSql", tag: "0002_b" },
      { kind: "unjournaledSql", tag: "0003_c" },
    ]);
    expect(describeMigrationJournalProblems(problems)).toBe(
      "journal lists 0002_b but drizzle/0002_b.sql is missing; drizzle/0003_c.sql has no journal entry",
    );
  });

  it("names a duplicated tag and an unreadable journal", () => {
    expect(
      findMigrationJournalProblems(journal(["0001_a", "0001_a"]), [
        "0001_a.sql",
      ]),
    ).toEqual([{ kind: "duplicateTag", tag: "0001_a" }]);
    expect(findMigrationJournalProblems("{", [])[0]?.kind).toBe(
      "unreadableJournal",
    );
    expect(findMigrationJournalProblems("{}", [])[0]?.kind).toBe(
      "unreadableJournal",
    );
  });
});
