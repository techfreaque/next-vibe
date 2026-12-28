import type { SQL } from "drizzle-orm";
import { ilike, or, sql } from "drizzle-orm";

import { leads } from "./db";

export function leadSearchFilter(search: string | undefined): SQL | undefined {
  const term = search?.trim();
  if (!term) {
    return undefined;
  }
  const literal = term.replaceAll(/[\\%_]/g, (char) => `\\${char}`);
  const pattern = `%${literal}%`;
  const phoneDigits = term.replaceAll(/[^0-9]/g, "");
  const completePhone = phoneDigits.length >= 7 && /^\+?[0-9 ()-]+$/.test(term);
  return or(
    ilike(leads.email, pattern),
    ilike(leads.businessName, pattern),
    ilike(leads.contactName, pattern),
    ilike(leads.phone, pattern),
    completePhone
      ? sql`regexp_replace(${leads.phone}, '[^0-9]', '', 'g') = ${phoneDigits}`
      : undefined,
    ilike(leads.notes, pattern),
    ilike(leads.ipAddress, pattern),
    sql`${leads.id}::text = ${term}`,
  );
}
