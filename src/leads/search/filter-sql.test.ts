import { describe, expect, test } from "bun:test";
import { PgDialect } from "drizzle-orm/pg-core";

import { leadSearchFilter } from "./filter-sql";

describe("Literal lead search", () => {
  test("binds punctuation as text for every searchable column", () => {
    const term = "person\\_%@example.com";
    const pattern = "%person\\\\\\_\\%@example.com%";
    const condition = leadSearchFilter(`  ${term}  `);
    expect(condition).toBeDefined();
    if (!condition) {
      return;
    }
    const query = new PgDialect().sqlToQuery(condition);
    expect(query.params).toEqual([
      pattern, pattern, pattern, pattern, pattern, pattern, term,
    ]);
    expect(query.sql).toContain('"contact_name" ilike');
    expect(query.sql).toContain('"phone" ilike');
  });

  test("omits the filter when the operator provides only whitespace", () => {
    expect(leadSearchFilter("  ")).toBeUndefined();
  });
});
