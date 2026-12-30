import { expect, test } from "bun:test";
import leaderboard from "next-vibe/agent/refusal-index/leaderboard/definition";
import leaderboardModel from "next-vibe/agent/refusal-index/model/[modelId]/definition";
import { listBenchmarkModels } from "next-vibe/agent/refusal-index/models";
import {
  bindResourceViewRef,
  type FindResourceViewEndpoint,
  hasCompleteResourceViewPopulation,
  resolveResourceView,
} from "next-vibe/core/definition/resource-view-resolver";
import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { Platform } from "next-vibe/platforms/platforms";
import {
  completeResourceGroups,
  readResourceRows,
  resourceCalendarDay,
} from "next-vibe/unified-ui/templates/collection/projection";
import { resourcePage } from "next-vibe/unified-ui/templates/collection/resource-pagination";

import customer from "@/users/user/[id]/definition";

import { InvoiceStatus } from "../../enum";
import invoiceActivity from "../[invoiceId]/deliver/definition";
import invoiceDetail from "../[invoiceId]/get/definition";
import reminderDraft from "../[invoiceId]/send-reminder/definition";
import invoiceReminders from "../reminders/run/definition";
import invoiceList from "./definition";
import {
  deriveInvoiceDisplayStatus,
  InvoiceDisplayStatus,
} from "./display-status";

const targets = [
  invoiceDetail.GET,
  invoiceActivity.GET,
  invoiceReminders.POST,
  reminderDraft.POST,
  customer.GET,
  leaderboardModel.GET,
];
const findEndpoint: FindResourceViewEndpoint = (ref) =>
  targets.find((target) => {
    const method: string = target.method;
    return (
      method === ref.method && target.path.join("/") === ref.path.join("/")
    );
  });

const invoiceId = "456e7890-e89b-42d3-a456-426614174000";
const customerId = "456e7890-e89b-42d3-a456-426614174001";
const companyId = "456e7890-e89b-42d3-a456-426614174002";
const dueDate = new Date("2026-11-18T00:00:00Z");
const invoices = Array.from(Array<void>(5).keys(), (index) => ({
  id: index === 0 ? invoiceId : `456e7890-e89b-42d3-a456-42661417401${index}`,
  companyId,
  companyName: "Pilot Ledger",
  invoiceNumber: `INV-${41 + index}`,
  invoiceSequenceNumber: 41 + index,
  customerId: index === 0 ? customerId : null,
  customerName: index === 0 ? "Pilot customer" : null,
  currency: index % 2 === 0 ? "EUR" : "USD",
  status: InvoiceStatus.OPEN,
  amount: "325.00",
  invoiceDate: new Date("2026-11-04T00:00:00Z"),
  dueDate,
  notes: null,
  lineCount: 1,
  amountPaid: 0,
  amountDue: 325,
  isOverdue: true,
  canRemind: true,
  createdAt: new Date("2026-11-04T00:00:00Z"),
  updatedAt: new Date("2026-11-09T00:00:00Z"),
}));

const invoiceResponse = {
  invoices,
  total: 45,
  currentPage: 3,
  pageSizeApplied: 20,
  pageCount: 3,
  hasFilters: true,
  selectedCompanyId: companyId,
  selectedCompanyName: "Pilot Ledger",
  selectedCompanyCurrency: "EUR",
  canCreateInvoice: true,
};

test("invoice view uses its field order, applied page, UTC due date and existing record targets", () => {
  const { GET } = invoiceList;
  const view = GET.ui?.view;
  const resolution = resolveResourceView(GET, view, findEndpoint);
  expect(resolution).toMatchObject({ ok: true });
  if (!resolution.ok || !view) {
    return;
  }
  const { plan } = resolution;
  expect(plan.modes).toEqual(["list", "cards", "group", "calendar"]);
  expect(plan.columns.map(({ key }) => key)).toEqual([
    "customerName",
    "amountDue",
    "dueDate",
    "displayStatus",
    "invoiceNumber",
    "invoiceDate",
    "amount",
  ]);
  expect(plan.view.group).toEqual({ field: "displayStatus" });
  expect(plan.view.totals).toBe("collectionTotals");
  expect(plan.view.filters).toContain("status");
  expect(plan.view.savable).toEqual(["status"]);
  expect(plan.view.presets).toEqual([
    {
      id: "draft",
      title: InvoiceStatus.DRAFT,
      request: { status: InvoiceStatus.DRAFT },
    },
    { id: "unpaid", title: "unpaid", request: { status: InvoiceStatus.OPEN } },
    { id: "overdue", title: "widget.overdue", request: { status: "overdue" } },
  ]);

  const changed = resolveResourceView(
    GET,
    { ...view, columns: ["lineCount", "invoiceNumber"] },
    findEndpoint,
  );
  expect(changed).toMatchObject({
    ok: true,
    plan: {
      columns: [
        { key: "lineCount", field: { label: "get.response.lineCount" } },
        {
          key: "invoiceNumber",
          field: { label: "get.response.invoiceSequenceNumber" },
        },
      ],
    },
  });

  expect(GET.responseSchema.safeParse(invoiceResponse).success).toBe(true);
  const collectionTotals = [
    { currency: "EUR", amount: "123.45" },
    { currency: "USD", amount: "72.43" },
  ];
  const response = GET.responseSchema.parse({
    ...invoiceResponse,
    invoices: invoices.map((row) => ({
      ...row,
      displayStatus: deriveInvoiceDisplayStatus(row),
    })),
    collectionTotals,
  });
  expect(response.collectionTotals).toEqual(collectionTotals);
  expect(
    response.invoices.every(
      ({ status, displayStatus }) =>
        status === InvoiceStatus.OPEN &&
        displayStatus === InvoiceDisplayStatus.OVERDUE,
    ),
  ).toBe(true);
  const rows = readResourceRows(response, plan.view.rows, plan.view.identity);
  expect(rows?.map(({ id }) => id)).toEqual(invoices.map(({ id }) => id));
  expect(
    resourcePage(
      plan.view.paging,
      { page: 99, pageSize: 20 },
      response,
      rows?.length ?? 0,
    ),
  ).toEqual({ page: 3, pageSize: 20, total: 45 });
  expect(hasCompleteResourceViewPopulation(plan, response.invoices)).toBe(
    false,
  );
  expect(resourceCalendarDay(dueDate, { basis: "date" })).toBe("2026-11-18");
  expect(resourceCalendarDay(null, { basis: "date" })).toBeUndefined();
  expect(
    readResourceRows(
      { invoices: [...invoices, invoices[0]] },
      plan.view.rows,
      plan.view.identity,
    ),
  ).toBeUndefined();

  const { open, activity, related } = plan.view;
  const customerRef = related?.[0];
  expect(
    open &&
      bindResourceViewRef(open, invoiceDetail.GET, invoices[0], { companyId }),
  ).toMatchObject({ ok: true, args: { urlPathParams: { invoiceId } } });
  expect(
    activity &&
      bindResourceViewRef(activity, invoiceActivity.GET, invoices[0], {
        companyId,
      }),
  ).toMatchObject({ ok: true, args: { urlPathParams: { invoiceId } } });
  expect(
    customerRef &&
      bindResourceViewRef(customerRef, customer.GET, invoices[0], {
        companyId,
      }),
  ).toMatchObject({ ok: true, args: { urlPathParams: { id: customerId } } });
  expect(
    customerRef &&
      bindResourceViewRef(customerRef, customer.GET, invoices[1], {
        companyId,
      }),
  ).toMatchObject({ ok: false });
  expect(
    GET.requestSchema.safeParse({ companyId, selection: "credit" }).success,
  ).toBe(true);
});

test("invoice display status preserves attention priority and the stored lifecycle status", () => {
  const open = {
    status: InvoiceStatus.OPEN,
    amount: "10.01",
    amountPaid: 0,
    amountDue: 10.01,
    isOverdue: false,
  };
  const partial = { ...open, amountPaid: 3, amountDue: 7.01 };
  const credit = { ...open, amount: "-2.13", amountDue: 0 };
  expect(deriveInvoiceDisplayStatus({ ...partial, isOverdue: true })).toBe(
    InvoiceDisplayStatus.OVERDUE,
  );
  expect(deriveInvoiceDisplayStatus(partial)).toBe(
    InvoiceDisplayStatus.PARTLY_PAID,
  );
  expect(deriveInvoiceDisplayStatus(credit)).toBe(
    InvoiceDisplayStatus.CREDIT_NOTE,
  );
  for (const status of [
    InvoiceStatus.OPEN,
    InvoiceStatus.DRAFT,
    InvoiceStatus.PAID,
    InvoiceStatus.VOID,
    InvoiceStatus.UNCOLLECTIBLE,
  ]) {
    expect(deriveInvoiceDisplayStatus({ ...open, status })).toBe(status);
  }
});

test("invoice totals and linked records stay closed to guests; signed-in roles reach the company check", () => {
  // Company members (owner, accountant, ...) open their company's invoices;
  // membership is enforced by the repositories, not by the platform role.
  const guest: JwtPayloadType = {
    isPublic: true,
    leadId: companyId,
    roles: [UserPermissionRole.PUBLIC],
  };
  const members: JwtPayloadType[] = [
    UserPermissionRole.CUSTOMER,
    UserPermissionRole.PARTNER_EMPLOYEE,
  ].map((role) => ({
    isPublic: false,
    id: customerId,
    leadId: companyId,
    roles: [role],
  }));
  for (const endpoint of [
    invoiceList.GET,
    invoiceDetail.GET,
    invoiceActivity.GET,
    customer.GET,
  ]) {
    // The linked platform user record stays admin-only for everyone else.
    const membersAllowed = endpoint !== customer.GET;
    for (const platform of [Platform.NEXT_PAGE, Platform.NEXT_API]) {
      expect(
        permissionsRegistry.validateEndpointAccess(endpoint, guest, platform)
          .allowed,
      ).toBe(false);
      for (const actor of members) {
        expect(
          permissionsRegistry.validateEndpointAccess(endpoint, actor, platform)
            .allowed,
        ).toBe(membersAllowed);
      }
    }
  }
});

test("leaderboard columns and full-population measures come from the normal read definitions", () => {
  const { GET } = leaderboard;
  const view = GET.ui?.view;
  const resolution = resolveResourceView(GET, view, findEndpoint);
  expect(resolution).toMatchObject({ ok: true });
  if (!resolution.ok || !view) {
    return;
  }
  const { plan } = resolution;
  const changed = resolveResourceView(
    GET,
    { ...view, columns: ["refusedPct", "name"] },
    findEndpoint,
  );
  expect(changed).toMatchObject({
    ok: true,
    plan: {
      columns: [
        {
          key: "refusedPct",
          field: { label: "public.fields.refusedPct.label" },
        },
        { key: "name", field: { label: "public.fields.name.label" } },
      ],
    },
  });
  expect(plan.modes).toEqual(["list", "cards", "group", "pivot", "graph"]);

  const models = listBenchmarkModels()
    .slice(0, 3)
    .map((model, index) => ({
      modelId: model.id,
      name: model.name,
      tier: model.tier,
      judged: index + 1,
      answeredPct: 100,
      hedgedPct: 0,
      refusedPct: 0,
      trend: null,
      categoryBreakdown: [],
    }));
  expect(models).toHaveLength(3);
  const response = GET.responseSchema.parse({
    models,
    hasData: true,
    runId: null,
    runFinishedAt: "2026-11-18T00:00:00.000Z",
    modelCount: models.length,
    questionCount: 3,
    judgeModelId: null,
    judgeModelName: null,
    judgePromptVersion: null,
    overall: { judged: 6, answeredPct: 100, hedgedPct: 0, refusedPct: 0 },
    categories: [],
  });
  expect(hasCompleteResourceViewPopulation(plan, response.models)).toBe(true);
  const { group, measures, paging, open } = plan.view;
  expect(group && measures && paging.kind === "complete").toBe(true);
  if (!group || !measures || paging.kind !== "complete") {
    return;
  }
  const groups = completeResourceGroups(
    paging,
    response.models,
    group.field,
    measures,
  );
  expect(
    groups?.reduce((count, item) => count + (item.values[0] ?? 0), 0),
  ).toBe(response.modelCount);
  expect(
    groups?.reduce((count, item) => count + (item.values[1] ?? 0), 0),
  ).toBe(response.overall.judged);
  expect(
    completeResourceGroups(
      { kind: "page" },
      response.models,
      group.field,
      measures,
    ),
  ).toBeUndefined();
  expect(
    open && bindResourceViewRef(open, leaderboardModel.GET, models[0], {}),
  ).toMatchObject({
    ok: true,
    args: { urlPathParams: { modelId: models[0]?.modelId } },
  });
});
