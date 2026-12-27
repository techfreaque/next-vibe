import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { listChildFilePaths, parentPath } from "../repository";

/** Suggest paths without guessing a read or edit target. Stay inside its mount. */
export async function listNearbyFilePaths(
  userId: string,
  locale: CountryLanguage,
  path: string,
): Promise<string[]> {
  const folder = parentPath(path);
  if (folder === "/") {
    return [];
  }
  const ancestor = parentPath(folder);
  const paths = await listChildFilePaths(userId, locale, folder, 12);
  return paths.length > 0 || ancestor === "/"
    ? paths
    : listChildFilePaths(userId, locale, ancestor, 12);
}
