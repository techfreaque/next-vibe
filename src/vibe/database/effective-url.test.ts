import { afterEach, beforeEach, describe, expect, it } from "bun:test";

import { resolveHermesDatabaseUrl } from "./effective-url";

const KEYS = ["HERMES_DATABASE_URL", "PREVIEW_DB_PORT"] as const;
const saved = new Map(KEYS.map((key) => [key, process.env[key]]));
const HERMES = "postgres://postgres:postgres@localhost:5433/hermes";

beforeEach(() => {
  for (const key of KEYS) {
    delete process.env[key];
  }
});

afterEach(() => {
  for (const [key, value] of saved) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
});

describe("the Hermes database", () => {
  it.each([
    "postgres://postgres:postgres@localhost:5432/atlas_main",
    "postgres://atlas:secret@127.0.0.1:5432/atlas_main?sslmode=disable",
    "postgres://postgres:postgres@[::1]:5432/atlas",
    "file:./chat-data/data.db",
  ])("takes nothing over from Atlas at %s", (atlas) => {
    expect(resolveHermesDatabaseUrl(atlas)).toBe(HERMES);
  });

  it("stays the same when it is resolved again", () => {
    expect(resolveHermesDatabaseUrl(HERMES)).toBe(HERMES);
  });

  it("follows PREVIEW_DB_PORT", () => {
    process.env["PREVIEW_DB_PORT"] = "5499";
    expect(
      resolveHermesDatabaseUrl("postgres://a:b@localhost:5432/atlas"),
    ).toBe("postgres://postgres:postgres@localhost:5499/hermes");
  });

  it("is the configured one whatever Atlas uses", () => {
    process.env["HERMES_DATABASE_URL"] = "postgres://h:h@db.example.com/own";
    expect(
      resolveHermesDatabaseUrl("postgres://a:b@other.example.com/atlas"),
    ).toBe("postgres://h:h@db.example.com/own");
  });

  it("is an error that names the setting when Atlas is on another machine", () => {
    expect(() =>
      resolveHermesDatabaseUrl("postgres://a:b@db.example.com:5432/atlas"),
    ).toThrow(/Set HERMES_DATABASE_URL/);
  });
});
