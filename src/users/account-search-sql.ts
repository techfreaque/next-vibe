import { ilike, or, type SQL, sql, type SQLWrapper } from "drizzle-orm";

interface AccountSearchFields {
  id: SQLWrapper;
  email: SQLWrapper;
  privateName: SQLWrapper;
  publicName: SQLWrapper;
}

/** Match what staff know about a person, treating email punctuation literally. */
export function accountSearchSql(
  account: AccountSearchFields,
  search: string | undefined,
): SQL | undefined {
  const term = search?.trim();
  if (!term) {
    return undefined;
  }
  const literal = term.replaceAll(/[\\%_]/gu, "\\$&");
  const pattern = `%${literal}%`;
  return or(
    ilike(sql`${account.email}`, pattern),
    ilike(sql`${account.privateName}`, pattern),
    ilike(sql`${account.publicName}`, pattern),
    sql`${account.id}::text ilike ${`${literal}%`}`,
  );
}
