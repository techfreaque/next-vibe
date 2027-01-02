import { afterAll, expect, it } from "bun:test";

import { eq } from "drizzle-orm";

import { db } from "../../database";
import { realtimeConnectionHourly } from "../db";
import { writeLineCounts } from "./line-counts";

const node = `test-${crypto.randomUUID()}`;
const hour = new Date(Date.UTC(2020, 0, 1));

afterAll(async () => {
  await db
    .delete(realtimeConnectionHourly)
    .where(eq(realtimeConnectionHourly.node, node));
});

it("adds to the one row of an hour and node", async () => {
  await writeLineCounts(hour, { "chrome/a/x": 1, "chrome/a/y": 2 }, node);
  await Promise.all([
    writeLineCounts(hour, { "chrome/a/x": 4 }, node),
    writeLineCounts(hour, { "safari/a/z": 5 }, node),
  ]);
  const rows = await db
    .select()
    .from(realtimeConnectionHourly)
    .where(eq(realtimeConnectionHourly.node, node));
  expect(rows).toHaveLength(1);
  expect(rows[0]?.counts).toEqual({
    "chrome/a/x": 5,
    "chrome/a/y": 2,
    "safari/a/z": 5,
  });
});
