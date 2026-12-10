import type { CountryLanguage } from "../../core/i18n/core/config";
import type { IconKey } from "../../unified-ui/widgets/form-fields/icon-field/icons";
import type {
  AdminGroup,
  CategoryDefinitionSerialized,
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
  /** Platform administration app, shown after the business apps. */
  admin: boolean;
  sections: readonly ToolsAppSection[];
  routes: ReadonlySet<string>;
}

// Business apps first (what a company owner uses every day), then the
// account settings everyone has, then platform administration.
const groupOrder = [
  "business",
  "comms",
  "platform",
  "billing",
  "people",
  "content",
  "analytics",
  "ai",
  "system",
] satisfies AdminGroup[];

/** Groups that hold platform administration apps (after the divider). */
const adminGroups: ReadonlySet<AdminGroup> = new Set([
  "people",
  "billing",
  "content",
  "analytics",
  "ai",
  "system",
]);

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

/** Route or alias match; aliasless routes also match their path alias. */
function matchesAlias(entry: LibraryCatalogEntry, alias: string): boolean {
  return (
    entry.route === alias ||
    (entry.aliases?.includes(alias) ?? false) ||
    entry.route.replaceAll(/[[\]]/gu, "").replaceAll("/", "_") === alias
  );
}

function menuItemAlias(item: MenuItem): string {
  return typeof item === "string" ? item : item.alias;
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
function appKeyOf(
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
  for (const alias of declared) {
    const entry = entries.find((candidate) => matchesAlias(candidate, alias));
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

/** Menus an app declares in its category.ts, in their order. */
function declaredSections(
  category: CategoryDefinitionSerialized,
  entries: readonly LibraryCatalogEntry[],
  locale: CountryLanguage,
): ToolsAppSection[] {
  return Object.entries(category.subcategories ?? {})
    .filter(([, section]) => (section.items?.length ?? 0) > 0)
    .toSorted(([, left], [, right]) => left.order - right.order)
    .flatMap(([id, section]): ToolsAppSection[] => {
      const sectionEntries = (section.items ?? []).flatMap((item) => {
        const entry = entries.find((candidate) =>
          matchesAlias(candidate, menuItemAlias(item)),
        );
        if (!entry) {
          return [];
        }
        const label =
          typeof item === "string"
            ? undefined
            : localizedLabel(item.labels, locale);
        return [
          { entry: toAppEntry(entry, label), named: label !== undefined },
        ];
      });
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
      kind !== "action" && !developerTool && picker === undefined,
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
): ToolsApp[] {
  const { t } = scopedTranslation.scopedT(locale);
  const overviewLabel = t("overview");
  const byKey = new Map(registry.map((category) => [category.key, category]));
  const libraryEntries = catalog.entries.filter(
    (entry) => isLibraryEntry(entry) && entry.category !== undefined,
  );
  // Menu claims: the first app (registry order) that lists a tool owns it.
  const claims = new Map<string, string>();
  for (const category of registry) {
    for (const section of Object.values(category.subcategories ?? {})) {
      for (const item of section.items ?? []) {
        const entry = libraryEntries.find((candidate) =>
          matchesAlias(candidate, menuItemAlias(item)),
        );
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
    const sections = declared
      ? declaredSections(category, entries, locale)
      : derivedSections(
          key,
          appLabel,
          category,
          entries,
          locale,
          overviewLabel,
        );
    // An app that declares menus but has none the viewer may open is not an
    // app for them: its leftover tools stay reachable from search.
    if (declared && sections.length === 0) {
      continue;
    }
    const menuEntries = sections.flatMap((section) =>
      section.entries.flatMap(
        ({ route }) => entries.find((entry) => entry.route === route) ?? [],
      ),
    );
    const first = defaultEntry(entries, menuEntries, category);
    if (!first) {
      continue;
    }
    const group = category?.group;
    apps.push({
      app: {
        key,
        label: appLabel,
        icon: category?.icon ?? "wrench",
        defaultRoute: first.route,
        defaultScope: first.scope,
        admin: group !== undefined && adminGroups.has(group),
        sections,
        routes: new Set(entries.map(({ route }) => route)),
      },
      rank: [
        group ? groupOrder.indexOf(group) : groupOrder.length,
        category?.order ?? 0,
      ],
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

/** The app that owns a route, so the top bar keeps its menus on every page. */
export function findToolsApp(
  apps: readonly ToolsApp[],
  route: string | undefined,
  category: string | undefined,
): ToolsApp | undefined {
  return (
    (route ? apps.find(({ routes }) => routes.has(route)) : undefined) ??
    (category ? apps.find(({ key }) => key === category) : undefined)
  );
}
