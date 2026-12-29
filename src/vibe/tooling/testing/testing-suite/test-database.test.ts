import { expect, test } from "bun:test";

import { createTestDatabase } from "./test-database";

test("restores isolated copies with the current migration schema", async () => {
  const writer = await createTestDatabase();
  try {
    const reader = await createTestDatabase();
    try {
      const fixtureId = "45c83992-bbe4-496a-82a0-2d84e837f001";
      await writer.query(
        "INSERT INTO leads (id, business_name, country, language, source) VALUES ($1, 'Fixture', 'US', 'en', 'enums.leadSource.website')",
        [fixtureId],
      );
      await writer.query(
        "INSERT INTO growth_visits (lead_id, visited_at, landing_path) VALUES ($1, now(), '/story')",
        [fixtureId],
      );
      const sql = "SELECT landing_path FROM growth_visits WHERE lead_id = $1";
      expect((await writer.query(sql, [fixtureId])).rows).toEqual([
        { landing_path: "/story" },
      ]);
      expect((await reader.query(sql, [fixtureId])).rows).toEqual([]);

      const migrated = await reader.query(
        "SELECT to_regprocedure('chat_attachment_file_keys(jsonb)') IS NOT NULL AS installed",
      );
      expect(migrated.rows).toEqual([{ installed: true }]);
    } finally {
      await reader.close();
    }
  } finally {
    await writer.close();
  }
});
