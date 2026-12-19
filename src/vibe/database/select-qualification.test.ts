/**
 * patches/drizzle-orm@*.patch: select-list columns are always qualified.
 *
 * Stock drizzle renders a single-table select list unqualified, including the
 * columns inside a sql`` subquery placed there. A correlated subquery then
 * bound an outer column to a same-named column of its own table: leads.id
 * became lead_lead_links.id (ensureGuestIpLinks never matched),
 * custom_field_definitions.company_id/entity became custom_field_values'
 * own columns (usage counted every company). This fails if a drizzle upgrade
 * drops the patch.
 */
import { describe, expect, it } from "bun:test";

import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { pgTable, text, uuid } from "drizzle-orm/pg-core";

const parents = pgTable("parents", {
  id: uuid("id"),
  name: text("name"),
});
const children = pgTable("children", {
  id: uuid("id"),
  parentId: uuid("parent_id"),
});

describe("drizzle select qualification patch", () => {
  it("qualifies a correlated subquery in a single-table select list", () => {
    const db = drizzle.mock();
    const childCount = sql<number>`(
      select count(*) from ${children} where ${children.parentId} = ${parents.id}
    )`;
    const query = db
      .select({ id: parents.id, childCount })
      .from(parents)
      .toSQL().sql;
    expect(query).toContain('"children"."parent_id" = "parents"."id"');
    expect(query.startsWith('select "parents"."id"')).toBe(true);
  });
});
