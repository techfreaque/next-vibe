import "server-only";

import { createHash, randomUUID } from "node:crypto";

import { and, asc, desc, eq, inArray, like, type SQL, sql } from "drizzle-orm";
import { fileDisposition } from "next-vibe/agent/chat/storage/download-name";
import { cortexNodes } from "next-vibe/agent/cortex/db";
import { CortexNodeType } from "next-vibe/agent/cortex/enum";
import { CortexRevisionOperation } from "next-vibe/agent/cortex/revisions/enum";
import { commitCortex, cortexCaller } from "next-vibe/agent/cortex/store/store";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  createFileResponse,
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type FileResponse,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";

import { chatFolders } from "../../../../../db";
import {
  canManageFolder,
  canViewFolder,
} from "../../../../../permissions/permissions";
import { projectCanonEntries } from "../canon/db";
import { CanonKind } from "../canon/enum";
import { canonKey } from "../canon/model";
import { KNOWLEDGE_ROOT, supportsFolderProjects } from "../project-roots";
import {
  STORY_IMPORT_BATCH_SIZE,
  STORY_IMPORT_ESTIMATED_CREDITS,
  STORY_IMPORT_PAGE_SIZE,
} from "./constants";
import { projectStoryImports, projectStoryPassages } from "./db";
import type {
  StoryImportGet,
  StoryImportPatch,
  StoryImportPost,
} from "./definition";
import { scopedTranslation } from "./i18n";
import type { StoryImport, StoryImportList, StorySuggestion } from "./model";
import {
  decodeStoryBytes,
  nextStoryPassages,
  parseStory,
  validStoryFilename,
} from "./parser";
import type { ImportContext, ImportTransaction } from "./types";

export class ProjectStoryImportRepository {
  private static problem(
    locale: CountryLanguage,
    key:
      | "missing"
      | "denied"
      | "invalid"
      | "invalidName"
      | "changed"
      | "failed",
  ): ErrorResponseType {
    const { t } = scopedTranslation.scopedT(locale);
    const types = {
      missing: ErrorResponseTypes.NOT_FOUND,
      denied: ErrorResponseTypes.FORBIDDEN,
      invalid: ErrorResponseTypes.VALIDATION_ERROR,
      invalidName: ErrorResponseTypes.VALIDATION_ERROR,
      changed: ErrorResponseTypes.CONFLICT,
      failed: ErrorResponseTypes.INTERNAL_ERROR,
    };
    return fail({ message: t(`errors.${key}`), errorType: types[key] });
  }

  private static async withProject<T>(
    { subFolderId }: { subFolderId: string },
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
    mode: "read" | "write" | "create",
    run: (context: ImportContext) => Promise<T>,
  ): Promise<T | ErrorResponseType> {
    try {
      const [authorized] = await db
        .select()
        .from(chatFolders)
        .where(eq(chatFolders.id, subFolderId));
      if (
        user.isPublic ||
        !authorized?.userId ||
        !supportsFolderProjects(authorized.rootFolderId) ||
        !(await canViewFolder(user, authorized, logger, locale))
      ) {
        return this.problem(locale, "missing");
      }
      const canManage = await canManageFolder(user, authorized, logger, locale);
      if (mode !== "read" && !canManage) {
        return this.problem(locale, "denied");
      }
      const directory = `${KNOWLEDGE_ROOT}/${subFolderId}`;
      const ownerId = authorized.userId;
      return await db.transaction(
        async (tx) => {
          const query = tx
            .select()
            .from(chatFolders)
            .where(eq(chatFolders.id, subFolderId));
          const [current] =
            mode === "read" ? await query : await query.for("no key update");
          if (
            !current ||
            current.userId !== ownerId ||
            current.parentId !== authorized.parentId ||
            current.rootFolderId !== authorized.rootFolderId ||
            JSON.stringify(current.rolesView) !==
              JSON.stringify(authorized.rolesView) ||
            JSON.stringify(current.rolesManage) !==
              JSON.stringify(authorized.rolesManage)
          ) {
            return this.problem(locale, "missing");
          }
          return await run({
            tx,
            folderId: subFolderId,
            ownerId,
            directory,
            canManage,
          });
        },
        mode === "read"
          ? { isolationLevel: "repeatable read", accessMode: "read only" }
          : undefined,
      );
    } catch (error) {
      logger.error("Project story import operation failed", parseError(error), {
        folderId: subFolderId,
      });
      return this.problem(locale, "failed");
    }
  }

  private static liveSource({
    folderId,
    ownerId,
    directory,
  }: ImportContext): SQL | undefined {
    return and(
      eq(projectStoryImports.folderId, folderId),
      eq(cortexNodes.userId, ownerId),
      eq(cortexNodes.nodeType, CortexNodeType.FILE),
      eq(cortexNodes.isDeleted, false),
      like(cortexNodes.path, `${directory}/%`),
      // A regular Cortex edit or move must never surface stale derived text.
      sql`encode(sha256(convert_to(${cortexNodes.content}, 'UTF8')), 'hex') = ${projectStoryImports.digest}`,
    );
  }

  private static formatImport(
    row: typeof projectStoryImports.$inferSelect,
    path: string,
  ): StoryImport {
    return {
      fileId: row.fileId,
      name: row.name,
      path,
      total: row.total,
      indexed: row.indexed,
      estimatedCredits: STORY_IMPORT_ESTIMATED_CREDITS,
    };
  }

  static async create(
    data: StoryImportPost,
    pathParams: { subFolderId: string },
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
    toolExecutionContext: ToolExecutionContext,
    platform: Platform,
  ): Promise<ResponseType<{ file: StoryImport; duplicate: boolean }>> {
    const { name, attachment } = data;
    const bytes = Buffer.from(attachment, "base64");
    const text = decodeStoryBytes(bytes);
    // Apart, so the sender and the log learn which of the two to correct.
    if (!validStoryFilename(name)) {
      return this.problem(locale, "invalidName");
    }
    if (text === null || bytes.toString("base64") !== attachment) {
      return this.problem(locale, "invalid");
    }
    const digest = createHash("sha256").update(bytes).digest("hex");
    return await this.withProject(
      pathParams,
      user,
      logger,
      locale,
      "create",
      async (context) => {
        const { tx, folderId, ownerId, directory } = context;
        const [duplicate] = await tx
          .select({ file: projectStoryImports, path: cortexNodes.path })
          .from(projectStoryImports)
          .innerJoin(
            cortexNodes,
            eq(cortexNodes.id, projectStoryImports.fileId),
          )
          .where(
            and(
              this.liveSource(context),
              eq(projectStoryImports.digest, digest),
            ),
          );
        if (duplicate) {
          return success({
            file: this.formatImport(duplicate.file, duplicate.path),
            duplicate: true,
          });
        }
        const parsed = parseStory(text, !/\.txt$/iu.test(name));
        if (parsed.passages.length === 0) {
          return this.problem(locale, "invalid");
        }
        // A re-import after an ordinary Cortex edit/soft deletion replaces only
        // index metadata for the stale version, never the existing node.
        await tx
          .delete(projectStoryImports)
          .where(
            and(
              eq(projectStoryImports.folderId, folderId),
              eq(projectStoryImports.digest, digest),
            ),
          );
        const caller = await cortexCaller({
          userId: ownerId,
          user,
          locale,
          toolExecutionContext,
          platform,
        });
        // Keep both originals when a new story has a name already in use.
        const source = await commitCortex(
          caller,
          async (store) => {
            const add = (path: string): ReturnType<typeof store.put> =>
              store.put(path, CortexRevisionOperation.CREATE, (existing) =>
                existing
                  ? this.problem(locale, "changed")
                  : success({ content: text, frontmatter: {} }),
              );
            const path = `${directory}/${name}`;
            const [taken] = await tx
              .select({ id: cortexNodes.id })
              .from(cortexNodes)
              .where(
                and(
                  eq(cortexNodes.userId, ownerId),
                  eq(cortexNodes.path, path),
                ),
              );
            return await add(
              taken ? `${directory}/${randomUUID()}-${name}` : path,
            );
          },
          tx,
        );
        if (!source.success) {
          return source;
        }
        const [file] = await tx
          .insert(projectStoryImports)
          .values({
            fileId: source.data.id,
            folderId,
            name,
            digest,
            total: parsed.passages.length,
          })
          .returning();
        if (!file) {
          tx.rollback();
          return this.problem(locale, "failed");
        }
        return success({
          file: this.formatImport(
            await this.persistBatch(tx, file, parsed, 0),
            source.data.path,
          ),
          duplicate: false,
        });
      },
    );
  }

  static async advance(
    data: StoryImportPatch,
    pathParams: { subFolderId: string },
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<{ file: StoryImport }>> {
    return await this.withProject(
      pathParams,
      user,
      logger,
      locale,
      "write",
      async (context) => {
        const { tx } = context;
        const [record] = await tx
          .select({
            file: projectStoryImports,
            path: cortexNodes.path,
            encoded: this.sourceBytes(),
          })
          .from(projectStoryImports)
          .innerJoin(
            cortexNodes,
            eq(cortexNodes.id, projectStoryImports.fileId),
          )
          .where(
            and(
              this.liveSource(context),
              eq(projectStoryImports.fileId, data.fileId),
            ),
          )
          .for("no key update", { of: cortexNodes });
        if (!record?.encoded) {
          return this.problem(locale, "missing");
        }
        const { file, path } = record;
        if (file.indexed === file.total || file.indexed !== data.indexed) {
          return success({ file: this.formatImport(file, path) });
        }
        const text = decodeStoryBytes(Buffer.from(record.encoded, "base64"));
        if (text === null) {
          return this.problem(locale, "changed");
        }
        const parsed = parseStory(text, !/\.txt$/iu.test(file.name));
        if (parsed.passages.length !== file.total) {
          return this.problem(locale, "changed");
        }
        const updated = await this.persistBatch(tx, file, parsed, data.indexed);
        return success({ file: this.formatImport(updated, path) });
      },
    );
  }

  private static async persistBatch(
    tx: ImportTransaction,
    file: typeof projectStoryImports.$inferSelect,
    { passages, annotations }: ReturnType<typeof parseStory>,
    expected: number,
  ): Promise<typeof projectStoryImports.$inferSelect> {
    const batch = nextStoryPassages(
      passages,
      file.indexed,
      expected,
      STORY_IMPORT_BATCH_SIZE,
    );
    await tx.insert(projectStoryPassages).values(
      batch.map((passage) => ({
        ...passage,
        fileId: file.fileId,
        annotations: annotations.filter(
          ({ line }) => line >= passage.startLine && line <= passage.endLine,
        ),
      })),
    );
    const indexed = file.indexed + batch.length;
    await tx
      .update(projectStoryImports)
      .set({ indexed })
      .where(eq(projectStoryImports.fileId, file.fileId));
    return { ...file, indexed };
  }

  static async read(
    data: StoryImportGet,
    pathParams: { subFolderId: string },
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<StoryImportList> | FileResponse> {
    return await this.withProject(
      pathParams,
      user,
      logger,
      locale,
      "read",
      async (context) => {
        if (data.download) {
          return await this.download(context, data.fileId, locale);
        }
        const { tx, canManage } = context;
        const sourceFilter = and(
          this.liveSource(context),
          data.fileId ? eq(projectStoryImports.fileId, data.fileId) : undefined,
        );
        const rows = await tx
          .select({ file: projectStoryImports, path: cortexNodes.path })
          .from(projectStoryImports)
          .innerJoin(
            cortexNodes,
            eq(cortexNodes.id, projectStoryImports.fileId),
          )
          .where(sourceFilter)
          .orderBy(
            desc(projectStoryImports.createdAt),
            asc(projectStoryImports.fileId),
          )
          .limit(STORY_IMPORT_PAGE_SIZE + 1)
          .offset(
            data.fileId || data.query
              ? 0
              : (data.page - 1) * STORY_IMPORT_PAGE_SIZE,
          );
        if (data.fileId && rows.length === 0) {
          return this.problem(locale, "missing");
        }
        const matches =
          data.fileId || data.query
            ? await this.findPassages(tx, data, sourceFilter)
            : [];
        const visible = matches.slice(0, STORY_IMPORT_PAGE_SIZE);
        const suggestions = data.fileId
          ? await this.suggestions(context, visible)
          : [];
        const itemCount =
          data.fileId || data.query ? matches.length : rows.length;
        return success({
          canManage,
          files: rows
            .slice(0, STORY_IMPORT_PAGE_SIZE)
            .map(({ file, path }) => this.formatImport(file, path)),
          nextPage: itemCount > STORY_IMPORT_PAGE_SIZE ? data.page + 1 : null,
          passages: visible.map(({ passage, path }) => ({
            fileId: passage.fileId,
            path,
            ordinal: passage.ordinal,
            section: passage.section,
            startLine: passage.startLine,
            endLine: passage.endLine,
            text: passage.text,
          })),
          suggestions,
        });
      },
    );
  }

  private static async findPassages(
    tx: ImportTransaction,
    data: StoryImportGet,
    sourceFilter: ReturnType<typeof and>,
  ): Promise<
    { passage: typeof projectStoryPassages.$inferSelect; path: string }[]
  > {
    const indexText = sql`to_tsvector('simple', coalesce(${projectStoryPassages.section}, '') || ' ' || ${projectStoryPassages.text})`;
    const terms = sql`websearch_to_tsquery('simple', ${data.query ?? ""})`;
    return await tx
      .select({ passage: projectStoryPassages, path: cortexNodes.path })
      .from(projectStoryPassages)
      .innerJoin(
        projectStoryImports,
        eq(projectStoryImports.fileId, projectStoryPassages.fileId),
      )
      .innerJoin(cortexNodes, eq(cortexNodes.id, projectStoryImports.fileId))
      .where(
        and(
          sourceFilter,
          data.query ? sql`${indexText} @@ ${terms}` : undefined,
        ),
      )
      .orderBy(
        ...(data.query ? [desc(sql`ts_rank(${indexText}, ${terms})`)] : []),
        asc(projectStoryPassages.fileId),
        asc(projectStoryPassages.ordinal),
      )
      .limit(STORY_IMPORT_PAGE_SIZE + 1)
      .offset((data.page - 1) * STORY_IMPORT_PAGE_SIZE);
  }

  private static async suggestions(
    { tx, folderId }: ImportContext,
    matches: Awaited<
      ReturnType<typeof ProjectStoryImportRepository.findPassages>
    >,
  ): Promise<StorySuggestion[]> {
    const kinds = {
      character: CanonKind.CHARACTER,
      relationship: CanonKind.RELATIONSHIP,
      worldbuilding: CanonKind.WORLD,
      timeline: CanonKind.TIMELINE,
    };
    const candidates = matches.flatMap(({ passage, path }) =>
      passage.annotations.map(({ kind, key, value, line, excerpt }) => ({
        kind: kinds[kind],
        key,
        after: value,
        source: {
          fileId: passage.fileId,
          path,
          ordinal: passage.ordinal,
          section: passage.section,
          startLine: line,
          endLine: line,
          text: excerpt,
        },
      })),
    );
    if (candidates.length === 0) {
      return [];
    }
    const keys = [...new Set(candidates.map(({ key }) => key))];
    const current = await tx
      .select()
      .from(projectCanonEntries)
      .where(
        and(
          eq(projectCanonEntries.folderId, folderId),
          inArray(projectCanonEntries.key, keys),
        ),
      );
    const entries = new Map(current.map((entry) => [canonKey(entry), entry]));
    return candidates.flatMap((candidate) => {
      const entry = entries.get(canonKey(candidate));
      return entry?.value === candidate.after
        ? []
        : [
            {
              ...candidate,
              before: entry?.value ?? null,
              revision: entry?.revision ?? null,
            },
          ];
    });
  }

  private static sourceBytes(): SQL<string | null> {
    // Select bytes encoded as ASCII because some database clients strip the
    // leading UTF-8 BOM while decoding a PostgreSQL text result.
    return sql<
      string | null
    >`encode(convert_to(${cortexNodes.content}, 'UTF8'), 'base64')`;
  }

  private static async download(
    context: ImportContext,
    fileId: string | undefined,
    locale: CountryLanguage,
  ): Promise<ErrorResponseType | FileResponse> {
    if (!fileId) {
      return this.problem(locale, "invalid");
    }
    const [row] = await context.tx
      .select({ encoded: this.sourceBytes(), name: projectStoryImports.name })
      .from(projectStoryImports)
      .innerJoin(cortexNodes, eq(cortexNodes.id, projectStoryImports.fileId))
      .where(
        and(this.liveSource(context), eq(projectStoryImports.fileId, fileId)),
      );
    if (!row?.encoded) {
      return this.problem(locale, "missing");
    }
    const bytes = Buffer.from(row.encoded, "base64");
    return createFileResponse(bytes, "text/plain; charset=utf-8", {
      "Content-Disposition": fileDisposition("attachment", row.name),
      "Content-Length": String(bytes.length),
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    });
  }
}
