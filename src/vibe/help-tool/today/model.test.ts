import { describe, expect, test } from "bun:test";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import errorLogsDefinition from "next-vibe/logger/error-monitor/logs/definition";
import {
  ErrorLogLevelFilter,
  ErrorLogStatusFilter,
} from "next-vibe/logger/error-monitor/logs/enum";
import { summarizeOperations } from "next-vibe/logger/operations-summary/summary";
import { Platform } from "next-vibe/platforms/platforms";
import taskHealthDefinition from "next-vibe/tasks/cron/stats/definition";
import { TaskHealthFilter } from "next-vibe/tasks/cron/stats/enum";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";
import { deserializeNavigationData } from "next-vibe/unified-ui/hooks/use-url-nav-stack";

import { CreditTransactionType } from "@/credits/enum";
import bankListDefinition from "@/finance/bank/list/definition";
import funnelReportDefinition from "@/leads/analytics/funnel/definition";
import { NotificationType } from "@/notifications/enum";
import type { NotificationItem } from "@/notifications/list/definition";
import revenueReportDefinition from "@/payment/analytics/revenue/definition";
import billListDefinition from "@/payment/bill/list/definition";
import posDashboardDefinition from "@/pos/dashboard/definition";
import posOrderListDefinition from "@/pos/order/list/definition";
import subscriptionListDefinition from "@/subscription/admin/list/definition";
import usersListDefinition from "@/users/list/definition";

import type { LibraryCatalogEntry } from "../library/schema";
import {
  computePriorDelta,
  formatUtcDayLabel,
  formatUtcTime,
  getAccountQueue,
  getAccountTodayDestinations,
  getAccountUsage,
  getAdminBriefingDrill,
  getOperationsQueue,
  getTodaySource,
  resolveAccountHeadlineState,
  resolveAdminHeadlineState,
  shouldCollapseAccountQueues,
} from "./model";

const admin: JwtPrivatePayloadType = {
  id: "c693c7d2-63e1-4bd0-8dcb-253ab73c5f16",
  leadId: "eacd28d4-0f36-4d05-b290-49e22b7f6392",
  isPublic: false,
  roles: [UserPermissionRole.ADMIN],
};

describe("Today source permissions", () => {
  test("chooses operations for an authorized admin and self data for customer and partner accounts", () => {
    expect(getTodaySource(admin, Platform.NEXT_PAGE, false)).toBe("operations");
    for (const role of [
      UserPermissionRole.CUSTOMER,
      UserPermissionRole.PARTNER_ADMIN,
      UserPermissionRole.PARTNER_EMPLOYEE,
    ]) {
      expect(
        getTodaySource({ ...admin, roles: [role] }, Platform.NEXT_PAGE, false),
      ).toBe("account");
    }
  });

  test("withholds both reads during preview and for a guest or an unauthorized account", () => {
    expect(getTodaySource(admin, Platform.NEXT_PAGE, true)).toBeUndefined();
    expect(
      getTodaySource({ ...admin, roles: [] }, Platform.NEXT_PAGE, false),
    ).toBeUndefined();
    expect(
      getTodaySource(
        {
          isPublic: true,
          leadId: admin.leadId,
          roles: [UserPermissionRole.PUBLIC],
        },
        Platform.NEXT_PAGE,
        false,
      ),
    ).toBeUndefined();
  });
});

describe("Today follow-ups", () => {
  test("binds operation counts to matching GET filters", () => {
    const queue = getOperationsQueue(
      summarizeOperations("2026-12-03", {
        errors: 9,
        tasks: 4,
        connections: 7,
      }),
    );
    const [errors, tasks] = queue.items;
    expect(queue.items).toHaveLength(2);
    expect(queue.partial).toBe(false);
    expect(errors).toMatchObject({ count: 9, drill: { alias: "error-logs" } });
    expect(tasks).toMatchObject({
      count: 4,
      drill: { alias: taskHealthDefinition.GET.aliases?.[0] },
    });
    const errorsSchema = errorLogsDefinition.GET.requestSchema;
    const tasksSchema = taskHealthDefinition.GET.requestSchema;
    expect(
      errorsSchema.safeParse(
        deserializeNavigationData(errors?.drill.args ?? {}, errorsSchema),
      ),
    ).toMatchObject({
      success: true,
      data: {
        group: false,
        level: ErrorLogLevelFilter.ERROR,
        status: ErrorLogStatusFilter.ACTIVE,
        range: AnalyticsRange.ALL_TIME,
      },
    });
    expect(
      tasksSchema.safeParse(
        deserializeNavigationData(tasks?.drill.args ?? {}, tasksSchema),
      ),
    ).toMatchObject({
      success: true,
      data: { health: TaskHealthFilter.FAILING },
    });
  });

  test("distinguishes clear checks from unavailable checks", () => {
    const clear = getOperationsQueue(
      summarizeOperations("2026-12-03", {
        errors: 0,
        tasks: 0,
        connections: null,
      }),
    );
    const partial = getOperationsQueue(
      summarizeOperations("2026-12-03", {
        errors: null,
        tasks: 1,
        connections: 0,
      }),
    );
    expect(clear).toEqual({ items: [], partial: false });
    expect(partial.partial).toBe(true);
    expect(partial.items.map(({ count }) => count)).toEqual([1]);
  });

  test("uses the unread total independently from recent read notices and drops stored links and copy", () => {
    const createdAt = new Date("2026-12-03T12:00:00Z");
    const item: NotificationItem = {
      id: "notification",
      title: "Stored title",
      body: "Stored body",
      type: NotificationType.TASK_COMPLETE,
      link: "/tools/error-logs",
      read: false,
      createdAt,
    };
    expect(
      getAccountQueue({
        notifications: [
          item,
          { ...item, id: "known", read: true },
          { ...item, id: "unknown", type: "custom", read: true },
        ],
        unreadCount: 52,
        paginationInfo: { totalCount: 100, pageCount: 34 },
      }),
    ).toEqual({
      count: 52,
      read: [
        { createdAt, id: "known", type: NotificationType.TASK_COMPLETE },
        { createdAt, id: "unknown", type: undefined },
      ],
    });
  });

  test("keeps all sample charges in the total and only the three largest groups in the preview", () => {
    const base = {
      createdAt: new Date("2026-12-03T12:00:00Z"),
      balanceAfter: 500,
      messageId: null,
      typeKey: CreditTransactionType.USAGE,
    };
    expect(
      getAccountUsage([
        { ...base, id: "one", detail: "Chat", amount: -4 },
        { ...base, id: "two", detail: "Chat", amount: -6 },
        { ...base, id: "three", detail: "Media", amount: -8 },
        { ...base, id: "four", amount: -5 },
        { ...base, id: "five", detail: "Audio", amount: -3 },
        {
          ...base,
          id: "grant",
          typeKey: CreditTransactionType.PURCHASE,
          amount: 100,
        },
        { ...base, id: "refund", detail: "Chat", amount: 20 },
      ]),
    ).toEqual({
      spent: 26,
      top: [
        ["Chat", 10],
        ["Media", 8],
        ["", 5],
      ],
    });
  });
});

test("Today links to authorized account destinations and binds the memory folder", () => {
  const entry = (
    route: string,
    data?: Partial<LibraryCatalogEntry>,
  ): LibraryCatalogEntry => ({
    route,
    title: route,
    description: "",
    categoryLabel: "Account",
    kind: "collection",
    job: "my-account",
    scope: "self",
    ...data,
  });
  const media = entry("media-history");
  const exportData = entry("user-export");
  const memories = entry("cortex-list");
  const companyInvoices = entry("payment-invoice-list", {
    scope: "company",
    recordOf: "invoice",
  });
  const ownInvoices = entry("test-personal-invoices", { recordOf: "invoice" });

  expect(
    getAccountTodayDestinations([
      media,
      exportData,
      memories,
      companyInvoices,
    ]).map(({ entry, path }) => [entry.route, path]),
  ).toEqual([
    ["media-history", undefined],
    ["user-export", undefined],
    ["cortex-list", "/memories"],
  ]);
  expect(
    getAccountTodayDestinations([companyInvoices, ownInvoices]).map(
      ({ entry }) => entry.route,
    ),
  ).toEqual(["test-personal-invoices"]);
});

describe("Today headline and briefing helpers", () => {
  test("admin headline resolves to answer immediately once remaining items are known", () => {
    expect(
      resolveAdminHeadlineState({
        remaining: 1455,
        areaCount: 2,
        queuePending: true,
        queuePartial: true,
        noCompany: false,
        view: "all",
      }),
    ).toEqual({ kind: "attention", remaining: 1455, areaCount: 2 });

    expect(
      resolveAdminHeadlineState({
        remaining: 0,
        areaCount: 0,
        queuePending: false,
        queuePartial: false,
        noCompany: false,
        view: "all",
      }),
    ).toEqual({ kind: "clear" });

    expect(
      resolveAdminHeadlineState({
        remaining: 0,
        areaCount: 0,
        queuePending: true,
        queuePartial: false,
        noCompany: false,
        view: "all",
      }),
    ).toEqual({ kind: "question" });

    expect(
      resolveAdminHeadlineState({
        remaining: 0,
        areaCount: 0,
        queuePending: false,
        queuePartial: false,
        noCompany: true,
        view: "accountant",
      }),
    ).toEqual({ kind: "question" });
  });

  test("customer headline switches to available balance once credits resolve", () => {
    expect(resolveAccountHeadlineState({ totalCredits: undefined })).toEqual({
      kind: "question",
    });
    expect(resolveAccountHeadlineState({ totalCredits: 40 })).toEqual({
      kind: "available",
      count: 40,
    });
    expect(resolveAccountHeadlineState({ totalCredits: 0 })).toEqual({
      kind: "available",
      count: 0,
    });
  });

  test("customer queues collapse only when both Needs you and Done are verified empty", () => {
    expect(
      shouldCollapseAccountQueues({
        queueCount: 0,
        outcomesCount: 0,
        pending: false,
        partial: false,
      }),
    ).toBe(true);
    expect(
      shouldCollapseAccountQueues({
        queueCount: 1,
        outcomesCount: 0,
        pending: false,
        partial: false,
      }),
    ).toBe(false);
    expect(
      shouldCollapseAccountQueues({
        queueCount: 0,
        outcomesCount: 1,
        pending: false,
        partial: false,
      }),
    ).toBe(false);
    expect(
      shouldCollapseAccountQueues({
        queueCount: 0,
        outcomesCount: 0,
        pending: true,
        partial: false,
      }),
    ).toBe(false);
  });

  test("computes exact prior-day deltas without inventing missing baselines", () => {
    expect(computePriorDelta(10, null)).toEqual({ kind: "none" });
    expect(computePriorDelta(0, 0)).toEqual({ kind: "flat", previous: 0 });
    expect(computePriorDelta(150, 100)).toEqual({
      kind: "percent",
      direction: "up",
      percent: 50,
      previous: 100,
    });
    expect(computePriorDelta(75, 100)).toEqual({
      kind: "percent",
      direction: "down",
      percent: 25,
      previous: 100,
    });
    expect(computePriorDelta(5, 0)).toEqual({ kind: "upFromZero", previous: 0 });
  });

  test("every admin briefing KPI drill validates against its owning endpoint request schema", () => {
    const context = {
      day: "2026-12-07",
      companyId: "c693c7d2-63e1-4bd0-8dcb-253ab73c5f16",
    };
    const cases = [
      ["revenue", revenueReportDefinition.GET.requestSchema],
      ["signups", usersListDefinition.GET.requestSchema],
      ["payingCustomers", usersListDefinition.GET.requestSchema],
      ["firstChats", funnelReportDefinition.GET.requestSchema],
      ["bankAccounts", bankListDefinition.GET.requestSchema],
      ["matchedBank", bankListDefinition.GET.requestSchema],
      ["receivedBills", billListDefinition.GET.requestSchema],
      ["openTills", posDashboardDefinition.GET.requestSchema],
      ["tillSales", posOrderListDefinition.GET.requestSchema],
      ["pastDue", subscriptionListDefinition.GET.requestSchema],
    ] as const;

    for (const [metric, schema] of cases) {
      const drill = getAdminBriefingDrill(metric, context);
      expect(drill).toBeDefined();
      const parsed = schema.safeParse(
        deserializeNavigationData(drill?.args ?? {}, schema),
      );
      expect(parsed.success).toBe(true);
    }
  });

  test("formats UTC timestamps and day labels safely", () => {
    expect(formatUtcTime("2026-12-07T11:24:00.000Z", "en-US")).toContain("UTC");
    expect(formatUtcTime("not-a-date", "en-US")).toBeUndefined();
    expect(formatUtcDayLabel("2026-12-07", "en-US")).toContain("2026");
  });
});
