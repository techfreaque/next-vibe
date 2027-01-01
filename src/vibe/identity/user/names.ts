import "server-only";

import { inArray, type SQL, sql, type SQLWrapper } from "drizzle-orm";

import type { db } from "../../database";
import { users } from "./db";

/**
 * What a customer is called on a document, at a payment provider and in a
 * mail: the private name. The public one is a handle and can carry a number.
 */
export function accountName(account: {
  privateName: string;
  publicName: string;
}): string {
  return account.privateName.trim() || account.publicName.trim();
}

export function accountNameSql(table: {
  privateName: SQLWrapper;
  publicName: SQLWrapper;
}): SQL<string | null> {
  return sql<
    string | null
  >`coalesce(nullif(btrim(${table.privateName}), ''), nullif(btrim(${table.publicName}), ''))`;
}

/** What to call people on a screen, by user id: the name, without one the e-mail. */
export async function personNames(
  reader: Pick<typeof db, "select">,
  ids: readonly (string | null | undefined)[],
): Promise<Map<string, string>> {
  const wanted = [...new Set(ids.flatMap((id) => id || []))];
  if (wanted.length === 0) {
    return new Map();
  }
  const people = await reader
    .select({ id: users.id, name: users.publicName, email: users.email })
    .from(users)
    .where(inArray(users.id, wanted));
  return new Map(
    people.map(({ id, name, email }) => [id, name.trim() || email]),
  );
}
