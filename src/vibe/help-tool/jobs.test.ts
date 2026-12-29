import { expect, test } from "bun:test";

import { CompanyMemberRole } from "@/companies/enum";
import { CATEGORY_REGISTRY } from "@/generated/categories/registry";
import { endpointsMeta } from "@/generated/endpoints/meta/en";

import type { EndpointMeta, UiJobId } from "../core/definition/endpoints-meta";
import { CountryLanguageValues } from "../core/i18n/core/config";
import type { JwtPayloadType } from "../identity/auth/types";
import { PlatformMarker, UserPermissionRole } from "../identity/roles/enum";
import { Platform } from "../platforms/platforms";
import {
  catalogJobMeta,
  catalogJobs,
  countCatalogJobs,
  isPublicPlatformRead,
  scopeToolsPageCatalog,
} from "./jobs";
import { filterMetaForUser } from "./repository/meta-filter";
import {
  isToolNavigationScopeForViewer,
  toolNavigationScope,
} from "./sidebar-path";
import type { ResolvedUiMeta } from "./ui-meta";

const customer: JwtPayloadType = {
  id: "customer-fixture",
  leadId: "customer-lead-fixture",
  roles: [UserPermissionRole.CUSTOMER],
  isPublic: false,
};

test("the generated registry places each category in one job", () => {
  const establishedCategories = {
    "get-paid": ["businessDocuments", "payments", "subscriptions"],
    "pay-bills": ["finance", "inventory", "products", "purchasing"],
    "close-month": ["accounting", "tax"],
    "help-customer": [
      "account",
      "credits",
      "messenger",
      "pos",
      "usersDirectory",
    ],
    grow: [
      "analytics",
      "leads",
      "newsletter",
      "outreachCRM",
      "publishing",
      "referral",
    ],
    operations: [
      "automation",
      "companies",
      "database",
      "devTools",
      "instances",
      "notifications",
      "serviceHealth",
      "ssh",
    ],
    "ai-media": ["ai", "cortex", "modelCatalog"],
    "my-account": ["accountSettings"],
  } satisfies Record<UiJobId, readonly string[]>;
  const assignments = new Map<string, string | undefined>(
    CATEGORY_REGISTRY.map(({ key, job }) => [key, job]),
  );
  expect(assignments.size).toBe(CATEGORY_REGISTRY.length);
  for (const [job, categories] of Object.entries(establishedCategories)) {
    for (const key of categories) {
      expect(assignments.get(key)).toBe(job);
    }
  }
  expect(
    CATEGORY_REGISTRY.every(
      ({ job }) =>
        job !== undefined && Object.hasOwn(establishedCategories, job),
    ),
  ).toBe(true);
  expect(Object.fromEntries(countCatalogJobs(CATEGORY_REGISTRY))).toEqual(
    Object.fromEntries(
      Object.keys(establishedCategories).map((job) => [
        job,
        CATEGORY_REGISTRY.filter((category) => category.job === job).length,
      ]),
    ),
  );
});

test("every locale has a name and a question for the same eight jobs", () => {
  const locales = Object.values(CountryLanguageValues);
  for (const locale of locales) {
    const jobs = catalogJobs(locale);
    expect(jobs).toHaveLength(8);
    for (const { name, question } of jobs) {
      expect(name.trim()).toBeTruthy();
      expect(question.trim()).toMatch(/\?$/u);
    }
  }
});

test("the customer job projection contains self tools and authorized public platform reads", () => {
  const registry = new Map(
    CATEGORY_REGISTRY.map((entry) => [entry.key, entry]),
  );
  const getMeta = (
    tool: EndpointMeta,
    user: JwtPayloadType,
  ): ResolvedUiMeta | undefined =>
    catalogJobMeta(tool, registry.get(tool.category ?? ""), user, false);
  const authorized = filterMetaForUser(
    endpointsMeta,
    Platform.NEXT_PAGE,
    customer,
  );
  const entries = authorized.flatMap((tool) => {
    const meta = getMeta(tool, customer);
    return meta ? [{ tool, ...meta }] : [];
  });
  expect(entries.length).toBeGreaterThan(0);
  expect(
    entries.every(
      ({ scope, job, tool }) =>
        (scope === "self" && (job === "my-account" || job === "ai-media")) ||
        (scope === "platform" && isPublicPlatformRead(tool, customer)),
    ),
  ).toBe(true);
  expect(
    [...countCatalogJobs(entries).values()].reduce(
      (total, count) => total + count,
      0,
    ),
  ).toBe(entries.length);
  for (const tool of authorized) {
    expect(
      getMeta(tool, {
        isPublic: true,
        leadId: "guest-fixture",
        roles: [UserPermissionRole.PUBLIC],
      }),
    ).toBeUndefined();
  }
});

test("only discoverable public GET destinations can cross the self catalog boundary", () => {
  const benchmark = endpointsMeta.find(
    ({ toolName }) => toolName === "refusal-index-leaderboard",
  );
  expect(benchmark).toBeDefined();
  if (!benchmark) {
    return;
  }
  const partner: JwtPayloadType = {
    ...customer,
    roles: [UserPermissionRole.PARTNER_EMPLOYEE],
  };
  expect(scopeToolsPageCatalog([benchmark], customer)).toEqual([benchmark]);
  for (const actor of [customer, partner]) {
    expect(catalogJobMeta(benchmark, undefined, actor, false)?.scope).toBe(
      "platform",
    );
  }
  expect(isPublicPlatformRead(benchmark, customer, { web: false })).toBe(false);
  const ineligible: EndpointMeta[] = [
    { ...benchmark, allowedRoles: [UserPermissionRole.ADMIN] },
    {
      ...benchmark,
      allowedRoles: [UserPermissionRole.PUBLIC, UserPermissionRole.ADMIN],
    },
    {
      ...benchmark,
      allowedRoles: [...benchmark.allowedRoles, PlatformMarker.WEB_OFF],
    },
    {
      ...benchmark,
      navigation: undefined,
      admin: { ...benchmark.admin, hidden: true },
    },
    { ...benchmark, navigation: { web: false } },
    { ...benchmark, method: "POST" },
    { ...benchmark, credits: 1 },
    { ...benchmark, requiresConfirmation: true },
    { ...benchmark, path: [...benchmark.path, "[id]"] },
    { ...benchmark, uiHints: { companyInput: true } },
    { ...benchmark, ui: { ...benchmark.ui, scope: "company" } },
    { ...benchmark, ui: { ...benchmark.ui, kind: "action" } },
    { ...benchmark, ui: undefined },
  ];
  expect(scopeToolsPageCatalog(ineligible, customer)).toEqual([]);
  for (const tool of ineligible) {
    expect(catalogJobMeta(tool, undefined, customer, false)).toBeUndefined();
  }
});

test("catalog visibility scopes include the viewer, actual roles and role preview", () => {
  const admin: JwtPayloadType = {
    ...customer,
    roles: [UserPermissionRole.ADMIN, UserPermissionRole.CUSTOMER],
  };
  const preview = {
    viewAsRole: UserPermissionRole.CUSTOMER,
  } satisfies Parameters<typeof toolNavigationScope>[0];
  const cachedScope = toolNavigationScope(preview, admin);
  expect(isToolNavigationScopeForViewer(cachedScope, admin)).toBe(true);
  expect(isToolNavigationScopeForViewer(cachedScope, customer)).toBe(false);
  expect(
    isToolNavigationScopeForViewer(cachedScope, {
      ...admin,
      id: "another-user",
    }),
  ).toBe(false);
  expect(
    toolNavigationScope(preview, { ...admin, roles: admin.roles.toReversed() }),
  ).toBe(cachedScope);
  expect(toolNavigationScope({}, admin)).not.toBe(cachedScope);
});

test("signed-out flows stay out of every signed-in user's tool menus", () => {
  const signedOutOnly = endpointsMeta.filter(
    ({ allowedRoles }) =>
      allowedRoles.includes(UserPermissionRole.PUBLIC) &&
      !allowedRoles.some(
        (role) =>
          role !== UserPermissionRole.PUBLIC &&
          Object.values(UserPermissionRole).some((value) => value === role),
      ),
  );
  expect(signedOutOnly.length).toBeGreaterThan(0);
  const admin: JwtPayloadType = {
    ...customer,
    roles: [UserPermissionRole.ADMIN],
  };
  for (const actor of [customer, admin]) {
    expect(scopeToolsPageCatalog(signedOutOnly, actor)).toEqual([]);
  }
});


test("the books-only company catalog offers accounting reads but hides operations", () => {
  const aliases = ["accounting-dashboard", "coa-journal-list", "coa-journal-create", "inventory-stock", "sales-register"];
  const entries = endpointsMeta.filter((entry) =>
    [entry.toolName, ...entry.aliases].some((name) => aliases.includes(name)),
  );
  expect(entries).toHaveLength(aliases.length);
  const visible = scopeToolsPageCatalog(entries, customer, CompanyMemberRole.BOOKS_VIEWER);
  expect(visible).toHaveLength(2);
  expect(visible.every(({ method, category }) => method === "GET" && category === "accounting")).toBe(true);
});
