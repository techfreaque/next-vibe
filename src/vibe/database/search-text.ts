import { type SQL, sql, type SQLWrapper } from "drizzle-orm";

/**
 * Characters of one text the full-text search reads. PostgreSQL refuses a
 * tsvector over 1 MB, and with it the whole insert or query. Varied text needs
 * up to 7 bytes a character (measured: Hindi word pairs), so this always fits.
 */
const SEARCHED_CHARACTERS = 120_000;

/**
 * The part of a text that is searched. Use the same expression in the index
 * and in the query, or PostgreSQL does not use the index.
 */
export function searchedText(text: SQLWrapper): SQL {
  return sql`left(COALESCE(${text}, ''), ${sql.raw(String(SEARCHED_CHARACTERS))})`;
}
