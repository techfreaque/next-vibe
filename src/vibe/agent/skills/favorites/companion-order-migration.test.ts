import { PGlite } from "@electric-sql/pglite";
import { expect, it, mock } from "bun:test";
import { getTableColumns } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { chatFavorites } from "./db";
import { VariantsMode } from "./enum";

it("reorders saved companion defaults once and keeps custom modes in their relative order", async () => {
  const migration = await Bun.file(
    new URL(
      "../../../../../drizzle/20261215183255_reorder_companion_modes.sql",
      import.meta.url,
    ),
  ).text();
  const pg = new PGlite();
  try {
    await pg.exec(`
      CREATE TABLE chat_favorites (
        id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        user_id uuid NOT NULL,
        character_id text NOT NULL,
        variant_id text,
        position integer NOT NULL,
        slug text NOT NULL,
        custom_variant_name text,
        model_selection jsonb,
        updated_at timestamp NOT NULL DEFAULT '2000-01-01'
      );
      INSERT INTO chat_favorites
        (user_id, character_id, variant_id, position, slug, custom_variant_name, model_selection)
      VALUES
        ('00000000-0000-0000-0000-000000000001', 'thea', 'brilliant', 0, 'thea-brilliant', NULL, NULL),
        ('00000000-0000-0000-0000-000000000001', 'thea', 'cheap', 1, 'my-thea', 'My Thea', NULL),
        ('00000000-0000-0000-0000-000000000001', 'coder', 'cheap', 2, 'coder-cheap', NULL, NULL),
        ('00000000-0000-0000-0000-000000000001', 'thea', 'hacker', 3, 'thea-hacker', NULL, NULL),
        ('00000000-0000-0000-0000-000000000001', 'thea', 'cheap', 4, 'thea-cheap', NULL, NULL),
        ('00000000-0000-0000-0000-000000000001', 'thea', 'cheap', 5, 'thea-cheap-2', NULL, '{"manualModelId":"custom"}'),
        ('00000000-0000-0000-0000-000000000001', 'thea', 'uncensored', 6, 'thea-uncensored', NULL, NULL),
        ('00000000-0000-0000-0000-000000000001', 'thea', 'vision', 7, 'thea-vision', NULL, NULL),
        ('00000000-0000-0000-0000-000000000001', 'thea', 'oracle', 8, 'thea-oracle', NULL, NULL),
        ('00000000-0000-0000-0000-000000000001', 'thea', 'elon-tusk', 9, 'thea-elon-tusk', NULL, NULL),
        ('00000000-0000-0000-0000-000000000001', 'hermes', 'vision', 10, 'hermes-vision', NULL, NULL),
        ('00000000-0000-0000-0000-000000000001', 'hermes', 'cheap', 10, 'hermes-cheap', NULL, NULL),
        ('00000000-0000-0000-0000-000000000002', 'hermes', 'hacker', 1, 'hermes-hacker', NULL, NULL),
        ('00000000-0000-0000-0000-000000000002', 'hermes', 'hacker-cheap', 3, 'hermes-hacker-cheap', NULL, NULL),
        ('00000000-0000-0000-0000-000000000002', 'hermes', 'uncensored', 5, 'hermes-uncensored', NULL, NULL),
        ('00000000-0000-0000-0000-000000000002', 'hermes', NULL, 7, 'hermes', NULL, NULL);
    `);
    const readFavorites = () =>
      pg.query<{ slug: string; position: number; updated: boolean }>(`
        SELECT slug, position, updated_at <> '2000-01-01' AS updated
        FROM chat_favorites ORDER BY user_id, position, id
      `);

    await pg.exec(migration);
    const { rows } = await readFavorites();
    expect(rows.map(({ slug }) => slug)).toEqual([
      "thea-cheap",
      "thea-uncensored",
      "coder-cheap",
      "thea-hacker",
      "thea-brilliant",
      "thea-oracle",
      "thea-elon-tusk",
      "thea-vision",
      "my-thea",
      "thea-cheap-2",
      "hermes-cheap",
      "hermes-vision",
      "hermes",
      "hermes-uncensored",
      "hermes-hacker-cheap",
      "hermes-hacker",
    ]);
    expect(rows.find(({ slug }) => slug === "coder-cheap")).toEqual({
      slug: "coder-cheap",
      position: 2,
      updated: false,
    });
    expect(rows[10]?.position).toBe(10);
    expect(rows[11]?.position).toBe(11);

    // Reset timestamps to detect any unnecessary writes on a rerun.
    await pg.exec("UPDATE chat_favorites SET updated_at = '2000-01-01'");
    await pg.exec(migration);
    expect((await readFavorites()).rows).toEqual(
      rows.map((row) => ({ ...row, updated: false })),
    );
  } finally {
    await pg.close();
  }
});

it("inserts a newly introduced default before its successor without resetting saved order", async () => {
  const pg = new PGlite();
  const userId = "00000000-0000-0000-0000-000000000001";
  try {
    const fixtureColumns = new Set([
      "id",
      "user_id",
      "character_id",
      "variant_id",
      "variants_mode",
      "position",
      "slug",
      "custom_variant_name",
      "updated_at",
    ]);
    const otherColumns = Object.values(getTableColumns(chatFavorites))
      .filter((column) => !fixtureColumns.has(column.name))
      .map((column) => `"${column.name}" ${column.getSQLType()}`);
    await pg.exec(`
      CREATE TABLE users (id uuid PRIMARY KEY);
      CREATE TABLE chat_favorites (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL REFERENCES users(id),
        character_id text NOT NULL,
        variant_id text,
        variants_mode text NOT NULL,
        position integer NOT NULL,
        slug text NOT NULL,
        custom_variant_name text,
        updated_at timestamp NOT NULL DEFAULT now(),
        ${otherColumns.join(",\n")},
        UNIQUE (user_id, slug)
      );
    `);
    await pg.query("INSERT INTO users VALUES ($1)", [userId]);
    await pg.query(
      `INSERT INTO chat_favorites
         (user_id, character_id, variant_id, variants_mode, position, slug, custom_variant_name)
       VALUES ($1, 'thea', 'last', $2, 0, 'thea-last', NULL),
              ($1, 'thea', 'first', $2, 1, 'my-thea', 'My Thea'),
              ($1, 'thea', 'first', $2, 2, 'thea-first', NULL)`,
      [userId, VariantsMode.ALL],
    );
    void mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
    void mock.module("./create/repository", () => ({
      FavoritesCreateRepository: {
        resolveSkillSlug: (skillId: string): string => skillId,
      },
    }));
    const { reconcileVariantsMode } = await import("./variants-mode");
    const params = {
      userId,
      skillId: "thea",
      variantIds: ["first", "new", "last"],
      logger: createEndpointLogger(false, defaultLocale),
    };
    await Promise.all([
      reconcileVariantsMode(params),
      reconcileVariantsMode(params),
    ]);

    const { rows } = await pg.query<{ slug: string; position: number }>(
      "SELECT slug, position FROM chat_favorites ORDER BY position",
    );
    expect(rows).toEqual([
      { slug: "thea-new", position: 0 },
      { slug: "thea-last", position: 1 },
      { slug: "my-thea", position: 2 },
      { slug: "thea-first", position: 3 },
    ]);
  } finally {
    await pg.close();
  }
});
