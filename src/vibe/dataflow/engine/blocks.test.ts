import { afterEach, beforeEach, expect, it, type Mock, spyOn } from "bun:test";

import { defaultLocale } from "../../core/i18n/core/config";
import { success } from "../../core/route/response.schema";
import { RouteExecutionExecutor } from "../../execute-tool/repository/core";
import { UserPermissionRole } from "../../identity/roles/enum";
import { createEndpointLogger } from "../../logger/server";
import {
  countFigure,
  numberColumn,
  textColumn,
} from "../dashboard/figures";
import { comparedRange, type SenseBlock } from "../dashboard/schema";
import { runBlocks } from "./blocks";

const NOW = new Date("2026-12-15T12:00:00.000Z");
const COMPANY = "00000000-0000-4000-8000-000000000003";

let dispatch: Mock<typeof RouteExecutionExecutor.executeGenericHandler>;
beforeEach(() => {
  dispatch = spyOn(
    RouteExecutionExecutor,
    "executeGenericHandler",
  ).mockResolvedValue(success({ openQuotes: countFigure(4), warehouses: countFigure(2) }));
});
afterEach(() => {
  dispatch.mockRestore();
});

const own: SenseBlock = {
  id: "own",
  source: { tool: "sales-figures", figure: "openQuotes" },
  display: "tile",
  width: 3,
};
const foreign: SenseBlock = {
  id: "foreign",
  source: { tool: "inventory-figures", figure: "warehouses" },
  display: "tile",
  width: 3,
};

function run(
  input: Partial<Parameters<typeof runBlocks>[0]>,
): ReturnType<typeof runBlocks> {
  return runBlocks({
    blocks: [own, foreign],
    ownSources: ["sales-figures"],
    companyId: COMPANY,
    actor: {
      user: {
        id: "00000000-0000-4000-8000-000000000001",
        leadId: "00000000-0000-4000-8000-000000000002",
        isPublic: false,
        roles: [UserPermissionRole.CUSTOMER],
      },
      locale: defaultLocale,
    },
    logger: createEndpointLogger(false, defaultLocale),
    now: NOW,
    ...input,
  });
}

function asked(
  tool: string,
): (typeof dispatch.mock.calls)[number][0]["data"] | undefined {
  return dispatch.mock.calls.find(([request]) => request.toolName === tool)?.[0]
    .data;
}

it("keeps the filters of a dashboard away from foreign sources", async () => {
  await run({
    sourceParams: { status: "open" },
    defaultSourceParams: { inheritCollection: true },
  });
  expect(asked("sales-figures")).toMatchObject({
    status: "open",
    inheritCollection: true,
    companyId: COMPANY,
  });
  expect(asked("inventory-figures")).toEqual({
    companyId: COMPANY,
    figures: ["warehouses"],
    range: {
      from: "2026-12-01T00:00:00.000Z",
      to: "2027-01-01T00:00:00.000Z",
    },
  });
});

it("never lets a filter replace the company", async () => {
  await run({ sourceParams: { companyId: "another" } });
  expect(asked("sales-figures")).toMatchObject({ companyId: COMPANY });
});

it("prefers the period of a block over the default of the page", async () => {
  await run({
    blocks: [{ ...own, period: "last-month" }, foreign],
    defaultRange: {
      from: new Date("2026-01-01T00:00:00.000Z"),
      to: new Date("2026-02-01T00:00:00.000Z"),
    },
  });
  expect(asked("sales-figures")).toMatchObject({
    range: { from: "2026-11-01T00:00:00.000Z", to: "2026-12-01T00:00:00.000Z" },
  });
  expect(asked("inventory-figures")).toMatchObject({
    range: { from: "2026-01-01T00:00:00.000Z", to: "2026-02-01T00:00:00.000Z" },
  });
});

it("reports no problem when a source leaves a figure without data out", async () => {
  const outcomes = await run({
    blocks: [{ ...own, source: { ...own.source, figure: "soldAmount" } }],
  });
  expect(outcomes.get("own")).toEqual({ result: null, problem: undefined });
});

const days = (from: string, to: string): { from: Date; to: Date } => ({
  from: new Date(from),
  to: new Date(to),
});

it("compares a running period up to the same day", () => {
  const december = days("2026-12-01", "2027-01-01");
  expect(comparedRange(december, "previous", NOW)).toEqual(
    days("2026-11-01", "2026-11-16"),
  );
  expect(comparedRange(december, "last-year", NOW)).toEqual(
    days("2025-12-01", "2025-12-16"),
  );
});

it("compares a finished period with the whole one before", () => {
  expect(
    comparedRange(days("2026-07-01", "2026-10-01"), "previous", NOW),
  ).toEqual(days("2026-04-01", "2026-07-01"));
  expect(
    comparedRange(days("2026-12-09", "2026-12-16"), "previous", NOW),
  ).toEqual(days("2026-12-02", "2026-12-09"));
  // 1 to 29 March has no counterpart for its last day in February.
  expect(
    comparedRange(
      days("2026-03-01", "2026-04-01"),
      "previous",
      new Date("2026-03-29T12:00:00.000Z"),
    ),
  ).toEqual(days("2026-02-01", "2026-03-01"));
});

it("puts a number next to the one of the period before", async () => {
  dispatch.mockImplementation(({ data }) => {
    const range = data?.["range"];
    const from =
      typeof range === "object" && range !== null && "from" in range
        ? String(range["from"])
        : "";
    const figure = countFigure(from.startsWith("2026-12") ? 4 : 3, {
      range: days("2026-12-01", "2027-01-01"),
    });
    return Promise.resolve(
      success({
        openQuotes: figure,
        // Without a period it is the same number at any time.
        warehouses: countFigure(2),
      }),
    );
  });
  const compare: SenseBlock["steps"] = [{ kind: "compare", with: "previous" }];
  const outcomes = await run({
    blocks: [
      { ...own, steps: compare },
      { ...foreign, steps: compare },
    ],
  });
  expect(outcomes.get("own")?.result).toMatchObject({
    current: { value: 4 },
    baseline: { value: 3 },
  });
  expect(outcomes.get("foreign")?.result).toMatchObject({
    current: { value: 2 },
    baseline: null,
  });
});

it("marks the rows past a limit, also when the column is hidden", async () => {
  dispatch.mockResolvedValue(
    success({
      openQuotes: {
        kind: "records",
        columns: [textColumn("name", "Name"), numberColumn("amount", "Amount")],
        rows: [
          { key: "a", cells: { name: "A", amount: "120.50" } },
          { key: "b", cells: { name: "B", amount: 80 } },
          { key: "c", cells: { name: "C", amount: null } },
        ],
        filteredTotal: 3,
        nextCursor: null,
      },
    }),
  );
  const outcomes = await run({
    blocks: [
      {
        ...own,
        display: "table",
        steps: [
          { kind: "columns", ids: ["name"] },
          { kind: "limit", when: "above", value: 100, column: "amount" },
        ],
      },
    ],
  });
  const result = outcomes.get("own")?.result;
  expect(result?.kind === "records" && result.columns).toHaveLength(1);
  expect(
    result?.kind === "records" &&
      result.rows.map(({ key, marked }) => [key, marked]),
  ).toEqual([
    ["a", true],
    ["b", undefined],
    ["c", undefined],
  ]);
});

it("sorts before it picks the first rows, in whatever order they were set", async () => {
  dispatch.mockResolvedValue(
    success({
      openQuotes: {
        kind: "records",
        columns: [numberColumn("amount", "Amount")],
        rows: [3, 20, 7].map((amount) => ({
          key: String(amount),
          cells: { amount },
        })),
        filteredTotal: 3,
        nextCursor: null,
      },
    }),
  );
  const outcomes = await run({
    blocks: [
      {
        ...own,
        display: "table",
        steps: [
          { kind: "top", count: 2 },
          { kind: "sort", column: "amount", descending: true },
        ],
      },
    ],
  });
  const result = outcomes.get("own")?.result;
  expect(
    result?.kind === "records" && result.rows.map(({ key }) => key),
  ).toEqual(["20", "7"]);
});

it("divides by a figure of another source over the free dates of the block", async () => {
  const outcomes = await run({
    blocks: [
      {
        ...own,
        dates: { from: "2026-03-05", to: "2026-03-09" },
        steps: [{ kind: "divide", by: foreign.source }],
      },
    ],
  });
  expect(outcomes.get("own")?.result).toMatchObject({
    unit: { kind: "ratio" },
    current: { value: 2 },
  });
  const range = {
    from: "2026-03-05T00:00:00.000Z",
    to: "2026-03-10T00:00:00.000Z",
  };
  expect(asked("sales-figures")).toMatchObject({ range });
  expect(asked("inventory-figures")).toMatchObject({ range });
});
