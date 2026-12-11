/**
 * The real /tools app structure: built from every endpoint and category.ts,
 * so a menu change that hides a task or lists a tool twice fails here.
 */
import { expect, test } from "bun:test";

import { CATEGORY_REGISTRY } from "@/generated/categories/registry";
import { endpointsMeta as de } from "@/generated/endpoints/meta/de";
import { endpointsMeta as en } from "@/generated/endpoints/meta/en";

import { isToolDiscoverable } from "../../agent/chat/settings/tool-preferences";
import type { EndpointMeta } from "../../core/definition/endpoints-meta";
import type { CountryLanguage } from "../../core/i18n/core/config";
import type { JwtPayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { Platform } from "../../platforms/platforms";
import { buildLibraryCatalog } from "../admin-catalog-model";
import { classifyAdminCatalog } from "../admin-classification";
import { scopeToolsPageCatalog } from "../jobs";
import type { LibraryCatalog } from "../library/schema";
import { filterMetaForUser } from "../repository/meta-filter";
import { buildToolsApps, type ToolsApp } from "./apps";

const admin: JwtPayloadType = {
  id: "apps-structure-admin",
  leadId: "apps-structure-lead",
  isPublic: false,
  roles: [UserPermissionRole.ADMIN, UserPermissionRole.CUSTOMER],
};
const company = "e1a34a97-dfeb-4a46-8b49-2dd1aac257a1";
const categoryNavigation = new Map(
  CATEGORY_REGISTRY.map(({ key, navigation }) => [key, navigation]),
);

function catalogFor(
  definitions: EndpointMeta[],
  locale: CountryLanguage,
): LibraryCatalog {
  const permitted = filterMetaForUser(
    scopeToolsPageCatalog(definitions, admin),
    Platform.NEXT_PAGE,
    admin,
  );
  const visibleTools = classifyAdminCatalog(permitted, CATEGORY_REGISTRY).filter(
    (tool) =>
      isToolDiscoverable(tool, categoryNavigation.get(tool.category), "web"),
  );
  return buildLibraryCatalog({
    visibleTools,
    categories: CATEGORY_REGISTRY,
    user: admin,
    companyId: company,
    locale,
  });
}

function adminApps(locale: CountryLanguage = "en-US"): ToolsApp[] {
  const meta = locale.startsWith("de") ? de : en;
  return buildToolsApps(catalogFor(meta, locale), CATEGORY_REGISTRY, locale);
}

/**
 * Fewest clicks from the launcher: the tile when the app opens on it, else
 * tile + a one-entry menu, else tile + menu + item.
 */
function clicksTo(
  apps: readonly ToolsApp[],
  route: string,
): number | undefined {
  const counts = apps.flatMap((app) => [
    ...(app.defaultRoute === route ? [1] : []),
    ...app.sections.flatMap((section) =>
      section.entries.some((entry) => entry.route === route)
        ? [section.entries.length === 1 ? 2 : 3]
        : [],
    ),
  ]);
  return counts.length > 0 ? Math.min(...counts) : undefined;
}

test("launcher sections group apps by subject, with no platform split", () => {
  const apps = adminApps();
  const groups = [...new Set(apps.map(({ group }) => group))];
  expect(groups).toEqual([
    "money",
    "customers",
    "marketing",
    "operations",
    "team",
    "ai",
    "system",
  ]);
  expect(apps.map(({ key }) => key)).toEqual([
    "businessDocuments",
    "bills",
    "bank",
    "accounting",
    "tax",
    "expenses",
    "payments",
    "sales",
    "crm",
    "contacts",
    "pos",
    "usersDirectory",
    "subscriptions",
    "credits",
    "referral",
    "support",
    "leads",
    "newsletter",
    "publishing",
    "purchasing",
    "inventory",
    "products",
    "projects",
    "documents",
    "hr",
    "messenger",
    "aiChat",
    "ai",
    "modelCatalog",
    "skills",
    "analytics",
    "serviceHealth",
    "accountSettings",
  ]);
});

test("every tool sits in exactly one app menu", () => {
  const apps = adminApps();
  const seen = new Map<string, string>();
  const twice: string[] = [];
  for (const app of apps) {
    for (const section of app.sections) {
      for (const entry of section.entries) {
        const key = entry.args
          ? `${entry.route}?${new URLSearchParams(entry.args).toString()}`
          : entry.route;
        const owner = seen.get(key);
        if (owner && owner !== app.key) {
          twice.push(`${key}: ${owner} and ${app.key}`);
        }
        seen.set(key, app.key);
      }
    }
  }
  expect(twice).toEqual([]);
});

test("everyday tasks are one to three clicks from the launcher", () => {
  const apps = adminApps();
  const tasks = {
    "find a customer invoice": "payment-invoice-list",
    "book a bank line": "bank-statement-lines",
    "open the VAT return": "tax-vat-return",
    "who cancelled": "subscription-admin-list",
    "change a model price": "models",
    "grant credits": "grant-credits",
    "pay a supplier bill": "payment-bill-list",
    "profit and loss": "coa-profit-loss",
    "answer a support ticket": "support-tickets-admin",
    "submit pages to search engines": "indexnow-submit",
  };
  expect(
    Object.fromEntries(
      Object.entries(tasks).map(([task, route]) => [
        task,
        clicksTo(apps, route),
      ]),
    ),
  ).toEqual({
    "find a customer invoice": 3,
    "book a bank line": 1,
    "open the VAT return": 1,
    "who cancelled": 2,
    "change a model price": 1,
    "grant credits": 3,
    "pay a supplier bill": 1,
    "profit and loss": 3,
    "answer a support ticket": 1,
    "submit pages to search engines": 3,
  });
});

test("the AI tile opens the chat and the website app links the public site", () => {
  const apps = adminApps();
  expect(apps.find(({ key }) => key === "aiChat")?.link).toBe(
    "/threads/private/new",
  );
  const site = apps.find(({ key }) => key === "publishing");
  expect(site?.label).toBe("Website");
  expect(
    site?.sections.flatMap(({ entries }) =>
      entries.flatMap(({ href }) => href ?? []),
    ),
  ).toEqual(["/story", "/story/blog"]);
  expect(adminApps("de-DE").find(({ key }) => key === "aiChat")?.label).toBe(
    "KI-Chat",
  );
});
