import "server-only";

/**
 * What a tool call is about to change, read from its input.
 *
 * The store decides about every change and is asked again when the change is
 * made. This answers earlier, for calls that must not start before the user
 * was asked: background calls, and tools that do other work before they save.
 */
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { WidgetData } from "next-vibe/core/utils/json";
import { z } from "zod";

import {
  FETCH_URL_ALIAS,
  FETCH_URL_SHORT_ALIAS,
} from "../../tools/fetch-url-content/constants";
import {
  CORTEX_DELETE_ALIAS,
  CORTEX_EDIT_ALIAS,
  CORTEX_MKDIR_ALIAS,
  CORTEX_MOVE_ALIAS,
  CORTEX_PIN_ALIAS,
  CORTEX_RESTORE_ALIAS,
  CORTEX_REVERT_ALIAS,
  CORTEX_SAVE_MEDIA_ALIAS,
  CORTEX_UNDO_ALIAS,
  CORTEX_WRITE_ALIAS,
} from "../constants";
import { isDeletePathInput } from "../delete/target";
import { normalizePath, normalizeToCanonicalPath } from "../repository";
import { currentRevisionPath, getCortexRevision } from "../revert/revisions";
import type { CortexTarget } from "../store/store";
import { requestVersions } from "./change-request";
import { MEMORIES_PREFIX } from "./roots";

type Input = Record<string, WidgetData>;
interface Asker {
  userId: string;
  locale: CountryLanguage;
}

const canonical = (path: string, locale: CountryLanguage): string =>
  normalizeToCanonicalPath(normalizePath(path.trim()), locale);

const file = (path: WidgetData | undefined): CortexTarget[] =>
  typeof path === "string" && path.trim() !== ""
    ? [{ path, subtree: false }]
    : [];

/** Moving or deleting a folder changes everything in it. */
const withContents = (path: WidgetData | undefined): CortexTarget[] =>
  file(path).map((target) => ({ ...target, subtree: true }));

/** Restoring an old version changes the file where it is now. */
async function versionTarget(
  { revisionId }: Input,
  { userId }: Asker,
): Promise<CortexTarget[]> {
  const id = z.uuid().safeParse(revisionId);
  const revision = id.success ? await getCortexRevision(userId, id.data) : null;
  return revision ? file(await currentRevisionPath(revision)) : [];
}

/** Every file one request changed, where it is now. */
async function undoTargets(
  { changeId }: Input,
  { userId }: Asker,
): Promise<CortexTarget[]> {
  const id = z.uuid().safeParse(changeId);
  return id.success ? await undoneFiles(userId, id.data) : [];
}

export async function undoneFiles(
  userId: string,
  changeId: string,
): Promise<CortexTarget[]> {
  const versions = await requestVersions(userId, changeId);
  const paths = await Promise.all(versions.map(currentRevisionPath));
  return [...new Set(paths)].map((path) => ({ path, subtree: false }));
}

const pathTarget = ({ path }: Input): CortexTarget[] => file(path);
/** Only a memory can be pinned. Any other call is refused, so nothing to ask. */
const pinTarget = ({ path }: Input, { locale }: Asker): CortexTarget[] =>
  file(path).filter((target) =>
    canonical(target.path, locale).startsWith(`${MEMORIES_PREFIX}/`),
  );
const fetchTarget = ({ saveTo }: Input): CortexTarget[] => file(saveTo);

const TARGETS = new Map<
  string,
  (input: Input, asker: Asker) => CortexTarget[] | Promise<CortexTarget[]>
>([
  [CORTEX_WRITE_ALIAS, pathTarget],
  [CORTEX_EDIT_ALIAS, pathTarget],
  [CORTEX_PIN_ALIAS, pinTarget],
  [CORTEX_MKDIR_ALIAS, pathTarget],
  [CORTEX_SAVE_MEDIA_ALIAS, pathTarget],
  [
    // The file it takes away comes first: that is the one a user has named.
    CORTEX_MOVE_ALIAS,
    ({ from, to }): CortexTarget[] => [
      ...withContents(from),
      ...withContents(to),
    ],
  ],
  [
    CORTEX_DELETE_ALIAS,
    ({ path }): CortexTarget[] =>
      typeof path === "string" && isDeletePathInput(path)
        ? withContents(path)
        : [],
  ],
  [CORTEX_RESTORE_ALIAS, versionTarget],
  [CORTEX_REVERT_ALIAS, versionTarget],
  [CORTEX_UNDO_ALIAS, undoTargets],
  [FETCH_URL_ALIAS, fetchTarget],
  [FETCH_URL_SHORT_ALIAS, fetchTarget],
]);

/** Canonical paths. Empty for a tool that says nothing about files. */
export async function cortexChangeTargets(
  toolName: string,
  input: Input,
  asker: Asker,
): Promise<CortexTarget[]> {
  const targets = (await TARGETS.get(toolName)?.(input, asker)) ?? [];
  return targets.map((target) => ({
    ...target,
    path: canonical(target.path, asker.locale),
  }));
}
