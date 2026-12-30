import "server-only";

/**
 * Cortex Search Repository
 * Hybrid search: FTS (keyword) + vector (semantic) with score-based ranking.
 * Falls back to FTS-only when embeddings are unavailable.
 */
import { and, eq, inArray, isNotNull, isNull, sql } from "drizzle-orm";
import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db, supportsAdvancedSql } from "next-vibe/database";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";

import { chatThreads } from "../../chat/db";
import { isUuid } from "../../chat/slugify";
import { cortexCoverage } from "../_shared/read-ledger";
import { readableFileName } from "../_shared/readable-file-name";
import { stripFrontmatter, truncateContent } from "../_shared/text-utils";
import { cosineSimilarity } from "../_shared/vector-utils";
import { cortexNodes } from "../db";
import { embedsPath } from "../embeddings/chat-embedding";
import { embedTogether } from "../embeddings/service";
import { CortexCreditFeature, CortexNodeType } from "../enum";
import { uploadKey } from "../mounts/uploads";
import {
  getMountPrefix,
  getVirtualTemplateEntries,
  isNativePath,
  isValidPath,
  normalizePath,
  normalizeToCanonicalPath,
} from "../repository";
import {
  atOrUnderPath,
  indexLiveRoot,
  isLiveRoot,
  type LiveRoot,
} from "../store/workspace-index";
import type { CortexSearchResponseOutput } from "./definition";
import type { CortexSearchT } from "./i18n";
import { searchUploadText } from "./upload-text/repository";

/** Weight for FTS vs vector scoring (FTS 0.4, Vector 0.6) */
const FTS_WEIGHT = 0.4;
const VECTOR_WEIGHT = 0.6;

/**
 * Similarity (text and name, averaged) from which a file is about the
 * question. None of 10 questions without an answer reaches it, and 35 of 37
 * with one have it in view.
 */
const MEANING_FROM = 0.46;

/** Further behind the best hit it is no answer. */
const MEANING_WITHIN = 0.08;

/** Files whose name is compared too. Beyond them nothing fits the question. */
const MEANING_CANDIDATES = 40;

/** How a file begins. An empty chat has nothing but its header. */
function excerptOf(content: string): string {
  return truncateContent(stripFrontmatter(content) || content, 150);
}

/** The line that holds a word of the question, with the word marked. */
export function passageOf(text: string, query: string): string | null {
  const words = query
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word.length > 2);
  if (words.length === 0) {
    return null;
  }
  const wanted = new RegExp(words.join("|"), "giu");
  const line = text.split("\n").find((part) => part.search(wanted) !== -1);
  if (line === undefined) {
    return null;
  }
  // A long line starts a few words before the hit.
  const at = line.search(wanted);
  const from = at > 80 ? line.indexOf(" ", at - 60) + 1 : 0;
  return truncateContent(line.slice(from), 220).replaceAll(
    wanted,
    (word) => `<b>${word}</b>`,
  );
}

export class CortexSearchRepository {
  static async search({
    userId,
    user,
    query,
    path: rawPath,
    maxResults,
    wordsOnly = false,
    logger,
    t,
    locale,
    toolExecutionContext,
  }: {
    userId: string;
    user: JwtPrivatePayloadType;
    query: string;
    path: string;
    maxResults: number;
    /** Meaning is not compared: that costs credits. */
    wordsOnly?: boolean;
    logger: EndpointLogger;
    t: CortexSearchT;
    locale: CountryLanguage;
    /** Fixture chain of the calling stream — the embedding call binds it. */
    toolExecutionContext: ToolExecutionContext;
  }): Promise<ResponseType<CortexSearchResponseOutput>> {
    const path = normalizeToCanonicalPath(normalizePath(rawPath), locale);

    if (!isValidPath(path)) {
      return fail({
        message: t("get.errors.validation.title"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    try {
      // Check if any embeddings exist for this user (determines hybrid vs keyword-only)
      const hasEmbeddings =
        !wordsOnly && embedsPath(path) && (await checkEmbeddingsExist(userId));

      // Run all searches in parallel
      const [
        ftsResults,
        nameResults,
        uploadResults,
        vectorResults,
        virtualResults,
        templateResults,
      ] = await Promise.all([
        runFtsSearch(userId, query, path, maxResults * 2),
        runNameSearch(userId, query, path, maxResults * 2),
        searchUploadText(userId, query, path, maxResults * 2),
        hasEmbeddings
          ? runVectorSearch(
              userId,
              query,
              path,
              Math.min(maxResults * 2, MEANING_CANDIDATES),
              logger,
              user,
              locale,
              toolExecutionContext,
            )
          : Promise.resolve([]),
        // Roots searched in their own tables (chats, tasks, favorites)
        runVirtualSearch(userId, query, path, maxResults),
        // Template files (not in DB)
        shouldSearchTemplates(path)
          ? runTemplateSearch(userId, query, path, locale, maxResults)
          : Promise.resolve([]),
      ]);

      const searchMode: "hybrid" | "keyword" =
        vectorResults.length > 0 ? "hybrid" : "keyword";

      // Merge DB results (FTS + vector), then append virtual/template hits
      const found = await keepExisting(
        userId,
        locale,
        logger,
        mergeResults(
          [...nameResults, ...ftsResults, ...uploadResults],
          vectorResults,
          virtualResults,
          templateResults,
        ),
      );
      const merged = found.slice(0, maxResults);

      // Resolve excerpts from source for virtual-mount hits whose index row has
      // no content (only the final top-N, so source reads stay bounded).
      const [results, coverage] = await Promise.all([
        resolveExcerpts(userId, merged, query, locale),
        cortexCoverage({
          context: toolExecutionContext,
          user,
          folder: path,
          locale,
          logger,
          nameUnread: false,
        }),
      ]);

      return success({
        responseQuery: query,
        results,
        total: results.length,
        complete:
          found.length <= maxResults &&
          ftsResults.length < maxResults * 2 &&
          nameResults.length < maxResults * 2 &&
          uploadResults.length < maxResults * 2,
        ...(coverage && { coverage }),
        searchMode,
      });
    } catch (error) {
      logger.error("Cortex search failed", parseError(error), {
        query,
        path,
      });
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

/**
 * Check if any embeddings exist for this user (quick existence check).
 */
async function checkEmbeddingsExist(userId: string): Promise<boolean> {
  const result = await db
    .select({ id: cortexNodes.id })
    .from(cortexNodes)
    .where(
      and(eq(cortexNodes.userId, userId), isNotNull(cortexNodes.embedding)),
    )
    .limit(1);
  return result.length > 0;
}

/**
 * Run full-text search using PostgreSQL tsvector.
 */
async function runFtsSearch(
  userId: string,
  query: string,
  path: string,
  limit: number,
): Promise<
  {
    path: string;
    excerpt: string;
    score: number;
    updatedAt: Date;
    source: "fts" | "vector";
  }[]
> {
  const tsQuery = sql`plainto_tsquery('english', ${query})`;
  const tsVector = sql`to_tsvector('english', COALESCE(${cortexNodes.content}, '') || ' ' || ${cortexNodes.path})`;

  const conditions = [
    eq(cortexNodes.userId, userId),
    eq(cortexNodes.nodeType, CortexNodeType.FILE),
    eq(cortexNodes.isDeleted, false),
    sql`${tsVector} @@ ${tsQuery}`,
  ];

  if (path !== "/") {
    conditions.push(atOrUnderPath(cortexNodes.path, path));
  }

  const rows = await db
    .select({
      path: cortexNodes.path,
      updatedAt: cortexNodes.updatedAt,
      rank: sql<number>`ts_rank(${tsVector}, ${tsQuery})`,
      headline: sql<string>`ts_headline('english', COALESCE(${cortexNodes.content}, ''), ${tsQuery}, 'MaxFragments=1,MaxWords=30,MinWords=10')`,
    })
    .from(cortexNodes)
    .where(and(...conditions))
    .orderBy(sql`ts_rank(${tsVector}, ${tsQuery}) DESC`)
    .limit(limit);

  // Normalize FTS scores to 0-1 range
  const maxRank = Math.max(...rows.map((r) => r.rank), 0.001);

  return rows.map((row) => ({
    path: row.path,
    excerpt: row.headline ?? "",
    score: row.rank / maxRank, // Normalized to 0-1
    updatedAt: row.updatedAt,
    source: "fts" as const,
  }));
}

/**
 * Uploads, web searches, generated media and skills by the words of their
 * name. Their rows hold no text, and the full-text index reads a path as one
 * single word.
 */
async function runNameSearch(
  userId: string,
  query: string,
  path: string,
  limit: number,
): ReturnType<typeof runFtsSearch> {
  const words = sql`plainto_tsquery('english', ${query})`;
  const name = sql`to_tsvector('english', regexp_replace(${cortexNodes.path}, '^/[^/]+/|[^[:alnum:]]+', ' ', 'g'))`;
  const rows = await db
    .select({ path: cortexNodes.path, updatedAt: cortexNodes.updatedAt })
    .from(cortexNodes)
    .where(
      and(
        eq(cortexNodes.userId, userId),
        eq(cortexNodes.nodeType, CortexNodeType.FILE),
        eq(cortexNodes.isDeleted, false),
        isNull(cortexNodes.content),
        inArray(sql`split_part(${cortexNodes.path}, '/', 2)`, [
          "uploads",
          "searches",
          "gens",
          "skills",
        ]),
        path === "/" ? undefined : atOrUnderPath(cortexNodes.path, path),
        sql`${name} @@ ${words}`,
      ),
    )
    .orderBy(sql`${cortexNodes.updatedAt} DESC`)
    .limit(limit);
  return rows.map((row) => ({
    ...row,
    excerpt: "",
    score: 1,
    source: "fts" as const,
  }));
}

/**
 * Run vector similarity search using pgvector cosine distance.
 */
async function runVectorSearch(
  userId: string,
  query: string,
  path: string,
  limit: number,
  logger: EndpointLogger,
  user: JwtPrivatePayloadType,
  locale: CountryLanguage,
  toolExecutionContext: ToolExecutionContext,
): Promise<
  {
    path: string;
    excerpt: string;
    score: number;
    updatedAt: Date;
    source: "fts" | "vector";
  }[]
> {
  const { generateBilledEmbedding } = await import("../embeddings/auto-embed");
  const queryResult = await generateBilledEmbedding(query, {
    billCredits: true,
    user,
    locale,
    logger,
    feature: CortexCreditFeature.SEARCH,
    toolExecutionContext,
  });
  if (!queryResult) {
    return [];
  }
  const queryEmbedding = queryResult.embedding;

  const embeddingStr = `[${queryEmbedding.join(",")}]`;

  const conditions = [
    eq(cortexNodes.userId, userId),
    eq(cortexNodes.nodeType, CortexNodeType.FILE),
    eq(cortexNodes.isDeleted, false),
    isNotNull(cortexNodes.embedding),
  ];

  if (path !== "/") {
    conditions.push(atOrUnderPath(cortexNodes.path, path));
  }

  // PGlite has no pgvector `<=>` operator (the column is plain text there):
  // score in JS with the same cosine math. Real Postgres ranks in SQL.
  const rows: Array<{
    path: string;
    content: string | null;
    updatedAt: Date;
    similarity: number;
  }> = !supportsAdvancedSql
    ? (
        await db
          .select({
            path: cortexNodes.path,
            content: cortexNodes.content,
            updatedAt: cortexNodes.updatedAt,
            embedding: cortexNodes.embedding,
          })
          .from(cortexNodes)
          .where(and(...conditions))
      )
        .map((r) => ({
          path: r.path,
          content: r.content,
          updatedAt: r.updatedAt,
          similarity: r.embedding
            ? cosineSimilarity(queryEmbedding, r.embedding)
            : 0,
        }))
        .toSorted((a, b) => b.similarity - a.similarity)
        .slice(0, limit)
    : await db
        .select({
          path: cortexNodes.path,
          content: cortexNodes.content,
          updatedAt: cortexNodes.updatedAt,
          similarity: sql<number>`1 - (${cortexNodes.embedding} <=> ${sql.raw(`'${embeddingStr}'::vector`)})`,
        })
        .from(cortexNodes)
        .where(and(...conditions))
        .orderBy(
          sql`${cortexNodes.embedding} <=> ${sql.raw(`'${embeddingStr}'::vector`)}`,
        )
        .limit(limit);

  // A text covers many things, its name says what it is about. With both the
  // wanted file came first for 30 of 37 questions, with the text alone for 25.
  const names = await embedTogether(
    rows.map((row) => readableFileName(row.path, locale)),
    toolExecutionContext,
  );

  // cortex_nodes is an index: content is NULL for virtual mounts. The excerpt
  // is resolved from the source AFTER merge, only for the final top-N (see
  // resolveExcerpts). Native paths still carry content in the column, so use it
  // directly when present to avoid an extra read.
  return rows.map((row, at) => ({
    path: row.path,
    excerpt: row.content !== null ? excerptOf(row.content) : "",
    score: names
      ? (row.similarity + cosineSimilarity(queryEmbedding, names[at])) / 2
      : row.similarity,
    updatedAt: row.updatedAt,
    source: "vector" as const,
  }));
}

/**
 * Fill in missing excerpts for the final result set by resolving content from
 * its source. Virtual-mount hits have no excerpt (content is NULL in the index)
 * — resolve them live via the mount resolver. Native hits already have an
 * excerpt from the column. Resolves only the final top-N to bound source reads.
 */
async function resolveExcerpts(
  userId: string,
  results: CortexSearchResponseOutput["results"],
  query: string,
  locale: CountryLanguage,
): Promise<CortexSearchResponseOutput["results"]> {
  const [{ resolveVirtualRead }, { conversationText }] = await Promise.all([
    import("../mounts/resolver"),
    import("../mounts/threads"),
  ]);

  return Promise.all(
    results.map(
      async (r): Promise<CortexSearchResponseOutput["results"][number]> => {
        if (r.excerpt.trim().length > 0 || isNativePath(r.resultPath, locale)) {
          return r;
        }
        const mountPrefix = getMountPrefix(r.resultPath, locale);
        if (mountPrefix === null) {
          return r;
        }
        const resolved = await resolveVirtualRead(
          userId,
          r.resultPath,
          mountPrefix,
          false,
          locale,
        ).catch(() => null);
        if (!resolved) {
          return r;
        }
        const said =
          mountPrefix === "/threads" ? conversationText(resolved.content) : "";
        // A chat where nothing was said yet: its title is all there is to show.
        if (!said) {
          return { ...r, excerpt: excerptOf(resolved.content) };
        }
        return {
          ...r,
          excerpt: passageOf(said, query) ?? truncateContent(said, 150),
        };
      },
    ),
  );
}

/**
 * Only results that exist, under the path the listings use. The search rows of
 * chats, uploads and generations are written once and keep the old name after
 * a rename, so one chat could be found under several paths, or under one that
 * is gone. The id in the path decides which entry is meant.
 */
async function keepExisting(
  userId: string,
  locale: CountryLanguage,
  logger: EndpointLogger,
  hits: CortexSearchResponseOutput["results"],
): Promise<CortexSearchResponseOutput["results"]> {
  const idsByRoot = new Map<LiveRoot, string[]>();
  for (const { resultPath } of hits) {
    const root = getMountPrefix(resultPath, locale);
    if (root !== null && isLiveRoot(root)) {
      const id = entryKey(resultPath).slice(0, UUID_LENGTH);
      idsByRoot.set(root, [
        ...(idsByRoot.get(root) ?? []),
        ...(isUuid(id) ? [id] : []),
      ]);
    }
  }
  if (idsByRoot.size === 0) {
    return hits;
  }
  const indexes = new Map(
    await Promise.all(
      [...idsByRoot].map(async ([root, ids]) => {
        const { entries, complete, aliases } = await indexLiveRoot(
          userId,
          root,
          ids,
        );
        const byKey = new Map(
          entries
            .filter((entry) => entry.nodeType === "file")
            .flatMap((entry): [string, string][] => [
              [entry.path.replace(/\.md$/, ""), entry.path],
              [entryKey(entry.path), entry.path],
            ]),
        );
        const titles = new Map(entries.map(({ path, title }) => [path, title]));
        return [root, { byKey, complete, aliases, titles }] as const;
      }),
    ),
  );
  const seen = new Set<string>();
  const unlisted = new Map<string, "ambiguous-alias" | "absent">();
  const existing = hits.flatMap((hit) => {
    const root = getMountPrefix(hit.resultPath, locale);
    const index =
      root !== null && isLiveRoot(root) ? indexes.get(root) : undefined;
    const pathKey = hit.resultPath.replace(/\.md$/, "");
    const resultPath = index
      ? (index.byKey.get(pathKey) ??
        index.aliases?.get(pathKey) ??
        (index.aliases
          ? undefined
          : index.byKey.get(entryKey(hit.resultPath))) ??
        // Older than the listing reads: still there, keep it as found.
        (index.complete ? null : hit.resultPath))
      : hit.resultPath;
    if (resultPath === null) {
      unlisted.set(
        hit.resultPath,
        index?.aliases?.get(pathKey) === null ? "ambiguous-alias" : "absent",
      );
      return [];
    }
    if (seen.has(resultPath)) {
      return [];
    }
    seen.add(resultPath);
    const title = index?.titles.get(resultPath);
    return [{ ...hit, resultPath, ...(title && { title }) }];
  });
  await reportUnlisted(userId, unlisted, logger);
  return existing;
}

/**
 * A search row the listing does not know. The person misses a hit, so this is
 * an error: 1,180 of 1,292 upload rows were dropped here for weeks and nobody
 * saw it. A row that left while the search ran is none: its source was deleted.
 * The row of an upload goes with the report: it holds no text, its chat writes
 * it again if the file is there, and it would take a place in every search.
 */
async function reportUnlisted(
  userId: string,
  paths: ReadonlyMap<string, "ambiguous-alias" | "absent">,
  logger: EndpointLogger,
): Promise<void> {
  if (paths.size === 0) {
    return;
  }
  const rows = await db
    .select({ path: cortexNodes.path })
    .from(cortexNodes)
    .where(
      and(
        eq(cortexNodes.userId, userId),
        eq(cortexNodes.isDeleted, false),
        inArray(cortexNodes.path, [...paths.keys()]),
      ),
    );
  // Only the kind and the count: a path holds the person's own words.
  for (const [root, dropped] of Map.groupBy(
    rows,
    (row) => row.path.split("/")[1],
  )) {
    logger.error("Cortex search dropped a hit that no listing shows", {
      root,
      dropped: dropped.length,
      ...(root === "uploads" && {
        refusalDetail: await describeUnlistedUploads(userId, dropped),
      }),
      ...(root === "skills" && {
        refusalDetail: {
          legacyDefaultCount: dropped.filter(({ path }) =>
            path.startsWith("/skills/default/"),
          ).length,
          mergedVariantCount: dropped.filter(({ path }) => path.includes("__"))
            .length,
          uuidCount: dropped.filter(({ path }) =>
            isUuid(path.split("/").at(-1)?.replace(/\.md$/, "") ?? ""),
          ).length,
          ambiguousAliasCount: dropped.filter(
            ({ path }) => paths.get(path) === "ambiguous-alias",
          ).length,
        },
      }),
    });
    if (root === "uploads") {
      await db.delete(cortexNodes).where(
        and(
          eq(cortexNodes.userId, userId),
          inArray(
            cortexNodes.path,
            dropped.map(({ path }) => path),
          ),
        ),
      );
    }
  }
}

const UUID_LENGTH = 36;

/** Separate stale index rows from a live chat's upload missing from its listing. */
async function describeUnlistedUploads(
  userId: string,
  rows: readonly { path: string }[],
): Promise<LoggerMetadata> {
  const threadIds = rows.map(({ path }) =>
    uploadKey(path)?.slice(0, UUID_LENGTH),
  );
  const validIds = [...new Set(threadIds.filter((id) => id !== undefined))];
  const counts = {
    invalidUploadPathCount: rows.length - threadIds.filter(Boolean).length,
    deletedChatCount: 0,
    otherOwnerCount: 0,
    incognitoChatCount: 0,
    missingListedUploadCount: 0,
  };
  if (validIds.length === 0) {
    return counts;
  }
  const chats = await db
    .select({
      id: chatThreads.id,
      owned: sql<boolean>`coalesce(${chatThreads.userId} = ${userId}::uuid, false)`,
      incognito: sql<boolean>`${chatThreads.rootFolderId} = ${DefaultFolderId.INCOGNITO}`,
    })
    .from(chatThreads)
    .where(inArray(chatThreads.id, validIds))
    .catch((error: Error) => ({ failure: databaseFailureDiagnostics(error) }));
  if ("failure" in chats) {
    return {
      invalidUploadPathCount: counts.invalidUploadPathCount,
      sourceLookupFailed: true,
      ...chats.failure,
    };
  }
  const byId = new Map(chats.map((chat) => [chat.id, chat]));
  for (const id of threadIds) {
    if (id === undefined) {
      continue;
    }
    const chat = byId.get(id);
    if (!chat) {
      counts.deletedChatCount += 1;
    } else if (!chat.owned) {
      counts.otherOwnerCount += 1;
    } else if (chat.incognito) {
      counts.incognitoChatCount += 1;
    } else {
      counts.missingListedUploadCount += 1;
    }
  }
  return counts;
}

/**
 * What stays the same when a chat is renamed or moved to another folder: the
 * id at the end of the name, for an upload the chat's id and the file name.
 * Folders of chats are ids too, so only an upload's folder counts. Without an
 * id, the whole path.
 */
function entryKey(path: string): string {
  if (path.startsWith("/uploads/")) {
    return uploadKey(path) ?? path;
  }
  const id = /[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.exec(
    path.replace(/\.md$/, ""),
  );
  return id ? id[0].toLowerCase() : path;
}

/** Whether template files should be included */
function shouldSearchTemplates(path: string): boolean {
  if (path === "/") {
    return true;
  }
  return path.startsWith("/memories") || path.startsWith("/documents");
}

/**
 * Chats and tasks by title and description, favorites by name, all read from
 * their own tables.
 */
async function runVirtualSearch(
  userId: string,
  query: string,
  path: string,
  limit: number,
): Promise<
  {
    path: string;
    excerpt: string;
    score: number;
    updatedAt: Date;
    source: "fts" | "vector";
  }[]
> {
  const covers = (root: string): boolean =>
    path === "/" || path === root || path.startsWith(`${root}/`);
  const [threadHits, taskHits, favorites] = await Promise.all([
    covers("/threads")
      ? import("../mounts/threads").then((m) =>
          m.searchThreads(userId, query, path, limit),
        )
      : [],
    covers("/tasks")
      ? import("../mounts/tasks").then((m) =>
          m.searchTasks(userId, query, limit),
        )
      : [],
    covers("/favorites")
      ? indexLiveRoot(userId, "/favorites").then((index) => index.entries)
      : [],
  ]);
  const needle = query.toLowerCase();
  return [
    ...threadHits,
    ...taskHits,
    ...favorites
      .filter((entry) => entry.name.toLowerCase().includes(needle))
      .map((entry) => ({
        path: entry.path,
        excerpt: "",
        updatedAt: entry.updatedAt,
      })),
  ].map((hit) => ({ ...hit, score: 0.6, source: "fts" as const }));
}

/**
 * Search template files (memories + documents) - not in cortexNodes.
 */
async function runTemplateSearch(
  userId: string,
  query: string,
  path: string,
  locale: CountryLanguage,
  limit: number,
): Promise<
  {
    path: string;
    excerpt: string;
    score: number;
    updatedAt: Date;
    source: "fts" | "vector";
  }[]
> {
  const lq = query.toLowerCase();
  // Only templates that still stand for the file: one the user wrote, moved
  // or deleted is found (or not) by its own row.
  const templates = (
    await Promise.all(
      (path === "/" ? ["/memories", "/documents"] : [path]).map((root) =>
        getVirtualTemplateEntries(userId, locale, root),
      ),
    )
  ).flat();
  const now = new Date();
  const results: {
    path: string;
    excerpt: string;
    score: number;
    updatedAt: Date;
    source: "fts" | "vector";
  }[] = [];

  for (const tpl of templates) {
    if (tpl.content === null) {
      continue;
    }
    const text = `${tpl.path} ${tpl.content}`.toLowerCase();
    if (text.includes(lq)) {
      // Find excerpt around match
      const idx = text.indexOf(lq);
      const start = Math.max(0, idx - 60);
      const raw = tpl.content.slice(start, start + 150);
      results.push({
        path: tpl.path,
        excerpt: raw.replaceAll(/\s+/g, " ").trim(),
        score: 0.5,
        updatedAt: now,
        source: "fts",
      });
    }
  }

  return results.slice(0, limit);
}

/**
 * Merge FTS, vector, virtual, and template results with weighted scoring.
 * Deduplicates by path, combines scores from both sources.
 */
function mergeResults(
  ftsResults: {
    path: string;
    excerpt: string;
    score: number;
    updatedAt: Date;
    source: "fts" | "vector";
  }[],
  vectorResults: {
    path: string;
    excerpt: string;
    score: number;
    updatedAt: Date;
    source: "fts" | "vector";
  }[],
  virtualResults: {
    path: string;
    excerpt: string;
    score: number;
    updatedAt: Date;
    source: "fts" | "vector";
  }[],
  templateResults: {
    path: string;
    excerpt: string;
    score: number;
    updatedAt: Date;
    source: "fts" | "vector";
  }[],
): CortexSearchResponseOutput["results"] {
  const resultMap = new Map<
    string,
    { ftsScore: number; vectorScore: number; excerpt: string; updatedAt: Date }
  >();

  // Add FTS results
  for (const r of ftsResults) {
    resultMap.set(r.path, {
      ftsScore: r.score,
      vectorScore: 0,
      excerpt: r.excerpt,
      updatedAt: r.updatedAt,
    });
  }

  // Merge vector results
  for (const r of vectorResults) {
    const existing = resultMap.get(r.path);
    if (existing) {
      existing.vectorScore = r.score;
      // Prefer FTS excerpt (has highlighted keywords)
    } else {
      resultMap.set(r.path, {
        ftsScore: 0,
        vectorScore: r.score,
        excerpt: r.excerpt,
        updatedAt: r.updatedAt,
      });
    }
  }

  const closest = Math.max(0, ...vectorResults.map(({ score }) => score));

  // Compute combined scores and sort DB results
  const combined: CortexSearchResponseOutput["results"] = [
    ...resultMap.entries(),
  ]
    .map(([resultPath, data]) => ({
      resultPath,
      excerpt: data.excerpt,
      score: data.ftsScore * FTS_WEIGHT + data.vectorScore * VECTOR_WEIGHT,
      match:
        data.ftsScore > 0
          ? ("words" as const)
          : data.vectorScore >= Math.max(MEANING_FROM, closest - MEANING_WITHIN)
            ? ("meaning" as const)
            : ("distant" as const),
      updatedAt: data.updatedAt,
    }))
    // Rounded first, close hits would stand in any order.
    .toSorted((a, b) => b.score - a.score)
    .map((hit) => ({ ...hit, score: Math.round(hit.score * 100) / 100 }));

  // Append virtual and template results (dedup against DB results)
  const seen = new Set(combined.map((r) => r.resultPath));
  for (const r of [...virtualResults, ...templateResults]) {
    if (seen.has(r.path)) {
      continue;
    }
    seen.add(r.path);
    combined.push({
      resultPath: r.path,
      excerpt: r.excerpt,
      score: r.score,
      match: "words",
      updatedAt: r.updatedAt,
    });
  }

  return combined;
}
