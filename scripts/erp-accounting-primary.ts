import { sql } from "drizzle-orm";
import type { db } from "next-vibe/database";

import { companies } from "@/companies/db";

export async function readPrimaryFingerprint(
  reader: Pick<typeof db, "execute">,
  companyId: string,
): Promise<string | undefined> {
  const { rows } = await reader.execute<{ fingerprint: string }>(sql`
    select md5(current_database() || '|' || extract(epoch from pg_postmaster_start_time())::text || '|' || id::text) as fingerprint
    from ${companies} where id = ${companyId}::uuid and not pg_is_in_recovery()
  `);
  return rows[0]?.fingerprint;
}

export async function verifiedBackupPrimary(
  reader: Pick<typeof db, "execute">,
  companyId: string,
): Promise<boolean> {
  const approved = process.env.ERP_SUPPLIER_BACKUP_FINGERPRINT;
  return (
    !!approved &&
    /^[a-f0-9]{32}$/u.test(approved) &&
    process.env.ERP_BACKFILL_BACKUP_VERIFIED === "true" &&
    approved === (await readPrimaryFingerprint(reader, companyId))
  );
}
