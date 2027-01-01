import { randomUUID } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { eq } from "drizzle-orm";
import {
  createTestDatabase,
  migrateTestDatabase,
} from "next-vibe/tooling/testing/testing-suite/test-database";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { parseError } from "../../core/utils/parse-error";
import { users } from "./db";
import {
  changedPublicName,
  cleanPublicName,
  freePublicName,
  isPublicNameCollision,
  isPublicNameTaken,
  publicNameColumns,
  retryPublicNameRace,
  suggestPublicNames,
} from "./public-name";

let pg: PGlite;
let db: ReturnType<typeof drizzle>;

beforeAll(async () => {
  pg = await createTestDatabase();
  db = drizzle(pg);
});
afterAll(() => pg.close());

const row = (publicName: string): typeof users.$inferInsert => ({
  id: randomUUID(),
  email: `${randomUUID()}@fixture.invalid`,
  password: "!",
  privateName: "Alex",
  publicName,
  locale: "en-GLOBAL",
});
async function account(publicName: string): Promise<string> {
  const values = { ...row(publicName), ...publicNameColumns(publicName) };
  const [created] = await db
    .insert(users)
    .values(values)
    .returning({ id: users.id });
  return created.id;
}

describe("public names", () => {
  it("compares without case, spaces, width and invisible characters", async () => {
    await account("Jörg Maier");
    for (const same of [
      "jörg maier",
      "  JöRG   MAIER ",
      "Jo\u0308rg Maier",
      "Jörg\u00A0Maier",
      "Jö\u200Brg Maier",
      "Ｊörg Maier",
    ]) {
      expect(await isPublicNameTaken(db, same), same).toBe(true);
    }
    for (const other of ["Jorg Maier", "JörgMaier", "Jörg Maier 2"]) {
      expect(await isPublicNameTaken(db, other), other).toBe(false);
    }
  });

  it("stores no invisible characters and treats a blank name as none", () => {
    expect(cleanPublicName(" a\u202Eb \t c ")).toBe("ab c");
    expect(cleanPublicName("\u200B \u2060")).toBe("");
    expect(cleanPublicName("\u200D")).toBe("");
    expect(cleanPublicName("👩‍💻")).toBe("👩‍💻");
  });

  it("suggests free names that fit every form", async () => {
    await account("sam");
    const suggestions = await suggestPublicNames(db, "sam", 3);
    expect(new Set(suggestions).size).toBe(3);
    for (const name of suggestions) {
      expect(name).toMatch(/^sam_\d{2}$/);
      expect(await isPublicNameTaken(db, name)).toBe(false);
    }
    const [long] = await suggestPublicNames(db, "😀".repeat(100), 1);
    expect(long.isWellFormed()).toBe(true);
    expect(Array.from(long).length).toBeLessThanOrEqual(50);
  });

  it("still finds a name when every short number is gone", async () => {
    await account("bob");
    for (let number = 10; number < 100; number++) {
      await account(`bob_${number}`);
    }
    expect(await freePublicName(db, "Bob")).toMatch(/^Bob_\d{3}$/);
  });

  it("lets the database refuse the second writer and tries again", async () => {
    await account("mia");
    const refused = await account("MIA").then(
      () => null,
      (error) => parseError(error),
    );
    expect(refused && isPublicNameCollision(refused)).toBe(true);

    let attempts = 0;
    const id = await retryPublicNameRace(async () => {
      attempts++;
      // The first look came too early: the name was still free then.
      return account(attempts === 1 ? "Mia" : await freePublicName(db, "Mia"));
    });
    const [created] = await db.select().from(users).where(eq(users.id, id));
    expect(attempts).toBe(2);
    expect(created.publicName).toMatch(/^Mia_\d{2}$/);
  });

  it("does not repeat a write that failed for another reason", async () => {
    let attempts = 0;
    await expect(
      retryPublicNameRace(() => {
        attempts++;
        return Promise.reject(new Error("other"));
      }),
    ).rejects.toThrow("other");
    expect(attempts).toBe(1);
  });

  it("lets an old duplicate keep its name, but not take another's", async () => {
    await account("leo");
    const duplicate = row("leo");
    await db.insert(users).values(duplicate);
    const id = duplicate.id ?? "";
    expect(await changedPublicName(db, id, "Leo")).toEqual({
      publicName: "Leo",
    });
    expect(await changedPublicName(db, id, "sam")).toBeNull();
    const renamed = await changedPublicName(db, id, "leo the second");
    expect(renamed?.publicName).toBe("leo the second");
    await db
      .update(users)
      .set({ ...renamed })
      .where(eq(users.id, id));
    expect(await isPublicNameTaken(db, "LEO the second")).toBe(true);
  });
});

describe("the migration", () => {
  it("gives a shared name to who was visible, then to the oldest, and renames nobody", async () => {
    const old = await PGlite.create();
    await migrateTestDatabase(old, "20270101160118_unique_public_names");
    const add = async (
      name: string,
      day: number,
      slug: string | null = null,
    ): Promise<string> => {
      const id = randomUUID();
      await old.query(
        `INSERT INTO users (id, email, password, private_name, public_name, locale, created_at, creator_slug)
         VALUES ($1, $2, '!', 'p', $3, 'en-GLOBAL', $4, $5)`,
        [id, `${id}@fixture.invalid`, name, `2026-01-0${day}`, slug],
      );
      return id;
    };
    const oldest = await add("Emilé", 1);
    await add("  emilé ", 2);
    await add("kim", 1);
    const visible = await add("Kim", 2, "kim-draws");
    const alone = await add("only  one", 3);
    const before = await old.query(
      "SELECT id, public_name FROM users ORDER BY id",
    );
    await migrateTestDatabase(old);
    const after = await old.query(
      "SELECT id, public_name FROM users ORDER BY id",
    );
    expect(after.rows).toEqual(before.rows);
    const held = await old.query<{ id: string; public_name_key: string }>(
      "SELECT id, public_name_key FROM users WHERE public_name_key IS NOT NULL",
    );
    expect(
      Object.fromEntries(
        held.rows.map(({ id, public_name_key: key }) => [key, id]),
      ),
    ).toEqual({ emilé: oldest, kim: visible, "only one": alone });

    // The same compared form as the code, and what the version before writes.
    const migrated = drizzle(old);
    expect(await isPublicNameTaken(migrated, "EMILé")).toBe(true);
    await add("Emilé", 4);
    await old.query("UPDATE users SET public_name = 'kim' WHERE id = $1", [
      alone,
    ]);
    await old.close();
  });
});
