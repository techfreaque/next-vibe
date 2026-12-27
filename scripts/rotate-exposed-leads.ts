/**
 * Give leads that were readable on public or shared threads a new id.
 *
 * Every row of a lead moves to a copy with a new id and the old lead is
 * deleted, so the old id stops being an identity. A signed-in browser finds
 * its new lead through its session (middleware/session-lead.ts). Only leads
 * linked to an account are rotated: a guest is known by its cookie alone and
 * would lose its chats, so guests are counted and left as they are.
 *
 * Dry run (default):  bun scripts/rotate-exposed-leads.ts --before=<ISO time>
 * Apply:              bun scripts/rotate-exposed-leads.ts --before=<ISO time> --apply
 *
 * `--before` is the time the release that hides lead ids went live. Run it
 * only after that release serves every node, otherwise the new ids leak too.
 * Safe to repeat: rotated leads are skipped and unfinished file metadata is
 * completed. Needs DATABASE_URL and the chat storage settings of the target.
 */

import { sql } from "drizzle-orm";

import {
  getStorageAdapter,
  type StorageAdapter,
} from "../src/vibe/agent/chat/storage";
import { db } from "../src/vibe/database";
// Written to the new lead's metadata. Marks it as done and finds its files.
import { ROTATED_FROM_METADATA_KEY as ROTATED_FROM } from "../src/vibe/identity/lead/rotated-lead";

export interface RotationReport {
  /** Linked leads still to rotate (dry run) or rotated by this run. */
  rotated: number;
  /** Unlinked guests: rotating them would lose their chats. */
  guestsLeft: number;
  /** Leads with a reply in progress: run the script again. */
  busy: number;
  /** Links of banned accounts to somebody else's lead that were dropped. */
  foreignLinksDropped: number;
  /** Stored files that still name the old lead (dry run) or were rewritten. */
  files: number;
}

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** Every column that stores a lead id, read from the schema itself. */
async function leadColumns(
  tx: Transaction,
): Promise<{ table_name: string; column_name: string; data_type: string }[]> {
  const { rows } = await tx.execute<{
    table_name: string;
    column_name: string;
    data_type: string;
  }>(sql`
    SELECT c.table_name, c.column_name, c.data_type
    FROM information_schema.columns c
    JOIN information_schema.tables t USING (table_schema, table_name)
    WHERE c.table_schema = 'public' AND t.table_type = 'BASE TABLE'
      AND c.data_type IN ('uuid', 'text')
      AND c.column_name ~ '(^|_)lead_id(_[12])?$'
      -- Triggers keep the guest pools; files follow their stored metadata.
      AND c.table_name NOT IN
        ('guest_pool_members', 'guest_pool_changes', 'stored_file_owners')
    ORDER BY c.table_name, c.column_name
  `);
  return rows;
}

async function rotateLead(
  oldId: string,
): Promise<{ state: "rotated" | "busy" | "gone"; linksDropped: number }> {
  return db.transaction(async (tx) => {
    // Blocks new rows for this lead until the move is complete.
    const locked = await tx.execute(
      sql`SELECT id FROM leads WHERE id = ${oldId}::uuid FOR UPDATE`,
    );
    if (locked.rows.length === 0) {
      return { state: "gone", linksDropped: 0 };
    }
    const running = await tx.execute(sql`
      SELECT 1 FROM chat_threads WHERE streaming_run_id IS NOT NULL
        AND (lead_id = ${oldId}::uuid OR user_id IN
          (SELECT user_id FROM user_lead_links WHERE lead_id = ${oldId}::uuid))
      LIMIT 1
    `);
    if (running.rows.length > 0) {
      return { state: "busy", linksDropped: 0 };
    }

    // A banned account that is not the only one on the lead took it over.
    const dropped = await tx.execute(sql`
      DELETE FROM user_lead_links l USING users u
      WHERE l.lead_id = ${oldId}::uuid AND u.id = l.user_id AND u.is_banned
        AND EXISTS (
          SELECT 1 FROM user_lead_links o JOIN users ou ON ou.id = o.user_id
          WHERE o.lead_id = l.lead_id AND NOT ou.is_banned
        )
      RETURNING l.id
    `);

    const newId = crypto.randomUUID();
    // The email is unique, so it moves after the old row is gone.
    await tx.execute(sql`
      INSERT INTO leads SELECT (jsonb_populate_record(l, jsonb_build_object(
        'id', ${newId}::text,
        'email', NULL,
        'metadata', l.metadata || jsonb_build_object(${ROTATED_FROM}::text, l.id::text)
      ))).* FROM leads l WHERE l.id = ${oldId}::uuid
    `);
    for (const column of await leadColumns(tx)) {
      const name = sql.identifier(column.column_name);
      const type = sql.raw(column.data_type);
      await tx.execute(sql`
        UPDATE ${sql.identifier(column.table_name)}
        SET ${name} = ${newId}::${type} WHERE ${name} = ${oldId}::${type}
      `);
    }
    await tx.execute(sql`
      UPDATE storage_purge_jobs
      SET lead_ids = replace(lead_ids::text, ${oldId}, ${newId})::jsonb
      WHERE lead_ids ? ${oldId}
    `);
    for (const [table, column] of [
      ["free_pool_claims", "pool_key"],
      ["credit_holds", "pool_key"],
      ["public_cap_reservations", "pool_key"],
      ["thread_reports", "reporter_key"],
    ] as const) {
      const name = sql.identifier(column);
      await tx.execute(sql`
        UPDATE ${sql.identifier(table)}
        SET ${name} = replace(${name}, ${oldId}, ${newId})
        WHERE ${name} LIKE ${`%${oldId}`}
      `);
    }
    const { rows: removed } = await tx.execute<{ email: string | null }>(
      sql`DELETE FROM leads WHERE id = ${oldId}::uuid RETURNING email`,
    );
    await tx.execute(sql`
      UPDATE leads SET email = ${removed[0]?.email ?? null}
      WHERE id = ${newId}::uuid
    `);
    return { state: "rotated", linksDropped: dropped.rows.length };
  });
}

/** Files name their owner in their own metadata, outside the database. */
async function rewriteFiles(
  apply: boolean,
  storage: Pick<StorageAdapter, "getFileMetadata" | "writeFileMetadata">,
): Promise<number> {
  const { rows } = await db.execute<{
    thread_id: string;
    file_id: string;
    old_id: string;
    new_id: string;
  }>(sql`
    SELECT f.thread_id, f.file_id, l.metadata->>${ROTATED_FROM} AS old_id,
      l.id::text AS new_id
    FROM leads l JOIN stored_file_owners f
      ON f.lead_id IN (l.id::text, l.metadata->>${ROTATED_FROM})
    WHERE l.metadata ? ${ROTATED_FROM}
  `);
  let files = 0;
  for (const row of rows) {
    const file = await storage.getFileMetadata(row.file_id, row.thread_id, {
      strict: true,
    });
    if (file?.leadId !== row.old_id) {
      continue;
    }
    files += 1;
    if (apply) {
      await storage.writeFileMetadata({ ...file, leadId: row.new_id });
    }
  }
  return files;
}

export async function rotateExposedLeads({
  before,
  apply,
  storage = getStorageAdapter(),
  only,
}: {
  before: Date;
  apply: boolean;
  storage?: Pick<StorageAdapter, "getFileMetadata" | "writeFileMetadata">;
  /** Limit the run to these leads. */
  only?: readonly string[];
}): Promise<RotationReport> {
  const { rows } = await db.execute<{
    id: string;
    linked: boolean;
    foreign_links: number;
    files: number;
  }>(sql`
    SELECT l.id::text AS id,
      EXISTS (SELECT 1 FROM user_lead_links u WHERE u.lead_id = l.id) AS linked,
      (SELECT count(*)::int FROM user_lead_links x JOIN users xu ON xu.id = x.user_id
        WHERE x.lead_id = l.id AND xu.is_banned AND EXISTS (
          SELECT 1 FROM user_lead_links o JOIN users ou ON ou.id = o.user_id
          WHERE o.lead_id = l.id AND NOT ou.is_banned)) AS foreign_links,
      (SELECT count(*)::int FROM stored_file_owners f
        WHERE f.lead_id = l.id::text) AS files
    FROM leads l
    WHERE NOT l.metadata ? ${ROTATED_FROM} AND EXISTS (
      SELECT 1 FROM chat_threads t WHERE t.lead_id = l.id
        AND t.root_folder_id IN ('public', 'shared')
        AND t.created_at < ${before.toISOString()}::timestamp
    )
    ORDER BY l.id
  `);
  const found = only ? rows.filter((row) => only.includes(row.id)) : rows;
  const linked = found.filter((row) => row.linked);
  const report: RotationReport = {
    rotated: 0,
    guestsLeft: found.length - linked.length,
    busy: 0,
    foreignLinksDropped: 0,
    files: 0,
  };
  for (const row of linked) {
    if (!apply) {
      report.rotated += 1;
      report.foreignLinksDropped += row.foreign_links;
      report.files += row.files;
      continue;
    }
    const result = await rotateLead(row.id);
    report.rotated += result.state === "rotated" ? 1 : 0;
    report.busy += result.state === "busy" ? 1 : 0;
    report.foreignLinksDropped += result.linksDropped;
  }
  report.files += await rewriteFiles(apply, storage);
  return report;
}

async function main(): Promise<number> {
  const option = process.argv
    .find((argument) => argument.startsWith("--before="))
    ?.slice("--before=".length);
  const before = new Date(option ?? "");
  if (Number.isNaN(before.getTime())) {
    process.stderr.write(
      "Usage: bun scripts/rotate-exposed-leads.ts --before=<ISO time> [--apply]\n",
    );
    return 1;
  }
  const apply = process.argv.includes("--apply");
  const report = await rotateExposedLeads({ before, apply });
  process.stdout.write(
    `${JSON.stringify({ mode: apply ? "applied" : "dry-run", ...report })}\n`,
  );
  // Leads with a reply in progress are left for the next run.
  return report.busy > 0 ? 2 : 0;
}

if (import.meta.main) {
  void main().then((code) => process.exit(code));
}
