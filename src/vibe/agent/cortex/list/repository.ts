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
import { reportFailure } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";

/**
 * Cortex List Repository
 * Lists directory contents from both document workspace and virtual mounts
 */
import { isRule, loadPinnedRules } from "../_shared/pinned-rules";
import { cortexCoverage } from "../_shared/read-ledger";
import { CORTEX_ROOTS } from "../_shared/roots";
import { CortexProtectionMode } from "../enum";
import {
  getNode,
  isValidPath,
  isVirtualWritable,
  isWritablePath,
  MEMORIES_PREFIX,
  normalizePath,
  normalizeToCanonicalPath,
} from "../repository";
import { lastChanges } from "../revert/revisions";
import { isPerson } from "../store/store";
import {
  fileExcerpts,
  listFolder,
  type WorkspaceEntry,
  writtenFiles,
} from "../store/workspace-index";
import type { CortexListResponseOutput } from "./definition";
import type { CortexListT } from "./i18n";

/** Files a folder is known by in the list, and the newest ones beside it. */
const INSIDE_FILES = 3;
const RECENT_FILES = 6;
const RECENT_PER_FOLDER = 2;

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

    const isAdmin =
      !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
    try {
      const coverage = await cortexCoverage({
        context: toolExecutionContext,
        user,
        folder: path,
        locale,
        logger,
        nameUnread: true,
      });
      // The top folders have no date of their own
      if (path === "/") {
        // Only an admin has machines.
        const entries = CORTEX_ROOTS.filter(
          (root) => isAdmin || root !== "/ssh",
        ).map((root) => ({
          name: root.slice(1),
          entryPath: root,
          nodeType: "dir" as const,
          size: null,
        }));

        return success({
          responsePath: path,
          writable,
          entries,
          total: entries.length,
          complete: true,
          ...(coverage && { coverage }),
        });
      }

      const inMemories =
        path === MEMORIES_PREFIX || path.startsWith(`${MEMORIES_PREFIX}/`);
      const [currentNode, listing, rules] = await Promise.all([
        isWritablePath(path, locale) ? getNode(userId, path) : null,
        listFolder({ userId, locale, isAdmin }, path),
        inMemories ? loadPinnedRules(userId) : [],
      ]);
      // A folder of the workspace may not be written yet. One on a machine is
      // there or it is not.
      if (!listing.exists && path.startsWith("/ssh/")) {
        return fail({
          message: t("get.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      // Real names, how a file begins and who changed it last.
      const forPerson = isPerson(toolExecutionContext, platform);
      const files = forPerson
        ? listing.entries.flatMap(({ path: file, nodeType }) =>
            nodeType === "file" ? [file] : [],
          )
        : [];
      const newest =
        forPerson && writable ? writtenFiles(listing.below ?? []) : [];
      const recent: WorkspaceEntry[] = [];
      const insideAt = new Map<string, WorkspaceEntry[]>();
      for (const file of newest) {
        const end = file.path.indexOf("/", path.length + 1);
        // One busy folder does not push out all others.
        if (
          recent.length < RECENT_FILES &&
          (insideAt.get(file.path.slice(0, end))?.length ?? 0) <
            RECENT_PER_FOLDER
        ) {
          recent.push(file);
        }
        if (end === -1) {
          continue;
        }
        const folder = file.path.slice(0, end);
        const inside = insideAt.get(folder);
        if (inside) {
          inside.push(file);
        } else {
          insideAt.set(folder, [file]);
        }
      }
      const described = [
        ...files,
        ...recent.map((file) => file.path),
        ...[...insideAt.values()].flatMap((inside) =>
          inside.slice(0, INSIDE_FILES).map((file) => file.path),
        ),
      ];
      const [changeAt, startAt] = await Promise.all([
        lastChanges(userId, described),
        fileExcerpts(userId, described),
      ]);
      const ruleAt = new Map(rules.map((rule) => [rule.path, rule]));
      const insideOf = (
        folder: string,
      ): CortexListResponseOutput["entries"][number]["inside"] => {
        const inside = insideAt.get(folder);
        return (
          inside && {
            files: inside.length,
            updatedAt: inside[0].updatedAt,
            newest: inside.slice(0, INSIDE_FILES).map((file) => ({
              path: file.path,
              title: startAt.get(file.path)?.title,
            })),
          }
        );
      };
      const entries: CortexListResponseOutput["entries"] = listing.entries.map(
        (entry) => ({
          name: entry.name,
          entryPath: entry.path,
          nodeType: entry.nodeType,
          size: entry.size,
          // An empty template was never written, so it has no date.
          ...(!entry.template && { updatedAt: entry.updatedAt }),
          lastChange: changeAt.get(entry.path),
          ...(forPerson && {
            title: entry.title ?? startAt.get(entry.path)?.title,
            excerpt: startAt.get(entry.path)?.excerpt,
            inside: insideOf(entry.path),
          }),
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
        ...(recent.length > 0 && {
          recent: recent.map((file) => ({
            path: file.path,
            title: startAt.get(file.path)?.title,
            excerpt: startAt.get(file.path)?.excerpt ?? "",
            updatedAt: file.updatedAt,
            lastChange: changeAt.get(file.path),
            protectionMode: file.protectionMode ?? CortexProtectionMode.NONE,
            pinned: inMemories && isRule(file.frontmatter ?? {}),
          })),
        }),
        total: entries.length,
        complete: listing.complete,
        ...(coverage && { coverage }),
      });
    } catch (error) {
      return reportFailure(
        logger,
        "Cortex list failed",
        parseError(error),
        { path },
        fail({
          message: t("get.errors.server.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        }),
      );
    }
  }
}
