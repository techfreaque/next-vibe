import "server-only";

import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
/**
 * Cortex List Repository
 * Lists directory contents from both document workspace and virtual mounts
 */
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";

import { loadPinnedRules } from "../_shared/pinned-rules";
import { cortexCoverage } from "../_shared/read-ledger";
import { CortexProtectionMode } from "../enum";
import {
  DOCUMENTS_PREFIX,
  getNode,
  isValidPath,
  isVirtualWritable,
  isWritablePath,
  MEMORIES_PREFIX,
  normalizePath,
  normalizeToCanonicalPath,
  VIRTUAL_MOUNTS,
} from "../repository";
import { lastChanges } from "../revert/revisions";
import { isPerson } from "../store";
import { listFolder } from "../workspace-index";
import type { CortexListResponseOutput } from "./definition";
import type { CortexListT } from "./i18n";

export class CortexListRepository {
  static async listDirectory({
    userId,
    user,
    locale,
    path: rawPath,
    toolExecutionContext,
    platform,
    logger,
    t,
  }: {
    userId: string;
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    path: string;
    /** The caller's run: its reads give the coverage. */
    toolExecutionContext?: ToolExecutionContext;
    /** Where the call came from. */
    platform?: Platform;
    logger: EndpointLogger;
    t: CortexListT;
  }): Promise<ResponseType<CortexListResponseOutput>> {
    // Normalize locale-aware path to canonical for DB queries and template matching
    const path = normalizeToCanonicalPath(normalizePath(rawPath), locale);
    // The UI offers "write" only where a write can succeed (virtual mounts like
    // /threads are read-only; the root takes no files).
    const writable =
      path !== "/" && (isWritablePath(path, locale) || isVirtualWritable(path));

    if (!isValidPath(path)) {
      return fail({
        message: t("get.errors.validation.title"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    try {
      const coverage = await cortexCoverage({
        context: toolExecutionContext,
        user,
        folder: path,
        locale,
        logger,
        nameUnread: true,
      });
      // Root listing: show all mount points + native writable prefixes
      if (path === "/") {
        const now = new Date();
        const { getLocaleRoots } = await import("../seeds/templates");
        const roots = getLocaleRoots(locale);
        const entries = [
          ...VIRTUAL_MOUNTS.map((mount) => ({
            name: mount.slice(1), // remove leading /
            entryPath: mount,
            nodeType: "dir" as const,
            size: null,
            updatedAt: now,
          })),
          {
            // Display locale-aware name (e.g. "erinnerungen") but canonical entryPath ("/memories")
            // so clicking it navigates to /memories/ which the endpoint normalizes correctly
            name: roots.memories.slice(1),
            entryPath: MEMORIES_PREFIX,
            nodeType: "dir" as const,
            size: null,
            updatedAt: now,
          },
          {
            name: roots.documents.slice(1),
            entryPath: DOCUMENTS_PREFIX,
            nodeType: "dir" as const,
            size: null,
            updatedAt: now,
          },
        ];

        return success({
          responsePath: path,
          writable,
          entries,
          total: entries.length,
          complete: true,
          ...(coverage && { coverage }),
        });
      }

      const isAdmin =
        !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
      const inMemories =
        path === MEMORIES_PREFIX || path.startsWith(`${MEMORIES_PREFIX}/`);
      const [currentNode, listing, rules] = await Promise.all([
        isWritablePath(path, locale) ? getNode(userId, path) : null,
        listFolder({ userId, locale, isAdmin }, path),
        inMemories ? loadPinnedRules(userId) : [],
      ]);
      const changeAt = isPerson(toolExecutionContext, platform)
        ? await lastChanges(
            userId,
            listing.entries.flatMap(({ path: file, nodeType }) =>
              nodeType === "file" ? [file] : [],
            ),
          )
        : null;
      const ruleAt = new Map(rules.map((rule) => [rule.path, rule]));
      const entries: CortexListResponseOutput["entries"] = listing.entries.map(
        (entry) => ({
          name: entry.name,
          entryPath: entry.path,
          nodeType: entry.nodeType,
          size: entry.size,
          updatedAt: entry.updatedAt,
          lastChange: changeAt?.get(entry.path),
          protectionMode: entry.protectionMode,
          ...(inMemories &&
            entry.nodeType === "file" && {
              pinned: ruleAt.has(entry.path),
              ...(ruleAt.has(entry.path) && {
                pinFits: ruleAt.get(entry.path)?.notLoadedFromLine === null,
              }),
            }),
        }),
      );

      return success({
        responsePath: path,
        writable,
        protectionMode: isWritablePath(path, locale)
          ? (currentNode?.protectionMode ?? CortexProtectionMode.NONE)
          : undefined,
        entries,
        total: entries.length,
        complete: listing.complete,
        ...(coverage && { coverage }),
      });
    } catch (error) {
      logger.error("Cortex list failed", parseError(error), { path });
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
