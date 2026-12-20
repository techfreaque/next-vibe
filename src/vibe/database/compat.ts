/**
 * Driver-compatibility SQL helpers.
 *
 * SQL helpers and capability flags shared by PostgreSQL and PGlite callers.
 */

import type { SQL, SQLWrapper } from "drizzle-orm";
import { sql } from "drizzle-orm";

import { isPglite } from "./client";

/** Read a nullable JSONB boolean such as a message's compaction flag. */
export function jsonbBool(jsonbCol: SQLWrapper, key: string): SQL {
  return sql`(${jsonbCol}->>${key})::boolean`;
}

/**
 * True when the database supports pgvector and full JSONB operators.
 * Gate feature branches that have no PGlite-compatible fallback.
 */
export const supportsAdvancedSql =
  !isPglite && process.env["VIBE_POD"] !== "true";
