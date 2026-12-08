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
  sections: readonly ToolsAppSection[];
  routes: ReadonlySet<string>;
}

// Business apps first, platform internals last, like an ERP launcher.
const groupOrder = [
  "people",
  "billing",
  "business",
  "comms",
  "content",
  "analytics",
  "ai",
  "platform",
  "system",
] satisfies AdminGroup[];

const kindRank = {
  collection: 0,
  record: 1,
  report: 2,
  dashboard: 3,
  action: 4,
} satisfies Record<LibraryCatalogEntry["kind"], number>;

function matchesAlias(entry: LibraryCatalogEntry, alias: string): boolean {
  return entry.route === alias || (entry.aliases?.includes(alias) ?? false);
}

/**
 * The tool an app opens on. One rule for every app (ODOO-PATTERNS.md, "App
 * landing"): its main collection (list or kanban), the declared one first.
 * Only an app without any collection opens on its declared dashboard or
 * report. Developer tools never land.
 */
function defaultEntry(
  entries: readonly LibraryCatalogEntry[],
  category: CategoryDefinitionSerialized | undefined,
): LibraryCatalogEntry | undefined {
  const declared = [
    ...(category?.landing?.destinations ?? []),
    ...(category?.defaultEntryAlias ? [category.defaultEntryAlias] : []),
  ];
  const declaredEntries = declared.flatMap((alias) => {
    const entry = entries.find((candidate) => matchesAlias(candidate, alias));
    return entry ? [entry] : [];
  });
  const userEntries = entries.filter(({ developerTool }) => !developerTool);
  return (
    declaredEntries.find(({ kind }) => kind === "collection") ??
    userEntries.find(({ kind }) => kind === "collection") ??
    declaredEntries[0] ??
    (userEntries.length > 0 ? userEntries : entries).toSorted(
      (left, right) => kindRank[left.kind] - kindRank[right.kind],
    )[0]
  );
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

/**
 * Builds the launcher tiles and each app's menus from the viewer's catalog
 * (already filtered by permissions) and the category registry. Nothing here
 * is per role: a viewer sees exactly the apps their permissions open.
 */
export function buildToolsApps(
  catalog: LibraryCatalog,
  registry: readonly CategoryDefinitionSerialized[],
  locale: CountryLanguage,
): ToolsApp[] {
  const { t } = scopedTranslation.scopedT(locale);
  const overviewLabel = t("overview");
  const byKey = new Map(registry.map((category) => [category.key, category]));
  const grouped = Map.groupBy(
    catalog.entries.filter(
      (entry) => isLibraryEntry(entry) && entry.category !== undefined,
    ),
    (entry) => entry.category ?? "",
  );
  const apps: { app: ToolsApp; rank: readonly number[] }[] = [];
  for (const [key, entries] of grouped) {
    const category = byKey.get(key);
    const first = defaultEntry(entries, category);
    if (!first) {
      continue;
    }
    const appLabel = category
      ? (localizedLabel(category.labels, locale) ?? category.label)
      : (entries[0]?.categoryLabel ?? key);
    // Menus list places to go (lists, records, reports). Actions start from
    // a page's buttons or search; developer tools stay in search only.
    const places = entries.filter(
      ({ kind, developerTool }) => kind !== "action" && !developerTool,
    );
    const rawSections = [
      ...Map.groupBy(
        places.length > 0 ? places : entries,
        (entry) => entry.subCategory ?? "",
      ),
    ].flatMap(([id, sectionEntries]): ToolsAppSection[] => {
      const section = id ? category?.subcategories?.[id] : undefined;
      const sortedEntries = sectionEntries
        .toSorted(
          (left, right) =>
            kindRank[left.kind] - kindRank[right.kind] ||
            left.title.localeCompare(right.title, locale),
        )
        .map(({ route, title, kind, scope }) => ({
          route,
          title,
          kind,
          scope,
        }));
      const rawLabel = section
        ? (localizedLabel(section.labels, locale) ?? section.label)
        : (sectionEntries[0]?.sectionLabel ?? appLabel);
      // Rule (ODOO-PATTERNS.md): a menu item never repeats the app name; give
      // it its real name (entry title or localized "Overview") or drop it if it
      // only links to the app landing.
      let label = rawLabel;
      if (sameLabel(rawLabel, appLabel, locale)) {
        const [only] = sortedEntries;
        if (sortedEntries.length === 1 && only) {
          if (only.route === first.route) {
            return [];
          }
          label = !sameLabel(only.title, appLabel, locale)
            ? only.title
            : overviewLabel;
        } else {
          label = overviewLabel;
        }
      }
      return [
        {
          id: id || key,
          label,
          order: section?.order ?? -1000,
          entries: sortedEntries,
        },
      ];
    });
    // Merge any sections that resolved to the same visible label so the top
    // bar never shows duplicate menu buttons.
    const sections: ToolsAppSection[] = [];
    for (const candidate of rawSections) {
      const existing = sections.find((section) =>
        sameLabel(section.label, candidate.label, locale),
      );
      if (existing) {
        const merged = [...existing.entries, ...candidate.entries].toSorted(
          (left, right) =>
            kindRank[left.kind] - kindRank[right.kind] ||
            left.title.localeCompare(right.title, locale),
        );
        existing.entries = merged;
        existing.order = Math.min(existing.order, candidate.order);
      } else {
        sections.push(candidate);
      }
    }
    const group = category?.group;
    apps.push({
      app: {
        key,
        label: appLabel,
        icon: category?.icon ?? "wrench",
        defaultRoute: first.route,
        defaultScope: first.scope,
        sections: sections.toSorted(
          (left, right) =>
            left.order - right.order ||
            left.label.localeCompare(right.label, locale),
        ),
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
