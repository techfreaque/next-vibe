import { describe, expect, test } from "bun:test";

import businessOverview from "@/analytics/business/overview/definition";
import { CompanyMemberRole } from "@/companies/enum";
import journalExport from "@/chart-of-accounts/reports/journal-export/definition";
import profitLoss from "@/chart-of-accounts/reports/profit-loss/definition";
import { CATEGORY_REGISTRY } from "@/generated/categories/registry";
import { endpointsMeta as german } from "@/generated/endpoints/meta/de";
import { endpointsMeta as english } from "@/generated/endpoints/meta/en";
import revenue from "@/payment/analytics/revenue/definition";
import usersList from "@/users/list/definition";

import { isToolDiscoverable } from "../agent/chat/settings/tool-preferences";
import type { EndpointMeta } from "../core/definition/endpoints-meta";
import type { JwtPayloadType } from "../identity/auth/types";
import { UserPermissionRole } from "../identity/roles/enum";
import { Platform } from "../platforms/platforms";
import { buildAdminCatalogDestinations } from "./admin-catalog-model";
import { classifyAdminCatalog } from "./admin-classification";
import { getAdminTaskInputs } from "./admin-task-inputs";
import { buildAdminHomeTasks, rankAdminTaskSearch } from "./admin-task-model";
import { scopedTranslation } from "./i18n";
import {
  filterMetaForUser,
  resolveEffectiveUser,
  searchCatalog,
} from "./repository/meta-filter";

const admin: JwtPayloadType = {
  id: "c693c7d2-63e1-4bd0-8dcb-253ab73c5f16",
  leadId: "eacd28d4-0f36-4d05-b290-49e22b7f6392",
  isPublic: false,
  roles: [UserPermissionRole.ADMIN],
};

const categories = new Map(
  CATEGORY_REGISTRY.map(({ key, navigation }) => [key, navigation]),
);

function webTools(meta: EndpointMeta[], user = admin): EndpointMeta[] {
  return classifyAdminCatalog(
    filterMetaForUser(meta, Platform.NEXT_PAGE, user),
    CATEGORY_REGISTRY,
  ).filter((tool) =>
    isToolDiscoverable(tool, categories.get(tool.category), "web"),
  );
}

describe("admin task catalog", () => {
  test("binds all ten jobs in each view to visible generated definitions", () => {
    const { t } = scopedTranslation.scopedT("en-US");
    const tasks = buildAdminHomeTasks(webTools(english), t, admin);
    expect(tasks.accountant).toHaveLength(10);
    expect(tasks.ceo).toHaveLength(10);
    expect(tasks.support).toHaveLength(10);
  });

  test("refund and Rechnung buchen reach operational lists; exact aliases keep their lookup", () => {
    const { t: en } = scopedTranslation.scopedT("en-US");
    const { t: de } = scopedTranslation.scopedT("de-DE");
    const englishTools = webTools(english);
    const germanTools = webTools(german);
    const refund = rankAdminTaskSearch(
      englishTools,
      searchCatalog(englishTools, "refund", ({ toolName }) => toolName),
      "refund",
      en,
    );
    expect(refund.tools[0]?.toolName).toBe("payment-processor");
    expect(refund.matches["payment-processor"]?.title).toBe(
      "Find a payment or start a refund",
    );

    const booking = rankAdminTaskSearch(germanTools, [], "Rechnung buchen", de);
    expect(booking.tools[0]?.toolName).toBe("payment-bill-list");
    expect(booking.matches["payment-bill-list"]?.title).toBe(
      "Eingangsrechnung buchen",
    );

    const exact = rankAdminTaskSearch(
      englishTools,
      searchCatalog(englishTools, "pos-order-list", ({ toolName }) => toolName),
      "pos-order-list",
      en,
    );
    expect(exact.tools[0]?.toolName).toBe("pos-order-list");
    expect(exact.matches["pos-order-list"]).toBeUndefined();
  });

  test("recents can label the canonical URL of an opened task without labeling alternate URLs", () => {
    const tools = webTools(english);
    const destinations = buildAdminCatalogDestinations(tools);
    expect(destinations["payment-processor"]?.title).toBe("Transactions");
    expect(destinations["payment/processor/GET"]?.title).toBeUndefined();
    const hidden = buildAdminCatalogDestinations(tools, new Set());
    expect(hidden["payment-processor"]?.title).toBeUndefined();
  });

  test("filtered candidates cannot reappear through task metadata", () => {
    const { t } = scopedTranslation.scopedT("en-US");
    const masked = webTools(english).filter(
      (tool) => tool.toolName !== "payment-processor",
    );
    expect(
      rankAdminTaskSearch(masked, [], "refund", t).matches["payment-processor"],
    ).toBeUndefined();
    const guest = resolveEffectiveUser(admin, UserPermissionRole.PUBLIC);
    expect(buildAdminHomeTasks(webTools(english, guest), t, guest).ceo).toEqual(
      [],
    );
  });

  test("customer and public previews bind no administrative shortcuts", () => {
    const { t } = scopedTranslation.scopedT("en-US");
    for (const role of [
      UserPermissionRole.PUBLIC,
      UserPermissionRole.CUSTOMER,
    ]) {
      const viewer = resolveEffectiveUser(admin, role);
      const views = buildAdminHomeTasks(webTools(english, viewer), t, viewer);
      expect(views.all).toEqual([]);
      expect(views.accountant).toEqual([]);
      expect(views.ceo).toEqual([]);
      expect(views.support).toEqual([]);
    }
  });

  test("confirmed accountant membership provides company tasks without platform tasks", () => {
    const { t } = scopedTranslation.scopedT("en-US");
    const viewer = resolveEffectiveUser(admin, UserPermissionRole.CUSTOMER);
    const tools = webTools(english, viewer);
    const views = buildAdminHomeTasks(
      tools,
      t,
      viewer,
      CompanyMemberRole.ACCOUNTANT,
    );
    expect(
      views.accountant.some(({ key }) => key === "checkTrialBalance"),
    ).toBe(true);
    expect(views.accountant.every(({ scope }) => scope === "company")).toBe(
      true,
    );
    expect(views.all).toEqual([]);
    expect(views.ceo).toEqual([]);
    expect(views.support).toEqual([]);
    expect(
      buildAdminHomeTasks(tools, t, viewer, CompanyMemberRole.VIEWER),
    ).toEqual({ all: [], accountant: [], ceo: [], support: [] });
  });

  test("the owning request schemas accept each prepared read", () => {
    const today = new Date("2026-12-02T09:00:00Z");
    const company = { id: admin.id, currency: "EUR" };
    expect(
      businessOverview.GET.requestSchema.safeParse(
        getAdminTaskInputs("today", undefined, today),
      ).success,
    ).toBe(true);
    expect(
      revenue.GET.requestSchema.safeParse(
        getAdminTaskInputs("month", undefined, today),
      ).success,
    ).toBe(true);
    expect(
      usersList.GET.requestSchema.safeParse(getAdminTaskInputs("topCustomers"))
        .success,
    ).toBe(true);
    expect(
      profitLoss.GET.requestSchema.safeParse(
        getAdminTaskInputs("companyMonth", company, today),
      ).success,
    ).toBe(true);
    expect(
      journalExport.GET.requestSchema.safeParse(
        getAdminTaskInputs("journalMonth", company, today),
      ).success,
    ).toBe(true);
  });

  test("journal export keeps its current-month dates while currency is resolved", () => {
    const now = new Date("2026-12-02T09:00:00Z");
    expect(
      getAdminTaskInputs("journalMonth", { id: admin.id, currency: null }, now),
    ).toEqual({
      companyId: admin.id,
      dateFrom: "2026-12-01",
      dateTo: "2026-12-02",
    });
  });

  test("opens typed day, month and lifetime customer presets", () => {
    const now = new Date("2026-12-02T09:00:00Z");
    expect(getAdminTaskInputs("today", undefined, now)).toEqual({
      range: "analytics.range.custom",
      from: "2026-12-02",
      to: "2026-12-02",
    });
    expect(getAdminTaskInputs("month", undefined, now)).toEqual({
      range: "analytics.range.custom",
      from: "2026-12-01",
      to: "2026-12-02",
    });
    expect(getAdminTaskInputs("topCustomers")).toEqual({
      payer: "enums.payer.paid",
      sortBy: "enums.sortField.totalPaid",
      sortOrder: "enums.sortOrder.desc",
    });
  });
});
