import { getFullPath } from "../../core/core-utils/path";
import type { LibraryCatalogEntry } from "../library/schema";

/**
 * The list a form or record belongs to: the way back when the page was opened
 * by its address, and the app whose menus it shows. Declared by a shared
 * `recordOf`, otherwise the closest list above it in the endpoint tree
 * (payment/invoice/create belongs to payment/invoice/list).
 */
export function findParentList(
  entries: readonly LibraryCatalogEntry[],
  page: {
    path: readonly string[];
    kind: LibraryCatalogEntry["kind"];
    recordOf?: string;
  },
  preferredName: (canonical: string) => string | null = getFullPath,
): LibraryCatalogEntry | undefined {
  if (page.kind !== "record" && page.kind !== "action") {
    return undefined;
  }
  const lists = entries.filter(({ kind }) => kind === "collection");
  const declared =
    page.recordOf && lists.find(({ recordOf }) => recordOf === page.recordOf);
  if (declared) {
    return declared;
  }
  for (let depth = page.path.length - 1; depth > 0; depth--) {
    const parent = page.path.slice(0, depth);
    for (const path of [[...parent, "list"], parent]) {
      const route = preferredName([...path, "GET"].join("_"));
      const list = route && lists.find((entry) => entry.route === route);
      if (list) {
        return list;
      }
    }
  }
  return undefined;
}
