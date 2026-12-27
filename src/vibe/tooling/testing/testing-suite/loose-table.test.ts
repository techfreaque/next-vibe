import { PGlite } from "@electric-sql/pglite";
import { afterAll, expect, it } from "bun:test";
import { eq, getTableColumns, sql } from "drizzle-orm";
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { drizzle } from "drizzle-orm/pglite";

import { leads } from "../../../identity/lead/db";
import { LeadSource, LeadStatus } from "../../../identity/lead/enum";
import { looseTable } from "./loose-table";

const pg = new PGlite();
const db = drizzle(pg);

afterAll(async () => {
  await pg.close();
});

const samples = pgTable("samples", {
  id: uuid("id").primaryKey().defaultRandom(),
  note: text("note").notNull().default("it's"),
  count: integer("count").notNull().default(3),
  open: boolean("open").notNull().default(false),
  tags: text("tags").array().notNull().default(["a", "b"]),
  data: jsonb("data").$type<Record<string, number>>().default({ one: 1 }),
  half: integer("half").default(sql`1 + 1`),
  at: timestamp("at").notNull().defaultNow(),
  bare: text("bare"),
});

it("gives a row written by plain SQL the defaults of the schema", async () => {
  await pg.exec(looseTable(samples));
  await pg.exec("INSERT INTO samples (bare) VALUES (NULL)");
  const [row] = await db.select().from(samples);
  expect(row).toMatchObject({
    note: "it's",
    count: 3,
    open: false,
    tags: ["a", "b"],
    data: { one: 1 },
    half: 2,
    bare: null,
  });
  expect(row?.id).toMatch(/^[0-9a-f-]{36}$/);
  expect(row?.at).toBeInstanceOf(Date);
});

it("holds every column of the visitor table, so an insert never names a missing one", async () => {
  await pg.exec(looseTable(leads));
  const [lead] = await db
    .insert(leads)
    .values({
      businessName: "",
      country: "GLOBAL",
      language: "en",
      source: LeadSource.WEBSITE,
      status: LeadStatus.WEBSITE_USER,
    })
    .returning();
  expect(Object.keys(lead ?? {})).toEqual(Object.keys(getTableColumns(leads)));
  await db.update(leads).set({ passVersion: 2 }).where(eq(leads.id, lead.id));
});
