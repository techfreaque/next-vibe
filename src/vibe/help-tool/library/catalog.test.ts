import { expect, test } from "bun:test";

import { CompanyMemberRole } from "@/companies/enum";
import { CATEGORY_REGISTRY } from "@/generated/categories/registry";
import { endpointsMeta } from "@/generated/endpoints/meta/en";

import { isToolDiscoverable } from "../../agent/chat/settings/tool-preferences";
import type { JwtPayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { Platform } from "../../platforms/platforms";
import {
  buildLibraryCatalog,
  getAdminCategoryLandings,
} from "../admin-catalog-model";
import { classifyAdminCatalog } from "../admin-classification";
import {
  directoryShortcuts,
  groupDirectoryTools,
  jobSubgroups,
  scopeToolsPageCatalog,
} from "../jobs";
import { translations } from "../palette/i18n/en";
import { parseSearch, rankTools } from "../palette/model";
import {
  bindRecord,
  entriesByRoute,
  paletteRoutes,
  paletteToolTarget,
  resolveRecordTargets,
  routeKey,
} from "../palette/record-targets";
import { filterMetaForUser } from "../repository/meta-filter";
import { scopedTranslation } from "./i18n";
import {
  isLibraryEntry,
  libraryPageHref,
  type LibraryCatalog,
  libraryCatalogSchema,
} from "./schema";

const companyId = "e1a34a97-dfeb-4a46-8b49-2dd1aac257a1";
const customer: JwtPayloadType = {
  id: "fixture-user",
  leadId: "fixture-lead",
  isPublic: false,
  roles: [UserPermissionRole.CUSTOMER],
};

test("Library totals interpolate the real count", () => {
  const { t } = scopedTranslation.scopedT("en-US");
  expect(String(t("count", { count: 3 }))).toBe("Tools (3)");
  expect(String(t("allCount", { count: 3 }))).toBe("All tools (3)");
});

function libraryFor(
  user: JwtPayloadType,
  authorizedCompany?: string,
): LibraryCatalog {
  const permitted = filterMetaForUser(endpointsMeta, Platform.NEXT_PAGE, user);
  const visibleTools =
    !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN)
      ? classifyAdminCatalog(permitted, CATEGORY_REGISTRY)
      : permitted;
  return buildLibraryCatalog({
    visibleTools,
    categories: CATEGORY_REGISTRY,
    user,
    companyId: authorizedCompany,
    locale: "en-US",
  });
}

test("genuine members discover the selected company without inheriting platform tools", () => {
  const role = CompanyMemberRole.ACCOUNTANT;
  const visibleTools = filterMetaForUser(
    scopeToolsPageCatalog(endpointsMeta, customer, role),
    Platform.NEXT_PAGE,
    customer,
  );
  const catalog = buildLibraryCatalog({
    visibleTools,
    categories: CATEGORY_REGISTRY,
    user: customer,
    companyId,
    companyRole: role,
    locale: "en-US",
  });
  expect(catalog).toMatchObject({ companyId, selfOnly: false });
  expect(catalog.entries).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ route: "payment-bill-list", scope: "company" }),
      expect.objectContaining({
        route: "payment/bill/create/POST",
        scope: "company",
      }),
    ]),
  );
  expect(
    catalog.entries.some(
      ({ route }) => route === "payment-processor" || route === "error-logs",
    ),
  ).toBe(false);
  expect(
    libraryFor(customer, companyId).entries.some(
      ({ scope }) => scope === "company",
    ),
  ).toBe(false);
  const viewerTools = scopeToolsPageCatalog(
    endpointsMeta,
    customer,
    CompanyMemberRole.VIEWER,
  );
  expect(
    viewerTools.some(({ toolName }) => toolName === "payment_bill_create_POST"),
  ).toBe(false);
});

test("the classified admin job places only self tools in My account", () => {
  const admin: JwtPayloadType = {
    ...customer,
    roles: [UserPermissionRole.ADMIN, UserPermissionRole.CUSTOMER],
  };
  const catalog = libraryFor(admin, companyId);
  const account = catalog.entries.filter(({ job }) => job === "my-account");
  expect(catalog.companyId).toBe(companyId);
  expect(account.length).toBeGreaterThan(0);
  expect(account.every(({ scope }) => scope === "self")).toBe(true);
  expect(catalog.entries.some(({ scope }) => scope === "platform")).toBe(true);
  expect(
    libraryFor(admin).entries.some(({ scope }) => scope === "company"),
  ).toBe(false);
});

test("the authorized directory provides the task destinations in one job each", () => {
  const admin: JwtPayloadType = {
    ...customer,
    roles: [UserPermissionRole.ADMIN, UserPermissionRole.CUSTOMER],
  };
  const categories = new Map(
    CATEGORY_REGISTRY.map((category) => [category.key, category]),
  );
  const permitted = filterMetaForUser(endpointsMeta, Platform.NEXT_PAGE, admin);
  const visibleTools = classifyAdminCatalog(
    permitted,
    CATEGORY_REGISTRY,
  ).filter((tool) =>
    isToolDiscoverable(tool, categories.get(tool.category)?.navigation, "web"),
  );
  const catalog = buildLibraryCatalog({
    visibleTools,
    categories: CATEGORY_REGISTRY,
    user: admin,
    companyId,
    locale: "en-US",
  });
  const jobs = groupDirectoryTools(catalog.entries, "en-US");
  const byRoute = new Map(
    [...jobs.values()].flat().map((entry) => [entry.route, entry]),
  );

  expect(byRoute.get("error-logs")?.job).toBe("operations");
  expect(byRoute.get("task-health")?.title).toBe("Task health");
  expect(byRoute.get("task-health-series")?.title).toBe("Task health trend");
  expect(byRoute.get("users-list")?.job).toBe("help-customer");
  expect(byRoute.get("verify-credit-grant")?.job).toBe("help-customer");
  expect(byRoute.get("grant-credits")?.job).toBe("help-customer");
  expect(byRoute.get("coa-balance-sheet")?.job).toBe("close-month");
  expect(byRoute.get("coa-profit-loss")?.job).toBe("close-month");
  expect(byRoute.get("payment-invoice-list")?.job).toBe("get-paid");
  expect(byRoute.get("tax-vat-return")?.job).toBe("close-month");
  expect(byRoute.get("leads-list")?.job).toBe("grow");
  expect(byRoute.get("models")?.job).toBe("ai-media");
  expect(byRoute.get("campaign-stats")?.job).toBe("grow");
  expect(byRoute.get("task-list")?.job).toBe("operations");
  expect(byRoute.get("coding-agent-list")?.job).toBe("ai-media");
  expect(byRoute.get("remote-connections")?.job).toBe("operations");
  expect(byRoute.get("payment-processor")?.job).toBe("get-paid");
  expect(byRoute.get("whop-catalog-sync")?.job).toBe("get-paid");
  expect(byRoute.get("referral/admin/payouts/GET")?.job).toBe("get-paid");
  expect(byRoute.get("referral-stats")?.job).toBe("my-account");
  expect(byRoute.get("referral/payout/GET")?.job).toBe("grow");
  expect(byRoute.get("vibe-sense-graphs")?.job).toBe("grow");
  expect(byRoute.has("user-view")).toBe(false);
  expect(byRoute.has("payment-invoice-get")).toBe(false);
  expect(byRoute.has("pos-order-get")).toBe(false);
  expect(byRoute.has("pos-order-list")).toBe(true);

  const operations = jobs.get("operations") ?? [];
  expect(directoryShortcuts(operations, 3).map(({ route }) => route)).toEqual([
    "error-logs",
    "task-list",
    "remote-connections",
  ]);
  expect(directoryShortcuts(operations, 8).map(({ route }) => route)).toEqual([
    "error-logs",
    "task-list",
    "remote-connections",
    "ssh-connections-list",
    "system-settings",
    "companies-list",
    "task-health",
    "cron-stats",
  ]);
  expect(
    directoryShortcuts(jobs.get("grow") ?? [], 3).map(({ route }) => route),
  ).toEqual(["leads-list", "campaign-stats", "vibe-sense-graphs"]);
  expect(
    directoryShortcuts(jobs.get("ai-media") ?? [], 3).map(({ route }) => route),
  ).toEqual(["models", "coding-agent-list", "ai-stream"]);
  expect(
    directoryShortcuts(jobs.get("ai-media") ?? [], 8).map(({ route }) => route),
  ).toContain("ai-stream");
  expect(
    directoryShortcuts(jobs.get("get-paid") ?? [], 4).map(({ route }) => route),
  ).toEqual([
    "payment-invoice-list",
    "payment-processor",
    "referral/admin/payouts/GET",
    "subscription-admin-list",
  ]);
  expect(
    directoryShortcuts(jobs.get("help-customer") ?? [], 3).map(
      ({ route }) => route,
    ),
  ).toEqual(["users-list", "system-mail-inbox", "pos-order-list"]);
  expect(
    directoryShortcuts(jobs.get("help-customer") ?? [], 5).some(
      ({ route }) => route === "grant-credits",
    ),
  ).toBe(false);
  expect(
    directoryShortcuts(jobs.get("close-month") ?? [], 5).some(
      ({ route }) => route === "assets-create",
    ),
  ).toBe(false);
  for (const [, tools] of jobs) {
    const summary = jobSubgroups(tools, 4);
    const sum =
      summary.groups.reduce((acc, group) => acc + group.count, 0) +
      summary.remainder;
    expect(sum).toBe(tools.length);
  }

  expect(
    jobSubgroups(operations, Number.MAX_SAFE_INTEGER).groups.map(
      ({ label }) => label,
    ),
  ).toContain("Account & access");
  expect(
    jobSubgroups(operations, Number.MAX_SAFE_INTEGER).groups.map(
      ({ label }) => label,
    ),
  ).not.toContain("My account");

  const getPaidRoutes = new Set((jobs.get("get-paid") ?? []).map(({ route }) => route));
  expect(getPaidRoutes.has("payment/invoice/line/add/POST")).toBe(false);
  expect(getPaidRoutes.has("payment/estimate/line/add/POST")).toBe(false);
  expect(getPaidRoutes.has("subscription-provider-switch-start")).toBe(false);
  expect(getPaidRoutes.has("subscription/company/[companyId]/get/GET")).toBe(false);
  expect(getPaidRoutes.has("subscription-provider-switch")).toBe(true);
  expect(getPaidRoutes.has("subscription/company/[companyId]/list/GET")).toBe(true);

  for (const metricRoute of [
    "payments-refund-count",
    "payments-refund-volume",
    "credits-refunded",
  ]) {
    expect(byRoute.get(metricRoute)?.kind).toBe("report");
  }

  const landings = getAdminCategoryLandings(CATEGORY_REGISTRY, visibleTools);
  expect(landings.ai?.destinations.map(({ alias }) => alias)).toEqual(
    expect.arrayContaining(["models", "task-list"]),
  );
  expect(landings.purchasing?.destinations.map(({ alias }) => alias)).toContain(
    "payment-bill-list",
  );
  expect(byRoute.get("payment-bill-list")?.job).toBe("pay-bills");
  expect(byRoute.get("payment-bill-list")?.categoryLabel).toBe(
    "Supplier bills",
  );

  const updatedCategories = CATEGORY_REGISTRY.map((category) =>
    category.key === "serviceHealth"
      ? {
          ...category,
          landing: {
            ...category.landing,
            destinations: ["error-logs", "health", "task-health"],
          },
        }
      : category,
  );
  const narrowed = buildLibraryCatalog({
    visibleTools: visibleTools.filter(
      ({ toolName }) => toolName !== "error-logs",
    ),
    categories: updatedCategories,
    user: admin,
    companyId,
    locale: "en-US",
  });
  const changedOperations =
    groupDirectoryTools(narrowed.entries, "en-US").get("operations") ?? [];
  expect(
    directoryShortcuts(changedOperations, 3).map(({ route }) => route),
  ).toEqual(["health", "task-list", "remote-connections"]);
  expect(changedOperations.some(({ route }) => route === "error-logs")).toBe(
    false,
  );
});

test("Library entry and job counts include eligible public reads in the customer projection", () => {
  const catalog = libraryFor(customer, companyId);
  expect(libraryCatalogSchema.safeParse(catalog).success).toBe(true);
  expect(catalog.selfOnly).toBe(true);
  expect(catalog.entries.length).toBeGreaterThan(0);
  expect(
    catalog.entries.every(
      ({ scope, publicPlatformRead }) =>
        scope === "self" ||
        (scope === "platform" && publicPlatformRead === true),
    ),
  ).toBe(true);
  const groups = groupDirectoryTools(catalog.entries, "en-US");
  const aiMedia = groups.get("ai-media") ?? [];
  expect(aiMedia).toContainEqual(
    expect.objectContaining({
      route: "refusal-index-leaderboard",
      publicPlatformRead: true,
    }),
  );
  const generateIndex = aiMedia.findIndex(
    ({ route }) => route === "generate_image",
  );
  const upscaleIndex = aiMedia.findIndex(
    ({ route }) => route === "upscale_image",
  );
  const refusalIndex = aiMedia.findIndex(
    ({ route }) => route === "refusal-index-leaderboard",
  );
  expect(generateIndex).toBe(0);
  expect(upscaleIndex).toBeGreaterThan(generateIndex);
  expect(refusalIndex).toBeGreaterThan(upscaleIndex);
  expect(
    directoryShortcuts(groups.get("my-account") ?? [], 3).every(
      ({ scope }) => scope === "self",
    ),
  ).toBe(true);
  expect(new Set(catalog.entries.map(({ route }) => route)).size).toBe(
    catalog.entries.length,
  );
  for (const { id, count } of catalog.jobs) {
    expect(count).toBe(
      catalog.entries.filter(
        (entry) => entry.job === id && isLibraryEntry(entry),
      ).length,
    );
  }
  const guest = libraryFor({
    isPublic: true,
    leadId: "fixture-guest",
    roles: [UserPermissionRole.PUBLIC],
  });
  expect(guest.entries).toEqual([]);
  expect(guest.jobs).toEqual([]);
});

test("customer task words reach their own pages without exposing directory tools", () => {
  const visibleTools = scopeToolsPageCatalog(
    filterMetaForUser(endpointsMeta, Platform.NEXT_PAGE, customer),
    customer,
  );
  const catalog = buildLibraryCatalog({
    visibleTools,
    categories: CATEGORY_REGISTRY,
    user: customer,
    locale: "en-US",
  });
  const search = (query: string) =>
    rankTools(
      catalog.entries,
      parseSearch(query),
      translations.terms,
      new Map(),
    );
  const taskPages: readonly (readonly [string, string])[] = [
    ["image", "/en-US/create/image"],
    ["speech", "/en-US/create/speech"],
    [
      "password",
      "/en-US/user/settings?view=user%2Fprivate%2Fme%2Fpassword%2FPOST",
    ],
    ["referral", "/en-US/user/referral"],
  ];
  for (const [query, href] of taskPages) {
    expect(
      search(query).some((entry) => libraryPageHref(entry, "en-US") === href),
    ).toBe(true);
  }
  const users = search("users");
  expect(users.some(({ route }) => route === "user-me")).toBe(true);
  expect(
    users.some(({ route }) => route === paletteRoutes.customerSearch),
  ).toBe(false);
});

test("narrow catalogs can search and reopen a public platform read without advertising private tools", () => {
  const actors: JwtPayloadType[] = [
    customer,
    { ...customer, roles: [UserPermissionRole.PARTNER_EMPLOYEE] },
  ];
  for (const actor of actors) {
    const catalog = libraryFor(actor);
    const tools = entriesByRoute(catalog);
    const match = rankTools(
      catalog.entries,
      parseSearch("Refusal Index"),
      translations.terms,
      new Map(),
    ).find(({ route }) => route === "refusal-index-leaderboard");
    expect(match).toBeDefined();
    if (!match) {
      continue;
    }
    expect(tools.get(routeKey(match.route))).toBe(match);
    expect(
      paletteToolTarget(match, catalog, resolveRecordTargets(catalog), false),
    ).toEqual({
      destination: { route: match.route },
    });
    for (const route of [
      "error-logs",
      "payment-invoice-list",
      "payment-processor",
      "grant-credits",
      paletteRoutes.customerSearch,
    ]) {
      expect(tools.has(routeKey(route))).toBe(false);
    }
  }
});

test("the authorized index connects Search with company records and eligible actions", () => {
  const admin: JwtPayloadType = {
    ...customer,
    roles: [UserPermissionRole.ADMIN, UserPermissionRole.CUSTOMER],
  };
  const catalog = libraryFor(admin, companyId);
  const targets = resolveRecordTargets(catalog);
  const saleRefund = routeKey(paletteRoutes.saleRefund);
  const billApproval = routeKey(paletteRoutes.billApproval);
  expect([...targets.keys()]).toContain(saleRefund);
  expect([...targets.keys()]).toContain(billApproval);
  expect(
    rankTools(
      catalog.entries,
      parseSearch("Rechnung buchen"),
      translations.terms,
      new Map(),
    )[0]?.route,
  ).toBe(paletteRoutes.billApproval);
  const target = targets.get(saleRefund);
  expect(target?.entry.picker?.route).toBe(paletteRoutes.sales);
  expect(target && isLibraryEntry(target.entry)).toBe(false);
  const record = {
    kind: "sale" as const,
    id: "receipt-id",
    title: "Test receipt",
    description: "",
    companyId,
    availableActions: [saleRefund],
  };
  expect(target && bindRecord(target, record)).toEqual({
    orderId: record.id,
    companyId,
  });
  expect(
    target && bindRecord(target, { ...record, companyId: "other-company" }),
  ).toBeUndefined();
  expect(resolveRecordTargets(libraryFor(admin)).has(saleRefund)).toBe(false);
});

test("a real customer index connects only their key picker and key actions", () => {
  const targets = resolveRecordTargets(libraryFor(customer));
  expect([...targets.keys()].toSorted()).toEqual(
    [paletteRoutes.apiKeyLimit, paletteRoutes.apiKeyRevoke]
      .map(routeKey)
      .toSorted(),
  );
  expect(
    targets.get(routeKey(paletteRoutes.apiKeyRevoke))?.entry.picker?.route,
  ).toBe(paletteRoutes.apiKeys);
});

test("legacy Tools page filters can still find hidden self tools", () => {
  const permitted = filterMetaForUser(
    endpointsMeta,
    Platform.NEXT_PAGE,
    customer,
  );
  const keyList = permitted.find(
    (tool) => tool.method === "GET" && tool.path.join("/") === "api-keys",
  );
  expect(keyList).toBeDefined();
  if (!keyList) {
    return;
  }
  const hidden = { ...keyList, admin: { ...keyList.admin, hidden: true } };
  const projected = scopeToolsPageCatalog([...permitted, hidden], customer);
  expect(projected).toContain(hidden);
  expect(projected.length).toBeLessThan(permitted.length);
  expect(
    scopeToolsPageCatalog(permitted, {
      isPublic: true,
      leadId: "fixture-guest",
      roles: [UserPermissionRole.PUBLIC],
    }),
  ).toEqual([]);
});
