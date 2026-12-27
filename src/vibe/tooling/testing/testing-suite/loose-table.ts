import { getTableColumns } from "drizzle-orm";
import { getTableConfig, type PgTable } from "drizzle-orm/pg-core";

/**
 * CREATE TABLE with the columns of a drizzle table and no constraints but the
 * primary key, for tests on an in-memory database. A table written by hand
 * breaks its test with the next column the schema gains.
 */
export function looseTable(table: PgTable): string {
  const columns = Object.values(getTableColumns(table)).map(
    (column) =>
      `"${column.name}" ${column.getSQLType()}${column.primary ? " PRIMARY KEY" : ""}`,
  );
  return `CREATE TABLE "${getTableConfig(table).name}" (${columns.join(", ")});`;
}
