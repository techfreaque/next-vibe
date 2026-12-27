import "server-only";

/**
 * Cortex Tree Repository
 * Prints the workspace index as a folder tree. What exists and how much of it
 * comes from ../workspace-index; this file only draws lines.
 */
import { asc, eq } from "drizzle-orm";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import { cortexCoverage } from "../_shared/read-ledger";
import {
  basename,
  DOCUMENTS_PREFIX,
  getPathValidationError,
  MEMORIES_PREFIX,
  normalizePath,
  normalizeToCanonicalPath,
} from "../repository";
import {
  countFiles,
  groupByFolder,
  indexPath,
  type LiveRoot,
  type WorkspaceEntry,
  type WorkspaceListing,
} from "../workspace-index";
import type { CortexTreeResponseOutput } from "./definition";
import type { CortexTreeT } from "./i18n";

/** Roots of the full tree, in display order. */
const TREE_ROOTS = [
  DOCUMENTS_PREFIX,
  MEMORIES_PREFIX,
  "/threads",
  "/skills",
  "/favorites",
  "/tasks",
  "/uploads",
  "/searches",
  "/gens",
] as const satisfies readonly (
  | typeof DOCUMENTS_PREFIX
  | typeof MEMORIES_PREFIX
  | LiveRoot
)[];

/** Automatic collections: the full tree names their size, not every file. */
const COUNT_ONLY_ROOTS: readonly string[] = ["/uploads", "/searches", "/gens"];

interface TreePart {
  lines: string[];
  files: number;
  dirs: number;
  complete: boolean;
}

function formatSize(size: number | null): string {
  if (size === null || size <= 0) {
    return "";
  }
  return size >= 1024 ? ` ${(size / 1024).toFixed(1)} KB` : ` ${size} B`;
}

/** "(12 files)", "(at least 500 files)", "(16 files, 14 of them empty templates)". */
function describeCount(
  entries: readonly WorkspaceEntry[],
  complete: boolean,
): string {
  const files = countFiles(entries);
  if (files === 0 && complete) {
    return entries.length === 0 ? "(empty)" : "(0 files)";
  }
  const templates = countFiles(entries.filter((entry) => entry.template));
  return [
    `(${complete ? "" : "at least "}${files} ${files === 1 ? "file" : "files"}`,
    templates > 0 ? `, ${templates} of them empty templates` : "",
    complete ? "" : ", older ones are not listed",
    ")",
  ].join("");
}

export class CortexTreeRepository {
  static async getTree({
    userId,
    user,
    locale,
    path: rawPath,
    maxDepth,
    toolExecutionContext,
    logger,
    t,
  }: {
    userId: string;
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    path: string;
    maxDepth: number;
    /** The caller's run: its reads give the coverage. */
    toolExecutionContext?: ToolExecutionContext;
    logger: EndpointLogger;
    t: CortexTreeT;
  }): Promise<ResponseType<CortexTreeResponseOutput>> {
    const path = normalizeToCanonicalPath(normalizePath(rawPath), locale);

    const pathError = getPathValidationError(path);
    if (pathError !== null) {
      logger.warn("[Cortex Tree] Rejected invalid path", { pathError });
      return fail({
        message: t("get.errors.validation.title"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    const isAdmin =
      !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
    try {
      let part: TreePart;
      if (path === "/") {
        part = await CortexTreeRepository.buildRootTree(
          { userId, locale, isAdmin },
          maxDepth,
        );
      } else if (path === "/ssh" || path.startsWith("/ssh/")) {
        part = await CortexTreeRepository.buildMachinePath(
          userId,
          path,
          isAdmin,
          maxDepth,
        );
      } else {
        const listing = await indexPath({ userId, locale, isAdmin }, path);
        part = {
          lines: [
            `${basename(path)}/ ${listing.exists ? describeCount(listing.entries, listing.complete) : "(does not exist)"}`,
            ...CortexTreeRepository.drawFolder(
              groupByFolder(listing.entries),
              path,
              "",
              maxDepth,
            ),
          ],
          ...CortexTreeRepository.totals(listing),
        };
      }
      const coverage = await cortexCoverage({
        context: toolExecutionContext,
        user,
        folder: path,
        locale,
        logger,
        nameUnread: true,
      });
      return success({
        ...(coverage && { coverage }),
        tree: part.lines.join("\n"),
        totalFiles: part.files,
        totalDirs: part.dirs,
        complete: part.complete,
      });
    } catch (error) {
      logger.error("Cortex tree failed", parseError(error), { path });
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static totals(listing: WorkspaceListing): Omit<TreePart, "lines"> {
    const files = countFiles(listing.entries);
    return {
      files,
      dirs: listing.entries.length - files,
      complete: listing.complete,
    };
  }

  /** The whole workspace: every root with its size, opened to `maxDepth`. */
  private static async buildRootTree(
    scope: { userId: string; locale: CountryLanguage; isAdmin: boolean },
    maxDepth: number,
  ): Promise<TreePart> {
    const [listings, machines] = await Promise.all([
      Promise.all(TREE_ROOTS.map((root) => indexPath(scope, root))),
      CortexTreeRepository.buildMachines(scope.userId, scope.isAdmin),
    ]);
    const showMachines = machines.dirs > 0;
    const tree: TreePart = { lines: ["/"], files: 0, dirs: 0, complete: true };
    TREE_ROOTS.forEach((root, index) => {
      const listing = listings[index];
      const isLast = !showMachines && index === TREE_ROOTS.length - 1;
      const indent = isLast ? "    " : "│   ";
      tree.lines.push(
        `${isLast ? "└── " : "├── "}${basename(root)}/ ${describeCount(listing.entries, listing.complete)}`,
      );
      if (COUNT_ONLY_ROOTS.includes(root)) {
        if (countFiles(listing.entries) > 0) {
          tree.lines.push(
            `${indent}└── (… run cortex-tree(path="${root}") for contents)`,
          );
        }
      } else {
        tree.lines.push(
          ...CortexTreeRepository.drawFolder(
            groupByFolder(listing.entries),
            root,
            indent,
            maxDepth - 1,
          ),
        );
      }
      const totals = CortexTreeRepository.totals(listing);
      tree.files += totals.files;
      tree.dirs += totals.dirs + 1;
      tree.complete &&= totals.complete;
    });
    if (showMachines) {
      tree.lines.push(
        "└── ssh/",
        ...machines.lines.map((line) => `    ${line}`),
      );
      tree.dirs += machines.dirs + 1;
    }
    return tree;
  }

  /**
   * One folder and what is below it. Where the depth ends, the line says how
   * much is left out and how to open it.
   */
  private static drawFolder(
    folders: ReadonlyMap<string, WorkspaceEntry[]>,
    folder: string,
    indent: string,
    depth: number,
  ): string[] {
    const children = folders.get(folder) ?? [];
    if (children.length === 0) {
      return [];
    }
    if (depth <= 0) {
      return [
        `${indent}└── (… run cortex-tree(path="${folder}") for contents)`,
      ];
    }
    return children.flatMap((child, index) => {
      const isLast = index === children.length - 1;
      const connector = isLast ? "└── " : "├── ";
      if (child.nodeType === "file") {
        return [
          `${indent}${connector}${child.name}${formatSize(child.size)}${child.template ? " (empty template)" : ""}`,
        ];
      }
      return [
        `${indent}${connector}${child.name}/`,
        ...CortexTreeRepository.drawFolder(
          folders,
          child.path,
          indent + (isLast ? "    " : "│   "),
          depth - 1,
        ),
      ];
    });
  }

  /** The machines with their mounts. `onlySlug` keeps one machine. */
  private static async buildMachines(
    userId: string,
    isAdmin: boolean,
    onlySlug?: string,
  ): Promise<TreePart> {
    const part: TreePart = { lines: [], files: 0, dirs: 0, complete: true };
    if (!isAdmin) {
      return part;
    }
    const { listSshPath } = await import("../mounts/ssh");
    const { sshConnectionMounts, sshConnections } = await import("@/ssh/db");
    const machines = (await listSshPath(userId, "/ssh", isAdmin)).filter(
      (machine) => !onlySlug || machine.path === `/ssh/${onlySlug}`,
    );
    const mounts = await db
      .select({
        label: sshConnections.label,
        path: sshConnectionMounts.path,
        isDefault: sshConnectionMounts.isDefault,
      })
      .from(sshConnectionMounts)
      .innerJoin(
        sshConnections,
        eq(sshConnectionMounts.connectionId, sshConnections.id),
      )
      .where(eq(sshConnectionMounts.userId, userId))
      .orderBy(asc(sshConnectionMounts.path));
    machines.forEach((machine, index) => {
      const isLast = index === machines.length - 1;
      const indent = isLast ? "    " : "│   ";
      part.dirs++;
      part.lines.push(`${isLast ? "└── " : "├── "}${machine.name}/`);
      const own = mounts.filter(
        (mount) =>
          `/ssh/${mount.label.toLowerCase().replaceAll(/\s+/g, "-")}` ===
          machine.path,
      );
      if (own.length === 0) {
        part.lines.push(
          `${indent}└── (no mounts — add via ssh-mount-create or cortex-exec to run commands)`,
        );
      }
      own.forEach((mount, mountIndex) => {
        const lastMount = mountIndex === own.length - 1;
        const name = basename(mount.path) || mount.path;
        part.dirs++;
        part.lines.push(
          `${indent}${lastMount ? "└── " : "├── "}${name}/  → ${mount.path}${mount.isDefault ? "  *(default)*" : ""}`,
          `${indent}${lastMount ? "    " : "│   "}└── (… run cortex-tree(path="${machine.path}/${name}") for contents)`,
        );
      });
    });
    return part;
  }

  /** /ssh, one machine, or a folder on a machine (read live to `maxDepth`). */
  private static async buildMachinePath(
    userId: string,
    path: string,
    isAdmin: boolean,
    maxDepth: number,
  ): Promise<TreePart> {
    const segments = path.split("/").filter(Boolean);
    if (segments.length > 2) {
      const folder = await CortexTreeRepository.buildSshSubtree(
        userId,
        path,
        isAdmin,
        "",
        maxDepth,
      );
      return {
        ...folder,
        lines: [`${basename(path)}/`, ...folder.lines],
        complete: false,
      };
    }
    const slug = segments[1];
    const machines = await CortexTreeRepository.buildMachines(
      userId,
      isAdmin,
      slug,
    );
    if (machines.dirs === 0) {
      return {
        ...machines,
        lines: [
          "ssh/",
          slug
            ? `└── (machine "${slug}" not found)`
            : "└── (no machines configured)",
        ],
      };
    }
    return { ...machines, lines: ["ssh/", ...machines.lines] };
  }

  /**
   * Build recursive FS tree for an SSH path, respecting maxDepth.
   * Each directory listing is a call to listSshPath.
   */
  private static async buildSshSubtree(
    userId: string,
    path: string,
    isAdmin: boolean,
    indent: string,
    depthRemaining: number,
  ): Promise<{ lines: string[]; files: number; dirs: number }> {
    const { listSshPath } = await import("../mounts/ssh");
    const lines: string[] = [];
    let files = 0;
    let dirs = 0;

    const entries = await listSshPath(userId, path, isAdmin);

    if (entries.length === 0) {
      lines.push(
        isAdmin
          ? `${indent}└── (empty or inaccessible — run cortex-exec(path="${path}", command="ls") to check)`
          : `${indent}└── (no folder here)`,
      );
      return { lines, files, dirs };
    }

    const MAX_ENTRIES = 200;
    const limited = entries.slice(0, MAX_ENTRIES);
    const lastIdx = limited.length - 1;

    for (let i = 0; i <= lastIdx; i++) {
      const e = limited[i];
      if (!e) {
        continue;
      }
      const isLast = i === lastIdx && entries.length <= MAX_ENTRIES;
      const connector = isLast ? "└── " : "├── ";
      const childIndent = indent + (isLast ? "    " : "│   ");

      if (e.nodeType === "dir") {
        dirs++;
        lines.push(`${indent}${connector}${e.name}/`);
        if (depthRemaining > 1) {
          const sub = await CortexTreeRepository.buildSshSubtree(
            userId,
            e.path,
            isAdmin,
            childIndent,
            depthRemaining - 1,
          );
          lines.push(...sub.lines);
          files += sub.files;
          dirs += sub.dirs;
        } else {
          // At depth limit — add hint
          lines.push(
            `${childIndent}└── (… run cortex-tree(path="${e.path}") for contents)`,
          );
        }
      } else {
        files++;
        const sizeStr =
          e.size !== null && e.size > 0
            ? ` ${e.size >= 1024 ? `${(e.size / 1024).toFixed(1)} KB` : `${e.size} B`}`
            : "";
        lines.push(`${indent}${connector}${e.name}${sizeStr}`);
      }
    }

    if (entries.length > MAX_ENTRIES) {
      lines.push(
        `${indent}  … (${entries.length - MAX_ENTRIES} more — run cortex-list(path="${path}") to see all)`,
      );
    }

    return { lines, files, dirs };
  }
}
