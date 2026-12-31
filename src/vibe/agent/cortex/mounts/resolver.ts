import "server-only";

import { setImmediate as yieldToEventLoop } from "node:timers/promises";

import { sql } from "drizzle-orm";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
/**
 * Virtual Mount Resolver
 * Routes Cortex paths to the appropriate data source and renders as markdown
 */
import type { EndpointLogger } from "next-vibe/logger/types";

import type { ProjectFolder } from "../../ai-stream/providers/native-agent/options/schema";
import type { ProjectRefusal } from "../_shared/project-folder";
import {
  DOCUMENTS_PREFIX,
  MEMORIES_PREFIX,
  type NATIVE_WRITABLE_PREFIXES,
  type VIRTUAL_MOUNTS,
} from "../_shared/roots";
import { scopedTranslation } from "../i18n";
import { publishCortexListChange } from "../list/list-invalidation";
import type { CortexRevisionSourceValue } from "../revisions/enum";
import type { SshWriteFailure } from "./ssh";

/** Every root a path can belong to (see getMountPrefix). */
type WorkspaceMount =
  | (typeof VIRTUAL_MOUNTS)[number]
  | (typeof NATIVE_WRITABLE_PREFIXES)[number];

export interface VirtualReadResult {
  content: string;
  nodeType: "file" | "dir";
  updatedAt: string;
  /**
   * `content` is not the whole file as it is: never write it back. Too large:
   * it is the beginning. Not text: some bytes have no character.
   */
  partial?: { reason: "too-large" | "not-text"; size: number };
  /** The stored file it describes. */
  mediaUrl?: string;
  /** The chat it comes from. */
  chat?: { path: string; title: string };
}

export interface VirtualListEntry {
  name: string;
  /** What a person calls it, when the file name is made from an id. */
  title?: string;
  path: string;
  nodeType: "file" | "dir";
  size: number | null;
  updatedAt: string;
}

/** A whole live mount, flat: every folder and file with its full path. */
export interface LiveMountIndex {
  entries: VirtualListEntry[];
  /** False when the mount stopped at its scan limit: older entries exist. */
  complete: boolean;
  /** Older paths that resolve to an entry. Null means the path is ambiguous. */
  aliases?: ReadonlyMap<string, string | null>;
}

/** Context passed to mount write handlers - carries user identity + locale for native repos */
export interface MountWriteContext {
  userId: string;
  user: JwtPrivatePayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
  /** Fixture chain of the triggering execution — binds embedding calls
   *  so they record/replay. Required explicit (undefined outside tests). */
  toolExecutionContext: ToolExecutionContext;
  /** Who makes the change (see CortexCaller): a skill's rules depend on it. */
  actor: CortexRevisionSourceValue;
}

export interface VirtualWriteResult {
  path: string;
  created: boolean;
}

export type VirtualSshWriteFailure = SshWriteFailure | "admin-required";

/** A /skills file write names no skill of the caller's. */
export type VirtualSkillWriteFailure = "skill-not-found";

export interface VirtualDeleteResult {
  path: string;
  deleted: boolean;
}

export interface VirtualMoveResult {
  from: string;
  to: string;
}

/**
 * Resolve a virtual path read to markdown content
 */
export async function resolveVirtualRead(
  userId: string,
  path: string,
  mountPrefix: WorkspaceMount,
  isAdmin: boolean,
  locale: CountryLanguage,
  /** The project of the turn that reads: it sees no keys and no other machine. */
  folder?: ProjectFolder,
): Promise<VirtualReadResult | null> {
  switch (mountPrefix) {
    case "/threads": {
      const { readThreadPath } = await import("./threads");
      return readThreadPath(userId, path);
    }
    case "/skills": {
      const { readSkillPath } = await import("./skills");
      return readSkillPath(userId, path, locale);
    }
    case "/favorites": {
      const { readFavoritePath } = await import("./favorites");
      return readFavoritePath(userId, path);
    }
    case "/tasks": {
      const { readTaskPath } = await import("./tasks");
      return readTaskPath(userId, path);
    }
    case "/uploads": {
      const { readUploadPath } = await import("./uploads");
      return readUploadPath(userId, path);
    }
    case "/searches": {
      const { readSearchPath } = await import("./searches");
      return readSearchPath(userId, path);
    }
    case "/gens": {
      const { readGenPath } = await import("./gens");
      return readGenPath(userId, path);
    }
    case "/ssh": {
      const { readSshPath } = await import("./ssh");
      return readSshPath(userId, path, isAdmin, folder);
    }
    // Stored files are rows of cortex_nodes, never rendered.
    case DOCUMENTS_PREFIX:
    case MEMORIES_PREFIX:
      return null;
    default: {
      // A new mount without a reader is a compile error, not "not found".
      const unhandled: never = mountPrefix;
      return unhandled;
    }
  }
}

type TrackMountCount = <T>(stage: string, query: Promise<T>) => Promise<T>;

interface PromptActivity {
  hasUploads: boolean;
  hasSearches: boolean;
  hasGenerations: boolean;
}

/**
 * The prompt only says whether these roots hold anything. Counting them reads
 * every message's metadata on every turn, and a number the listing does not
 * share is a second answer to "how many".
 */
async function getPromptActivityPresence(
  userId: string,
): Promise<PromptActivity> {
  const [
    { db },
    { uploadExistsExpression },
    { searchExistsExpression },
    { generationExistsExpression },
  ] = await Promise.all([
    import("next-vibe/database"),
    import("./uploads"),
    import("./searches"),
    import("./gens"),
  ]);
  const { rows } = await db.execute<{
    hasUploads: boolean;
    hasSearches: boolean;
    hasGenerations: boolean;
  }>(sql`
    SELECT ${uploadExistsExpression(userId)} AS "hasUploads",
      ${searchExistsExpression(userId)} AS "hasSearches",
      ${generationExistsExpression(userId)} AS "hasGenerations"
  `);
  return (
    rows[0] ?? { hasUploads: false, hasSearches: false, hasGenerations: false }
  );
}

/**
 * Preload the virtual mount modules imported on the first system-prompt build
 * (prod xbQJLn5rAWJZhlfm 2026-12-22 02:38:55Z: cold importModule x4 inside
 * getPromptActivityPresence stalled the event loop 106 ms during cron:ai-run).
 * Loads one module per event-loop turn during boot warm-up.
 */
export async function warmCortexPromptMounts(): Promise<void> {
  const loaders: Array<() => Promise<void>> = [
    async (): Promise<void> => {
      await import("./threads");
    },
    async (): Promise<void> => {
      await import("./uploads");
    },
    async (): Promise<void> => {
      await import("./searches");
    },
    async (): Promise<void> => {
      await import("./gens");
    },
  ];
  for (const load of loaders) {
    await load();
    await yieldToEventLoop();
  }
}

export async function getCortexPromptMountCounts(
  userId: string,
  trackCount: TrackMountCount,
): Promise<
  {
    threads: { total: number; byRoot: Record<string, number> };
  } & PromptActivity
> {
  const [threads, activity] = await Promise.all([
    trackCount(
      "thread-count",
      import("./threads").then((m) => m.getThreadCounts(userId)),
    ),
    trackCount(
      "upload-search-and-generation-presence",
      getPromptActivityPresence(userId),
    ),
  ]);
  return { threads, ...activity };
}

/** Machine mounts (/ssh) are admin-only — see readSshPath */
function isSshAllowed(user: JwtPrivatePayloadType): boolean {
  return user.roles.includes(UserPermissionRole.ADMIN);
}

/** Reject an unauthorized write or edit before checking if the file exists. */
export function refuseVirtualMountWrite(
  user: JwtPrivatePayloadType,
  mountPrefix: WorkspaceMount,
  message: TranslatedKeyType,
): ErrorResponseType | null {
  if (mountPrefix !== "/ssh" || isSshAllowed(user)) {
    return null;
  }
  return withRouteFailureSource(
    fail({ message, errorType: ErrorResponseTypes.FORBIDDEN, expected: true }),
    "handler-result",
    "cortex-ssh-admin-required",
  );
}

/** A turn with a project folder wanted to change something else. */
function refuseProjectChange(
  { locale, toolExecutionContext }: MountWriteContext,
  failure: ProjectRefusal,
): ErrorResponseType {
  const { t } = scopedTranslation.scopedT(locale);
  const folder = toolExecutionContext.projectFolder?.path ?? "";
  return withRouteFailureSource(
    fail({
      message:
        failure === "project-read-only"
          ? t("projectFolder.readOnly", { folder })
          : t("projectFolder.outside", { folder }),
      errorType: ErrorResponseTypes.FORBIDDEN,
    }),
    "handler-result",
    `cortex-${failure}`,
  );
}

/**
 * Resolve a virtual path write - delegates to mount-specific handler
 */
export async function resolveVirtualWrite(
  ctx: MountWriteContext,
  path: string,
  content: string,
  mountPrefix: string,
  onSshFailure?: (failure: VirtualSshWriteFailure) => void,
  onSkillFailure?: (failure: VirtualSkillWriteFailure) => void,
): Promise<VirtualWriteResult | ErrorResponseType | null> {
  switch (mountPrefix) {
    case "/skills": {
      const { writeSkillPath } = await import("./skills");
      const result = await writeSkillPath(ctx, path, content);
      if (result && "failure" in result) {
        onSkillFailure?.(result.failure);
        return null;
      }
      if (result) {
        publishCortexListChange(ctx.userId, ctx.logger);
      }
      return result;
    }
    case "/ssh": {
      const { writeSshPath } = await import("./ssh");
      if (!isSshAllowed(ctx.user)) {
        onSshFailure?.("admin-required");
        return null;
      }
      const result = await writeSshPath(
        ctx.userId,
        path,
        content,
        ctx.toolExecutionContext.projectFolder,
      );
      if ("failure" in result) {
        if (
          result.failure === "outside-project" ||
          result.failure === "project-read-only"
        ) {
          return refuseProjectChange(ctx, result.failure);
        }
        onSshFailure?.(result.failure);
        return null;
      }
      publishCortexListChange(ctx.userId, ctx.logger);
      return result;
    }
    default:
      return null;
  }
}

/**
 * Resolve a virtual path delete - delegates to mount-specific handler
 */
export async function resolveVirtualDelete(
  ctx: MountWriteContext,
  path: string,
  mountPrefix: string,
): Promise<VirtualDeleteResult | ErrorResponseType | null> {
  const result = await deleteFromMount(ctx, path, mountPrefix);
  if (result && "deleted" in result && result.deleted) {
    publishCortexListChange(ctx.userId, ctx.logger);
  }
  return result;
}

async function deleteFromMount(
  ctx: MountWriteContext,
  path: string,
  mountPrefix: string,
): Promise<VirtualDeleteResult | ErrorResponseType | null> {
  switch (mountPrefix) {
    case "/skills": {
      const { deleteSkillPath } = await import("./skills");
      return deleteSkillPath(ctx, path);
    }
    case "/ssh": {
      const { deleteSshPath } = await import("./ssh");
      if (!isSshAllowed(ctx.user)) {
        return null;
      }
      const result = await deleteSshPath(
        ctx.userId,
        path,
        ctx.toolExecutionContext.projectFolder,
      );
      return result && "failure" in result
        ? refuseProjectChange(ctx, result.failure)
        : result;
    }
    default:
      return null;
  }
}

/**
 * Resolve a virtual path move - delegates to mount-specific handler
 */
export async function resolveVirtualMove(
  ctx: MountWriteContext,
  fromPath: string,
  toPath: string,
  mountPrefix: string,
): Promise<VirtualMoveResult | ErrorResponseType | null> {
  const result = await moveInMount(ctx, fromPath, toPath, mountPrefix);
  if (result && "from" in result) {
    publishCortexListChange(ctx.userId, ctx.logger);
  }
  return result;
}

async function moveInMount(
  ctx: MountWriteContext,
  fromPath: string,
  toPath: string,
  mountPrefix: string,
): Promise<VirtualMoveResult | ErrorResponseType | null> {
  switch (mountPrefix) {
    case "/skills": {
      const { moveSkillPath } = await import("./skills");
      return moveSkillPath(ctx, fromPath, toPath);
    }
    case "/ssh": {
      const { moveSshPath } = await import("./ssh");
      if (!isSshAllowed(ctx.user)) {
        return null;
      }
      const result = await moveSshPath(
        ctx.userId,
        fromPath,
        toPath,
        ctx.toolExecutionContext.projectFolder,
      );
      return result && "failure" in result
        ? refuseProjectChange(ctx, result.failure)
        : result;
    }
    default:
      return null;
  }
}
