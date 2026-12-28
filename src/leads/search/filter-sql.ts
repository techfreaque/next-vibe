import type { SQL } from "drizzle-orm";
import { ilike, or, sql } from "drizzle-orm";
import { leads } from "next-vibe/identity/lead/db";

export function leadSearchFilter(search: string | undefined): SQL | undefined {
  const term = search?.trim();
  if (!term) {
    return undefined;
  }
  const literal = term.replaceAll(/[\\%_]/g, (char) => `\\${char}`);
  const pattern = `%${literal}%`;
  return or(
    ilike(leads.email, pattern),
    ilike(leads.businessName, pattern),
    ilike(leads.contactName, pattern),
    ilike(leads.phone, pattern),
    ilike(leads.notes, pattern),
    ilike(leads.ipAddress, pattern),
    sql`${leads.id}::text = ${term}`,
  );
}
