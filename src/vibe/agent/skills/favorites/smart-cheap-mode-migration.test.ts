import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it } from "bun:test";
import { createTestDatabase } from "next-vibe/tooling/testing/testing-suite/test-database";

import { AUDIO_VISION } from "../default-skills/_shared/media-presets";

const MODEL = "deepseek-v4.1-flash-1214";
const ALL = "enums.variantsMode.all";
const SOME = "enums.variantsMode.some";
const id = (n: number): string =>
  `00000000-0000-0000-0000-${String(n).padStart(12, "0")}`;

let pg: PGlite;
let migration: string;

beforeAll(async () => {
  pg = await createTestDatabase();
  // Only the three tables of the backfill matter here, not their owners.
  await pg.exec("SET session_replication_role = replica");
  migration = await Bun.file(
    new URL(
      "../../../../../drizzle/20270101163552_smart_cheap_mode.sql",
      import.meta.url,
    ),
  ).text();

  const favorite = (
    user: number,
    skill: string,
    variant: string | null,
    position: number,
    extra: { slug?: string; mode?: string; name?: string; model?: string; color?: string } = {},
  ): Promise<{ rows: object[] }> =>
    pg.query(
      `INSERT INTO chat_favorites (user_id, character_id, variant_id, position, slug, variants_mode, custom_variant_name, model_selection, color, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'2000-01-01')`,
      [
        id(user), skill, variant, position,
        extra.slug ?? (variant ? `${skill}-${variant}` : skill),
        extra.mode ?? ALL, extra.name ?? null,
        extra.model ? JSON.stringify({ selectionType: "enums.selectionType.manual", manualModelId: extra.model }) : null,
        extra.color ?? null,
      ],
    );
  const account = (user: number, active: string | null, skill: string | null, model: string | null): Promise<{ rows: object[] }> =>
    pg.query(
      `INSERT INTO chat_settings (user_id, active_favorite_id, selected_character, selected_model) VALUES ($1,$2::jsonb,$3::jsonb,$4::jsonb)`,
      [id(user), ...[active, skill, model].map((v) => (v === null ? null : JSON.stringify(v)))],
    );
  const chat = (user: number, model: string | null, skill: string | null): Promise<{ rows: object[] }> =>
    pg.query(
      `INSERT INTO chat_threads (user_id, title, root_folder_id, default_model, default_tone) VALUES ($1,'t','private',$2,$3)`,
      [id(user), model, skill],
    );

  // 1: both companions, untouched, active on the first Thea mode.
  await favorite(1, "thea", "cheap", 0);
  await favorite(1, "thea", "uncensored", 1);
  await favorite(1, "hermes", "cheap", 2);
  await favorite(1, "hermes", "vision", 3);
  await favorite(1, "coder", "cheap", 4);
  await account(1, "thea-cheap", "thea__cheap", "kimi-k3");
  await chat(1, "kimi-k3", "thea__cheap");
  // What creating a favorite stores by itself is no choice of the person.
  await pg.query(
    `UPDATE chat_favorites SET audio_vision_model_selection = $1 WHERE user_id = $2`,
    [JSON.stringify(AUDIO_VISION.cheap), id(1)],
  );
  // 2: keeps some modes, own order, own name, color and model; active elsewhere.
  await favorite(2, "coder", "cheap", 0, { mode: SOME });
  await favorite(2, "thea", "brilliant", 1, { mode: SOME, name: "Mine", color: "red" });
  await favorite(2, "thea", "cheap", 2, { mode: SOME, model: "glm-5.3-uncensored" });
  await account(2, "thea-brilliant", "thea__brilliant", "claude-sonnet-5.6");
  // 3: active on the first mode, but with an own model on it.
  await favorite(3, "thea", "cheap", 0, { model: "kimi-k3" });
  await account(3, "thea-cheap", "thea__cheap", "kimi-k3");
  // 4: active on the untouched first mode, but a chat names another model.
  await favorite(4, "thea", "cheap", 0);
  await account(4, "thea-cheap", "thea__cheap", "kimi-k3");
  await chat(4, "glm-5.3-uncensored", null);
  // 5: merged active id, nothing else stored; an own mode took the new slug.
  await favorite(5, "hermes", "cheap", 0);
  await favorite(5, "coder", "cheap", 1, { slug: "hermes-smart-cheap", name: "Hermes Smart Cheap" });
  await account(5, "hermes__cheap", null, null);
  // 6: no companion at all.
  await favorite(6, "coder", "cheap", 0);
  await account(6, null, null, null);
  // 7: active on the untouched first mode while another model is selected.
  await favorite(7, "thea", "cheap", 0);
  await account(7, "thea-cheap", "thea__cheap", "grok-4.7");
  // 8: no settings row. Enough further accounts to need three batches.
  for (let user = 8; user < 2200; user++) {
    await favorite(user, "thea", "cheap", 0);
  }
});

afterAll(async () => {
  await pg.close();
});

const favorites = async (): Promise<string[]> =>
  (
    await pg.query<{ line: string }>(`
      SELECT concat_ws(' ', right(user_id::text, 1), position, slug, variant_id,
        split_part(variants_mode, '.', 3), custom_variant_name, color,
        model_selection->>'manualModelId') AS line
      FROM chat_favorites WHERE user_id < '${id(8)}' ORDER BY user_id, position`)
  ).rows.map(({ line }) => line);
const accounts = async (): Promise<string[]> =>
  (
    await pg.query<{ line: string }>(`
      SELECT concat_ws(' ', right(user_id::text, 1), COALESCE(active_favorite_id #>> '{}', '-'),
        COALESCE(selected_character #>> '{}', '-'), COALESCE(selected_model #>> '{}', '-')) AS line
      FROM chat_settings ORDER BY user_id`)
  ).rows.map(({ line }) => line);
const everything = async (): Promise<string> =>
  JSON.stringify([
    (await pg.query("SELECT * FROM chat_favorites ORDER BY id")).rows,
    (await pg.query("SELECT * FROM chat_settings ORDER BY id")).rows,
  ]);

it("puts the new mode first and moves only accounts that never chose", async () => {
  const chats = JSON.stringify((await pg.query("SELECT * FROM chat_threads ORDER BY id")).rows);
  await pg.exec(migration);
  expect(await favorites()).toEqual([
    "1 0 thea-smart-cheap smart-cheap all",
    "1 1 thea-cheap cheap all",
    "1 2 thea-uncensored uncensored all",
    "1 3 hermes-smart-cheap smart-cheap all",
    "1 4 hermes-cheap cheap all",
    "1 5 hermes-vision vision all",
    "1 6 coder-cheap cheap all",
    "2 0 coder-cheap cheap some",
    "2 1 thea-smart-cheap smart-cheap some",
    "2 2 thea-brilliant brilliant some Mine red",
    "2 3 thea-cheap cheap some glm-5.3-uncensored",
    "3 0 thea-smart-cheap smart-cheap all",
    "3 1 thea-cheap cheap all kimi-k3",
    "4 0 thea-smart-cheap smart-cheap all",
    "4 1 thea-cheap cheap all",
    "5 0 hermes-smart-cheap-2 smart-cheap all",
    "5 1 hermes-cheap cheap all",
    "5 2 hermes-smart-cheap cheap all Hermes Smart Cheap",
    "6 0 coder-cheap cheap all",
    "7 0 thea-smart-cheap smart-cheap all",
    "7 1 thea-cheap cheap all",
  ]);
  expect(await accounts()).toEqual([
    `1 thea-smart-cheap thea__smart-cheap ${MODEL}`,
    "2 thea-brilliant thea__brilliant claude-sonnet-5.6",
    "3 thea-cheap thea__cheap kimi-k3",
    "4 thea-cheap thea__cheap kimi-k3",
    "5 hermes-smart-cheap-2 - -",
    "6 - - -",
    "7 thea-cheap thea__cheap grok-4.7",
  ]);
  const { rows } = await pg.query<{ n: number }>(
    "SELECT count(*)::int AS n FROM chat_favorites WHERE variant_id = 'smart-cheap'",
  );
  expect(rows[0]?.n).toBe(2199);
  expect(JSON.stringify((await pg.query("SELECT * FROM chat_threads ORDER BY id")).rows)).toBe(chats);
});

it("changes nothing on a rerun, also after someone picked the old mode again", async () => {
  await pg.exec(
    `UPDATE chat_settings SET active_favorite_id = '"thea-cheap"', selected_character = '"thea__cheap"', selected_model = '"kimi-k3"' WHERE user_id = '${id(1)}'`,
  );
  const before = await everything();
  await pg.exec(migration);
  expect(await everything()).toBe(before);
});

