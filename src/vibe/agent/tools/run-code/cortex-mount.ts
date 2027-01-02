import "server-only";

/**
 * run_code <-> Cortex.
 *
 * Inputs: the sandbox filesystem shows the caller's Cortex at the same paths
 * the cortex tools use. Every text file under /documents and /memories is
 * there (within a size budget). Files stored behind a pointer (xlsx, pdf...),
 * uploads (/uploads/...), generated media (/gens/...) and the other mounts
 * (/threads, /skills, /tasks, /searches, /favorites) are loaded when the code
 * names them in a string literal or the call lists them in `files` (a folder
 * brings its files). Stored-file URLs of the caller's own files land under
 * /inputs/. Everything is read through the same owner checks as the cortex
 * tools; /ssh is never mounted.
 *
 * Outputs: changed or new files under /documents and /memories are saved
 * back through saveWorkspaceFile (revisions, embedding, events). In a chat
 * without Cortex (chatHasCortex) nothing touches it: inputs are own
 * stored-file URLs only, outputs are written to /outputs and stored as files
 * of the chat.
 */
import { and, eq, inArray, or, sql } from "drizzle-orm";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { mapWithConcurrency } from "next-vibe/core/utils/concurrency";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";

import { chatMediaNames } from "../../chat/storage/chat-media-names";
import { getStorageAdapter } from "../../chat/storage/index";
import { resolveMediaSrc } from "../../chat/storage/media-src";
import { parseStorageFileRef } from "../../chat/storage/storage-url";
import {
  loadWorkspaceFileBytes,
  saveWorkspaceFile,
  workspaceBinaryPointer,
} from "../../cortex/_shared/workspace-files";
import { type CortexNode, cortexNodes } from "../../cortex/db";
import { CortexNodeType } from "../../cortex/enum";
import {
  escapeLikePattern,
  getMountPrefix,
  getPathValidationError,
  normalizePath,
  normalizeToCanonicalPath,
} from "../../cortex/repository";
import {
  loadOwnMediaFile,
  storeOwnToolMedia,
} from "../../media/shared/own-media-file";
import {
  RUN_CODE_ALIAS,
  RUN_CODE_CHAT_INPUT_DIR,
  RUN_CODE_CHAT_OUTPUT_DIR,
  RUN_CODE_LIMITS,
  RUN_CODE_WRITABLE_ROOTS,
} from "./constants";
import {
  extensionForMimeType,
  fileExtension,
  mimeTypeForPath,
} from "./file-types";
import type { SandboxInputFile, SandboxResultMessage } from "./sandbox/pool";
import type { RunCodeMountTiming } from "./turn-timing-evidence";

/** Text of /documents + /memories mounted without being named. */
const AUTO_TEXT_BUDGET_BYTES = 16 * 1024 * 1024;
/** Bounded parallelism for storage / DB mount batches. */
const MOUNT_STORAGE_CONCURRENCY = 8;
const MOUNT_TEXT_BATCH_CONCURRENCY = 4;

const MOUNT_ROOTS = [
  "/documents",
  "/memories",
  "/uploads",
  "/gens",
  "/threads",
  "/skills",
  "/tasks",
  "/searches",
  "/favorites",
] as const;

export type MountRefusalReason =
  | "not-found"
  | "not-allowed"
  | "too-large"
  | "without-cortex";

export interface MountedFile {
  /** What the caller named (Cortex path or file URL). */
  source: string;
  /** Path inside the sandbox. */
  path: string;
  size: number;
}

export interface MountRefusal {
  source: string;
  reason: MountRefusalReason;
}

export interface MountPlan {
  files: SandboxInputFile[];
  /** Files the call named, including text that was already mounted. */
  mounted: MountedFile[];
  refused: MountRefusal[];
  /** Existing stored files this run cannot open: nothing in the call names them. */
  notLoaded: string[];
  /** Files the code may mean beyond RUN_CODE_LIMITS.inputFiles. */
  overCount: number;
  totalBytes: number;
  timing: RunCodeMountTiming;
}

/** Cortex paths written as string literals in the code. */
export function extractCortexPathLiterals(code: string): string[] {
  const roots = MOUNT_ROOTS.map((root) => root.slice(1)).join("|");
  const pattern = new RegExp(`["'](/(?:${roots})(?:/[^"'\\n\\r]*)?)["']`, "g");
  const found = new Set<string>();
  for (const match of code.matchAll(pattern)) {
    if (match[1]) {
      found.add(normalizePath(match[1]));
    }
  }
  return [...found];
}

/** Folders whose files the code builds a path to: f"/documents/x/{name}". */
function composedFolders(code: string): string[] {
  const found = new Set<string>();
  for (const match of code.matchAll(
    /["'](\/(?:documents|memories)\/[^"'\n\r{}%]*)(?:[{}%]|(?<=\/)["'])/g,
  )) {
    const folder = match[1]?.slice(0, match[1].lastIndexOf("/") + 1);
    if (folder && folder !== "/documents/" && folder !== "/memories/") {
      found.add(folder);
    }
  }
  return [...found];
}

/**
 * Stored files (json, pdf, zip...) the code names without a full path literal.
 * Prod 2026-12-24/26: 20 runs of 4 chats got FileNotFoundError for files that
 * exist, because the code joined a folder and a name.
 */
export function storedFilesNamedInCode(
  code: string,
  storedPaths: readonly string[],
): string[] {
  const folders = composedFolders(code);
  const byName: string[] = [];
  const byFolder: string[] = [];
  for (const path of storedPaths) {
    const name = path.slice(path.lastIndexOf("/") + 1);
    if (name.length >= 4 && code.includes(name)) {
      byName.push(path);
    } else if (folders.some((folder) => path.startsWith(folder))) {
      byFolder.push(path);
    }
  }
  // Exact names first: the file limit must not drop them for a folder's rest.
  return [...byName, ...byFolder];
}

function dirname(path: string): string {
  return path.slice(0, path.lastIndexOf("/")) || "/";
}

/** Sandbox name of a stored file: the path's base with the file's extension. */
function withExtension(
  path: string,
  filename: string | null,
  mime: string,
): string {
  const base = path.replace(/\.md$/i, "");
  if (fileExtension(base)) {
    return base;
  }
  const extension =
    (filename ? fileExtension(filename) : undefined) ??
    extensionForMimeType(mime);
  return extension ? `${base}.${extension}` : base;
}

class MountBuilder {
  readonly files: SandboxInputFile[] = [];
  readonly refused: MountRefusal[] = [];
  /** Every stored file of the workspace, loaded or not. */
  storedPaths: string[] = [];
  overCount = 0;
  totalBytes = 0;
  private readonly paths = new Map<string, number>();
  private readonly mounted = new Map<string, MountedFile>();

  has(path: string): boolean {
    return this.paths.has(path);
  }

  reportExistingPath(path: string): void {
    const size = this.paths.get(path);
    if (size !== undefined && !this.mounted.has(path)) {
      this.mounted.set(path, { source: path, path, size });
    }
  }

  add(
    source: string,
    path: string,
    bytes: Uint8Array,
    named: boolean,
  ): boolean {
    if (this.paths.has(path)) {
      return true;
    }
    if (this.totalBytes + bytes.byteLength > RUN_CODE_LIMITS.inputTotalBytes) {
      this.refuse(source, "too-large", named);
      return false;
    }
    this.paths.set(path, bytes.byteLength);
    this.totalBytes += bytes.byteLength;
    this.files.push({ path, bytes });
    if (named) {
      this.mounted.set(path, { source, path, size: bytes.byteLength });
    }
    return true;
  }

  refuse(source: string, reason: MountRefusalReason, named: boolean): void {
    // A path the code names may be a file it is about to create, so only an
    // existing file that did not fit is reported without being asked for.
    if (named || reason === "too-large") {
      this.refused.push({ source, reason });
    }
  }

  plan(timing: RunCodeMountTiming): MountPlan {
    return {
      files: this.files,
      mounted: [...this.mounted.values()],
      refused: this.refused,
      notLoaded: this.storedPaths.filter((path) => !this.paths.has(path)),
      overCount: this.overCount,
      totalBytes: this.totalBytes,
      timing,
    };
  }
}

interface MountContext {
  user: JwtPrivatePayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
  builder: MountBuilder;
}

/** A caller's own stored file (chat attachment, generated media, saved file). */
async function mountStorageUrl(
  context: MountContext,
  url: string,
  sandboxDir: string,
): Promise<void> {
  const { user, locale, logger, builder } = context;
  const ref = parseStorageFileRef(url);
  const file = ref
    ? await loadOwnMediaFile({
        url,
        position: 1,
        user,
        locale,
        logger,
        logTag: "[RunCode]",
      })
    : null;
  if (!ref || !file) {
    builder.refuse(url, "not-found", true);
    return;
  }
  // The name the file was uploaded with (shops.xlsx), not its storage id.
  const fileId = ref.filename.split(".")[0];
  const metadata = fileId
    ? await getStorageAdapter()
        .getFileMetadata(fileId, ref.threadId)
        .catch(() => null)
    : null;
  const name = (metadata?.originalFilename || ref.filename)
    // eslint-disable-next-line no-control-regex -- file names from storage metadata: drop control characters
    .replaceAll(/[/\\\u0000-\u001f]/g, "-")
    .slice(0, 200);
  builder.add(url, `${sandboxDir}/${name}`, file.bytes, true);
}

/**
 * The nodes with the size of the file each one points to. The row's own size is
 * that of the pointer.
 */
async function withStoredSizes<
  Node extends Pick<CortexNode, "path" | "frontmatter" | "nodeType" | "size">,
>(nodes: readonly Node[]): Promise<(Node & { size: number })[]> {
  const storage = getStorageAdapter();
  return mapWithConcurrency(nodes, MOUNT_STORAGE_CONCURRENCY, async (node) => {
    const pointer = workspaceBinaryPointer(node);
    const ref = pointer && parseStorageFileRef(pointer.mediaUrl);
    const size = ref
      ? await storage.getFileSize(ref.threadId, ref.filename)
      : null;
    return { ...node, size: size ?? node.size ?? 0 };
  });
}

async function mountNativePrefix(
  context: MountContext,
  path: string,
  named: boolean,
): Promise<void> {
  const { user, locale, logger, builder } = context;
  const prefix = `${escapeLikePattern(path)}/%`;
  // Project metadata only: avoids loading embedding vectors and already-mounted
  // text bodies when a folder literal (e.g. "/documents/exports") is scanned.
  const nodes = await db
    .select({
      path: cortexNodes.path,
      nodeType: cortexNodes.nodeType,
      frontmatter: cortexNodes.frontmatter,
      size: cortexNodes.size,
    })
    .from(cortexNodes)
    .where(
      and(
        eq(cortexNodes.userId, user.id),
        eq(cortexNodes.isDeleted, false),
        eq(cortexNodes.nodeType, CortexNodeType.FILE),
        or(
          eq(cortexNodes.path, path),
          sql`${cortexNodes.path} LIKE ${prefix} ESCAPE ${"\\"}`,
        ),
      ),
    );
  if (nodes.length === 0) {
    builder.refuse(path, "not-found", named);
    return;
  }

  const reportMount = named || nodes.some((node) => node.path !== path);

  // Report existing files under a named folder without loading their bytes again.
  const pending: typeof nodes = [];
  for (const node of nodes) {
    if (!builder.has(node.path)) {
      pending.push(node);
    } else if (reportMount) {
      builder.reportExistingPath(node.path);
    }
  }
  if (pending.length === 0) {
    return;
  }

  const textNodes: typeof pending = [];
  const binaryNodes: typeof pending = [];
  for (const node of pending) {
    if (workspaceBinaryPointer(node)) {
      binaryNodes.push(node);
    } else {
      textNodes.push(node);
    }
  }

  if (textNodes.length > 0) {
    const textPathsToLoad: string[] = [];
    let projectedBytes = builder.totalBytes;
    for (const node of textNodes) {
      const size = node.size ?? 0;
      if (projectedBytes + size > RUN_CODE_LIMITS.inputTotalBytes) {
        builder.refuse(node.path, "too-large", reportMount);
        continue;
      }
      projectedBytes += size;
      textPathsToLoad.push(node.path);
    }
    if (textPathsToLoad.length > 0) {
      const rows = await db
        .select({ path: cortexNodes.path, content: cortexNodes.content })
        .from(cortexNodes)
        .where(
          and(
            eq(cortexNodes.userId, user.id),
            eq(cortexNodes.isDeleted, false),
            inArray(cortexNodes.path, textPathsToLoad),
          ),
        );
      const contentByPath = new Map(
        rows.map((row) => [row.path, row.content ?? ""]),
      );
      for (const targetPath of textPathsToLoad) {
        const content = contentByPath.get(targetPath);
        if (content === undefined) {
          builder.refuse(targetPath, "not-found", reportMount);
          continue;
        }
        builder.add(
          targetPath,
          targetPath,
          Buffer.from(content, "utf8"),
          reportMount,
        );
      }
    }
  }

  // Small files first: a folder's archives used up the budget and a source file
  // of the same folder was missing (prod 2026-12-31 7gX1cGcx).
  const storedFiles = (await withStoredSizes(binaryNodes)).toSorted(
    (left, right) => left.size - right.size,
  );
  // Load them with bounded concurrency, skipping any file that is larger than
  // the remaining sandbox input budget.
  for (let i = 0; i < storedFiles.length; i += MOUNT_STORAGE_CONCURRENCY) {
    const chunk = storedFiles.slice(i, i + MOUNT_STORAGE_CONCURRENCY);
    const remainingBudget =
      RUN_CODE_LIMITS.inputTotalBytes - builder.totalBytes;
    if (remainingBudget <= 0) {
      for (const node of chunk) {
        builder.refuse(node.path, "too-large", reportMount);
      }
      continue;
    }
    const fetchable: typeof chunk = [];
    const oversized = new Set<string>();
    for (const node of chunk) {
      if (node.size > remainingBudget) {
        oversized.add(node.path);
      } else {
        fetchable.push(node);
      }
    }
    const loaded = await Promise.all(
      fetchable.map(async (node) => ({
        path: node.path,
        file: await loadWorkspaceFileBytes({
          user,
          locale,
          node: { ...node, content: null },
          logger,
        }),
      })),
    );
    const loadedByPath = new Map(
      loaded.map((entry) => [entry.path, entry.file]),
    );
    for (const node of chunk) {
      if (oversized.has(node.path)) {
        builder.refuse(node.path, "too-large", reportMount);
        continue;
      }
      const file = loadedByPath.get(node.path);
      if (!file) {
        builder.refuse(node.path, "not-found", reportMount);
        continue;
      }
      builder.add(node.path, node.path, file.bytes, reportMount);
    }
  }
}

async function mountVirtual(
  context: MountContext,
  path: string,
  named: boolean,
): Promise<void> {
  const { user, locale, builder } = context;
  const mount = getMountPrefix(path, locale);
  if (!mount || mount === "/ssh") {
    builder.refuse(path, "not-allowed", named);
    return;
  }
  if (mount === "/uploads") {
    const { resolveUploadAttachment } =
      await import("../../cortex/mounts/uploads");
    const upload = await resolveUploadAttachment(user.id, path);
    const file = upload
      ? await loadOwnMediaFile({
          url: upload.url,
          position: 1,
          user,
          locale,
          logger: context.logger,
          logTag: "[RunCode]",
        })
      : null;
    if (!upload || !file) {
      builder.refuse(path, "not-found", named);
      return;
    }
    builder.add(path, `${dirname(path)}/${upload.filename}`, file.bytes, named);
    return;
  }
  if (mount === "/gens") {
    const { resolveGenMedia } = await import("../../cortex/mounts/gens");
    const gen = await resolveGenMedia(user.id, path);
    const file = gen
      ? await loadOwnMediaFile({
          url: gen.mediaUrl,
          position: 1,
          user,
          locale,
          logger: context.logger,
          logTag: "[RunCode]",
        })
      : null;
    if (!gen || !file) {
      builder.refuse(path, "not-found", named);
      return;
    }
    builder.add(
      path,
      withExtension(path, file.filename, file.mimeType),
      file.bytes,
      named,
    );
    return;
  }
  const { resolveVirtualRead } = await import("../../cortex/mounts/resolver");
  const read = await resolveVirtualRead(
    user.id,
    path,
    mount,
    !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN),
    locale,
  );
  if (!read || read.nodeType !== "file") {
    builder.refuse(path, "not-found", named);
    return;
  }
  builder.add(path, path, Buffer.from(read.content, "utf8"), named);
}

/** Index workspace files before resolving references in the script. */
async function indexWorkspaceFiles(
  context: MountContext,
  timing: RunCodeMountTiming,
): Promise<Map<string, number>> {
  const { user, builder } = context;
  const indexStartedAt = performance.now();
  const rows = await db
    .select({
      path: cortexNodes.path,
      size: cortexNodes.size,
      frontmatter: cortexNodes.frontmatter,
      nodeType: cortexNodes.nodeType,
    })
    .from(cortexNodes)
    .where(
      and(
        eq(cortexNodes.userId, user.id),
        eq(cortexNodes.isDeleted, false),
        eq(cortexNodes.nodeType, CortexNodeType.FILE),
        or(
          sql`${cortexNodes.path} LIKE ${"/documents/%"}`,
          sql`${cortexNodes.path} LIKE ${"/memories/%"}`,
        ),
      ),
    )
    .orderBy(sql`${cortexNodes.updatedAt} DESC`);
  const automaticText = new Map<string, number>();
  let budget = AUTO_TEXT_BUDGET_BYTES;
  for (const row of rows) {
    if (workspaceBinaryPointer(row)) {
      builder.storedPaths.push(row.path);
      continue;
    }
    const size = row.size ?? 0;
    if (size > budget) {
      builder.storedPaths.push(row.path);
      continue;
    }
    budget -= size;
    automaticText.set(row.path, size);
  }
  timing.workspaceIndexMs = Math.round(performance.now() - indexStartedAt);
  return automaticText;
}

/** Unnamed text uses the budget still available after mounting named inputs. */
async function mountWorkspaceText(
  { user, builder }: MountContext,
  timing: RunCodeMountTiming,
  automaticText: ReadonlyMap<string, number>,
): Promise<void> {
  const textStartedAt = performance.now();
  const chosen: string[] = [];
  let budget = RUN_CODE_LIMITS.inputTotalBytes - builder.totalBytes;
  for (const [path, size] of automaticText) {
    if (builder.has(path)) {
      continue;
    }
    if (size > budget) {
      builder.storedPaths.push(path);
      builder.refuse(path, "too-large", false);
      continue;
    }
    budget -= size;
    chosen.push(path);
  }
  const batches: string[][] = [];
  for (let i = 0; i < chosen.length; i += 500) {
    batches.push(chosen.slice(i, i + 500));
  }
  for (let i = 0; i < batches.length; i += MOUNT_TEXT_BATCH_CONCURRENCY) {
    const batchWindow = batches.slice(i, i + MOUNT_TEXT_BATCH_CONCURRENCY);
    const results = await Promise.all(
      batchWindow.map((batch) =>
        db
          .select({ path: cortexNodes.path, content: cortexNodes.content })
          .from(cortexNodes)
          .where(
            and(
              eq(cortexNodes.userId, user.id),
              eq(cortexNodes.isDeleted, false),
              inArray(cortexNodes.path, batch),
            ),
          ),
      ),
    );
    for (const contents of results) {
      for (const row of contents) {
        if (
          !builder.add(
            row.path,
            row.path,
            Buffer.from(row.content ?? "", "utf8"),
            false,
          )
        ) {
          builder.storedPaths.push(row.path);
        }
      }
    }
  }
  timing.workspaceTextMs = Math.round(performance.now() - textStartedAt);
}

/**
 * Build the sandbox's input files for one run.
 * `withoutCortex`: only the caller's own stored-file URLs.
 */
export async function planMounts(params: {
  user: JwtPrivatePayloadType;
  locale: CountryLanguage;
  code: string;
  requested: readonly string[];
  withoutCortex: boolean;
  logger: EndpointLogger;
  toolExecutionContext?: ToolExecutionContext;
  fetchImpl?: typeof globalThis.fetch;
}): Promise<MountPlan> {
  const { user, locale, code, requested, withoutCortex, logger } = params;
  const builder = new MountBuilder();
  const context: MountContext = {
    user,
    locale,
    logger,
    builder,
  };
  const timing: RunCodeMountTiming = {
    workspaceIndexMs: 0,
    workspaceTextMs: 0,
    nativePathsMs: 0,
    virtualPathsMs: 0,
    storageUrlsMs: 0,
  };
  const mountNamedStorageUrl = async (source: string): Promise<void> => {
    const startedAt = performance.now();
    await mountStorageUrl(context, source, RUN_CODE_CHAT_INPUT_DIR);
    timing.storageUrlsMs += Math.round(performance.now() - startedAt);
  };

  const names = params.toolExecutionContext
    ? chatMediaNames(params.toolExecutionContext)
    : undefined;
  const requestedNames = new Set(requested);
  if (names) {
    const namedFiles = names
      .files()
      .filter(
        (file) =>
          requestedNames.has(file.name) ||
          code.includes(`${RUN_CODE_CHAT_INPUT_DIR}/${file.name}`),
      );
    for (const { path, name } of namedFiles.slice(
      0,
      RUN_CODE_LIMITS.inputFiles,
    )) {
      const file = await loadOwnMediaFile({
        url: path,
        position: 1,
        user,
        locale,
        logger,
        logTag: "[RunCode]",
        ...(params.fetchImpl && {
          publicUrl: {
            maxBytes: RUN_CODE_LIMITS.inputTotalBytes,
            fetchImpl: params.fetchImpl,
          },
        }),
      });
      if (file) {
        builder.add(
          name,
          `${RUN_CODE_CHAT_INPUT_DIR}/${name}`,
          file.bytes,
          true,
        );
      } else {
        builder.refuse(name, "not-found", true);
      }
      requestedNames.delete(name);
    }
    builder.overCount += Math.max(
      0,
      namedFiles.length - RUN_CODE_LIMITS.inputFiles,
    );
  }

  if (withoutCortex) {
    for (const source of requestedNames) {
      if (parseStorageFileRef(source)) {
        await mountNamedStorageUrl(source);
      } else {
        builder.refuse(source, "without-cortex", true);
      }
    }
    return builder.plan(timing);
  }

  const automaticText = await indexWorkspaceFiles(context, timing);

  const named = new Map<string, boolean>();
  for (const source of requestedNames) {
    named.set(source.trim(), true);
  }
  for (const literal of extractCortexPathLiterals(code)) {
    if (!named.has(literal)) {
      named.set(literal, false);
    }
  }
  // Counted together with `files`, and reported like them: the result says
  // which of these were loaded and which were not.
  const literalFolders = [...named.keys()].map((path) => `${path}/`);
  const namedInFolder: string[] = [];
  let free = Math.max(0, RUN_CODE_LIMITS.inputFiles - requested.length);
  for (const path of storedFilesNamedInCode(code, builder.storedPaths)) {
    if (named.has(path)) {
      continue;
    }
    if (literalFolders.some((folder) => path.startsWith(folder))) {
      if (code.includes(path.slice(path.lastIndexOf("/") + 1))) {
        namedInFolder.push(path);
      }
      continue;
    }
    if (free === 0) {
      builder.overCount += 1;
      continue;
    }
    free -= 1;
    named.set(path, true);
  }
  // A whole folder goes last: its other files must not use up the budget of a
  // file the code opens by name.
  const isFolder = (path: string): boolean =>
    builder.storedPaths.some((stored) => stored.startsWith(`${path}/`));
  // `files` goes first: a run that was refused for size lists what it needs.
  const rank = (path: string): number =>
    isFolder(path) ? 2 : requestedNames.has(path) ? 0 : 1;
  const mountOrder = [
    ...namedInFolder.map((path): [string, boolean] => [path, true]),
    ...named,
  ].toSorted(([left], [right]) => rank(left) - rank(right));
  const seenNativePaths = new Set<string>();
  for (const [source, explicit] of mountOrder) {
    if (parseStorageFileRef(source)) {
      await mountNamedStorageUrl(source);
      continue;
    }
    const path = normalizeToCanonicalPath(normalizePath(source), locale);
    if (getPathValidationError(path) !== null) {
      builder.refuse(source, "not-found", explicit);
      continue;
    }
    if (
      RUN_CODE_WRITABLE_ROOTS.some(
        (root) => path === root || path.startsWith(`${root}/`),
      )
    ) {
      if (seenNativePaths.has(path)) {
        continue;
      }
      seenNativePaths.add(path);
      // Literals of files the code is about to create are not errors.
      const startedAt = performance.now();
      await mountNativePrefix(context, path, explicit);
      timing.nativePathsMs += Math.round(performance.now() - startedAt);
      continue;
    }
    const startedAt = performance.now();
    await mountVirtual(context, path, explicit);
    timing.virtualPathsMs += Math.round(performance.now() - startedAt);
  }
  await mountWorkspaceText(context, timing, automaticText);
  return builder.plan(timing);
}

export interface SavedOutput {
  path: string;
  size: number;
  mimeType: string;
  created: boolean;
  downloadUrl: string;
}

export interface FailedOutput {
  path: string;
  reason: string;
}

/** Save what the run wrote: in Cortex, or as files of a chat without it. */
export async function persistOutputs(params: {
  user: JwtPrivatePayloadType;
  locale: CountryLanguage;
  result: SandboxResultMessage;
  withoutCortex: boolean;
  toolExecutionContext: ToolExecutionContext;
  platform: Platform;
  logger: EndpointLogger;
}): Promise<{ saved: SavedOutput[]; failed: FailedOutput[] }> {
  const { user, locale, result, withoutCortex, toolExecutionContext, logger } =
    params;
  const saved: SavedOutput[] = [];
  const failed: FailedOutput[] = [];
  for (const file of result.files) {
    const { bytes } = file;
    if (withoutCortex) {
      const name = file.path.slice(RUN_CODE_CHAT_OUTPUT_DIR.length + 1);
      const mimeType = mimeTypeForPath(name);
      const url = await storeOwnToolMedia({
        bytes,
        filename: name.replaceAll("/", "-"),
        mimeType,
        user,
        toolExecutionContext,
        logger,
        logTag: "[RunCode]",
      });
      if (!url) {
        failed.push({ path: file.path, reason: "store-failed" });
        continue;
      }
      saved.push({
        path: file.path,
        size: bytes.byteLength,
        mimeType,
        created: true,
        downloadUrl: resolveMediaSrc(url, { absolute: true }),
      });
      continue;
    }
    const written = await saveWorkspaceFile({
      user,
      locale,
      path: file.path,
      bytes,
      savedFrom: RUN_CODE_ALIAS,
      toolExecutionContext,
      platform: params.platform,
      logger,
    });
    if (!written.success) {
      failed.push({ path: file.path, reason: written.message });
      continue;
    }
    saved.push({
      path: written.data.path,
      size: written.data.size,
      mimeType: written.data.mimeType,
      created: written.data.created,
      downloadUrl: written.data.downloadUrl,
    });
  }
  return { saved, failed };
}
