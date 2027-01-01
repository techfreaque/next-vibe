import "server-only";

import { inArray } from "drizzle-orm";

import type { db } from "../../database";
import { users } from "./db";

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
