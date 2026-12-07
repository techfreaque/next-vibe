import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import companyCreate from "@/companies/create/definition";
import invoiceList from "@/payment/invoice/list/definition";
import vatReturn from "@/tax/vat-return/definition";
import graphDelete from "@/vibe/dataflow/graphs/[id]/delete/definition";

import type { CreateApiEndpointAny } from "../../../core/definition/endpoint-base";

import type { ResourceView } from "../../../core/definition/resource-view";
import { senseViewSchema } from "../../../dataflow/views/saved/schema";
import { collectionAmounts } from "./model";
import {
  completeResourceGroups,
  readResourceRows,
  resourceCalendarDay,
  resourceMeasureBars,
} from "./projection";
import { resourcePage, resourcePagePatch } from "./resource-pagination";
import {
  collectionSearchParams,
  restoreResourceFilters,
  useResourceRead,
} from "./resource-request";
import { ResourceAggregate } from "./resource-views";

const invoiceView: ResourceView = {
  identity: "id",
  title: "title",
  rows: "invoices",
  filters: ["search", "status", "cleared"],
  sort: ["order"],
  company: { request: "companyId", response: "selectedCompanyId" },
  paging: {
    kind: "page",
    page: "page",
    pageSize: "pageSize",
    total: "total",
    appliedPage: "currentPage",
    appliedPageSize: "effectiveSize",
  },
};

describe("definition collection projection", () => {
  it("uses the applied page and filtered total rather than the number of visible rows", () => {
    expect(
      resourcePage(
        invoiceView.paging,
        { page: 7, pageSize: 50 },
        { currentPage: 3, effectiveSize: 20, total: 45 },
        5,
      ),
    ).toEqual({ page: 3, pageSize: 20, total: 45 });
    expect(resourcePagePatch(invoiceView.paging, 1, 20)).toEqual({ page: 1 });
    const offset: ResourceView["paging"] = {
      kind: "offset",
      limit: "limit",
      offset: "offset",
      total: "count",
    };
    expect(
      resourcePage(offset, { limit: 20, offset: 40 }, { count: 45 }, 5),
    ).toEqual({ page: 3, pageSize: 20, total: 45 });
    expect(resourcePagePatch(offset, 1, 20)).toEqual({ offset: 0 });
  });

  it("never infers cursor totals and rejects ambiguous or inherited row identities", () => {
    const cursor: ResourceView["paging"] = {
      kind: "cursor",
      cursor: "after",
      next: "next",
    };
    expect(resourcePage(cursor, { after: "a" }, { next: "b" }, 5)).toEqual({
      page: 1,
      pageSize: 5,
      next: "b",
    });
    expect(resourcePagePatch(cursor, 1, 5)).toEqual({ after: undefined });
    expect(
      readResourceRows(
        { invoices: [{ id: "x" }, { id: "x" }] },
        "invoices",
        "id",
      ),
    ).toBeUndefined();
    expect(
      readResourceRows(
        { invoices: [{ id: 1 }, { id: "1" }] },
        "invoices",
        "id",
      ),
    ).toBeUndefined();
    expect(
      readResourceRows({ invoices: [{}] }, "invoices", "constructor"),
    ).toBeUndefined();
  });

  it("uses date-only values and reporting timezone boundaries without local drift", () => {
    const instant = new Date("2026-03-29T00:30:00Z");
    expect(resourceCalendarDay(instant, { basis: "date" })).toBe("2026-03-29");
    expect(
      resourceCalendarDay(instant, {
        basis: "instant",
        timezone: "America/New_York",
      }),
    ).toBe("2026-03-28");
    expect(
      resourceCalendarDay("2026-03-29T00:30:00+02:00", { basis: "date" }),
    ).toBe("2026-03-29");
    expect(
      resourceCalendarDay("2026-02-31", { basis: "date" }),
    ).toBeUndefined();
    expect(
      resourceCalendarDay("2026-03-29T00:30:00", {
        basis: "instant",
        timezone: "UTC",
      }),
    ).toBeUndefined();
  });

  it("computes only declared count measures across a complete bounded population", () => {
    const results = [
      { tier: "lower", judged: 12 },
      { tier: "higher", judged: 7 },
      { tier: "lower", judged: 5 },
    ];
    const measures = [
      { kind: "count" },
      { kind: "sum", field: "judged", unit: "count" },
    ] satisfies Parameters<typeof completeResourceGroups>[3];
    expect(
      completeResourceGroups({ kind: "page" }, results, "tier", measures),
    ).toBeUndefined();
    expect(
      completeResourceGroups(
        { kind: "complete", max: 2 },
        results,
        "tier",
        measures,
      ),
    ).toBeUndefined();
    expect(
      completeResourceGroups(
        { kind: "complete", max: 3 },
        [...results.slice(0, 2), { tier: "lower", judged: 1.1 }],
        "tier",
        measures,
      ),
    ).toBeUndefined();
    expect(
      completeResourceGroups(
        { kind: "complete", max: 3 },
        results,
        "tier",
        measures,
      ),
    ).toEqual([
      { key: '"lower"', value: "lower", values: [2, 17] },
      { key: '"higher"', value: "higher", values: [1, 7] },
    ]);
    expect(
      collectionAmounts([
        { currency: "USD", amount: "0.10" },
        { currency: "EUR", amount: "0.20" },
      ]),
    ).toEqual([
      { currency: "EUR", amount: "0.20" },
      { currency: "USD", amount: "0.10" },
    ]);
  });

  it("scales each graph measure to its actual maximum without inventing groups", () => {
    const groups = [
      { key: "a", value: "A", values: [1, 20, 0] },
      { key: "b", value: "B", values: [2, 28, 0] },
      { key: "c", value: "C", values: [1, 14, 0] },
    ];
    const counted = resourceMeasureBars(groups, 0);
    expect(counted.maximum).toBe(2);
    expect(counted.bars.map(({ percent }) => percent)).toEqual([50, 100, 50]);
    const measured = resourceMeasureBars(groups, 1);
    expect(measured.maximum).toBe(28);
    expect(
      measured.bars.map(({ labelValue, value }) => [labelValue, value]),
    ).toEqual([
      ["A", 20],
      ["B", 28],
      ["C", 14],
    ]);
    expect(measured.bars.map(({ percent }) => percent)).toEqual([
      (20 / 28) * 100,
      100,
      50,
    ]);
    expect(
      resourceMeasureBars(groups, 2).bars.map(({ percent }) => percent),
    ).toEqual([0, 0, 0]);
    expect(resourceMeasureBars([], 0)).toEqual({ maximum: 0, bars: [] });
  });

  it("renders proportional and zero-length graph bars alongside the table", () => {
    const markup = renderToStaticMarkup(
      createElement(ResourceAggregate, {
        groups: [
          { key: "a", value: "A", values: [0] },
          { key: "b", value: "B", values: [3] },
          { key: "c", value: "C", values: [8] },
        ],
        mode: "graph",
        label: "Group",
        measures: [{ id: "count", label: "Count" }],
        groupLabel: (value) => String(value),
        locale: "en-US",
      }),
    );
    expect(markup).toContain("width:0%");
    expect(markup).toContain("width:37.5%");
    expect(markup).toContain("width:100%");
    expect(markup).toContain("<table");
  });

  it("replacing a favorite clears absent savable filters and preserves ordinary query fields", () => {
    const current = {
      status: "overdue",
      search: "invoice",
      page: 2,
      companyId: "scope",
    };
    const replacement = restoreResourceFilters(invoiceList.GET, ["status"], {});
    expect({ ...current, ...replacement }).toEqual({
      ...current,
      status: undefined,
    });
    expect(
      restoreResourceFilters(invoiceList.GET, ["status"], {
        status: "not-an-invoice-status",
        search: "private",
      }),
    ).toEqual({ status: undefined });
    expect(
      restoreResourceFilters(invoiceList.GET, ["status"], {
        status: "overdue",
        search: "private",
      }),
    ).toEqual({ status: "overdue" });
  });

  it("ordinary endpoint pages can render without a collection read operation", () => {
    function RequestProbe({
      endpoint,
    }: {
      endpoint: CreateApiEndpointAny;
    }): ReturnType<typeof createElement> {
      const controller = useResourceRead(endpoint, undefined, undefined);
      return createElement(
        "span",
        null,
        endpoint.method,
        JSON.stringify(controller.request),
      );
    }

    for (const endpoint of [
      companyCreate.POST,
      graphDelete.DELETE,
      vatReturn.GET,
    ]) {
      const html = renderToStaticMarkup(
        createElement(RequestProbe, { endpoint }),
      );
      expect(html).toContain(endpoint.method);
      expect(html).toContain("{}");
    }
  });

  it("writes normal tool arguments without changing catalog or legacy collection state", () => {
    const current = new URLSearchParams(
      "job=finance&search=stale&arg.companyId=scope&arg.collection=legacy&arg.status=old",
    );
    const result = collectionSearchParams(current, invoiceView, {
      companyId: "scope",
      page: 2,
      order: "newest",
      cleared: false,
    });
    expect(Object.fromEntries(result)).toEqual({
      job: "finance",
      "arg.collection": "legacy",
      "arg.companyId": "scope",
      "arg.page": "2",
      "arg.order": "newest",
      "arg.cleared:bool": "false",
    });
    const implicit = collectionSearchParams(
      new URLSearchParams("job=finance"),
      invoiceView,
      { companyId: "scope", page: 2 },
    );
    expect(implicit.get("arg.companyId")).toBeNull();
    const explicit = collectionSearchParams(
      implicit,
      invoiceView,
      { companyId: "scope", page: 1 },
      true,
    );
    expect(explicit.get("arg.companyId")).toBe("scope");
    const saved = senseViewSchema.parse({
      table: { columns: ["title"] },
      layout: "cards",
    });
    expect(saved).toMatchObject({
      table: { columns: ["title"] },
      layout: "cards",
    });
  });
});
