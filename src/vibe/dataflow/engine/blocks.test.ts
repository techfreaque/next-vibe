import { afterEach, beforeEach, expect, it, type Mock, spyOn } from "bun:test";

import { defaultLocale } from "../../core/i18n/core/config";
import { success } from "../../core/route/response.schema";
import { RouteExecutionExecutor } from "../../execute-tool/repository/core";
import { UserPermissionRole } from "../../identity/roles/enum";
import { createEndpointLogger } from "../../logger/server";
import { countFigure } from "../dashboard/figures";
import type { SenseBlock } from "../dashboard/schema";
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

function asked(tool: string): (typeof dispatch.mock.calls)[number][0]["data"] {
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
