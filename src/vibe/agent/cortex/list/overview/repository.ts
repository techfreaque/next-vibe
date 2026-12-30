import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import {
  countFigure,
  dateColumn,
  numberColumn,
  statusColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { SenseActor } from "next-vibe/dataflow/engine/executor";
import type { SenseResult } from "next-vibe/dataflow/views/contracts/schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { isRule } from "../../_shared/pinned-rules";
import {
  compareFolders,
  DOCUMENTS_PREFIX,
  MEMORIES_PREFIX,
} from "../../_shared/roots";
import { CORTEX_LIST_ALIAS, CORTEX_READ_ALIAS } from "../../constants";
import { CortexProtectionMode } from "../../enum";
import { scopedTranslation as cortexTranslation } from "../../i18n";
import { lastChanges } from "../../revert/revisions";
import {
  fileExcerpts,
  fileTitles,
  indexStoredPath,
  type WorkspaceEntry,
  writtenFiles,
} from "../../store/workspace-index";
import type { CortexListT } from "../i18n";
import type {
  CortexOverviewFile,
  CortexOverviewRequestOutput,
  CortexOverviewResponseOutput,
} from "./definition";
import { cortexOverviewDashboard } from "./layout";

/** Files a topic shows before "all of them". */
const TOPIC_FILES = 4;
const RECENT_FILES = 6;

/** The topic a memory belongs to: the folder below /memories, or /memories itself. */
function topicOf(path: string): string {
  const [topic, ...rest] = path.slice(MEMORIES_PREFIX.length + 1).split("/");
  return rest.length > 0 ? `${MEMORIES_PREFIX}/${topic}` : MEMORIES_PREFIX;
}

type Records = Extract<SenseResult, { kind: "records" }>;

function records(columns: Records["columns"], rows: Records["rows"]): Records {
  return {
    kind: "records",
    columns,
    rows: rows.slice(0, 1000),
    filteredTotal: rows.length,
    nextCursor: null,
  };
}

function overviewFigures(
  report: CortexOverviewResponseOutput,
  requested: string[],
  locale: CountryLanguage,
  t: CortexListT,
): CortexOverviewResponseOutput {
  const { t: translate } = cortexTranslation.scopedT(locale);
  return {
    ...report,
    documentCount: wantsFigure(requested, "documentCount")
      ? countFigure(report.documents, {
          link: { tool: CORTEX_LIST_ALIAS, data: { path: DOCUMENTS_PREFIX } },
        })
      : undefined,
    topicCounts: wantsFigure(requested, "topicCounts")
      ? records(
          [
            textColumn("path", t("overview.topics")),
            numberColumn("total", t("get.response.total.text")),
          ],
          report.topics.map(({ path, total, files }) => ({
            key: path,
            cells: { path, total },
            link: { tool: CORTEX_LIST_ALIAS, data: { path } },
            actions: files.map((file) => ({
              tool: CORTEX_READ_ALIAS,
              data: { path: file.path },
              label: (
                file.title ??
                file.path.split("/").at(-1) ??
                file.path
              ).slice(0, 120),
            })),
          })),
        )
      : undefined,
    recentDocuments: wantsFigure(requested, "recentDocuments")
      ? records(
          [
            textColumn("path", t("get.response.entries.name.content")),
            textColumn("excerpt", t("get.response.entries.excerpt.content")),
            dateColumn(
              "updatedAt",
              t("get.response.entries.updatedAt.content"),
            ),
          ],
          report.recent.map((file) => ({
            key: file.path,
            cells: {
              path: file.title ?? file.path,
              excerpt: file.excerpt,
              updatedAt: new Date(file.updatedAt).toISOString(),
            },
            link: { tool: CORTEX_READ_ALIAS, data: { path: file.path } },
          })),
        )
      : undefined,
    guardedPaths: wantsFigure(requested, "guardedPaths")
      ? records(
          [
            textColumn("path", t("get.response.entries.path.content")),
            statusColumn("protection", t("overview.guarded")),
          ],
          report.guarded.map(({ path, isFolder, protectionMode }) => ({
            key: path,
            cells: { path, protection: translate(protectionMode) },
            tone:
              protectionMode === CortexProtectionMode.BLOCK
                ? "critical"
                : "warning",
            link: {
              tool: isFolder ? CORTEX_LIST_ALIAS : CORTEX_READ_ALIAS,
              data: { path },
            },
          })),
        )
      : undefined,
  };
}

export class CortexOverviewRepository {
  static async open(
    data: CortexOverviewRequestOutput,
    actor: SenseActor & { user: JwtPrivatePayloadType },
    logger: EndpointLogger,
    t: CortexListT,
  ): Promise<ResponseType<CortexOverviewResponseOutput>> {
    const report = await this.overview({
      userId: actor.user.id,
      locale: actor.locale,
      logger,
      t,
    });
    if (!report.success) {
      return report;
    }
    if (data.figures?.length) {
      return success(
        overviewFigures(report.data, data.figures, actor.locale, t),
      );
    }
    const dashboard = await SenseDashboardRepository.open({
      shipped: cortexOverviewDashboard,
      title: t("overview.title"),
      actor,
      companyId: null,
      canShare: false,
      editing: data.editing,
      logger,
    });
    return dashboard.success
      ? success({ ...report.data, ...dashboard.data })
      : dashboard;
  }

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
