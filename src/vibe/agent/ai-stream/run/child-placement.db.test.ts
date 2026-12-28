import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { chatFolders } from "../../chat/db";
import { ChatModelId } from "../models";

const pg = new PGlite();
const db = drizzle(pg);

mock.module("next-vibe/database", () => ({ db }));
mock.module("../../chat/folders/[rootFolderId]/repository", () => ({
  ChatFoldersRepository: { emitCreated: async () => undefined },
}));
mock.module("../../chat/threads/emitter", () => ({
  emitThreadCreated: () => undefined,
}));

const migration = Bun.file(
  new URL(
    "../../../../../drizzle/20261228145900_standard_background_folders.sql",
    import.meta.url,
  ),
);

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE chat_folders (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, lead_id uuid,
      root_folder_id text NOT NULL, name text NOT NULL, icon text, color text,
      instructions text, parent_id uuid REFERENCES chat_folders(id) ON DELETE CASCADE,
      expanded boolean NOT NULL DEFAULT true, sort_order integer NOT NULL DEFAULT 0,
      pinned boolean NOT NULL DEFAULT false, roles_view jsonb, roles_manage jsonb,
      roles_create_thread jsonb, roles_post jsonb, roles_moderate jsonb, roles_admin jsonb,
      created_at timestamp NOT NULL DEFAULT now(), updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE chat_threads (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, lead_id uuid,
      default_model text, default_tone text, default_favorite_id text, system_prompt text,
      folder_id uuid REFERENCES chat_folders(id) ON DELETE SET NULL, root_folder_id text NOT NULL,
      title text NOT NULL, title_set_by_user boolean NOT NULL DEFAULT false,
      parent_thread_id uuid, origin_instance_id text, sort_order integer NOT NULL DEFAULT 0,
      status text, pinned boolean, archived boolean, tags jsonb, description text,
      roles_view jsonb, roles_edit jsonb, roles_post jsonb, roles_moderate jsonb, roles_admin jsonb,
      published boolean, moderation_status text, report_count integer,
      streaming_state text, streaming_run_id uuid, streaming_heartbeat_at timestamp,
      loop_instance_id text, sync_eligible boolean, search_vector tsvector,
      created_at timestamp NOT NULL DEFAULT now(), updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE ai_run_names (
      owner_id uuid, name text, thread_id uuid UNIQUE, PRIMARY KEY (owner_id, name)
    );
    CREATE TABLE cron_tasks (user_id uuid, route_id text, display_name text, task_input jsonb);
  `);
  await pg.exec(await migration.text());
});

afterAll(async () => {
  await pg.close();
});

describe("standard background folders", () => {
  it("uses one pinned folder across parallel starts and preserves moves, renames and unpinning", async () => {
    const { ensureStandardFolder } =
      await import("../../chat/folders/standard");
    const userId = crypto.randomUUID();
    const starts = await Promise.all(
      Array.from({ length: 10 }, () =>
        ensureStandardFolder(userId, "subagents"),
      ),
    );
    const first = starts[0];
    expect(new Set(starts.map((folder) => folder.id))).toEqual(
      new Set([first.id]),
    );
    expect(first).toMatchObject({
      rootFolderId: DefaultFolderId.BACKGROUND,
      pinned: true,
      icon: "bot",
    });

    const parent = await ensureStandardFolder(userId, "dreams");
    await db
      .update(chatFolders)
      .set({
        pinned: false,
        name: "My agents",
        useStandardName: false,
        parentId: parent.id,
      })
      .where(eq(chatFolders.id, first.id));
    expect(await ensureStandardFolder(userId, "subagents")).toMatchObject({
      id: first.id,
      pinned: false,
      name: "My agents",
      useStandardName: false,
      parentId: parent.id,
    });

    await db.delete(chatFolders).where(eq(chatFolders.id, first.id));
    const replacement = await ensureStandardFolder(userId, "subagents");
    expect(replacement.id).not.toBe(first.id);
    expect(replacement).toMatchObject({ pinned: true, parentId: null });
  });

  it("resumes a named run in the same folder and keeps the spawning chat", async () => {
    const { ensureStandardFolder } =
      await import("../../chat/folders/standard");
    const { openNamedThread } = await import("./names/repository");
    const user = {
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      isPublic: false as const,
      roles: [],
    };
    const placement = await ensureStandardFolder(user.id, "subagents");
    const parentThreadId = crypto.randomUUID();
    const params = {
      user,
      parentThreadId,
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      name: "stock-check",
      title: "Stock check",
      fresh: false,
      model: ChatModelId.QWEN_3_7_FLASH,
      skill: "default",
    };
    const results = await Promise.all([
      openNamedThread(params),
      openNamedThread(params),
    ]);
    expect(results.map((result) => result.isNew).sort()).toEqual([false, true]);
    expect(results[0].thread.id).toBe(results[1].thread.id);
    expect(results[0].thread).toMatchObject({
      title: "Stock check",
      folderId: placement.id,
    });

    const [persisted] = await pg
      .query<{ parent_thread_id: string }>(
        "SELECT parent_thread_id FROM chat_threads WHERE id = $1",
        [results[0].thread.id],
      )
      .then((result) => result.rows);
    expect(persisted.parent_thread_id).toBe(parentThreadId);
  });

  it("moves only provable run folders in batches, preserves chat ordering and resolves links", async () => {
    const { ensureStandardFolder, resolveLegacyRunFolder } =
      await import("../../chat/folders/standard");
    const userId = crypto.randomUUID();
    const legacy = [
      "verified",
      "named",
      "renamed",
      "pinned",
      "instructions",
      "nested",
      "multiple",
      "manual",
      "remote",
    ];
    for (const kind of legacy) {
      const [folder] = await pg
        .query<{ id: string }>(
          `
        INSERT INTO chat_folders (user_id, name, icon, root_folder_id, pinned, instructions, created_at, updated_at)
        VALUES ($1, $2, 'bot', 'cron', $3, $4, '2026-01-01', '2026-01-02') RETURNING id
      `,
          [
            userId,
            kind,
            kind === "pinned",
            kind === "instructions" ? "Keep" : null,
          ],
        )
        .then((result) => result.rows);
      const [thread] = await pg
        .query<{ id: string }>(
          `
        INSERT INTO chat_threads (user_id, folder_id, title, root_folder_id, parent_thread_id, origin_instance_id, sort_order, created_at, updated_at)
        VALUES ($1, $2, $3, 'cron', $4, $5, 37, '2026-01-01', '2026-01-02') RETURNING id
      `,
          [
            userId,
            folder.id,
            kind === "renamed" ? "Original" : kind,
            ["manual", "named"].includes(kind) ? null : crypto.randomUUID(),
            kind === "remote" ? "remote" : null,
          ],
        )
        .then((result) => result.rows);
      if (kind === "named") {
        await pg.query(
          "INSERT INTO ai_run_names (owner_id, thread_id, name) VALUES ($1, $2, 'fixture')",
          [userId, thread.id],
        );
      }
      if (kind === "nested") {
        await pg.query(
          "INSERT INTO chat_folders (user_id, name, root_folder_id, parent_id) VALUES ($1, 'Child', 'cron', $2)",
          [userId, folder.id],
        );
      }
      if (kind === "multiple") {
        await pg.query(
          "INSERT INTO chat_threads (user_id, title, root_folder_id, folder_id) VALUES ($1, 'Other', 'cron', $2)",
          [userId, folder.id],
        );
      }
    }
    await pg.query(
      `
      WITH folders AS (
        INSERT INTO chat_folders (user_id, name, icon, root_folder_id, created_at, updated_at)
        SELECT $1, 'Batch ' || i, 'bot', 'cron', now() - i * interval '1 minute', now() - i * interval '1 second'
        FROM generate_series(1, 200) i
        RETURNING id, name, created_at, updated_at
      )
      INSERT INTO chat_threads (user_id, folder_id, title, root_folder_id, parent_thread_id, created_at, updated_at, sort_order)
      SELECT $1, id, name, 'cron', gen_random_uuid(), created_at, updated_at, split_part(name, ' ', 2)::integer FROM folders
    `,
      [userId],
    );

    await pg.exec(`
      WITH pulse AS (
        INSERT INTO chat_folders (user_id, name, icon, root_folder_id, pinned)
        SELECT gen_random_uuid(), 'Renamed dreams', 'moon', 'cron', false FROM generate_series(1, 297)
        UNION ALL
        SELECT gen_random_uuid(), 'Autopilot', 'zap', 'cron', true FROM generate_series(1, 298)
        UNION ALL
        SELECT gen_random_uuid(), 'Mama', 'heart', 'cron', true
        RETURNING id, user_id, icon
      )
      INSERT INTO cron_tasks (user_id, route_id, display_name, task_input)
      SELECT CASE WHEN icon <> 'heart' THEN user_id END, 'ai-run', 'Mama Heartbeat',
        jsonb_build_object('subFolderId', id, 'skill', CASE icon
          WHEN 'moon' THEN 'thea-dreamer' WHEN 'zap' THEN 'hermes-autopilot' ELSE 'thea-mama' END)
      FROM pulse
    `);
    const before = await pg
      .query<{
        id: string;
        folder_id: string;
        title: string;
        sort_order: number;
        created_at: Date;
        updated_at: Date;
      }>(
        "SELECT id, title, folder_id, sort_order, created_at, updated_at FROM chat_threads WHERE user_id = $1 ORDER BY updated_at DESC, sort_order, id",
        [userId],
      )
      .then((result) => result.rows);
    const sql = await migration.text();
    const start = performance.now();
    await pg.exec(`BEGIN; ${sql} COMMIT;`);
    console.info(
      `Disposable migration duration: ${(performance.now() - start).toFixed(1)} ms`,
    );
    await pg.exec(`BEGIN; ${sql} COMMIT;`);

    const pulseKinds = await pg.query(
      `SELECT f.standard_kind, f.pinned, f.use_standard_name, count(*)::integer AS total
       FROM chat_folders f JOIN cron_tasks c ON c.task_input->>'subFolderId' = f.id::text
       GROUP BY 1, 2, 3 ORDER BY 1`,
    );
    expect(pulseKinds.rows).toEqual([
      {
        standard_kind: "autopilot",
        pinned: true,
        use_standard_name: true,
        total: 298,
      },
      {
        standard_kind: "dreams",
        pinned: false,
        use_standard_name: false,
        total: 297,
      },
      {
        standard_kind: "mama",
        pinned: true,
        use_standard_name: true,
        total: 1,
      },
    ]);
    const destination = await ensureStandardFolder(userId, "subagents");
    const after = await pg
      .query<(typeof before)[number] & { legacy_run_folder_id: string | null }>(
        "SELECT id, title, folder_id, sort_order, created_at, updated_at, legacy_run_folder_id FROM chat_threads WHERE user_id = $1 ORDER BY updated_at DESC, sort_order, id",
        [userId],
      )
      .then((result) => result.rows);
    expect(
      after.filter((thread) => thread.folder_id === destination.id),
    ).toHaveLength(202);
    for (const [index, original] of before.entries()) {
      const thread = after[index];
      const moved =
        original.title === "named" ||
        original.title === "verified" ||
        original.title.startsWith("Batch ");
      expect(thread).toEqual({
        ...original,
        folder_id: moved ? destination.id : original.folder_id,
        legacy_run_folder_id: moved ? original.folder_id : null,
      });
      if (moved) {
        expect(
          await resolveLegacyRunFolder(userId, original.folder_id),
        ).toMatchObject({ id: original.id, folderId: destination.id });
        expect(
          await resolveLegacyRunFolder(crypto.randomUUID(), original.folder_id),
        ).toBeUndefined();
      }
    }
    const folders = await db
      .select({ id: chatFolders.id })
      .from(chatFolders)
      .where(eq(chatFolders.userId, userId));
    expect(folders).toHaveLength(9);
  });
});
