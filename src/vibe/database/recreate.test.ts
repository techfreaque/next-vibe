import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { Pool } from "pg";

import { databaseEnv } from "./env";
import { databaseServerAnswers, recreateDatabase } from "./recreate";

const isPostgres = /^postgres/.test(databaseEnv.DATABASE_URL);

it("never empties a database on another machine", async () => {
  expect(
    await recreateDatabase("postgres://a:b@db.example.com:5432/shop"),
  ).toBe(false);
  expect(await recreateDatabase("postgres://a:b@localhost:5432/")).toBe(false);
});

it("says when no server answers", async () => {
  expect(await databaseServerAnswers("postgres://a:b@127.0.0.1:1/shop")).toBe(
    false,
  );
});

describe.skipIf(!isPostgres)("with a PostgreSQL server", () => {
  const own = `recreate-own-${process.pid}`;
  const other = `recreate-other-${process.pid}`;
  const admin = new Pool({ connectionString: databaseEnv.DATABASE_URL });
  const urlOf = (name: string): string => {
    const url = new URL(databaseEnv.DATABASE_URL);
    url.pathname = `/${name}`;
    return url.toString();
  };
  const query = async (name: string, sql: string): Promise<number | null> => {
    const pool = new Pool({ connectionString: urlOf(name) });
    try {
      return (await pool.query(sql)).rowCount;
    } finally {
      await pool.end();
    }
  };

  beforeAll(async () => {
    for (const name of [own, other]) {
      await admin.query(`CREATE DATABASE "${name}"`);
      await query(name, "CREATE TABLE kept AS SELECT 1 AS id");
    }
  });
  afterAll(async () => {
    for (const name of [own, other]) {
      await admin.query(`DROP DATABASE IF EXISTS "${name}"`);
    }
    await admin.end();
  });

  it("empties only the database it is given", async () => {
    expect(await recreateDatabase(urlOf(own))).toBe(true);
    const tables = "SELECT 1 FROM pg_tables WHERE tablename = 'kept'";
    expect(await query(own, tables)).toBe(0);
    expect(await query(other, tables)).toBe(1);
  });

  it("creates a database that is missing", async () => {
    await admin.query(`DROP DATABASE "${own}"`);
    expect(await databaseServerAnswers(urlOf(own))).toBe(true);
    expect(await recreateDatabase(urlOf(own))).toBe(true);
    expect(await query(own, "SELECT 1")).toBe(1);
  });
});
