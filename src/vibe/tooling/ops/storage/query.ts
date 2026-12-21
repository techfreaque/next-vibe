import { Client } from "pg";
import { z } from "zod";

import type { StorageReading } from "./schema";

export const postgresDatabaseFilesQuery = `
SELECT pg_catalog.pg_is_in_recovery() AS in_recovery,
       pg_catalog.pg_database_size(pg_catalog.current_database())::text AS bytes,
       pg_catalog.to_char(
         pg_catalog.statement_timestamp() AT TIME ZONE 'UTC',
         'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'
       ) AS observed_at
`;

const postgresRowSchema = z.strictObject({
  in_recovery: z.boolean(),
  bytes: z
    .string()
    .regex(/^\d+$/u)
    .transform(Number)
    .pipe(z.int().nonnegative()),
  observed_at: z.iso.datetime(),
});

export async function readPostgresDatabaseFiles(
  connectionString: string,
  standby: boolean,
): Promise<{ data: StorageReading | null; error: string | null }> {
  let client: Client | undefined;
  let connectionFailed = false;
  try {
    client = new Client({
      connectionString,
      connectionTimeoutMillis: 2000,
      // Bound the client read even if the connection loses its peer.
      query_timeout: 3000,
    });
    client.on("error", () => {
      connectionFailed = true;
    });
    await client.connect();
    await client.query("BEGIN READ ONLY");
    await client.query("SET LOCAL statement_timeout = '2s'");
    const { rows } = await client.query(postgresDatabaseFilesQuery);
    if (connectionFailed) {
      return { data: null, error: "postgres_query_failed" };
    }
    const parsed = postgresRowSchema.safeParse(rows[0]);
    if (rows.length !== 1 || !parsed.success) {
      return { data: null, error: "invalid_aggregate" };
    }
    const row = parsed.data;
    if (row.in_recovery !== standby) {
      return { data: null, error: "postgres_role_mismatch" };
    }
    return {
      data: { bytes: row.bytes, observedAt: row.observed_at },
      error: null,
    };
  } catch {
    // Driver errors can contain connection details. Report a stable source error.
    return { data: null, error: "postgres_query_failed" };
  } finally {
    // Closing a dedicated session rolls back the read-only transaction.
    await client?.end();
  }
}
