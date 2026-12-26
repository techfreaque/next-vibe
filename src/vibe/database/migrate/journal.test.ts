import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { databaseEnv } from "../env";
import {
  applyMissingMigrations,
  dateNewEntriesLast,
  type MigrationJournal,
  readJournaledMigrations,
} from "./journal";
import { findUnappliedMigrations, type JournaledMigration } from "./match";

const migration = (
  tag: string,
  folderMillis: number,
  sql: string[] = [],
): JournaledMigration => ({ tag, hash: `hash-${tag}`, folderMillis, sql });

const journal = (...entries: [string, number][]): MigrationJournal => ({
  version: "7",
  dialect: "postgresql",
  entries: entries.map(([tag, when], idx) => ({
    idx,
    version: "7",
    when,
    tag,
    breakpoints: true,
  })),
});

describe("findUnappliedMigrations", () => {
  const all = [migration("a", 100), migration("b", 200), migration("c", 300)];

  it("finds an entry older than the newest applied one", () => {
    expect(
      findUnappliedMigrations(all, [
        { hash: "hash-a", createdAt: 100 },
        { hash: "hash-c", createdAt: 300 },
      ]).map(({ tag }) => tag),
    ).toEqual(["b"]);
  });

  it("knows an applied entry by tag, by timestamp after an edit, and by hash after re-dating", () => {
    expect(
      findUnappliedMigrations(all, [
        { hash: "a", createdAt: 999 },
        { hash: "hash-before-the-edit", createdAt: 200 },
        { hash: "hash-c", createdAt: 5 },
      ]),
    ).toEqual([]);
  });

  it("does not let one row prove two entries", () => {
    // c was applied at 200 and re-dated; b now carries that timestamp.
    expect(
      findUnappliedMigrations(all, [
        { hash: "hash-a", createdAt: 100 },
        { hash: "hash-c", createdAt: 200 },
      ]).map(({ tag }) => tag),
    ).toEqual(["b"]);
  });

  it("requires everything on an empty database and ignores unknown rows", () => {
    expect(findUnappliedMigrations(all, [])).toHaveLength(3);
    expect(
      findUnappliedMigrations(all, [{ hash: "newer", createdAt: 900 }]),
    ).toHaveLength(3);
  });

  it("reads this repository's journal with every tag on its own file", () => {
    const migrations = readJournaledMigrations("./drizzle");
    expect(migrations.length).toBeGreaterThan(300);
    expect(migrations[0]?.tag).toBe("20251107191741_groovy_misty_knight");
    expect(new Set(migrations.map(({ hash }) => hash)).size).toBe(
      migrations.length,
    );
  });
});

describe("dateNewEntriesLast", () => {
  it("moves new entries past one dated in the future", () => {
    const before = journal(["a", 100], ["b", 5000]);
    const after = journal(["a", 100], ["b", 5000], ["c", 300], ["d", 301]);
    expect(
      dateNewEntriesLast(before, after)?.entries.map(({ when }) => when),
    ).toEqual([100, 5000, 5001, 5002]);
  });

  it("leaves a journal in order alone", () => {
    const before = journal(["a", 100]);
    expect(dateNewEntriesLast(before, before)).toBeNull();
    expect(
      dateNewEntriesLast(before, journal(["a", 100], ["b", 200])),
    ).toBeNull();
  });
});

const isPostgres = /^postgres/.test(databaseEnv.DATABASE_URL);

describe.skipIf(!isPostgres)("applyMissingMigrations", () => {
  const name = `migrate_test_${process.pid}`;
  const admin = new Pool({ connectionString: databaseEnv.DATABASE_URL });
  const url = new URL(databaseEnv.DATABASE_URL);
  url.pathname = `/${name}`;
  let pool: Pool;

  beforeAll(async () => {
    await admin.query(`CREATE DATABASE ${name}`);
    pool = new Pool({ connectionString: url.toString() });
  });
  afterAll(async () => {
    await pool.end();
    await admin.query(`DROP DATABASE ${name}`);
    await admin.end();
  });

  const a = migration("a", 100, ["CREATE TABLE t (id int)"]);
  const b = migration("b", 200, ["ALTER TABLE t ADD COLUMN late int"]);
  const c = migration("c", 300, ["ALTER TABLE t ADD COLUMN newer int"]);

  it("applies a migration that arrives after a newer one, once", async () => {
    const db = drizzle(pool);
    expect(await applyMissingMigrations(db, [a, c])).toEqual({
      applied: ["a", "c"],
      late: [],
    });
    const runs = await Promise.all([
      applyMissingMigrations(db, [a, b, c]),
      applyMissingMigrations(db, [a, b, c]),
    ]);
    expect(runs.flatMap(({ applied }) => applied)).toEqual(["b"]);
    expect(runs.flatMap(({ late }) => late)).toEqual(["b"]);
    await pool.query("SELECT late, newer FROM t");
  });

  it("leaves nothing behind when one statement fails", async () => {
    const good = migration("d", 400, ["CREATE TABLE kept (id int)"]);
    const bad = migration("e", 500, ["ALTER TABLE missing ADD COLUMN x int"]);
    await expect(
      applyMissingMigrations(drizzle(pool), [a, b, c, good, bad]),
    ).rejects.toThrow();
    const { rows } = await pool.query<{ kept: string | null; count: string }>(
      `SELECT to_regclass('public.kept')::text AS kept,
        (SELECT count(*) FROM __drizzle_migrations__) AS count`,
    );
    expect(rows).toEqual([{ kept: null, count: "3" }]);
  });
});
