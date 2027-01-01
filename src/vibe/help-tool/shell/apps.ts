import type { CountryLanguage } from "../../core/i18n/core/config";
import type { IconKey } from "../../unified-ui/widgets/form-fields/icon-field/icons";
import type {
  AdminGroup,
  CategoryDefinitionSerialized,
  LauncherGroup,
} from "../category-types";
import type { LibraryCatalog, LibraryCatalogEntry } from "../library/schema";
import { isLibraryEntry } from "../library/schema";
import { localizedLabel } from "../localized-label";
import { scopedTranslation } from "./i18n";

/** One app menu entry: a tool the viewer may open. */
export interface ToolsAppEntry {
  route: string;
  title: string;
  kind: LibraryCatalogEntry["kind"];
  scope: LibraryCatalogEntry["scope"];
  /** Heading of the menu group this entry sits in (declared headings only). */
  group?: string;
  /** Request values the menu item opens the page with. */
  args?: Readonly<Record<string, string>>;
  /** Product page outside /tools (path after the locale): a link, not a tool. */
  href?: string;
}

/** One top-bar menu of an app: a subcategory from the app's category.ts. */
export interface ToolsAppSection {
  id: string;
  label: string;
  order: number;
  entries: readonly ToolsAppEntry[];
}

/** A launcher tile: one top-level category the viewer can open. */
export interface ToolsApp {
  key: string;
  label: string;
  icon: IconKey;
  defaultRoute: string;
  defaultScope: LibraryCatalogEntry["scope"];
  /** Launcher section the tile sits in (what the work is about). */
  group: LauncherGroup;
  /** Product page the tile opens instead of a tool (path after the locale). */
  link?: string;
  sections: readonly ToolsAppSection[];
  /** Tools this app owns: their pages open inside it by default. */
  routes: ReadonlySet<string>;
  /** Every tool in this app's menus, also ones another app owns. */
  menuRoutes: ReadonlySet<string>;
  /**
   * Categories whose tools this app lists although another app owns them
   * (Products in Point of Sale): their records stay inside this app when it
   * is the one the user came from.
   */
  borrowedCategories: ReadonlySet<string>;
}

/**
 * Launcher sections in order: by what the work is about. Everything is the
 * platform, so there is no business vs administration split.
 */
export const launcherGroupOrder = [
  "money",
  "customers",
  "marketing",
  "operations",
  "team",
  "ai",
  "system",
] as const satisfies readonly LauncherGroup[];

/** Section of a category without a declared launcher placement. */
const fallbackLauncherGroup: Record<AdminGroup, LauncherGroup> = {
  business: "operations",
  billing: "money",
  people: "customers",
  content: "marketing",
  comms: "team",
  analytics: "system",
  ai: "ai",
  platform: "system",
  system: "system",
};

export function launcherPlacement(
  category: CategoryDefinitionSerialized | undefined,
): {
  group: LauncherGroup;
  rank: readonly number[];
} {
  const group =
    category?.launcher?.group ??
    (category ? fallbackLauncherGroup[category.group] : "system");
  return {
    group,
    rank: [
      launcherGroupOrder.indexOf(group),
      category?.launcher?.order ?? 100 + (category?.order ?? 0),
    ],
  };
}

const kindRank = {
  dashboard: 0,
  collection: 1,
  record: 2,
  report: 3,
  action: 4,
} satisfies Record<LibraryCatalogEntry["kind"], number>;

/** Sections without a configured order go after the configured ones. */
const unconfiguredOrder = 999;

type MenuItem = NonNullable<
  NonNullable<CategoryDefinitionSerialized["subcategories"]>[string]["items"]
>[number];

/** Tools by every name a category may use for them. */
type EntriesByAlias = ReadonlyMap<string, LibraryCatalogEntry>;

/**
 * Route, alias, or the path alias of an aliasless route; the first tool with a
 * name keeps it. A table, because the menus look up over a thousand names on
 * every tool page.
 */
function indexByAlias(entries: readonly LibraryCatalogEntry[]): EntriesByAlias {
  const byAlias = new Map<string, LibraryCatalogEntry>();
  for (const entry of entries) {
    for (const alias of [
      entry.route,
      ...(entry.aliases ?? []),
      entry.route.replaceAll(/[[\]]/gu, "").replaceAll("/", "_"),
    ]) {
      if (!byAlias.has(alias)) {
        byAlias.set(alias, entry);
      }
    }
  }
  return byAlias;
}

function menuItemAlias(item: MenuItem): string | undefined {
  return typeof item === "string"
    ? item
    : "alias" in item
      ? item.alias
      : undefined;
}

/** A menu entry that opens a product page outside /tools. */
function menuLink(
  item: MenuItem,
  locale: CountryLanguage,
): ToolsAppEntry | undefined {
  if (typeof item === "string" || !("href" in item)) {
    return undefined;
  }
  return {
    route: item.href,
    href: item.href,
    title: localizedLabel(item.labels, locale) ?? item.href,
    kind: "dashboard",
    scope: "self",
  };
}

function findMenuEntry(
  byAlias: EntriesByAlias,
  item: MenuItem,
): LibraryCatalogEntry | undefined {
  const alias = menuItemAlias(item);
  return alias === undefined ? undefined : byAlias.get(alias);
}

function hasDeclaredMenus(category: CategoryDefinitionSerialized): boolean {
  return Object.values(category.subcategories ?? {}).some(
    ({ items }) => (items?.length ?? 0) > 0,
  );
}

/**
 * The app a category's tools open in: its own, or the one it merges into
 * (followed to the end, cycles stop at the last distinct key).
 */
export function appKeyOf(
  key: string,
  byKey: ReadonlyMap<string, CategoryDefinitionSerialized>,
): string {
  const seen = new Set<string>([key]);
  let current = key;
  let next = byKey.get(current)?.mergeInto;
  while (next && !seen.has(next)) {
    seen.add(next);
    current = next;
    next = byKey.get(current)?.mergeInto;
  }
  return current;
}

/**
 * The tool an app opens on: its declared home (usually a dashboard), else
 * the category's landing overview, its default entry, its first landing
 * destination, else the first menu entry. Only tools the viewer may open
 * count, so a role without the dashboard lands on its first permitted page.
 */
function defaultEntry(
  entries: readonly LibraryCatalogEntry[],
  menuEntries: readonly LibraryCatalogEntry[],
  category: CategoryDefinitionSerialized | undefined,
): LibraryCatalogEntry | undefined {
  const declared = [
    ...(category?.appHome ?? []),
    ...(category?.landing?.overview ? [category.landing.overview.alias] : []),
    ...(category?.defaultEntryAlias ? [category.defaultEntryAlias] : []),
    ...(category?.landing?.destinations ?? []),
  ];
  const byAlias = indexByAlias(entries);
  for (const alias of declared) {
    const entry = byAlias.get(alias);
    if (entry) {
      return entry;
    }
  }
  if (menuEntries[0]) {
    return menuEntries[0];
  }
  const userEntries = entries.filter(({ developerTool }) => !developerTool);
  return (userEntries.length > 0 ? userEntries : entries).toSorted(
    (left, right) => kindRank[left.kind] - kindRank[right.kind],
  )[0];
}

function sameLabel(
  left: string,
  right: string,
  locale: CountryLanguage,
): boolean {
  return (
    left
      .trim()
      .localeCompare(right.trim(), locale, { sensitivity: "accent" }) === 0
  );
}

function toAppEntry(
  { route, title, kind, scope }: LibraryCatalogEntry,
  label?: string,
): ToolsAppEntry {
  return { route, title: label ?? title, kind, scope };
}

// These pages need a chosen record, belong to setup, or answer a specialist
// question. Their routes and search entries remain available in the catalog.
const searchOnlyRoutes = new Set([
  "invoice-reminder-policy",
  "company-payment-settings",
  "mail-bill-reviews",
  "bank-balance-check",
  "client-overview",
  "assets-depreciation-review",
  "intercompany-links",
  "coa-equity-changes",
  "coa-statements-prepare",
  "coa-statement-notes",
  "nonprofit-statements",
  "coa-posting-review",
  "coa-journal-export",
  "coa-dimensions-report",
  "intercompany-elimination",
  "assets-tax-plan-list",
  "assets-lifecycle-list",
  "accounting-import-review",
  "tax/report/GET",
  "coa-tax-report",
  "tax-compliance",
  "company-tax-regime-view",
  "finance-status",
  "finance-monthly-profit",
  "finance-absorbed-costs",
  "finance-credit-liabilities",
  "processor-accounting",
  "supplier-evidence",
  "contracts-price-check",
  "pos-fiscal-settings",
  "users-admin-summary",
  "users-stats",
  "subscription-admin-stats",
  "subscription-admin-purchases",
  "verify-credit-grant",
  "credits-public-cap",
  "referral-code-report",
  "subscription-admin-referrals",
  "leads-import-status",
  "leads-stats",
  "lead-magnet/config/GET",
  "growth-campaign-links",
  "growth-channel-spend-list",
  "leads/campaigns/campaign-starter/GET",
  "leads/campaigns/bounce-processor/GET",
  "newsletter-credit-bonus",
  "newsletter-admin-remove",
  "email-stats",
  "agent-search-threads",
  "agent-search-messages",
  "voices",
  "studio-defaults",
  "model-catalog-scan",
  "uncensored-consent",
  "task-budget-caps",
  "cron-stats",
  "cron-queue",
  "pulse-status",
  "vibe/remote-connection/sync/providers/GET",
  "ssh/linux/users/list/GET",
  "user-export",
  "installer-status",
]);

/**
 * Menus an app declares in its category.ts, in their order. `byAlias` holds
 * every tool the viewer may open: a menu may list tools other apps own.
 */
function declaredSections(
  category: CategoryDefinitionSerialized,
  byAlias: EntriesByAlias,
  locale: CountryLanguage,
): ToolsAppSection[] {
  return Object.entries(category.subcategories ?? {})
    .filter(([, section]) => (section.items?.length ?? 0) > 0)
    .toSorted(([, left], [, right]) => left.order - right.order)
    .flatMap(([id, section]): ToolsAppSection[] => {
      let group: string | undefined;
      const sectionEntries = (section.items ?? []).flatMap(
        (item): { entry: ToolsAppEntry; named: boolean }[] => {
          if (typeof item !== "string" && "heading" in item) {
            group = localizedLabel(item.heading, locale);
            return [];
          }
          const link = menuLink(item, locale);
          if (link) {
            return [
              {
                entry: group === undefined ? link : { ...link, group },
                named: true,
              },
            ];
          }
          const entry = findMenuEntry(byAlias, item);
          if (!entry) {
            return [];
          }
          const label =
            typeof item === "string" || !("labels" in item)
              ? undefined
              : localizedLabel(item.labels, locale);
          const args =
            typeof item !== "string" && "args" in item ? item.args : undefined;
          const appEntry = args
            ? { ...toAppEntry(entry, label), args }
            : toAppEntry(entry, label);
          return [
            {
              entry: group === undefined ? appEntry : { ...appEntry, group },
              named: label !== undefined,
            },
          ];
        },
      );
      const label = localizedLabel(section.labels, locale) ?? section.label;
      // A one-entry menu is a link named like the menu, on every screen
      // size, unless the item declares its own name.
      const single = sectionEntries.length === 1;
      return sectionEntries.length > 0
        ? [
            {
              id,
              label,
              order: section.order,
              entries: sectionEntries.map(({ entry, named }) =>
                single && !named ? { ...entry, title: label } : entry,
              ),
            },
          ]
        : [];
    });
}

/**
 * Menus of an app without declared items: one per subcategory, record
 * pickers left out (records open from their list), dashboards first.
 */
function derivedSections(
  key: string,
  appLabel: string,
  category: CategoryDefinitionSerialized | undefined,
  entries: readonly LibraryCatalogEntry[],
  locale: CountryLanguage,
  overviewLabel: string,
): ToolsAppSection[] {
  // Menus list places to go (lists, records, reports). Actions start from a
  // page's buttons or search; developer tools and record pickers stay in
  // search only.
  const places = entries.filter(
    ({ kind, developerTool, picker }) =>
      (kind === "collection" || kind === "dashboard" || kind === "report") &&
      !developerTool &&
      picker === undefined,
  );
  const rawSections = [
    ...Map.groupBy(places, (entry) => entry.subCategory ?? ""),
  ].map(([id, sectionEntries]): ToolsAppSection => {
    const section = id ? category?.subcategories?.[id] : undefined;
    const sortedEntries = sectionEntries
      .toSorted(
        (left, right) =>
          kindRank[left.kind] - kindRank[right.kind] ||
          left.title.localeCompare(right.title, locale),
      )
      .map((entry) => toAppEntry(entry));
    const rawLabel = section
      ? (localizedLabel(section.labels, locale) ?? section.label)
      : (sectionEntries[0]?.sectionLabel ?? overviewLabel);
    return {
      id: id || key,
      // A menu named like its app with several entries reads as "Overview".
      label:
        sameLabel(rawLabel, appLabel, locale) && sortedEntries.length > 1
          ? overviewLabel
          : rawLabel,
      order: section?.order ?? unconfiguredOrder,
      entries: sortedEntries,
    };
  });
  // Merge sections that resolved to the same visible label so the top bar
  // never shows duplicate menu buttons.
  const sections: ToolsAppSection[] = [];
  for (const candidate of rawSections) {
    const existing = sections.find((section) =>
      sameLabel(section.label, candidate.label, locale),
    );
    if (existing) {
      existing.entries = [...existing.entries, ...candidate.entries];
      existing.order = Math.min(existing.order, candidate.order);
    } else {
      sections.push(candidate);
    }
  }
  return sections.toSorted(
    (left, right) =>
      left.order - right.order || left.label.localeCompare(right.label, locale),
  );
}

/**
 * Builds the launcher tiles and each app's menus from the viewer's catalog
 * (already filtered by permissions) and the category registry. Nothing here
 * is per role: a viewer sees exactly the apps their permissions open.
 *
 * An app with declared menus (`items` on its subcategories) shows exactly
 * those, in that order, and owns every tool listed there, whichever category
 * defines it. Categories with `mergeInto` add their remaining tools to the
 * target app (reachable, not in the menus) and get no tile of their own.
 */
export function buildToolsApps(
  catalog: LibraryCatalog,
  registry: readonly CategoryDefinitionSerialized[],
  locale: CountryLanguage,
): readonly ToolsApp[] {
  const last = builtApps.get(catalog);
  if (last?.registry === registry && last.locale === locale) {
    return last.apps;
  }
  const apps = computeToolsApps(catalog, registry, locale);
  builtApps.set(catalog, { registry, locale, apps });
  return apps;
}

/** The tools page asks for its apps in every render, mostly unchanged. */
const builtApps = new WeakMap<
  LibraryCatalog,
  {
    registry: readonly CategoryDefinitionSerialized[];
    locale: CountryLanguage;
    apps: readonly ToolsApp[];
  }
>();

function computeToolsApps(
  catalog: LibraryCatalog,
  registry: readonly CategoryDefinitionSerialized[],
  locale: CountryLanguage,
): ToolsApp[] {
  const { t } = scopedTranslation.scopedT(locale);
  const overviewLabel = t("overview");
  const byKey = new Map(registry.map((category) => [category.key, category]));
  const libraryEntries = catalog.entries.filter(
    (entry) => isLibraryEntry(entry) && entry.category !== undefined,
  );
  const hidden = new Set(catalog.hiddenMenuRoutes);
  const libraryByAlias = indexByAlias(libraryEntries);
  const libraryByRoute = new Map(
    libraryEntries.toReversed().map((entry) => [entry.route, entry]),
  );
  const menuByAlias = indexByAlias(
    libraryEntries.filter(
      ({ route }) => !hidden.has(route) && !searchOnlyRoutes.has(route),
    ),
  );
  // Menu claims: the first app (registry order) that lists a tool owns it.
  const claims = new Map<string, string>();
  for (const category of registry) {
    for (const section of Object.values(category.subcategories ?? {})) {
      for (const item of section.items ?? []) {
        const entry = findMenuEntry(libraryByAlias, item);
        if (entry && !claims.has(entry.route)) {
          claims.set(entry.route, category.key);
        }
      }
    }
  }
  const grouped = Map.groupBy(
    libraryEntries,
    (entry) => claims.get(entry.route) ?? appKeyOf(entry.category ?? "", byKey),
  );
  const apps: { app: ToolsApp; rank: readonly number[] }[] = [];
  for (const [key, entries] of grouped) {
    const category = byKey.get(key);
    const appLabel = category
      ? (localizedLabel(category.labels, locale) ?? category.label)
      : (entries[0]?.categoryLabel ?? key);
    const declared = category !== undefined && hasDeclaredMenus(category);
    const availableEntries = entries.filter(
      ({ route }) => !hidden.has(route) && !searchOnlyRoutes.has(route),
    );
    const sections = declared
      ? declaredSections(category, menuByAlias, locale)
      : derivedSections(
          key,
          appLabel,
          category,
          availableEntries,
          locale,
          overviewLabel,
        );
    // An app that declares menus but has no tool the viewer may open is not
    // an app for them (links alone do not make one): its leftover tools stay
    // reachable from search.
    if (
      declared &&
      !sections.some((section) =>
        section.entries.some(({ href }) => href === undefined),
      )
    ) {
      continue;
    }
    const menuEntries = sections.flatMap((section) =>
      section.entries.flatMap(({ route }) => libraryByRoute.get(route) ?? []),
    );
    const owned = new Set(entries.map(({ route }) => route));
    const borrowedCategories = new Set(
      menuEntries.flatMap(({ route, category: entryCategory }) =>
        owned.has(route) || entryCategory === undefined ? [] : [entryCategory],
      ),
    );
    const first = defaultEntry(availableEntries, menuEntries, category);
    if (!first) {
      continue;
    }
    const placement = launcherPlacement(category);
    apps.push({
      app: {
        key,
        label: appLabel,
        icon: category?.icon ?? "wrench",
        defaultRoute: first.route,
        defaultScope: first.scope,
        group: placement.group,
        link: category?.appLink,
        sections,
        routes: owned,
        menuRoutes: new Set(menuEntries.map(({ route }) => route)),
        borrowedCategories,
      },
      rank: placement.rank,
    });
  }
  // Link tiles (the AI chat): a product page, open to everyone who sees the
  // launcher, so they need no tool of their own.
  for (const category of registry) {
    if (
      !category.appLink ||
      grouped.has(category.key) ||
      catalog.closedApps?.includes(category.key)
    ) {
      continue;
    }
    const placement = launcherPlacement(category);
    apps.push({
      app: {
        key: category.key,
        label: localizedLabel(category.labels, locale) ?? category.label,
        icon: category.icon,
        defaultRoute: category.appLink,
        defaultScope: "self",
        group: placement.group,
        link: category.appLink,
        sections: [],
        routes: new Set(),
        menuRoutes: new Set(),
        borrowedCategories: new Set(),
      },
      rank: placement.rank,
    });
  }
  return apps
    .toSorted(
      (left, right) =>
        (left.rank[0] ?? 0) - (right.rank[0] ?? 0) ||
        (left.rank[1] ?? 0) - (right.rank[1] ?? 0) ||
        left.app.label.localeCompare(right.app.label, locale),
    )
    .map(({ app }) => app);
}

/**
 * The app whose top bar shows on a page. The app the user came from (`?app=`
 * in the URL) wins when it lists the tool or borrows the page's category,
 * so Products opened from Point of Sale keep the Point of Sale menus.
 * Otherwise the app that owns the route, then the page's category.
 */
export function findToolsApp(
  apps: readonly ToolsApp[],
  route: string | undefined,
  category: string | undefined,
  cameFrom?: string,
): ToolsApp | undefined {
  const owner =
    (route ? apps.find(({ routes }) => routes.has(route)) : undefined) ??
    (category ? apps.find(({ key }) => key === category) : undefined);
  const preferred = cameFrom
    ? apps.find(({ key }) => key === cameFrom)
    : undefined;
  if (
    preferred &&
    route &&
    (preferred.routes.has(route) ||
      preferred.menuRoutes.has(route) ||
      (category !== undefined && preferred.borrowedCategories.has(category)))
  ) {
    return preferred;
  }
  return owner;
}
