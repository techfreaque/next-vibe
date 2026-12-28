import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { isRule } from "../../_shared/pinned-rules";
import {
  compareFolders,
  DOCUMENTS_PREFIX,
  MEMORIES_PREFIX,
} from "../../_shared/roots";
import { CortexProtectionMode } from "../../enum";
import { lastChanges } from "../../revert/revisions";
import {
  fileExcerpts,
  fileTitles,
  indexStoredPath,
  type WorkspaceEntry,
  writtenFiles,
} from "../../workspace-index";
import type { CortexListT } from "../i18n";
import type {
  CortexOverviewFile,
  CortexOverviewResponseOutput,
} from "./definition";

/** Files a topic shows before "all of them". */
const TOPIC_FILES = 4;
const RECENT_FILES = 6;

/** The topic a memory belongs to: the folder below /memories, or /memories itself. */
function topicOf(path: string): string {
  const [topic, ...rest] = path.slice(MEMORIES_PREFIX.length + 1).split("/");
  return rest.length > 0 ? `${MEMORIES_PREFIX}/${topic}` : MEMORIES_PREFIX;
}

export class CortexOverviewRepository {
  static async overview({
    userId,
    locale,
    logger,
    t,
  }: {
    userId: string;
    locale: CountryLanguage;
    logger: EndpointLogger;
    t: CortexListT;
  }): Promise<ResponseType<CortexOverviewResponseOutput>> {
    try {
      const [memories, documents] = await Promise.all(
        [MEMORIES_PREFIX, DOCUMENTS_PREFIX].map((root) =>
          indexStoredPath({ userId, locale }, root),
        ),
      );
      // A template nobody has written holds nothing about the person.
      const known = writtenFiles(memories ?? []);
      const own = writtenFiles(documents ?? []);

      const topics = new Map<string, WorkspaceEntry[]>(
        (memories ?? [])
          .filter(
            ({ path, nodeType }) =>
              nodeType === "dir" && topicOf(path) === MEMORIES_PREFIX,
          )
          .map(({ path }) => [path, []]),
      );
      for (const file of known) {
        const topic = topicOf(file.path);
        topics.set(topic, [...(topics.get(topic) ?? []), file]);
      }
      const recent = own.slice(0, RECENT_FILES);
      const shown = [
        ...new Set(
          [
            ...recent,
            ...[...topics.values()].flatMap((files) =>
              files.slice(0, TOPIC_FILES),
            ),
          ].map(({ path }) => path),
        ),
      ];
      const [changes, starts, titles] = await Promise.all([
        lastChanges(userId, shown),
        fileExcerpts(userId, shown),
        fileTitles(userId),
      ]);
      const describe = (entry: WorkspaceEntry): CortexOverviewFile => ({
        path: entry.path,
        excerpt: starts.get(entry.path)?.excerpt ?? "",
        title: starts.get(entry.path)?.title,
        updatedAt: entry.updatedAt,
        lastChange: changes.get(entry.path),
        protectionMode: entry.protectionMode ?? CortexProtectionMode.NONE,
        pinned:
          entry.path.startsWith(`${MEMORIES_PREFIX}/`) &&
          isRule(entry.frontmatter ?? {}),
      });
      return success({
        topics: [...topics]
          .map(([path, files]) => ({
            path,
            total: files.length,
            files: files.slice(0, TOPIC_FILES).map(describe),
          }))
          .toSorted(
            (a, b) =>
              Number(a.total === 0) - Number(b.total === 0) ||
              // Loose memories come after the topics.
              Number(a.path === MEMORIES_PREFIX) -
                Number(b.path === MEMORIES_PREFIX) ||
              compareFolders(a.path, b.path),
          ),
        recent: recent.map(describe),
        guarded: [...(memories ?? []), ...(documents ?? [])].flatMap(
          ({ path, nodeType, protectionMode = CortexProtectionMode.NONE }) =>
            protectionMode === CortexProtectionMode.NONE
              ? []
              : [{ path, isFolder: nodeType === "dir", protectionMode }],
        ),
        documents: own.length,
        paths: [...(memories ?? []), ...(documents ?? [])].flatMap(
          ({ path, nodeType }) =>
            nodeType === "file" ? [{ path, title: titles.get(path) }] : [],
        ),
      });
    } catch (error) {
      logger.error("Cortex overview failed", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
