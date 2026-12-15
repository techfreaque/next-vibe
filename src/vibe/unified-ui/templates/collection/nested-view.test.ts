import { describe, expect, test } from "bun:test";
import { resolveResourceView } from "next-vibe/core/definition/resource-view-resolver";
import { UserRole } from "next-vibe/identity/roles/enum";

import leadDetail from "@/leads/[id]/definition";
import leadList from "@/leads/list/definition";

import { groupFilterValue, kanbanColumnRequest } from "./kanban-column-request";
import { readResourceField } from "./projection";

const leadFilterView = (filter: string): ReturnType<typeof resolveResourceView> =>
  resolveResourceView(leadList.GET, {
    rows: "response.leads",
    identity: "id",
    title: "email",
    filters: [filter],
    paging: {
      kind: "page",
      page: "paginationInfo.page",
      pageSize: "paginationInfo.limit",
      total: "paginationInfo.totalCount",
    },
  });
const hasLeadGroupCounts = (path: string): boolean =>
  resolveResourceView(leadList.GET, {
    rows: "response.leads",
    identity: "id",
    title: "email",
    group: { field: "status", counts: path },
    paging: {
      kind: "page",
      page: "paginationInfo.page",
      pageSize: "paginationInfo.limit",
      total: "paginationInfo.totalCount",
    },
  }).ok;

describe("resource views on nested request and response shapes", () => {
  test("leads list resolves rows, filters, paging and presets by dotted path", () => {
    const ui = leadList.GET.ui;
    const view = ui?.kind === "collection" ? ui.view : undefined;
    const result = resolveResourceView(
      leadList.GET,
      view,
      (ref) =>
        ref.path.join("/") === leadDetail.GET.path.join("/")
          ? leadDetail.GET
          : undefined,
      [UserRole.ADMIN],
    );
    expect(result.ok ? [] : result.issues).toEqual([]);
    if (!result.ok) {
      return;
    }
    expect(result.plan.view.rows).toBe("response.leads");
    expect(result.plan.columns.map(({ key }) => key)).toEqual([
      "email",
      "businessName",
      "status",
      "source",
      "currentCampaignStage",
      "country",
      "emailsSent",
      "createdAt",
    ]);
    expect(result.plan.modes).toContain("group");
    expect(result.plan.view.group).toEqual({
      field: "status",
      counts: "countsByStatus",
      filter: "statusFilters.status",
    });
    expect(result.plan.view.paging).toEqual({
      kind: "page",
      page: "paginationInfo.page",
      pageSize: "paginationInfo.limit",
      total: "paginationInfo.totalCount",
    });
  });

  test("rejects prototype segments in dotted paths", () => {
    expect(leadFilterView("statusFilters.status").ok).toBe(true);
    expect(leadFilterView("statusFilters.__proto__").ok).toBe(false);
    expect(leadFilterView("statusFilters.status.deeper").ok).toBe(false);
    expect(hasLeadGroupCounts("countsByStatus")).toBe(true);
    expect(hasLeadGroupCounts("response.leads")).toBe(false);
    expect(hasLeadGroupCounts("response")).toBe(false);
  });

  test("reads one container deep and never walks inherited keys", () => {
    const row = { info: { total: 3 } };
    expect(readResourceField(row, "info.total")).toBe(3);
    expect(readResourceField(row, "info.toString")).toBeUndefined();
    expect(readResourceField(row, "missing.total")).toBeUndefined();
  });

  test("narrows a kanban column by the matching filter option", () => {
    const options = [
      { value: "enums.leadStatusFilter.all" },
      { value: "enums.leadStatusFilter.campaignRunning" },
    ];
    expect(
      groupFilterValue(
        leadList.GET,
        "statusFilters.status",
        options,
        "enums.leadStatus.campaignRunning",
      ),
    ).toEqual(["enums.leadStatusFilter.campaignRunning"]);
    expect(
      groupFilterValue(
        leadList.GET,
        "statusFilters.status",
        options,
        "enums.leadStatus.bounced",
      ),
    ).toBeUndefined();
    expect(
      kanbanColumnRequest(
        {
          kind: "page",
          page: "paginationInfo.page",
          pageSize: "paginationInfo.limit",
          total: "paginationInfo.totalCount",
        },
        {
          paginationInfo: { page: 4, limit: 50 },
          statusFilters: { search: "x" },
        },
        20,
      ),
    ).toEqual({
      paginationInfo: { page: 1, limit: 20 },
      statusFilters: { search: "x" },
    });
  });
});
