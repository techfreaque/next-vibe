import { describe, expect, it } from "bun:test";
import { z } from "zod";

import adminTicket from "@/contact/tickets/admin/[ticketId]/definition";

import type { WidgetData } from "../core/utils/json";
import { readCallInput } from "./call-input";

const priority = z.enum(["priority.low", "priority.high"]);

describe("one argument as its tool reads it", () => {
  const cases: [string, z.ZodType, WidgetData, WidgetData][] = [
    ["short enum value", priority.optional(), "high", "priority.high"],
    ["enum value in capitals", priority, "HIGH", "priority.high"],
    ["full enum value", priority, "priority.low", "priority.low"],
    ["short values in a list", z.array(priority), ["high", "low"], ["priority.high", "priority.low"]],
    ["one short value for a list", z.array(priority), "high", ["priority.high"]],
    ["number as text", z.number(), "41", 41],
    ["whole number as text", z.int(), "7", 7],
    ["number in a coercing field", z.coerce.number(), " 12.5 ", 12.5],
    ["blank that counts as 0", z.coerce.number(), "", 0],
    ["yes/no as text", z.boolean(), "True", true],
    ["yes/no from 1", z.coerce.boolean(), 1, true],
    ["written date", z.coerce.date(), "Jan 5, 2027 UTC", new Date("2027-01-05")],
    ["date as a timestamp", z.coerce.date(), 1799107200000, new Date(1799107200000)],
    ["ISO day", z.coerce.date(), "2027-01-05", new Date("2027-01-05")],
    ["ISO day kept as text", z.iso.date(), "2027-01-05", "2027-01-05"],
    ["country in small letters", z.string().trim().toUpperCase(), " de", "DE"],
    ["list as JSON text", z.array(z.string()), '["a","b"]', ["a", "b"]],
    ["one text for a list", z.array(z.string()), "a", ["a"]],
    ["object as JSON text", z.object({ a: z.number() }), '{"a":1}', { a: 1 }],
    ["dates inside a range", z.object({ from: z.coerce.date() }), { from: "Jan 5, 2027 UTC" }, { from: new Date("2027-01-05") }],
    ["record", z.record(z.string(), z.string()), { a: "1" }, { a: "1" }],
    ["text that looks like a number", z.string(), "0041", "0041"],
    ["null where it is allowed", z.string().nullable(), null, null],
    // Twice through the schema would be 120000: the card shows what was sent.
    ["value that changes each time it is read", z.number().transform((n) => n * 100), 12, 12],
  ];
  it.each(cases)("%s", (_name, schema, sent, runs) => {
    expect(
      readCallInput(z.object({ field: schema }), { field: sent }),
    ).toEqual({ values: { field: runs }, unread: [] });
  });

  it("leaves out a blank nobody needed, and adds no default", () => {
    const schema = z.object({
      link: z.url().optional(),
      limit: z.number().default(20),
    });
    expect(readCallInput(schema, { link: "" })).toEqual({
      values: {},
      unread: [],
    });
  });
});

describe("an argument the tool cannot read", () => {
  const schema = z.object({
    priority: priority.optional(),
    count: z.number().optional(),
    due: z.coerce.date().optional(),
    tags: z.array(z.object({ id: z.string() })).optional(),
    name: z.string().optional(),
  });
  it.each([
    ["priority", "urgent-ish"],
    ["count", "three"],
    ["due", "next Friday"],
    ["tags", ["a"]],
    ["name", { first: "A" }],
  ])("is named and keeps what was sent: %s", (name, sent) => {
    expect(readCallInput(schema, { [name]: sent })).toEqual({
      values: { [name]: sent },
      unread: [name],
    });
  });

  it("is also one without a field, but not the way the call runs", () => {
    expect(
      readCallInput(schema, {
        name: "A",
        reason: '{"a":1}',
        callbackMode: "approve",
      }),
    ).toEqual({
      values: { name: "A", reason: '{"a":1}', callbackMode: "approve" },
      unread: ["reason"],
    });
  });

  it("is none for a tool that takes further names", () => {
    expect(readCallInput(z.looseObject({}), { a: 1 }).unread).toEqual([]);
  });
});

it("reads the ticket call from the release test", () => {
  const { values, unread } = readCallInput(adminTicket.PATCH.formSchema, {
    ticketId: "T-1",
    priority: "high",
    status: "RESOLVED",
  });
  expect(unread).toEqual([]);
  expect(values.priority).not.toBe("high");
  expect(String(values.priority)).toEndWith(".high");
  expect(adminTicket.PATCH.formSchema.safeParse(values).success).toBe(true);
});
