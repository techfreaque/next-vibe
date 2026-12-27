import { type SQL, sql } from "drizzle-orm";
import { z } from "zod";

import type { LoggerMetadata } from "../types";
import { errorLogs } from "./db";

/**
 * The mark an admin's "clear stored details" leaves in a group's metadata. It
 * lives there so that it needs no column of its own; a new occurrence brings
 * its own details and keeps the mark (see upsertedMetadataSql).
 */
const clearedDetailsSchema = z.object({
  detailsClearedAt: z.iso.datetime(),
  detailsClearedBy: z.string().nullable(),
});

export type ClearedDetails = z.infer<typeof clearedDetailsSchema>;

export function readClearedDetails(
  metadata: readonly LoggerMetadata[] | null | undefined,
): ClearedDetails | null {
  if (!Array.isArray(metadata)) {
    return null;
  }
  for (const entry of metadata.toReversed()) {
    const mark = clearedDetailsSchema.safeParse(entry);
    if (mark.success) {
      return mark.data;
    }
  }
  return null;
}

export function isClearedMark(entry: LoggerMetadata): boolean {
  return clearedDetailsSchema.safeParse(entry).success;
}

/** The metadata entries of a stored row that carry `key`, as a JSON array. */
function storedEntries(entry: SQL, condition: SQL): SQL {
  return sql`coalesce((
    SELECT jsonb_agg(${entry})
    FROM jsonb_array_elements(
      CASE WHEN jsonb_typeof(${errorLogs.metadata}) = 'array' THEN ${errorLogs.metadata} ELSE '[]'::jsonb END
    ) entry
    WHERE ${condition}
  ), '[]'::jsonb)`;
}

/** The upsert's metadata: the newest occurrence, plus the marks of the row. */
export const upsertedMetadataSql = sql`CASE WHEN excluded.created_at >= ${errorLogs.createdAt} THEN coalesce(excluded.metadata, '[]'::jsonb) || ${storedEntries(
  sql`entry`,
  sql`jsonb_typeof(entry) = 'object' AND entry ? 'detailsClearedAt'`,
)} ELSE ${errorLogs.metadata} END`;

/**
 * What a cleared row keeps in metadata: the mark, and where a merged group
 * went (upsertErrorLog follows it). The rest is dropped in the database, so
 * the old content is never read into the app.
 */
export function clearedMetadataSql(mark: ClearedDetails): SQL {
  const mergedInto = storedEntries(
    sql`jsonb_build_object('fingerprintMergedInto', entry->>'fingerprintMergedInto')`,
    sql`entry->>'fingerprintMergedInto' ~ '^[A-Za-z0-9_-]{16}$'`,
  );
  return sql`${mergedInto} || ${JSON.stringify([mark])}::jsonb`;
}

/**
 * A message with the text taken out. It names the group, because groups with
 * the same message are listed and resolved together.
 */
export const clearedMessageSql = sql`CASE WHEN ${errorLogs.message} LIKE '[client]%' THEN '[client] ' ELSE '' END || '[cleared] ' || ${errorLogs.fingerprint}`;
