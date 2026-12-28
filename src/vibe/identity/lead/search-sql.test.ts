import { describe, expect, test } from "bun:test";
import { PgDialect } from "drizzle-orm/pg-core";

import { leadSearchFilter } from "./search-sql";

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
      pattern,
      pattern,
      pattern,
      pattern,
      pattern,
      pattern,
      term,
    ]);
    expect(query.sql).toContain('"contact_name" ilike');
    expect(query.sql).toContain('"phone" ilike');
  });

  test("omits the filter when the operator provides only whitespace", () => {
    expect(leadSearchFilter("  ")).toBeUndefined();
  });

  test("compares the digits of a phone query without changing literal matching", () => {
    const condition = leadSearchFilter("+1 (202) 555-0196");
    expect(condition).toBeDefined();
    if (!condition) {
      return;
    }
    const { sql, params } = new PgDialect().sqlToQuery(condition);
    expect(sql).toContain("regexp_replace");
    expect(params).toContain("%+1 (202) 555-0196%");
    expect(params).toContain("12025550196");
  });
});
