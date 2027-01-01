import "server-only";

/**
 * Cortex store: the one place that changes a user's files.
 *
 * Every writer (the AI's tools, web, CLI, MCP, sync, restore, import,
 * background runs, run_code) goes through commitCortex. In one transaction it
 * locks the user's files, checks every file the change reaches against its
 * protection, writes, and keeps the previous version with who made the change.
 * Nothing else may write cortex_nodes or cortex_node_revisions; the search
 * columns belong to ../embeddings. store-writers.test.ts holds both rules.
 *
 * Inside the callback use only the store: on PGlite the transaction owns the
 * single connection, so a query through `db` would wait for itself.
 */
import { and, desc, eq, inArray, isNull, ne, type SQL, sql } from "drizzle-orm";
import {
  type CortexChangeAction,
  hasSomeoneToAsk,
  runningTaskId,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { needsApproval } from "next-vibe/execute-tool/needs-approval";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import {
  markHttpRefusalReported,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import type { SkillProtectedPathRule } from "../../skills/db";
import { changeRequest } from "../_shared/change-request";
import { type ChangeScope, changeScope } from "../_shared/change-scope";
import { isRule, withPin } from "../_shared/pinned-rules";
import { CORTEX_PROPOSE_ALIAS, UNNAMED_CHANGES } from "../constants";
import { type CortexNode, cortexNodeRevisions, cortexNodes } from "../db";
import {
  CortexNodeType,
  CortexProtectionMode,
  type CortexProtectionModeValue,
  type CortexViewTypeValue,
} from "../enum";
import { scopedTranslation } from "../i18n";
import { publishCortexListChange } from "../list/list-invalidation";
import {
  getVirtualTemplateEntries,
  normalizePath,
  parentPath,
  parseFrontmatter,
  type VirtualTemplateEntry,
} from "../repository";
import { CORTEX_REVISION_LIMITS_PER_FILE } from "../revisions/constants";
import {
  CortexRevisionOperation,
  type CortexRevisionOperationValue,
  CortexRevisionSource,
  type CortexRevisionSourceValue,
} from "../revisions/enum";
import { atOrUnderPath } from "./workspace-index";

export type CortexTransaction = Parameters<
  Parameters<typeof db.transaction>[0]
>[0];

/** Who is writing. Built by cortexCaller from the call, never from input. */
export interface CortexCaller {
  /** Owner of the files. */
  userId: string;
  locale: CountryLanguage;
  actor: CortexRevisionSourceValue;
  /** The owner of the files, acting in person: passes every protection. */
  isOwner: boolean;
  /** The user approved exactly this call in the confirmation dialog. */
  confirmed: boolean;
  /** Somebody sees this run and can answer an approval card. */
  canAsk?: boolean;
  /** Paths the active skill protects. */
  skillRules: readonly SkillProtectedPathRule[];
  /** The message of the user this is done for, null without a chat. */
  requestId: string | null;
  /** The background task this is done in, null outside of one. */
  taskId: string | null;
  /** Set when the user is there to be asked before many files change. */
  changeScope?: ChangeScope;
}

/** The request a change came in with, or who made it when that is known. */
export type CortexOrigin =
  | CortexRevisionSourceValue
  | { toolExecutionContext: ToolExecutionContext; platform: Platform };

/**
 * Who makes a change: the AI when the call came from an AI turn or an MCP
 * client, a background run when nobody watches that turn, the user otherwise
 * (web, CLI, app).
 */
export function cortexActor(origin: CortexOrigin): CortexRevisionSourceValue {
  if (typeof origin === "string") {
    return origin;
  }
  const { toolExecutionContext, platform } = origin;
  if (platform === Platform.CRON) {
    return CortexRevisionSource.BACKGROUND;
  }
  if (platform === Platform.MCP) {
    return CortexRevisionSource.AI;
  }
  if (
    platform === Platform.AI ||
    toolExecutionContext.aiMessageId !== undefined ||
    toolExecutionContext.callerToolCallId !== undefined
  ) {
    return hasSomeoneToAsk(toolExecutionContext)
      ? CortexRevisionSource.AI
      : CortexRevisionSource.BACKGROUND;
  }
  return CortexRevisionSource.USER;
}

/** The answer goes to a person's screen, not to a model that pays per word. */
export function isPerson(
  toolExecutionContext: ToolExecutionContext | undefined,
  platform: Platform | undefined,
): boolean {
  return (
    toolExecutionContext !== undefined &&
    platform !== undefined &&
    cortexActor({ toolExecutionContext, platform }) ===
      CortexRevisionSource.USER
  );
}

export async function cortexCaller({
  userId,
  user,
  locale,
  toolExecutionContext,
  platform,
  relayed = false,
  changeId,
}: {
  /** Calls of a person that belong together. A model cannot choose it. */
  changeId?: string | undefined;
  /** Owner of the files: the caller, or the owner of a shared project. */
  userId: string;
  user: JwtPayloadType;
  locale: CountryLanguage;
  toolExecutionContext: ToolExecutionContext;
  platform: Platform;
  /** The change was made on a connected instance and is applied here. */
  relayed?: boolean;
}): Promise<CortexCaller> {
  const actor = relayed
    ? CortexRevisionSource.SYNC
    : cortexActor({ toolExecutionContext, platform });
  const confirmed = toolExecutionContext.isConfirmedReExecution === true;
  let skillRules: readonly SkillProtectedPathRule[] = [];
  let scope: ChangeScope | null = null;
  if (
    actor === CortexRevisionSource.AI ||
    actor === CortexRevisionSource.BACKGROUND
  ) {
    const { changesFilesUnasked, resolveActiveSkillGuardrails } =
      await import("../../../execute-tool/repository/skill-guardrails");
    const skill = {
      favoriteId: toolExecutionContext.favoriteId,
      skillId: toolExecutionContext.skillId,
    };
    const guardrails = await resolveActiveSkillGuardrails({ ...skill, user });
    skillRules = guardrails?.protectedPaths ?? [];
    // Asked last: most calls have no chat to ask in, or a skill that may. An
    // undo brings back what the user had.
    scope =
      confirmed || toolExecutionContext.cortexUndoId
        ? null
        : changeScope(toolExecutionContext);
    if (scope && (await changesFilesUnasked({ ...skill, user }))) {
      scope = null;
    }
  }
  return {
    userId,
    locale,
    actor,
    isOwner:
      actor === CortexRevisionSource.USER &&
      !user.isPublic &&
      user.id === userId,
    confirmed,
    canAsk: actor === CortexRevisionSource.AI && platform === Platform.AI,
    skillRules,
    requestId:
      (actor === CortexRevisionSource.USER && changeId) ||
      (await changeRequest(toolExecutionContext)),
    // A task of another instance has no row here.
    taskId: relayed ? null : (runningTaskId(toolExecutionContext) ?? null),
    ...(scope && { changeScope: scope }),
  };
}

/** The caller for changes that arrive in a sync delta. */
export function syncCaller(
  userId: string,
  locale: CountryLanguage,
): CortexCaller {
  return {
    userId,
    locale,
    actor: CortexRevisionSource.SYNC,
    isOwner: false,
    confirmed: false,
    skillRules: [],
    requestId: null,
    taskId: null,
  };
}

// ─── Protection ───────────────────────────────────────────────────────────────

/** A path a change touches. `subtree`: everything below it changes too. */
export interface CortexTarget {
  path: string;
  subtree: boolean;
}

interface ProtectionRule {
  path: string;
  mode: CortexProtectionModeValue;
  reason?: string;
}

const RANK: Record<CortexProtectionModeValue, number> = {
  [CortexProtectionMode.NONE]: 0,
  [CortexProtectionMode.CONFIRM]: 1,
  [CortexProtectionMode.BLOCK]: 2,
};

const isAtOrUnder = (path: string, folder: string): boolean =>
  path === folder || path.startsWith(`${folder}/`);

/**
 * The strictest protection a change runs into: on the path, on a folder above
 * it and, when a whole folder changes, on anything inside it.
 */
export function strictestProtection(
  rules: readonly ProtectionRule[],
  targets: readonly CortexTarget[],
): ProtectionRule | null {
  let strictest: ProtectionRule | null = null;
  for (const rule of rules) {
    const reached = targets.some(
      (target) =>
        isAtOrUnder(target.path, rule.path) ||
        (target.subtree && isAtOrUnder(rule.path, target.path)),
    );
    if (
      reached &&
      RANK[rule.mode] > (strictest === null ? 0 : RANK[strictest.mode])
    ) {
      strictest = rule;
    }
  }
  return strictest;
}

async function loadProtection(
  reader: Pick<typeof db, "select">,
  caller: CortexCaller,
): Promise<ProtectionRule[]> {
  if (caller.isOwner) {
    return [];
  }
  const nodes = await reader
    .select({ path: cortexNodes.path, mode: cortexNodes.protectionMode })
    .from(cortexNodes)
    .where(
      and(
        eq(cortexNodes.userId, caller.userId),
        eq(cortexNodes.isDeleted, false),
        ne(cortexNodes.protectionMode, CortexProtectionMode.NONE),
      ),
    );
  return [
    ...caller.skillRules.map((rule) => ({
      path: normalizePath(rule.pathPrefix),
      mode:
        rule.mode === "block"
          ? CortexProtectionMode.BLOCK
          : CortexProtectionMode.CONFIRM,
      reason: rule.reason,
    })),
    ...nodes,
  ];
}

/** Refusals of this module, for callers that treat them as a normal outcome. */
const refusals = new WeakSet<ErrorResponseType>();

export function isProtectionRefusal(result: ErrorResponseType): boolean {
  return refusals.has(result);
}

function refuse(
  caller: CortexCaller,
  kind: "locked" | "needsApproval" | "loosen",
  { path, reason = "" }: ProtectionRule,
): ErrorResponseType {
  const { t } = scopedTranslation.scopedT(caller.locale);
  const refusal =
    kind === "needsApproval"
      ? needsApproval(
          caller.canAsk
            ? t("refused.askWithCard", { path })
            : t("refused.needsApproval", { path }),
          "cortex-needs-approval",
        )
      : withRouteFailureSource(
          fail({
            message:
              kind === "loosen"
                ? t("refused.loosen", { path })
                : reason.trim()
                  ? t("refused.lockedBecause", { path, reason: reason.trim() })
                  : t("refused.locked", { path }),
            errorType: ErrorResponseTypes.FORBIDDEN,
          }),
          "handler-result",
          "cortex-protected",
        );
  markHttpRefusalReported(refusal);
  refusals.add(refusal);
  return refusal;
}

/**
 * The refusal for a change that is not a commit below: skill files and
 * machines, or a call that has to be asked about before it starts. Same rule,
 * same words. Null = allowed.
 */
export async function refuseProtectedPath(
  caller: CortexCaller,
  targets: readonly CortexTarget[],
): Promise<ErrorResponseType | null> {
  return refusalFor(caller, await loadProtection(db, caller), targets);
}

/** The rule a delete reaches, including protection the owner can override. */
export async function inspectProtection(
  caller: CortexCaller,
  targets: readonly CortexTarget[],
): Promise<{
  rule: ProtectionRule | null;
  decision: ReturnType<typeof protectionDecision>;
}> {
  const rules = await loadProtection(db, { ...caller, isOwner: false });
  const rule = strictestProtection(rules, targets);
  return { rule, decision: protectionDecision(caller, rule) };
}

function protectionDecision(
  caller: CortexCaller,
  rule: ProtectionRule | null,
): "locked" | "needsApproval" | null {
  if (caller.isOwner || rule === null) {
    return null;
  }
  if (rule.mode === CortexProtectionMode.BLOCK) {
    return "locked";
  }
  return caller.confirmed ? null : "needsApproval";
}

function refusalFor(
  caller: CortexCaller,
  rules: readonly ProtectionRule[],
  targets: readonly CortexTarget[],
): ErrorResponseType | null {
  const rule = strictestProtection(rules, targets);
  const decision = protectionDecision(caller, rule);
  return rule && decision ? refuse(caller, decision, rule) : null;
}

/** The live files at or below a path. */
export async function liveFilesAt(
  userId: string,
  path: string,
  reader: Pick<typeof db, "select"> = db,
): Promise<string[]> {
  const rows = await reader
    .select({ path: cortexNodes.path })
    .from(cortexNodes)
    .where(
      and(
        eq(cortexNodes.userId, userId),
        eq(cortexNodes.isDeleted, false),
        eq(cortexNodes.nodeType, CortexNodeType.FILE),
        atOrUnderPath(cortexNodes.path, path),
      ),
    );
  return rows.map((row) => row.path);
}

/**
 * The refusal when these existing files need the user's word first
 * (change-scope.ts). New files and pinned rules never do: the owner wants no
 * question before a rule changes. For files the commit below does not write
 * (mounts), like refuseProtectedPath.
 */
export async function refuseUnnamed(
  caller: CortexCaller,
  paths: readonly string[],
  action: CortexChangeAction,
  reader: Pick<typeof db, "select"> = db,
): Promise<ErrorResponseType | null> {
  const refused =
    (await caller.changeScope?.unnamed(reader, paths, action)) ?? [];
  const [first] = refused;
  if (first === undefined) {
    return null;
  }
  const { t } = scopedTranslation.scopedT(caller.locale);
  const refusal = withRouteFailureSource(
    fail({
      message: t("refused.needsProposal", {
        path: first,
        tool: CORTEX_PROPOSE_ALIAS,
        limit: UNNAMED_CHANGES,
      }),
      errorType: ErrorResponseTypes.FORBIDDEN,
    }),
    "handler-result",
    "cortex-needs-proposal",
    { files: refused.length },
  );
  markHttpRefusalReported(refusal);
  return refusal;
}

// ─── Commit ───────────────────────────────────────────────────────────────────

/** A file as it is now: its row, or the template shown until it is written. */
export type CortexCurrentFile = Pick<CortexNode, "content" | "frontmatter">;

/** A file's next state, decided from its current one under the lock. */
export interface CortexNextFile {
  content: string;
  /** Default: parsed from the content. */
  frontmatter?: CortexNode["frontmatter"];
}

export interface CortexPutResult {
  id: string;
  path: string;
  created: boolean;
  /** The text it replaced. Null for a new file. */
  before: string | null;
  /** When the replaced state was saved. Null for a new file or a template. */
  previousUpdatedAt: Date | null;
  content: string;
  frontmatter: CortexNode["frontmatter"];
  size: number;
  updatedAt: Date;
  /** The kept version of `before`. Null when nothing was replaced. */
  revisionId: string | null;
}

/** A file or folder as a connected instance sent it. */
export interface SyncedCortexNode {
  syncId: string;
  path: string;
  content: string | null;
  frontmatter: CortexNode["frontmatter"];
  tags: CortexNode["tags"];
  nodeType: CortexNode["nodeType"];
  updatedAt: Date;
}

const byteSize = (content: string | null): number =>
  content === null ? 0 : Buffer.byteLength(content, "utf8");

/**
 * When a version was kept. Read under the user's lock: the column's default is
 * the transaction's start, which for a commit that waited lies before the
 * versions of the one it waited for.
 */
const KEPT_AT = sql<Date>`clock_timestamp()`;

/**
 * Give versions without a file id the file they belong to. The release before
 * this column keeps writing such versions until the last server is replaced,
 * so every commit and every look at a history does this first.
 *
 * The path alone does not decide: another file may have had it before. A
 * version counts only from the time the file has been there, which is since it
 * was created (the row can be a moment younger than its first version) or
 * since it was moved there. What does not fit keeps no id. Skill and machine
 * files are found by path: their rows are search entries.
 */
export async function adoptVersions(
  writer: Pick<typeof db, "execute">,
  userId: string,
): Promise<void> {
  await writer.execute(sql`
    UPDATE cortex_node_revisions AS r SET node_id = n.id
    FROM cortex_nodes AS n
    WHERE r.user_id = ${userId} AND r.node_id IS NULL
      AND (r.path LIKE '/documents/%' OR r.path LIKE '/memories/%')
      AND n.user_id = r.user_id AND n.path = r.path
      AND r.created_at >= COALESCE(
        (SELECT max(m.created_at) FROM cortex_node_revisions AS m
          WHERE m.node_id = n.id AND m.path = n.path
            AND m.previous_path IS NOT NULL),
        n.created_at - interval '5 seconds')`);
}

/**
 * What the trash holds: the versions that are a file's last one and deleted it.
 * Skill files are not in it, their skill is what comes back.
 */
export function deletedFiles(userId: string): SQL | undefined {
  return and(
    eq(cortexNodeRevisions.userId, userId),
    eq(cortexNodeRevisions.operation, CortexRevisionOperation.DELETE),
    sql`NOT EXISTS (
      SELECT 1 FROM cortex_node_revisions AS later
      WHERE later.node_id = ${cortexNodeRevisions.nodeId}
        AND later.user_id = ${cortexNodeRevisions.userId}
        AND (later.created_at, later.id) > (${cortexNodeRevisions.createdAt}, ${cortexNodeRevisions.id}))`,
    sql`${cortexNodeRevisions.nodeId} IS NOT NULL`,
    sql`NOT EXISTS (
      SELECT 1 FROM cortex_nodes AS live
      WHERE live.id = ${cortexNodeRevisions.nodeId} AND NOT live.is_deleted)`,
  );
}

/** Drop a file's versions beyond the newest CORTEX_REVISION_LIMITS_PER_FILE. */
async function pruneVersions(
  writer: Pick<typeof db, "select" | "delete">,
  ofFile: SQL | undefined,
): Promise<void> {
  const old = writer
    .select({ id: cortexNodeRevisions.id })
    .from(cortexNodeRevisions)
    .where(ofFile)
    .orderBy(desc(cortexNodeRevisions.createdAt), desc(cortexNodeRevisions.id))
    .offset(CORTEX_REVISION_LIMITS_PER_FILE);
  await writer
    .delete(cortexNodeRevisions)
    .where(inArray(cortexNodeRevisions.id, old));
}

/** What stays of a deleted node: its path, so the delete can travel. */
const TOMBSTONE = {
  isDeleted: true,
  content: null,
  size: 0,
  embedding: null,
  contentHash: null,
} as const;

export class CortexStore {
  private changed = false;

  hasChanges(): boolean {
    return this.changed;
  }

  constructor(
    private readonly tx: CortexTransaction,
    private readonly caller: CortexCaller,
    private readonly rules: ProtectionRule[],
    /** Everything one commit changes belongs together. */
    private readonly changeSetId: string,
  ) {}

  private atPath(path: string): ReturnType<typeof and> {
    return and(
      eq(cortexNodes.userId, this.caller.userId),
      eq(cortexNodes.path, path),
    );
  }

  private refusal(...targets: CortexTarget[]): ErrorResponseType | null {
    return refusalFor(this.caller, this.rules, targets);
  }

  private filesBelow(path: string): Promise<string[]> {
    return liveFilesAt(this.caller.userId, path, this.tx);
  }

  /** The row at a path, deleted ones included. */
  private async row(path: string): Promise<CortexNode | null> {
    const [node] = await this.tx
      .select()
      .from(cortexNodes)
      .where(this.atPath(path))
      .limit(1);
    return node ?? null;
  }

  private async keepVersion(version: {
    nodeId: string;
    path: string;
    before: string;
    after: string;
    operation: CortexRevisionOperationValue;
    previousPath?: string;
    protectionMode?: CortexProtectionModeValue;
  }): Promise<string | null> {
    const { before, after, ...rest } = version;
    const [kept] = await this.tx
      .insert(cortexNodeRevisions)
      .values({
        ...rest,
        userId: this.caller.userId,
        beforeContent: before,
        afterContent: after,
        source: this.caller.actor,
        changeSetId: this.changeSetId,
        requestId: this.caller.requestId,
        taskId: this.caller.taskId,
        createdAt: KEPT_AT,
      })
      .returning({ id: cortexNodeRevisions.id });
    return kept?.id ?? null;
  }

  /** Text of the template shown at `path` while the user has no file there. */
  private async templateFile(path: string): Promise<string | null> {
    const entries = await getVirtualTemplateEntries(
      this.caller.userId,
      this.caller.locale,
      path,
      this.tx,
    );
    return entries.find((entry) => entry.path === path)?.content ?? null;
  }

  /** Folders above `path`. A deleted one comes back. */
  private async ensureFolders(path: string): Promise<void> {
    const folders: string[] = [];
    let folder = parentPath(path);
    // Roots ("/documents") are implied and need no row.
    while (folder.lastIndexOf("/") > 0) {
      folders.push(folder);
      folder = parentPath(folder);
    }
    for (const missing of folders.toReversed()) {
      await this.tx
        .insert(cortexNodes)
        .values({
          userId: this.caller.userId,
          path: missing,
          nodeType: CortexNodeType.DIR,
          content: null,
          size: 0,
        })
        .onConflictDoUpdate({
          target: [cortexNodes.userId, cortexNodes.path],
          set: {
            isDeleted: false,
            nodeType: CortexNodeType.DIR,
            content: null,
            size: 0,
            updatedAt: new Date(),
          },
          setWhere: eq(cortexNodes.isDeleted, true),
        });
    }
  }

  /**
   * Create or change one file. `next` sees the current text (null = no such
   * file) and returns the new one, or a refusal that ends the change.
   * Nothing is written before that.
   */
  async put(
    path: string,
    operation: CortexRevisionOperationValue,
    next: (current: CortexCurrentFile | null) => ResponseType<CortexNextFile>,
    {
      createParents = true,
      fileId,
    }: {
      createParents?: boolean;
      /** The file that comes back, with its history. */
      fileId?: string;
    } = {},
  ): Promise<ResponseType<CortexPutResult>> {
    const refusal = this.refusal({ path, subtree: false });
    if (refusal) {
      return refusal;
    }
    let existing = await this.row(path);
    if (fileId && existing && existing.id !== fileId) {
      if (!existing.isDeleted) {
        const { t } = scopedTranslation.scopedT(this.caller.locale);
        return withRouteFailureSource(
          fail({
            message: t("refused.isTaken", { path }),
            errorType: ErrorResponseTypes.CONFLICT,
            expected: true,
          }),
          "handler-result",
          "cortex-path-taken",
        );
      }
      // Another deleted file had this path last: its text is in its versions.
      await this.tx.delete(cortexNodes).where(eq(cortexNodes.id, existing.id));
      existing = null;
    }
    if (
      existing?.nodeType === CortexNodeType.DIR &&
      (!existing.isDeleted || (await this.hasFilesBelow(path)))
    ) {
      const { t } = scopedTranslation.scopedT(this.caller.locale);
      return withRouteFailureSource(
        fail({
          message: t("refused.isFolder", { path }),
          errorType: ErrorResponseTypes.CONFLICT,
        }),
        "handler-result",
        "cortex-file-is-folder",
      );
    }
    let current: CortexCurrentFile | null =
      existing &&
      !existing.isDeleted &&
      existing.nodeType === CortexNodeType.FILE
        ? existing
        : null;
    if (existing === null) {
      const template = await this.templateFile(path);
      if (template !== null) {
        current = {
          content: template,
          frontmatter: parseFrontmatter(template).frontmatter,
        };
      }
    }
    const decided = next(current);
    if (!decided.success) {
      return decided;
    }
    const { content } = decided.data;
    const frontmatter =
      decided.data.frontmatter ?? parseFrontmatter(content).frontmatter;
    if (existing === null || existing.isDeleted) {
      this.caller.changeScope?.made(path);
    } else if (existing.content !== content && !isRule(existing.frontmatter)) {
      const ask = await refuseUnnamed(this.caller, [path], "change", this.tx);
      if (ask) {
        return ask;
      }
    }
    if (createParents) {
      await this.ensureFolders(path);
    }
    const now = new Date();
    const size = byteSize(content);
    const [saved] = await this.tx
      .insert(cortexNodes)
      .values({
        ...(fileId && { id: fileId }),
        userId: this.caller.userId,
        path,
        nodeType: CortexNodeType.FILE,
        content,
        size,
        frontmatter,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [cortexNodes.userId, cortexNodes.path],
        set: {
          content,
          size,
          frontmatter,
          nodeType: CortexNodeType.FILE,
          // Writing over a deleted file brings it back.
          isDeleted: false,
          updatedAt: now,
        },
      })
      .returning({ id: cortexNodes.id });
    const before = current ? (current.content ?? "") : null;
    const pinChanged =
      current !== null && isRule(current.frontmatter) !== isRule(frontmatter);
    const kept =
      before === content && !pinChanged
        ? null
        : await this.keepVersion({
            nodeId: saved.id,
            path,
            before: before ?? "",
            after: content,
            operation:
              before === null ? CortexRevisionOperation.CREATE : operation,
          });
    if (kept !== null) {
      await pruneVersions(this.tx, eq(cortexNodeRevisions.nodeId, saved.id));
    }
    this.changed = true;
    return success({
      id: saved.id,
      path,
      created: existing === null,
      before,
      previousUpdatedAt: existing?.updatedAt ?? null,
      content,
      frontmatter,
      size,
      updatedAt: now,
      revisionId: before === null ? null : kept,
    });
  }

  /** Create a folder, or set the view of an existing one. */
  async folder(
    path: string,
    {
      viewType,
      createParents = true,
    }: { viewType?: CortexViewTypeValue; createParents?: boolean } = {},
  ): Promise<ResponseType<{ created: boolean }>> {
    const existing = await this.row(path);
    if (existing && !existing.isDeleted && !viewType) {
      return success({ created: false });
    }
    const refusal = this.refusal({ path, subtree: false });
    if (refusal) {
      return refusal;
    }
    if (existing && !existing.isDeleted) {
      await this.tx
        .update(cortexNodes)
        .set({ viewType, updatedAt: new Date() })
        .where(eq(cortexNodes.id, existing.id));
      this.changed = true;
      return success({ created: false });
    }
    if (createParents) {
      await this.ensureFolders(path);
    }
    await this.tx
      .insert(cortexNodes)
      .values({
        userId: this.caller.userId,
        path,
        nodeType: CortexNodeType.DIR,
        content: null,
        size: 0,
        viewType: viewType ?? null,
      })
      .onConflictDoUpdate({
        target: [cortexNodes.userId, cortexNodes.path],
        set: {
          ...(viewType ? { viewType } : {}),
          isDeleted: false,
          nodeType: CortexNodeType.DIR,
          content: null,
          size: 0,
          updatedAt: new Date(),
        },
      });
    this.changed = true;
    return success({ created: true });
  }

  /**
   * Delete a file, or a folder with everything in it. The text of every file
   * stays as a version. The row stays as a tombstone, so connected instances
   * learn of the delete; it holds no text and no vector, so no search or
   * prompt can show it again (prod 2026-12-05). Templates that were never
   * written are hidden the same way.
   */
  async remove(path: string): Promise<ResponseType<{ nodesDeleted: number }>> {
    const refusal = this.refusal({ path, subtree: true });
    if (refusal) {
      return refusal;
    }
    const ask = await refuseUnnamed(
      this.caller,
      await this.filesBelow(path),
      "delete",
      this.tx,
    );
    if (ask) {
      return ask;
    }
    const { userId, locale, actor } = this.caller;
    const templates = await getVirtualTemplateEntries(
      userId,
      locale,
      path,
      this.tx,
    );
    const doomed = and(
      eq(cortexNodes.userId, userId),
      eq(cortexNodes.isDeleted, false),
      atOrUnderPath(cortexNodes.path, path),
    );
    // One statement for the whole folder: no text travels through the server.
    await this.tx.execute(sql`
      INSERT INTO ${cortexNodeRevisions}
        (user_id, path, before_content, after_content, source, operation, node_id, change_set_id, request_id, protection_mode, created_at)
      SELECT user_id, path, COALESCE(content, ''), '', ${actor}::text, ${CortexRevisionOperation.DELETE}::text, id, ${this.changeSetId}::uuid, ${this.caller.requestId}::uuid, protection_mode, ${KEPT_AT}
      FROM ${cortexNodes}
      WHERE ${doomed} AND ${cortexNodes.nodeType} = ${CortexNodeType.FILE}`);
    const deleted = await this.tx
      .update(cortexNodes)
      .set({ ...TOMBSTONE, updatedAt: new Date() })
      .where(doomed)
      .returning({ id: cortexNodes.id });
    const hidden = await this.hideTemplates(templates);
    this.changed ||= deleted.length + hidden > 0;
    return success({ nodesDeleted: deleted.length + hidden });
  }

  /**
   * Delete files from the trash for good, versions included. Only the user in
   * person can: this is the one change nothing brings back.
   */
  async erase(
    which: SQL | undefined,
  ): Promise<ResponseType<{ erased: number }>> {
    if (!this.caller.isOwner) {
      const { t } = scopedTranslation.scopedT(this.caller.locale);
      return withRouteFailureSource(
        fail({
          message: t("refused.onlyUserErases"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        }),
        "handler-result",
        "cortex-erase-not-in-person",
      );
    }
    const files = await this.tx
      .select({ id: cortexNodeRevisions.nodeId })
      .from(cortexNodeRevisions)
      .where(and(deletedFiles(this.caller.userId), which));
    const ids = files.flatMap(({ id }) => (id ? [id] : []));
    if (ids.length > 0) {
      await this.tx
        .delete(cortexNodeRevisions)
        .where(
          and(
            eq(cortexNodeRevisions.userId, this.caller.userId),
            inArray(cortexNodeRevisions.nodeId, ids),
          ),
        );
    }
    return success({ erased: ids.length });
  }

  private async hideTemplates(
    entries: readonly VirtualTemplateEntry[],
  ): Promise<number> {
    if (entries.length === 0) {
      return 0;
    }
    const rows = await this.tx
      .insert(cortexNodes)
      .values(
        entries.map((entry) => ({
          userId: this.caller.userId,
          path: entry.path,
          nodeType: entry.nodeType,
          content: null,
          size: 0,
          isDeleted: true,
        })),
      )
      .onConflictDoNothing({ target: [cortexNodes.userId, cortexNodes.path] })
      .returning({ id: cortexNodes.id });
    return rows.length;
  }

  /** Give templates that were never written their own rows. */
  private async writeTemplates(
    entries: readonly VirtualTemplateEntry[],
  ): Promise<void> {
    for (const entry of entries) {
      await this.ensureFolders(entry.path);
      await this.tx
        .insert(cortexNodes)
        .values({
          userId: this.caller.userId,
          path: entry.path,
          nodeType: entry.nodeType,
          content: entry.content,
          size: byteSize(entry.content),
          frontmatter:
            entry.content === null
              ? {}
              : parseFrontmatter(entry.content).frontmatter,
        })
        .onConflictDoNothing({
          target: [cortexNodes.userId, cortexNodes.path],
        });
    }
  }

  /**
   * Move or rename a file, or a folder with everything in it. The caller has
   * checked that `to` is free. History follows the file by its id.
   */
  async move(
    from: string,
    to: string,
  ): Promise<ResponseType<{ nodesAffected: number }>> {
    const refusal = this.refusal(
      { path: from, subtree: true },
      { path: to, subtree: true },
    );
    if (refusal) {
      return refusal;
    }
    const ask = await refuseUnnamed(
      this.caller,
      await this.filesBelow(from),
      "move",
      this.tx,
    );
    if (ask) {
      return ask;
    }
    const { userId, locale, actor } = this.caller;
    const templates = await getVirtualTemplateEntries(
      userId,
      locale,
      from,
      this.tx,
    );
    // Tombstones of files deleted there before hold the unique path.
    await this.tx
      .delete(cortexNodes)
      .where(
        and(
          eq(cortexNodes.userId, userId),
          eq(cortexNodes.isDeleted, true),
          atOrUnderPath(cortexNodes.path, to),
        ),
      );
    await this.ensureFolders(to);
    await this.writeTemplates(templates);
    const moved = and(
      eq(cortexNodes.userId, userId),
      eq(cortexNodes.isDeleted, false),
      atOrUnderPath(cortexNodes.path, from),
    );
    const newPath = sql<string>`${to}::text || substr(${cortexNodes.path}, ${from.length + 1}::int)`;
    await this.tx.execute(sql`
      INSERT INTO ${cortexNodeRevisions}
        (user_id, path, previous_path, before_content, after_content, source, operation, node_id, change_set_id, request_id, created_at)
      SELECT user_id, ${newPath}, path, COALESCE(content, ''), COALESCE(content, ''), ${actor}::text, ${CortexRevisionOperation.MOVE}::text, id, ${this.changeSetId}::uuid, ${this.caller.requestId}::uuid, ${KEPT_AT}
      FROM ${cortexNodes}
      WHERE ${moved} AND ${cortexNodes.nodeType} = ${CortexNodeType.FILE}`);
    const rows = await this.tx
      .update(cortexNodes)
      .set({ path: newPath, updatedAt: new Date() })
      .where(moved)
      .returning({ id: cortexNodes.id });
    // The templates now live at the destination: hide them at the source.
    await this.hideTemplates(templates);
    this.changed ||= rows.length > 0;
    return success({ nodesAffected: rows.length });
  }

  private async hasFilesBelow(path: string): Promise<boolean> {
    const rows = await this.tx
      .select({ id: cortexNodes.id })
      .from(cortexNodes)
      .where(
        and(
          eq(cortexNodes.userId, this.caller.userId),
          eq(cortexNodes.isDeleted, false),
          atOrUnderPath(cortexNodes.path, path),
        ),
      )
      .limit(1);
    return rows.length > 0;
  }

  /**
   * Set a file's or folder's protection. Anyone may add one; only the user in
   * person may loosen it.
   */
  async protect(
    path: string,
    mode: CortexProtectionModeValue,
    /** The answer when nothing exists at `path`. */
    missing: ErrorResponseType,
  ): Promise<ResponseType<{ protectionMode: CortexProtectionModeValue }>> {
    const own = this.rules.find(
      (rule) => rule.path === path && RANK[rule.mode] > RANK[mode],
    );
    if (own) {
      return refuse(this.caller, "loosen", own);
    }
    const [template] = (
      await getVirtualTemplateEntries(
        this.caller.userId,
        this.caller.locale,
        path,
        this.tx,
      )
    ).filter((entry) => entry.path === path);
    if (template) {
      await this.writeTemplates([template]);
    }
    let node = await this.row(path);
    if (!node || node.isDeleted) {
      // A root, or a folder that only exists because files sit in it, gets its
      // row here.
      if (parentPath(path) !== "/" && !(await this.hasFilesBelow(path))) {
        return missing;
      }
      const made = await this.folder(path);
      if (!made.success) {
        return made;
      }
      node = await this.row(path);
    }
    if (node && node.protectionMode !== mode) {
      await this.tx
        .update(cortexNodes)
        .set({ protectionMode: mode, updatedAt: new Date() })
        .where(eq(cortexNodes.id, node.id));
      const text = node.content ?? "";
      await this.keepVersion({
        nodeId: node.id,
        path,
        before: text,
        after: text,
        operation: CortexRevisionOperation.PROTECT,
        protectionMode: mode,
      });
      this.changed = true;
    }
    return success({ protectionMode: mode });
  }

  /**
   * Make a file a rule in every chat, or stop that. A change to the file like
   * any other: a protected file refuses it, and it leaves a version.
   */
  async pin(
    path: string,
    pinned: boolean,
    /** The answer when no file exists at `path`. */
    missing: ErrorResponseType,
  ): Promise<ResponseType<Pick<CortexPutResult, "content" | "frontmatter">>> {
    const existing = await this.row(path);
    // Newer pinned files are loaded first: pinning again must not reorder them.
    if (
      existing &&
      !existing.isDeleted &&
      existing.nodeType === CortexNodeType.FILE &&
      isRule(existing.frontmatter) === pinned
    ) {
      return success({
        content: existing.content ?? "",
        frontmatter: existing.frontmatter,
      });
    }
    return await this.put(
      path,
      pinned ? CortexRevisionOperation.PIN : CortexRevisionOperation.UNPIN,
      (current) =>
        current === null
          ? missing
          : success(
              withPin(
                { content: current.content ?? "", stored: current.frontmatter },
                pinned,
              ),
            ),
    );
  }

  /**
   * Run one change on its own savepoint: when it fails, the rest of the commit
   * stands.
   */
  async separately<T>(change: (store: CortexStore) => Promise<T>): Promise<T> {
    const { result, changed } = await this.tx.transaction(async (tx) => {
      const store = new CortexStore(
        tx,
        this.caller,
        this.rules,
        this.changeSetId,
      );
      const savepointResult = await change(store);
      return { result: savepointResult, changed: store.hasChanges() };
    });
    this.changed ||= changed;
    return result;
  }

  /** Read sync candidates while holding this user's Cortex write lock. */
  async syncCandidates(
    condition: SQL | undefined,
  ): Promise<Pick<CortexNode, "id" | "syncId" | "path" | "updatedAt">[]> {
    return await this.tx
      .select({
        id: cortexNodes.id,
        syncId: cortexNodes.syncId,
        path: cortexNodes.path,
        updatedAt: cortexNodes.updatedAt,
      })
      .from(cortexNodes)
      .where(and(eq(cortexNodes.userId, this.caller.userId), condition));
  }

  /**
   * Apply a node from a connected instance over the local one. It may arrive
   * under another path: both paths count as changed.
   */
  async putSynced(
    localId: string,
    remote: SyncedCortexNode,
  ): Promise<ResponseType<{ id: string }>> {
    const [current] = await this.tx
      .select()
      .from(cortexNodes)
      .where(this.ownNode(localId))
      .limit(1)
      .for("update");
    // Last writer wins, decided here: the file can have changed since the
    // caller looked it up.
    if (!current || current.updatedAt > remote.updatedAt) {
      return success({ id: localId });
    }
    const refusal = this.refusal(
      { path: remote.path, subtree: false },
      { path: current.path, subtree: false },
    );
    if (refusal) {
      return refusal;
    }
    const before = current.isDeleted ? null : current.content;
    const moved = current.path !== remote.path;
    await this.tx
      .update(cortexNodes)
      .set(this.syncedValues(remote))
      .where(this.ownNode(localId));
    this.changed = true;
    if (
      remote.nodeType === CortexNodeType.FILE &&
      (moved || before !== remote.content)
    ) {
      await this.keepVersion({
        nodeId: localId,
        path: remote.path,
        before: before ?? "",
        after: remote.content ?? "",
        operation:
          before === null
            ? CortexRevisionOperation.CREATE
            : before === remote.content
              ? CortexRevisionOperation.MOVE
              : CortexRevisionOperation.WRITE,
        ...(moved && { previousPath: current.path }),
      });
      await pruneVersions(this.tx, eq(cortexNodeRevisions.nodeId, localId));
    }
    return success({ id: localId });
  }

  /** Add nodes from a connected instance that are new here, in one go. */
  async addSynced(remotes: readonly SyncedCortexNode[]): Promise<{
    refused: number;
  }> {
    const allowed = remotes.filter(
      (remote) => this.refusal({ path: remote.path, subtree: false }) === null,
    );
    if (allowed.length > 0) {
      const rows = await this.tx
        .insert(cortexNodes)
        .values(
          allowed.map((remote) => ({
            ...this.syncedValues(remote),
            userId: this.caller.userId,
          })),
        )
        .returning({
          id: cortexNodes.id,
          path: cortexNodes.path,
          nodeType: cortexNodes.nodeType,
          content: cortexNodes.content,
        });
      const files = rows.filter((row) => row.nodeType === CortexNodeType.FILE);
      this.changed ||= rows.length > 0;
      if (files.length > 0) {
        await this.tx.insert(cortexNodeRevisions).values(
          files.map((file) => ({
            userId: this.caller.userId,
            nodeId: file.id,
            path: file.path,
            beforeContent: "",
            afterContent: file.content ?? "",
            source: this.caller.actor,
            operation: CortexRevisionOperation.CREATE,
            changeSetId: this.changeSetId,
            requestId: this.caller.requestId,
            taskId: this.caller.taskId,
            createdAt: KEPT_AT,
          })),
        );
      }
    }
    return { refused: remotes.length - allowed.length };
  }

  /**
   * Apply a delete from a connected instance to one node. `deletedAt` stays the
   * remote time, so the delete does not travel back as news.
   */
  async removeSynced(
    localId: string,
    deletedAt: Date,
  ): Promise<ResponseType<{ deleted: boolean }>> {
    const [node] = await this.tx
      .select()
      .from(cortexNodes)
      .where(this.ownNode(localId))
      .limit(1)
      .for("update");
    if (!node || node.isDeleted || node.updatedAt > deletedAt) {
      return success({ deleted: false });
    }
    const refusal = this.refusal({ path: node.path, subtree: false });
    if (refusal) {
      return refusal;
    }
    if (node.nodeType === CortexNodeType.FILE) {
      await this.keepVersion({
        nodeId: localId,
        path: node.path,
        before: node.content ?? "",
        after: "",
        operation: CortexRevisionOperation.DELETE,
        protectionMode: node.protectionMode,
      });
    }
    await this.tx
      .update(cortexNodes)
      .set({ ...TOMBSTONE, updatedAt: deletedAt })
      .where(this.ownNode(localId));
    this.changed = true;
    return success({ deleted: true });
  }

  private ownNode(id: string): ReturnType<typeof and> {
    return and(
      eq(cortexNodes.id, id),
      eq(cortexNodes.userId, this.caller.userId),
    );
  }

  private syncedValues(remote: SyncedCortexNode): SyncedCortexNode & {
    size: number;
    isDeleted: boolean;
  } {
    return {
      ...remote,
      // Never trust the size on the wire.
      size: byteSize(remote.content),
      // A newer live node brings a deleted one back.
      isDeleted: false,
    };
  }
}

/**
 * Run changes to a user's files as one commit: all of them or none, one user
 * at a time across all servers. `within` joins a transaction already open.
 */
export async function commitCortex<T>(
  caller: CortexCaller,
  change: (store: CortexStore) => Promise<T>,
  within?: CortexTransaction,
): Promise<T> {
  const run = async (
    tx: CortexTransaction,
  ): Promise<{ result: T; changed: boolean }> => {
    await tx.execute(
      sql`SELECT pg_advisory_xact_lock(hashtextextended(${`cortex:${caller.userId}`}, 0))`,
    );
    await adoptVersions(tx, caller.userId);
    const changeSetId = crypto.randomUUID();
    const store = new CortexStore(
      tx,
      caller,
      await loadProtection(tx, caller),
      changeSetId,
    );
    const result = await change(store);
    return { result, changed: store.hasChanges() };
  };
  if (within) {
    return (await run(within)).result;
  }
  const { result, changed } = await db.transaction(run);
  if (changed) {
    publishCortexListChange(
      caller.userId,
      createEndpointLogger(false, caller.locale),
    );
  }
  return result;
}

/**
 * Keep the version of a skill or machine file that was just changed: it has no
 * row here, its mount wrote it.
 */
export async function keepMountVersion(
  caller: CortexCaller,
  version: {
    path: string;
    before: string;
    after: string;
    operation: CortexRevisionOperationValue;
  },
): Promise<string | null> {
  if (version.before === version.after) {
    return null;
  }
  const [kept] = await db
    .insert(cortexNodeRevisions)
    .values({
      userId: caller.userId,
      path: version.path,
      beforeContent: version.before,
      afterContent: version.after,
      source: caller.actor,
      operation: version.operation,
      requestId: caller.requestId,
      taskId: caller.taskId,
    })
    .returning({ id: cortexNodeRevisions.id });
  await pruneVersions(
    db,
    and(
      eq(cortexNodeRevisions.userId, caller.userId),
      eq(cortexNodeRevisions.path, version.path),
      isNull(cortexNodeRevisions.nodeId),
    ),
  );
  return kept?.id ?? null;
}
