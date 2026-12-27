import { getTableColumns, is, SQL } from "drizzle-orm";
import {
  getTableConfig,
  type PgColumn,
  PgDialect,
  type PgTable,
} from "drizzle-orm/pg-core";

const dialect = new PgDialect();

/** The column's database default; one made in code belongs to the insert. */
function defaultClause(column: PgColumn): string {
  const value = column.default;
  if (value === undefined || value === null) {
    return "";
  }
  if (is(value, SQL)) {
    return ` DEFAULT ${dialect.sqlToQuery(value.inlineParams()).sql}`;
  }
  const literal = String(column.mapToDriverValue(value));
  return ` DEFAULT '${literal.replaceAll("'", "''")}'`;
}

/**
 * CREATE TABLE with the columns and defaults of a drizzle table and no
 * constraints but the primary key, for tests on an in-memory database. A table
 * written by hand breaks its test with the next column the schema gains.
 */
export function looseTable(table: PgTable): string {
  const columns = Object.values(getTableColumns(table)).map(
    (column) =>
      `"${column.name}" ${column.getSQLType()}${column.primary ? " PRIMARY KEY" : ""}${defaultClause(column)}`,
  );
  return `CREATE TABLE "${getTableConfig(table).name}" (${columns.join(", ")});`;
}
