import { expect, it, mock } from "bun:test";
import type { SQL } from "drizzle-orm";
import { PgDialect } from "drizzle-orm/pg-core";
import { types } from "pg";
import { z } from "zod";

import { chatSettings } from "../../chat/settings/db";

const limit = mock<
  () => Promise<Array<{ activeFavoriteId: string | number | null } | { id: string }>>
>();
const decodedFavoriteId = z.union([z.string(), z.number(), z.null()]);
const where = mock<(condition: SQL | undefined) => { limit: typeof limit }>();
where.mockReturnValue({ limit });
const from = (): { where: typeof where } => ({ where });
const select = (): { from: typeof from } => ({ from });
void mock.module("next-vibe/database", () => ({
  db: { select },
  trackPendingDbWork: (): void => undefined,
}));

const userId = "16d17590-3c72-4605-a08f-e71ca8edf3b1";
const rowId = "fff8e116-29eb-4bc8-9642-9d436c2b19eb";
const dialect = new PgDialect();

it.each([
  {
    saved: "thea-hacker",
    condition: '"chat_favorites"."slug" = $1',
    params: ["thea-hacker"],
  },
  {
    saved: "123",
    condition: '"chat_favorites"."slug" = $1',
    params: ["123"],
  },
  {
    saved: "thea__hacker",
    condition:
      '"chat_favorites"."character_id" = $1 and "chat_favorites"."variant_id" = $2',
    params: ["thea", "hacker"],
  },
  {
    saved: rowId,
    condition: '"chat_favorites"."id" = $1',
    params: [rowId],
  },
])("resolves the stored favorite $saved under its owner", async ({
  saved,
  condition,
  params,
}) => {
  where.mockClear();
  limit.mockReset();
  const column = chatSettings.activeFavoriteId;
  const driverValue = types.getTypeParser(types.builtins.JSONB)(
    column.mapToDriverValue(saved),
  );
  limit
    .mockResolvedValueOnce([
      { activeFavoriteId: decodedFavoriteId.parse(column.mapFromDriverValue(driverValue)) },
    ])
    .mockResolvedValueOnce([{ id: rowId }]);
  const { resolveActiveFavoriteConfig } = await import("./repository");

  expect(await resolveActiveFavoriteConfig(userId)).toMatchObject({ id: rowId });
  const settings = where.mock.calls[0]?.[0];
  const favorite = where.mock.calls[1]?.[0];
  expect(where).toHaveBeenCalledTimes(2);
  expect(settings && dialect.sqlToQuery(settings)).toMatchObject({
    sql: '"chat_settings"."user_id" = $1',
    params: [userId],
  });
  expect(favorite && dialect.sqlToQuery(favorite)).toMatchObject({
    sql: `(${condition} and "chat_favorites"."user_id" = $${params.length + 1})`,
    params: [...params, userId],
  });
});
