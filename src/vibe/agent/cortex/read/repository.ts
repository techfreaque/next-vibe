import "server-only";

import { coreEnv } from "next-vibe/core/env";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import {
  createFileResponse,
  createStreamingResponse,
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  fileResponseSecurityHeaders,
  type HandlerResponse,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
/**
 * Cortex Read Repository
 * Reads files from both the document workspace and virtual mounts
 */
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  markHttpRefusalReported,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";

import { fileDisposition } from "../../chat/storage/download-name";
import { selectMatchingSections } from "../../tools/fetch-url-content/content-preview";
import {
  cortexDocumentFilename,
  cortexDocumentMimeType,
  cortexDownloadUrl,
  cortexReadUrlPath,
} from "../_shared/document-download";
import { linkedFileId } from "../_shared/file-link";
import {
  filesLinkingTo,
  linkedFilePath,
  linkToFile,
  resolveFileLinks,
} from "../_shared/file-links";
import { listNearbyFilePaths } from "../_shared/nearby-file-paths";
import { describePin } from "../_shared/pinned-rules";
import {
  cortexCoverage,
  readPageForModel,
  recordCortexRead,
} from "../_shared/read-ledger";
import { cortexViewerPath, cortexViewerRoots } from "../_shared/viewer-link";
import {
  linkedWorkspaceFile,
  loadWorkspaceFileBytes,
  loadWorkspaceStoredText,
  readStoredMediaPreview,
  readWorkspaceMediaPreview,
  streamWorkspaceStoredFile,
  workspaceBinaryPointer,
} from "../_shared/workspace-files";
import { CORTEX_LIST_ALIAS } from "../constants";
import { CortexNodeType } from "../enum";
import {
  basename,
  DOCUMENTS_PREFIX,
  findFilesByName,
  getMountPrefix,
  getNode,
  getPathValidationError,
  getRemovedTemplatePaths,
  getVirtualTemplateEntries,
  isVirtualWritable,
  isWritablePath,
  listChildren,
  MEMORIES_PREFIX,
  normalizePath,
  normalizeToCanonicalPath,
  parentPath,
} from "../repository";
import { lastChanges } from "../revert/revisions";
import { isPerson } from "../store/store";
import { listFolder } from "../store/workspace-index";
import type { CortexReadResponseOutput } from "./definition";
import { downloadFolder } from "./folder-archive";
import type { CortexReadT } from "./i18n";
import { type ReadLineRange, readLineRange } from "./line-range";
import {
  buildMissingDownloadPage,
  isDirectDownloadNavigation,
} from "./missing-download-page";

/** Which part of a file a read asks for. */
type ReadSelection = ReadLineRange & {
  /** Only the sections of those lines that match. */
  query?: string;
};

export class CortexReadRepository {
  private static notFound(
    message: TranslatedKeyType,
    reason:
      | "removed-template"
      | "resolved-file-missing"
      | "no-filename-match"
      | "candidate-paths"
      | "virtual-target-missing"
      | "directory",
    candidateCount?: number,
    listToolCallable?: boolean,
    workspaceLink?: "matches" | "differs" | "absent",
    suggestedFileCount?: number,
  ): ErrorResponseType {
    return withRouteFailureSource(
      fail({ message, errorType: ErrorResponseTypes.NOT_FOUND }),
      "handler-result",
      "cortex-read-target-not-found",
      {
        reason,
        ...(candidateCount !== undefined && { candidateCount }),
        ...(listToolCallable !== undefined && { listToolCallable }),
        ...(workspaceLink && { workspaceLink }),
        ...(suggestedFileCount !== undefined && { suggestedFileCount }),
      },
    );
  }

  /**
   * GET handler: the read result with its stable `downloadUrl`, or with
   * `download: true` the whole file itself (owner-only like every read).
   */
  /**
   * Whether an error text may point at cortex-list: a run whose tool list
   * leaves it out (prod 4lqjeENzXa8CyxNb: thea cron, 8 tools) got "list it
   * with cortex-list" and then a refusal. No tool context = a direct caller
   * (web, CLI, MCP, fetch-url) that can list.
   */
  private static async listToolCallable(params: {
    toolExecutionContext: ToolExecutionContext | undefined;
    user: JwtPrivatePayloadType;
    logger: EndpointLogger;
  }): Promise<boolean> {
    if (!params.toolExecutionContext) {
      return true;
    }
    const { ExecuteToolGuards } =
      await import("next-vibe/execute-tool/repository/guards");
    return ExecuteToolGuards.isToolCallable({
      toolName: CORTEX_LIST_ALIAS,
      toolExecutionContext: params.toolExecutionContext,
      user: params.user,
      logger: params.logger,
    });
  }

  static async readOrDownload({
    download,
    startLine,
    startByte,
    maxLines: maxLinesInput,
    endLine,
    query,
    locale,
    request,
    platform,
    ...params
  }: {
    userId: string;
    /**
     * Inclusive last line, as cortex-edit takes a range; maxLines wins when
     * both come (prod 2026-12-19: glm-5.3 and deepseek-1214 sent cortex-read
     * { path, startLine, endLine }).
     */
    endLine?: number;
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    path: string;
    download?: boolean;
    /** The incoming HTTP request, when there is one (not for AI/MCP/CLI). */
    request?: Request;
    /** The caller's tool context: error hints name only tools it may call. */
    toolExecutionContext?: ToolExecutionContext;
    /** Where the call came from. */
    platform?: Platform;
    logger: EndpointLogger;
    t: CortexReadT;
  } & ReadSelection): Promise<HandlerResponse<CortexReadResponseOutput>> {
    const firstLine = startLine ?? 1;
    if (
      maxLinesInput === undefined &&
      endLine !== undefined &&
      endLine < firstLine
    ) {
      return fail({
        message: params.t("get.errors.endBeforeStart", {
          endLine,
          startLine: firstLine,
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const maxLines =
      maxLinesInput ??
      (endLine === undefined ? undefined : endLine - firstLine + 1);
    const referrer = URL.parse(request?.headers.get("referer") ?? "");
    const workspaceReferrer =
      referrer?.origin === URL.parse(request?.url ?? "")?.origin &&
      referrer?.pathname.replace(/\/$/u, "") === `/${locale}/cortex`
        ? referrer
        : undefined;
    const linkedPath = workspaceReferrer?.searchParams.get("path");
    if (download && request) {
      const archive = await downloadFolder({
        user: params.user,
        path: CortexReadRepository.normalizeReadPath(params.path, locale),
        locale,
        logger: params.logger,
        t: params.t,
      });
      if (archive) {
        return createStreamingResponse(archive);
      }
    }
    const result = await CortexReadRepository.readFile({
      ...params,
      locale,
      platform,
      // A download is always the whole file.
      startLine: download ? undefined : startLine,
      startByte: download ? undefined : startByte,
      maxLines: download ? undefined : maxLines,
      query: download ? undefined : query,
      maxBytes: download ? Number.POSITIVE_INFINITY : undefined,
      includeMediaPreview: !download,
      workspaceLink: workspaceReferrer
        ? !linkedPath
          ? "absent"
          : cortexViewerPath(linkedPath, cortexViewerRoots(locale)) ===
              params.path
            ? "matches"
            : "differs"
        : undefined,
    });
    if (!result.success) {
      if (
        download &&
        request &&
        result.errorType.errorKey === ErrorResponseTypes.NOT_FOUND.errorKey &&
        isDirectDownloadNavigation(request)
      ) {
        const page = await CortexReadRepository.missingDownloadPage({
          userId: params.userId,
          path: params.path,
          locale,
          logger: params.logger,
          t: params.t,
        });
        if (page) {
          return page;
        }
      }
      return result;
    }
    const { responsePath, content } = result.data;
    if (download) {
      // A file stored behind a pointer node (run_code output, a saved
      // download) downloads as the file itself, not as its note.
      const stored = isWritablePath(responsePath, locale)
        ? await getNode(params.userId, responsePath)
        : null;
      // An embed of a link asks for the file it shows, a path for the note.
      const node =
        stored && linkedFileId(params.path)
          ? linkedWorkspaceFile(stored)
          : stored;
      const pointer = node && workspaceBinaryPointer(node);
      if (node && pointer) {
        const reader = {
          user: params.user,
          locale,
          node,
          logger: params.logger,
        };
        const headers = {
          "Content-Disposition": fileDisposition(
            "attachment",
            cortexDocumentFilename(node.path),
          ),
          "Cache-Control": "private, no-store",
        };
        if (request) {
          const file = await streamWorkspaceStoredFile(pointer, reader);
          if (!file) {
            return CortexReadRepository.notFound(
              params.t("get.errors.notFound.title"),
              "resolved-file-missing",
            );
          }
          return createStreamingResponse(
            new Response(file.body, {
              headers: {
                ...fileResponseSecurityHeaders(file.mimeType),
                ...headers,
                "Content-Type": file.mimeType,
                "Content-Length": String(file.length),
              },
            }),
          );
        }
        const file = await loadWorkspaceFileBytes(reader);
        if (!file) {
          return CortexReadRepository.notFound(
            params.t("get.errors.notFound.title"),
            "resolved-file-missing",
          );
        }
        return createFileResponse(file.bytes, file.mimeType, {
          ...fileResponseSecurityHeaders(file.mimeType),
          ...headers,
          "Content-Length": String(file.bytes.length),
        });
      }
      const contentType = cortexDocumentMimeType(responsePath);
      const body = Buffer.from(content, "utf8");
      return createFileResponse(body, contentType, {
        ...fileResponseSecurityHeaders(contentType),
        "Content-Disposition": fileDisposition(
          "attachment",
          cortexDocumentFilename(responsePath),
        ),
        "Content-Length": String(body.length),
        "Cache-Control": "private, no-store",
      });
    }
    recordCortexRead(params.toolExecutionContext, startByte, result.data);
    const coverage = await cortexCoverage({
      context: params.toolExecutionContext,
      user: params.user,
      folder: getMountPrefix(responsePath, locale) ?? "/",
      locale,
      logger: params.logger,
      nameUnread: false,
    });
    const lastChange = isPerson(params.toolExecutionContext, platform)
      ? (await lastChanges(params.userId, [responsePath])).get(responsePath)
      : undefined;
    return success({
      ...result.data,
      ...(coverage && { coverage }),
      ...(lastChange && { lastChange }),
      downloadUrl: cortexDownloadUrl(
        coreEnv.NEXT_PUBLIC_APP_URL,
        locale,
        responsePath,
      ),
    });
  }

  /**
   * The owner opened a download link by hand (pasted, edited, bookmarked)
   * for a workspace file that does not exist. The browser shows this answer
   * as the page: name the missing path and list the folder's real files as
   * download links instead of a raw JSON 404. Virtual mounts keep the JSON
   * refusal (their paths are ours to keep stable).
   */
  private static async missingDownloadPage({
    userId,
    path: rawPath,
    locale,
    logger,
    t,
  }: {
    userId: string;
    path: string;
    locale: CountryLanguage;
    logger: EndpointLogger;
    t: CortexReadT;
  }): Promise<HandlerResponse<CortexReadResponseOutput> | null> {
    const path = normalizeToCanonicalPath(normalizePath(rawPath), locale);
    if (!isWritablePath(path, locale)) {
      return null;
    }
    const folder = parentPath(path);
    const filePaths = (await listChildren(userId, folder))
      .filter((node) => node.nodeType === CortexNodeType.FILE)
      .map((node) => node.path);
    logger.info(OperationalOutcome.CORTEX_MISSING_DOWNLOAD_NAVIGATED, {
      endpoint: "cortex-read",
      listedFiles: filePaths.length,
    });
    return createStreamingResponse(
      buildMissingDownloadPage({ locale, path, folder, filePaths, t }),
    );
  }

  static normalizeReadPath(rawPath: string, locale: CountryLanguage): string {
    const filePath = cortexReadUrlPath(rawPath, coreEnv.NEXT_PUBLIC_APP_URL);
    return normalizeToCanonicalPath(normalizePath(filePath ?? rawPath), locale);
  }

  private static preview(
    content: string,
    range: ReadSelection,
    fileProbe: boolean,
    toolExecutionContext: ToolExecutionContext | undefined,
    t: CortexReadT,
  ): ReturnType<typeof readPageForModel> & { note?: string } {
    if (fileProbe) {
      return { content: "", truncated: content.length > 0, totalLines: 0 };
    }
    const { query } = range;
    if (query) {
      const wanted = readLineRange(content, {
        ...range,
        maxBytes: Number.POSITIVE_INFINITY,
      });
      const matched = selectMatchingSections(wanted.content, query);
      if (matched) {
        // No page: the read ledger must not count these sections as read.
        return {
          content: matched.content,
          truncated: matched.truncated || wanted.truncated,
          totalLines: wanted.totalLines,
          note: t("get.query.matched", { query }),
        };
      }
    }
    const page = readPageForModel(
      content,
      range,
      toolExecutionContext?.cortexLedger,
    );
    return query ? { ...page, note: t("get.query.noMatch", { query }) } : page;
  }

  static async readFile({
    userId,
    user,
    locale,
    path: rawPath,
    startLine,
    startByte,
    maxLines,
    maxBytes,
    query,
    logger,
    t,
    resolveByName = true,
    fileProbe = false,
    includeMediaPreview = false,
    toolExecutionContext,
    platform,
    workspaceLink,
  }: {
    userId: string;
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    path: string;
    logger: EndpointLogger;
    t: CortexReadT;
    /** The caller's tool context: error hints name only tools it may call. */
    toolExecutionContext?: ToolExecutionContext;
    /** Look a missing path up by its filename (off for the resolved retry). */
    resolveByName?: boolean;
    /** Resolve a file without rendering a directory listing or line preview. */
    fileProbe?: boolean;
    includeMediaPreview?: boolean;
    platform?: Platform;
    workspaceLink?: "matches" | "differs" | "absent";
  } & ReadSelection): Promise<ResponseType<CortexReadResponseOutput>> {
    // A link names a file by its id, wherever it is today.
    const path = CortexReadRepository.normalizeReadPath(
      await linkedFilePath(userId, rawPath),
      locale,
    );
    const range = { startLine, startByte, maxLines, maxBytes, query };

    const pathError = getPathValidationError(path);
    if (pathError !== null) {
      logger.warn("Cortex read rejected invalid file path", {
        endpoint: "cortex-read",
        pathError,
        occurrenceEvidence: {
          pathError,
          platform: platform ?? null,
          workspaceLink: workspaceLink ?? null,
          hasMalformedPercentEscape:
            pathError === "sql-like-wildcard"
              ? /%(?![\da-f]{2})/i.test(path)
              : null,
        },
      });
      return fail({
        message:
          pathError === "sql-like-wildcard"
            ? (await CortexReadRepository.listToolCallable({
                toolExecutionContext,
                user,
                logger,
              }))
              ? t("get.errors.pathEncoding")
              : t("get.errors.pathEncodingNoList")
            : t("get.errors.validation.title"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    const mountPrefix = getMountPrefix(path, locale);

    // Virtual mount reads - delegate to mount resolvers
    if (mountPrefix && !isWritablePath(path, locale)) {
      const isAdmin =
        !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
      return CortexReadRepository.readVirtualMount(
        user,
        path,
        mountPrefix,
        range,
        logger,
        t,
        isAdmin,
        locale,
        fileProbe,
        includeMediaPreview,
        toolExecutionContext,
      );
    }

    // Document workspace read
    const node = await getNode(userId, path);
    if (!node) {
      // Fallback: check virtual templates. Path is already canonical (/memories/..., /documents/...).
      // A tombstone at a template path means the user deleted or moved it.
      const removed = await getRemovedTemplatePaths(userId);
      if (removed.has(path)) {
        return CortexReadRepository.notFound(
          t("get.errors.notFound.title"),
          "removed-template",
        );
      }
      const template = (
        await getVirtualTemplateEntries(userId, locale, path)
      ).find((entry) => entry.path === path && entry.content !== null);
      if (template) {
        const content = template.content ?? "";
        return success({
          responsePath: path,
          ...CortexReadRepository.preview(
            content,
            range,
            fileProbe,
            toolExecutionContext,
            t,
          ),
          size: Buffer.byteLength(content, "utf8"),
          readonly: false,
          nodeType: "file",
          updatedAt: new Date(),
        });
      }
      if (
        resolveByName &&
        (!fileProbe || parentPath(path) === (mountPrefix ?? "/"))
      ) {
        return CortexReadRepository.readByFileName({
          userId,
          user,
          locale,
          path,
          mountPrefix,
          startLine,
          startByte,
          maxLines,
          maxBytes,
          query,
          fileProbe,
          includeMediaPreview,
          toolExecutionContext,
          logger,
          t,
          workspaceLink,
        });
      }
      return CortexReadRepository.notFound(
        t("get.errors.notFound.title"),
        "resolved-file-missing",
      );
    }

    if (node.nodeType === CortexNodeType.DIR) {
      if (fileProbe) {
        return CortexReadRepository.notFound(
          t("get.errors.notFound.title"),
          "directory",
        );
      }
      // A folder has no content to read. The answer says so and names the
      // tool that lists it (prod 2026-12-11 06:22: the caller got a bare
      // "Bad Input" and could not tell why).
      logger.info(OperationalOutcome.CORTEX_READ_DIRECTORY_REFUSED, {
        endpoint: "cortex-read",
      });
      const refusal = withRouteFailureSource(
        fail({
          message: (await CortexReadRepository.listToolCallable({
            toolExecutionContext,
            user,
            logger,
          }))
            ? t("get.errors.isDirectory", { path })
            : t("get.errors.isDirectoryNoList", { path }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        "handler-result",
        "cortex-read-directory",
      );
      markHttpRefusalReported(refusal);
      return refusal;
    }

    // A text file kept in file storage reads as its text, not as the note
    // that points to it. A download streams the stored file itself.
    const storedText =
      fileProbe || maxBytes === Number.POSITIVE_INFINITY
        ? null
        : await loadWorkspaceStoredText({ node, user, locale, logger });
    const mediaPreview =
      includeMediaPreview && storedText === null
        ? await readWorkspaceMediaPreview({ node, user, locale, logger })
        : undefined;
    // The editor and the model read here which lines never reach a prompt.
    const pin = fileProbe
      ? null
      : await describePin({
          userId,
          path,
          content: node.content ?? "",
          stored: node.frontmatter,
          locale,
          logger,
        });
    const [links, usedIn] = fileProbe
      ? [[], []]
      : await Promise.all([
          resolveFileLinks(userId, node.content ?? ""),
          filesLinkingTo(userId, path),
        ]);
    return success({
      responsePath: path,
      ...(!fileProbe && { link: linkToFile(node) }),
      ...(links.length > 0 && { links }),
      ...(usedIn.length > 0 && { usedIn }),
      ...CortexReadRepository.preview(
        storedText ?? node.content ?? "",
        range,
        fileProbe,
        toolExecutionContext,
        t,
      ),
      ...(mediaPreview && { mediaPreview }),
      ...pin,
      size:
        storedText === null ? node.size : Buffer.byteLength(storedText, "utf8"),
      readonly: false,
      protectionMode: node.protectionMode,
      nodeType: "file",
      updatedAt: node.updatedAt,
    });
  }

  /**
   * A path that names no file, looked up by its filename. Models often call
   * a file by its bare name ("preferences.md") or straight under the mount
   * ("/memories/preferences.md") when it lives in a subfolder. Exactly one
   * file of that name under the meant roots: read it and say which full path
   * was read. Several: refuse and list them all, never pick one. None:
   * the plain not-found.
   */
  private static async readByFileName({
    userId,
    user,
    locale,
    path,
    mountPrefix,
    startLine,
    startByte,
    maxLines,
    maxBytes,
    query,
    fileProbe,
    includeMediaPreview,
    toolExecutionContext,
    logger,
    t,
    workspaceLink,
  }: {
    userId: string;
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    path: string;
    mountPrefix: ReturnType<typeof getMountPrefix>;
    fileProbe: boolean;
    includeMediaPreview: boolean;
    toolExecutionContext?: ToolExecutionContext;
    logger: EndpointLogger;
    t: CortexReadT;
    workspaceLink?: "matches" | "differs" | "absent";
  } & ReadSelection): Promise<ResponseType<CortexReadResponseOutput>> {
    const roots =
      mountPrefix === null
        ? [MEMORIES_PREFIX, DOCUMENTS_PREFIX]
        : mountPrefix === MEMORIES_PREFIX || mountPrefix === DOCUMENTS_PREFIX
          ? [mountPrefix]
          : [];
    const name = basename(path);
    const candidates = await findFilesByName(userId, locale, name, roots).catch(
      (error: Error) => {
        logger.error("Cortex read filename lookup failed", {
          endpoint: "cortex-read",
          errorName: error instanceof Error ? error.name : "unclassified",
        });
        return null;
      },
    );
    if (candidates === null) {
      return withRouteFailureSource(
        fail({
          message: t("get.errors.server.title"),
          errorType: ErrorResponseTypes.DATABASE_ERROR,
        }),
        "handler-result",
        "cortex-read-filename-lookup-failed",
      );
    }
    // Only a bare name, or a name right under the mount root, is a call by
    // filename. A wrong folder deeper down gets the candidates, not a pick.
    const byName = parentPath(path) === (mountPrefix ?? "/");
    logger.info("Cortex read missed, looked up by filename", {
      endpoint: "cortex-read",
      refusalDetail: {
        byName,
        mountPrefix,
        candidateCount: candidates.length,
      },
    });
    const only = candidates.length === 1 ? candidates[0] : undefined;
    if (
      only !== undefined &&
      (byName || parentPath(only) === parentPath(path))
    ) {
      const resolved = await CortexReadRepository.readFile({
        userId,
        user,
        locale,
        path: only,
        startLine,
        startByte,
        maxLines,
        maxBytes,
        query,
        logger,
        t,
        resolveByName: false,
        fileProbe,
        includeMediaPreview,
      });
      if (!resolved.success) {
        return resolved;
      }
      return success({
        ...resolved.data,
        note: [
          t("get.resolvedByName", { requested: path, path: only }),
          resolved.data.note,
        ]
          .filter(Boolean)
          .join(" "),
      });
    }
    if (candidates.length === 0) {
      if (fileProbe) {
        return CortexReadRepository.notFound(
          t("get.errors.notFound.title"),
          "no-filename-match",
          0,
        );
      }
      const canList = await CortexReadRepository.listToolCallable({
        toolExecutionContext,
        user,
        logger,
      });
      const suggestions =
        canList && toolExecutionContext && roots.length > 0
          ? await listNearbyFilePaths(userId, locale, path).catch(
              (error: Error) => {
                logger.warn("Cortex read nearby file lookup failed", {
                  endpoint: "cortex-read",
                  errorName:
                    error instanceof Error ? error.name : "unclassified",
                });
                return [];
              },
            )
          : [];
      return CortexReadRepository.notFound(
        suggestions.length > 0
          ? t("get.errors.notFound.nearbyFiles", {
              path,
              files: suggestions.join("\n"),
            })
          : canList
            ? t("get.errors.notFound.noMatch", {
                path,
                name,
                folder: parentPath(path),
              })
            : t("get.errors.notFound.noMatchNoList", { path, name }),
        "no-filename-match",
        0,
        canList,
        workspaceLink,
        suggestions.length || undefined,
      );
    }
    return CortexReadRepository.notFound(
      t("get.errors.notFound.candidates", {
        path,
        name,
        candidates: candidates.join(", "),
      }),
      "candidate-paths",
      candidates.length,
    );
  }

  /**
   * Read from virtual mounts (/threads/, /memories/, /skills/, /tasks/)
   * These resolve to existing tables and render as markdown.
   */
  private static async readVirtualMount(
    user: JwtPrivatePayloadType,
    path: string,
    mountPrefix: NonNullable<ReturnType<typeof getMountPrefix>>,
    range: ReadSelection,
    logger: EndpointLogger,
    t: CortexReadT,
    isAdmin: boolean,
    locale: CountryLanguage,
    fileProbe: boolean,
    includeMediaPreview: boolean,
    toolExecutionContext: ToolExecutionContext | undefined,
  ): Promise<ResponseType<CortexReadResponseOutput>> {
    const userId = user.id;
    try {
      // Dynamic import to avoid pulling in all mount code at module load
      const { resolveVirtualRead } = await import("../mounts/resolver");
      const result = await resolveVirtualRead(
        userId,
        path,
        mountPrefix,
        isAdmin,
        locale,
      );

      if (fileProbe && (!result || result.nodeType !== "file")) {
        return CortexReadRepository.notFound(
          t("get.errors.notFound.title"),
          result ? "directory" : "virtual-target-missing",
        );
      }

      if (!result) {
        // A folder of the mount: answer with what is in it.
        const listing = await listFolder({ userId, locale, isAdmin }, path);
        if (listing.exists) {
          const lines = [`# ${path}`, ""];
          for (const entry of listing.entries) {
            const icon = entry.nodeType === "dir" ? "📁" : "📄";
            lines.push(`${icon} ${entry.name}`);
          }
          if (listing.entries.length === 0) {
            lines.push("*(empty)*");
          }
          if (!listing.complete) {
            lines.push("*(older ones are not listed)*");
          }
          const content = lines.join("\n");
          return success({
            responsePath: path,
            content,
            size: Buffer.byteLength(content, "utf8"),
            truncated: false,
            totalLines: lines.length,
            readonly: true,
            nodeType: "dir",
            updatedAt: new Date(),
          });
        }
        return CortexReadRepository.notFound(
          t("get.errors.notFound.title"),
          "virtual-target-missing",
        );
      }

      const { chat, partial } = result;
      const mediaPreview =
        includeMediaPreview && result.mediaUrl
          ? await readStoredMediaPreview(result.mediaUrl, {
              user,
              locale,
              logger,
            })
          : undefined;
      return success({
        responsePath: path,
        ...(mediaPreview && { mediaPreview }),
        ...(includeMediaPreview &&
          chat && { links: [{ ...chat, link: chat.path }] }),
        ...CortexReadRepository.preview(
          result.content,
          range,
          fileProbe,
          toolExecutionContext,
          t,
        ),
        size: partial?.size ?? Buffer.byteLength(result.content, "utf8"),
        ...(partial && {
          truncated: true,
          note: t(
            partial.reason === "too-large"
              ? "get.partial.tooLarge"
              : "get.partial.notText",
          ),
        }),
        readonly: !isVirtualWritable(path) || partial !== undefined,
        nodeType: result.nodeType,
        updatedAt: new Date(result.updatedAt),
      });
    } catch (error) {
      logger.error("Cortex virtual mount read failed", parseError(error), {
        path,
      });
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
