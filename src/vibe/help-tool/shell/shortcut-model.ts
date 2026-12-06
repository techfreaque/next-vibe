import type { LibraryCatalog, LibraryCatalogEntry } from "../library/schema";
import { entriesByRoute, routeKey } from "../palette/record-targets";

type ShortcutEntryLabel = Pick<
  LibraryCatalogEntry,
  "route" | "title" | "categoryLabel" | "sectionLabel" | "fullTitle"
>;

const labelKey = (label: string): string =>
  label.normalize("NFC").trim().replaceAll(/\s+/gu, " ").toLowerCase();

export function shortcutTitles(
  entries: readonly ShortcutEntryLabel[],
): ReadonlyMap<string, string> {
  const titles = new Map(
    entries.map((entry) => [entry.route, { entry, parts: [entry.title] }]),
  );
  const contextFields = [
    "categoryLabel",
    "sectionLabel",
    "fullTitle",
    "route",
  ] as const;
  for (const field of contextFields) {
    const groups = Map.groupBy(titles.values(), ({ parts }) =>
      labelKey(parts.join(" · ")),
    );
    for (const duplicates of groups.values()) {
      if (duplicates.length < 2) {
        continue;
      }
      for (const { entry, parts } of duplicates) {
        const context = entry[field]?.trim();
        if (
          context &&
          !parts.some((part) => labelKey(part) === labelKey(context))
        ) {
          parts.push(context);
        }
      }
    }
  }
  return new Map(
    [...titles].map(([route, { parts }]) => [route, parts.join(" · ")]),
  );
}

export function shortcutEntry(
  entry: LibraryCatalogEntry,
  companyId: string | undefined,
): boolean {
  return !entry.picker && (entry.scope !== "company" || !!companyId);
}

export function getToolsShortcuts(
  catalog: LibraryCatalog,
  pinnedIds: readonly string[],
  explicitPins: Readonly<Record<string, boolean>> | undefined,
  recentRoutes: readonly string[],
): { pinned: LibraryCatalogEntry[]; recent: LibraryCatalogEntry[] } {
  const authorized = entriesByRoute(catalog);
  const resolveEntries = (ids: Iterable<string>): LibraryCatalogEntry[] =>
    [...new Set(ids)].flatMap((id) => {
      const entry = authorized.get(id);
      return entry && shortcutEntry(entry, catalog.companyId) ? [entry] : [];
    });
  const pinIds = new Set(pinnedIds);
  const recentIds = recentRoutes.map(routeKey);
  const explicitIds = Object.keys(explicitPins ?? {}).filter(
    (id) => explicitPins?.[id] === true,
  );
  return {
    pinned: resolveEntries(
      [...explicitIds, ...pinIds].filter((id) => pinIds.has(id)),
    ),
    recent: resolveEntries(recentIds),
  };
}
