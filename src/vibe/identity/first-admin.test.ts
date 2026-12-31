import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  mock,
  test,
} from "bun:test";

import { PGlite } from "@electric-sql/pglite";
import { eq, is, SQL } from "drizzle-orm";
import { getTableConfig, PgDialect, type PgTable } from "drizzle-orm/pg-core";
import { drizzle } from "drizzle-orm/pglite";

import { defaultLocale } from "../core/i18n/core/config";
import { hashPassword, verifyPassword } from "./auth/password";
import {
  DEFAULT_ADMIN_EMAIL,
  DEFAULT_ADMIN_PASSWORD,
  DEFAULT_ADMIN_PASSWORDS,
} from "./default-admin-password";
import { UserRole } from "./roles/enum";
import { sessions } from "./session/db";
import { userRoles, users } from "./user/db";

const pg = new PGlite();
const db = drizzle(pg);
const identityEnv = {
  VIBE_ADMIN_USER_EMAIL: String(DEFAULT_ADMIN_EMAIL),
  VIBE_ADMIN_USER_PASSWORD: String(DEFAULT_ADMIN_PASSWORD),
};
let repository: typeof import("./first-admin").FirstAdminRepository;
let retire: typeof import("./placeholder-admin").retireShippedPlaceholderAdmin;

const login = {
  email: "owner@example.com",
  password: "an-own-password",
  locale: defaultLocale,
};
const shippedHashes: string[] = [];
let ownHash = "";

/** The columns, types and defaults the app declares, without foreign keys. */
function createTable(table: PgTable): string {
  const { name, columns } = getTableConfig(table);
  const definitions = columns.map((column) => {
    const { default: value } = column;
    const fallback = is(value, SQL)
      ? new PgDialect().sqlToQuery(value).sql
      : typeof value === "string" || typeof value === "boolean"
        ? `'${String(value)}'`
        : undefined;
    return [
      `"${column.name}"`,
      column.getSQLType(),
      column.isUnique ? "UNIQUE" : "",
      fallback === undefined ? "" : `DEFAULT ${fallback}`,
    ].join(" ");
  });
  return `CREATE TABLE "${name}" (${definitions.join(", ")})`;
}

async function addAdmin(email: string, password: string): Promise<string> {
  const id = crypto.randomUUID();
  await pg.query(
    `INSERT INTO users (id, email, password, private_name, public_name, locale)
     VALUES ($1, $2, $3, 'Fixture', 'Fixture', $4)`,
    [id, email, password, defaultLocale],
  );
  await pg.query("INSERT INTO user_roles (user_id, role) VALUES ($1, $2)", [
    id,
    UserRole.ADMIN,
  ]);
  return id;
}

describe("first administrator", () => {
  beforeAll(async () => {
    // The real tables, without the parts other modules own.
    for (const table of [users, userRoles, sessions]) {
      await pg.exec(createTable(table));
    }
    mock.module("../database", () => ({ db }));
    mock.module("./env", () => ({ identityEnv }));
    repository = (await import("./first-admin")).FirstAdminRepository;
    retire = (await import("./placeholder-admin"))
      .retireShippedPlaceholderAdmin;
    for (const password of DEFAULT_ADMIN_PASSWORDS) {
      shippedHashes.push(await hashPassword(password));
    }
    ownHash = await hashPassword("existing-own-password");
    // The embedded database starts slowly on a busy machine.
  }, 60_000);

  beforeEach(async () => {
    identityEnv.VIBE_ADMIN_USER_EMAIL = DEFAULT_ADMIN_EMAIL;
    await pg.exec("TRUNCATE users, user_roles, sessions");
  });

  afterAll(async () => {
    await pg.close();
  });

  test("a fresh installation is open and belongs to the person who creates the account", async () => {
    expect(await repository.isOpen()).toBe(true);
    expect(await repository.create(login)).toBe("created");
    const [admin] = await db
      .select({ email: users.email, password: users.password })
      .from(users)
      .innerJoin(userRoles, eq(userRoles.userId, users.id));
    expect(admin?.email).toBe(login.email);
    expect(await verifyPassword(login.password, admin?.password ?? "")).toBe(
      true,
    );
    expect(await repository.isOpen()).toBe(false);
    expect(
      await repository.create({ ...login, email: "second@example.com" }),
    ).toBe("closed");
  });

  test("two people at the same moment: one account", async () => {
    const results = await Promise.all([
      repository.create(login),
      repository.create({ ...login, email: "second@example.com" }),
    ]);
    expect(results.toSorted()).toEqual(["closed", "created"]);
    expect(await db.select({ id: users.id }).from(users)).toHaveLength(1);
  });

  test("every shipped password keeps an existing installation open, also under an own email", async () => {
    for (const [email, hash] of [
      [DEFAULT_ADMIN_EMAIL, shippedHashes[0]],
      ["boss@example.com", shippedHashes[1]],
    ]) {
      await pg.exec("TRUNCATE users, user_roles, sessions");
      identityEnv.VIBE_ADMIN_USER_EMAIL = email ?? "";
      const id = await addAdmin(email ?? "", hash ?? "");
      await pg.query(
        "INSERT INTO sessions (id, user_id, token, expires_at) VALUES (gen_random_uuid(), $1, 'stranger', now() + interval '1 day')",
        [id],
      );
      expect(await repository.isOpen()).toBe(true);
      expect(await repository.create(login)).toBe("created");
      const rows = await db
        .select({ id: users.id, email: users.email })
        .from(users);
      expect(rows).toEqual([{ id, email: login.email }]);
      expect(await db.select({ id: sessions.id }).from(sessions)).toEqual([]);
      expect(await repository.isOpen()).toBe(false);
    }
  });

  test("an administrator with an own password is never touched", async () => {
    const id = await addAdmin("owner@example.org", ownHash);
    expect(await repository.isOpen()).toBe(false);
    expect(await repository.create(login)).toBe("closed");
    expect(
      await db.select({ id: users.id, password: users.password }).from(users),
    ).toEqual([{ id, password: ownHash }]);
  });

  test("another person's email is refused in any spelling", async () => {
    await pg.query(
      `INSERT INTO users (id, email, password, private_name, public_name, locale)
       VALUES (gen_random_uuid(), 'Owner@Example.com', $1, 'Guest', 'Guest', $2)`,
      [ownHash, defaultLocale],
    );
    expect(await repository.create(login)).toBe("emailTaken");
    expect(await repository.isOpen()).toBe(true);
  });

  test("retirement changes only the placeholder with a shipped password", async () => {
    const own = {
      VIBE_ADMIN_USER_EMAIL: login.email,
      VIBE_ADMIN_USER_PASSWORD: login.password,
    };
    const placeholder = await addAdmin(DEFAULT_ADMIN_EMAIL, ownHash);
    await retire(own);
    const read = async (): Promise<string | undefined> =>
      (
        await db
          .select({ password: users.password })
          .from(users)
          .where(eq(users.id, placeholder))
      )[0]?.password;
    expect(await read()).toBe(ownHash);
    await db.update(users).set({ password: shippedHashes[0] });
    await retire(own);
    expect(await read()).not.toBe(shippedHashes[0]);
  });
});
