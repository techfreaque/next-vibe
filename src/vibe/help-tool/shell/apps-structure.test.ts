/**
 * The real /tools app structure: built from every endpoint and category.ts,
 * so a menu change that hides a task or lists a tool twice fails here.
 */
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { expect, test } from "bun:test";
import { z } from "zod";

import { CATEGORY_REGISTRY } from "@/generated/categories/registry";
import { pathToAliasMap as devAliases } from "@/generated/endpoints/alias-map-dev";
import { getEndpoint } from "@/generated/endpoints/endpoint";
import { getEndpoint as getDevEndpoint } from "@/generated/endpoints/endpoint-dev";
import { endpointsMeta as de } from "@/generated/endpoints/meta/de";
import { endpointsMeta as en } from "@/generated/endpoints/meta/en";

import { isToolDiscoverable } from "../../agent/chat/settings/tool-preferences";
import type { EndpointMeta } from "../../core/definition/endpoints-meta";
import type { CountryLanguage } from "../../core/i18n/core/config";
import type { JwtPayloadType } from "../../identity/auth/types";
import { PlatformMarker, UserPermissionRole } from "../../identity/roles/enum";
import { Platform } from "../../platforms/platforms";
import { buildLibraryCatalog } from "../admin-catalog-model";
import { classifyAdminCatalog } from "../admin-classification";
import { scopeToolsPageCatalog } from "../jobs";
import type { LibraryCatalog } from "../library/schema";
import { filterMetaForUser } from "../repository/meta-filter";
import { canOpenToolsRoute, resolveToolsRouteName } from "../route-access";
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
  const visibleTools = classifyAdminCatalog(
    permitted,
    CATEGORY_REGISTRY,
  ).filter((tool) =>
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
    "messenger",
    "usersDirectory",
    "subscriptions",
    "credits",
    "referral",
    "support",
    "leads",
    "newsletter",
    "publishing",
    "purchasing",
    "contracts",
    "inventory",
    "products",
    "projects",
    "documents",
    "hr",
    "payroll",
    "aiChat",
    "ai",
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

test("customer payment tools open in Invoicing from its customer payments menu", () => {
  const menus: [CountryLanguage, string][] = [
    ["en-US", "Customer payments"],
    ["de-DE", "Kundenzahlungen"],
  ];
  const routes = [
    "credit-control-limits",
    "credit-control-instalments",
    "credit-control-late-charges",
  ];
  for (const [locale, title] of menus) {
    const apps = adminApps(locale);
    const invoicing = apps.find(({ key }) => key === "businessDocuments");
    const revenue = apps.find(({ key }) => key === "payments");
    const menu = invoicing?.sections.find(({ label }) => label === title);
    expect(menu?.entries.map(({ route }) => route)).toEqual(routes);
    for (const route of routes) {
      expect(invoicing?.routes.has(route)).toBe(true);
      expect(revenue?.routes.has(route)).toBe(false);
    }
  }
});

test("everyday tasks are one to three clicks from the launcher", () => {
  const apps = adminApps();
  const tasks = {
    "find a customer invoice": "payment-invoice-list",
    "book a bank line": "bank-statement-lines",
    "check tax deadlines": "tax-calendar",
    "open the VAT return": "tax-vat-return",
    "open payroll statements": "finance-payroll-import-list",
    "who cancelled": "subscription-admin-list",
    "change a model price": "models",
    "connect an AI provider": "ai-providers",
    "choose which models people may use": "approved-models",
    "see who uses AI and what it costs": "credit-usage-report",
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
    "find a customer invoice": 1,
    "book a bank line": 1,
    "check tax deadlines": 3,
    "open the VAT return": 1,
    "open payroll statements": 1,
    "who cancelled": 2,
    "change a model price": 3,
    "connect an AI provider": 2,
    "choose which models people may use": 3,
    "see who uses AI and what it costs": 3,
    "grant credits": 1,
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
  ).toEqual(["/story", "/story/blog", "/story/diary"]);
  expect(adminApps("de-DE").find(({ key }) => key === "aiChat")?.label).toBe(
    "KI-Chat",
  );
});

/** Why the shell would refuse `route` for the admin, or undefined if it opens. */
async function refusal(
  route: string,
  args: Readonly<Record<string, string>> = {},
): Promise<string | undefined> {
  // The production registry first; the dev registry only for dev-only tools
  // (the shell falls back to it outside production).
  const name = resolveToolsRouteName(route);
  const devName = name ? undefined : resolveToolsRouteName(route, devAliases);
  const endpoint = name
    ? await getEndpoint(name)
    : devName
      ? await getDevEndpoint(devName)
      : null;
  if (!endpoint) {
    return "does not lead to a tool";
  }
  if (
    devName &&
    !endpoint.allowedRoles.includes(PlatformMarker.PRODUCTION_OFF)
  ) {
    return "only the dev registry resolves it";
  }
  if (!canOpenToolsRoute(endpoint, admin, Platform.NEXT_PAGE, {})) {
    return "admin may not open it";
  }
  const paramKeys = new Set(
    endpoint.path
      .filter((segment) => segment.startsWith("["))
      .map((segment) => segment.slice(1, -1)),
  );
  // Nested fields travel as dotted keys (searchFilters.focus).
  const { requestSchema } = endpoint;
  const fields = new Set(
    requestSchema instanceof z.ZodObject
      ? Object.keys(requestSchema.shape)
      : [],
  );
  const unknownArgs = Object.keys(args).filter((key) => {
    const field = key.split(".")[0] ?? key;
    return !paramKeys.has(field) && !fields.has(field);
  });
  return unknownArgs.length > 0
    ? `menu args not in the request: ${unknownArgs.join(", ")}`
    : undefined;
}

/**
 * A page under src/_pages for `href`: [param] folders match one segment,
 * [...param] folders the rest of the path.
 */
function pageExists(dir: string, segments: readonly string[]): boolean {
  const [segment, ...rest] = segments;
  if (segment === undefined) {
    return existsSync(join(dir, "page.tsx"));
  }
  return readdirSync(dir, { withFileTypes: true }).some(
    (child) =>
      child.isDirectory() &&
      (child.name.startsWith("[...")
        ? existsSync(join(dir, child.name, "page.tsx"))
        : (child.name === segment || child.name.startsWith("[")) &&
          pageExists(join(dir, child.name), rest)),
  );
}

test("every launcher tile and menu item opens a tool the admin may use", async () => {
  const broken: string[] = [];
  for (const app of adminApps()) {
    const links = [
      ...(app.link
        ? []
        : [{ where: "tile", route: app.defaultRoute, args: undefined }]),
      ...app.sections.flatMap((section) =>
        section.entries.flatMap(({ route, href, args }) =>
          href === undefined ? [{ where: section.id, route, args }] : [],
        ),
      ),
    ];
    for (const { where, route, args } of links) {
      const reason = await refusal(route, args);
      if (reason) {
        broken.push(`${app.key} ${where} -> /tools/${route}: ${reason}`);
      }
    }
  }
  expect(broken).toEqual([]);
});

test("menu links to product pages point at a page that exists", () => {
  const pages = new URL("../../../_pages", import.meta.url).pathname;
  const missing = adminApps().flatMap((app) =>
    [
      ...(app.link ? [app.link] : []),
      ...app.sections.flatMap(({ entries }) =>
        entries.flatMap(({ href }) => href ?? []),
      ),
    ].filter(
      (href) =>
        !pageExists(
          pages,
          (href.split("?")[0] ?? "").split("/").filter(Boolean),
        ),
    ),
  );
  expect(missing).toEqual([]);
});

test("every declared menu item names a tool the admin catalog has", () => {
  const entries = catalogFor(en, "en-US").entries;
  const unmatched = CATEGORY_REGISTRY.flatMap((category) =>
    Object.entries(category.subcategories ?? {}).flatMap(([id, section]) =>
      (section.items ?? []).flatMap((item) => {
        const alias =
          typeof item === "string"
            ? item
            : "alias" in item
              ? item.alias
              : undefined;
        return alias === undefined ||
          entries.some(
            (entry) =>
              entry.route === alias ||
              (entry.aliases?.includes(alias) ?? false) ||
              entry.route.replaceAll(/[[\]]/gu, "").replaceAll("/", "_") ===
                alias,
          )
          ? []
          : [`${category.key}.${id}: ${alias}`];
      }),
    ),
  );
  expect(unmatched).toEqual([]);
});
