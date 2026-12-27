import "server-only";

/**
 * Read ledger: how much of the files this conversation has really read, and
 * what it changed (T-244).
 *
 * A model asked to check the whole Cortex read 22 files and judged all 70:
 * nothing in front of it said how many there were. Every Cortex lookup of an
 * AI run therefore carries the count. A file counts as read only when every
 * line of its current state reached the model.
 */
import { and, desc, eq, sql } from "drizzle-orm";
import { getPreferredName } from "next-vibe/core/core-utils/path";
import type {
  CortexFileReads,
  CortexLedger,
  ToolExecutionContext,
} from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatMessages } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import {
  type AuditFinding,
  cortexAuditFindings,
  cortexAudits,
} from "../audit/db";
import {
  CORTEX_AUDIT_ALIAS,
  CORTEX_READ_ALIAS,
  CORTEX_WRITE_ALIAS,
} from "../constants";
import {
  CORTEX_READ_MAX_BYTES,
  type ReadLineRange,
  readLineRange,
} from "../read/line-range";
import {
  DOCUMENTS_PREFIX,
  getMountPrefix,
  MEMORIES_PREFIX,
  normalizePath,
  normalizeToCanonicalPath,
} from "../repository";
import { indexPath } from "../workspace-index";
import type { CortexCoverage } from "./coverage-schema";

const COUNTED_ROOTS: readonly string[] = [
  MEMORIES_PREFIX,
  DOCUMENTS_PREFIX,
  "/skills",
  "/favorites",
  "/tasks",
];
/** Automatic collections and machines: nobody means them by "all my files". */
const UNCOUNTED_ROOTS = ["/threads", "/uploads", "/searches", "/gens"];
/** Unread files named per listing; the numbers give the rest. */
const UNREAD_SHOWN = 20;
/** Changed files named in the prompt; the number gives the rest. */
const CHANGED_SHOWN = 20;
/** Room the path, the link and the other fields take next to the content. */
const RESULT_ENVELOPE_CHARS = 2_000;
/** Messages walked back for earlier reads. More would only undercount. */
const HISTORY_MESSAGES = 5_000;

/** Live files are read with or without `.md`; stored names are exact. */
function readKey(path: string): string {
  return path.startsWith(`${MEMORIES_PREFIX}/`) ||
    path.startsWith(`${DOCUMENTS_PREFIX}/`)
    ? path
    : path.replace(/\.md$/, "");
}

/** Whether the pages together cover every line of the file. */
export function isFullyRead({
  totalLines,
  spans,
}: Pick<CortexFileReads, "totalLines" | "spans">): boolean {
  let covered = 0;
  for (const [first, last] of spans.toSorted((a, b) => a[0] - b[0])) {
    if (first > covered + 1) {
      return false;
    }
    covered = Math.max(covered, last);
  }
  return covered >= totalLines;
}

/**
 * The page of a file that fits into one result of this run, cut between lines.
 * The only cut a read gets: the general limit on tool results would shorten it
 * later without the page numbers knowing.
 */
export function readPageForModel(
  content: string,
  range: ReadLineRange,
  ledger: CortexLedger | undefined,
): ReturnType<typeof readLineRange> {
  let page = readLineRange(content, range);
  if (!ledger) {
    return page;
  }
  const room = ledger.resultCharLimit - RESULT_ENVELOPE_CHARS;
  let chars = JSON.stringify(page.content).length;
  while (chars > room) {
    const bytes = Buffer.byteLength(page.content);
    const maxBytes = Math.floor(
      (Math.min(bytes, range.maxBytes ?? CORTEX_READ_MAX_BYTES) * room * 0.95) /
        chars,
    );
    page = readLineRange(content, { ...range, maxBytes });
    chars = JSON.stringify(page.content).length;
  }
  return page;
}

interface ReadPageRecord {
  path: string;
  totalLines: number;
  firstLine: number;
  lastLine: number;
  /** The page began inside its first line. */
  startByte: number;
  next?: { startLine: number; startByte: number };
  seenAt: number;
}

function addPage(ledger: CortexLedger, page: ReadPageRecord): void {
  const key = readKey(page.path);
  const known = ledger.files.get(key);
  if (known && known.seenAt > page.seenAt) {
    return;
  }
  // A page of a newer state says nothing about the older ones.
  const file: CortexFileReads =
    known?.seenAt === page.seenAt || (known && !isStored(page.path))
      ? { ...known, totalLines: page.totalLines, seenAt: page.seenAt }
      : { totalLines: page.totalLines, spans: [], seenAt: page.seenAt };
  const continues =
    page.startByte === 0 ||
    (file.openAt?.line === page.firstLine &&
      file.openAt.byte === page.startByte);
  const first = continues ? page.firstLine : page.firstLine + 1;
  const open = page.next !== undefined && page.next.startByte > 0;
  const last = open ? page.lastLine - 1 : page.lastLine;
  if (last >= first) {
    file.spans = [...file.spans, [first, last]];
  }
  file.openAt =
    open && page.next && (continues || page.next.startLine > page.firstLine)
      ? { line: page.next.startLine, byte: page.next.startByte }
      : undefined;
  ledger.files.set(key, file);
}

function isStored(path: string): boolean {
  return (
    path.startsWith(`${MEMORIES_PREFIX}/`) ||
    path.startsWith(`${DOCUMENTS_PREFIX}/`)
  );
}

/** Keep a read of this run. */
export function recordCortexRead(
  context: ToolExecutionContext | undefined,
  startByte: number | undefined,
  read: {
    responsePath: string;
    nodeType: string;
    totalLines?: number;
    updatedAt: Date;
    page?: {
      firstLine: number;
      lastLine: number;
      next?: { startLine: number; startByte: number };
    };
  },
): void {
  const ledger = context?.cortexLedger;
  if (!ledger || read.nodeType !== "file" || !read.page || !read.totalLines) {
    return;
  }
  addPage(ledger, {
    path: read.responsePath,
    totalLines: read.totalLines,
    firstLine: read.page.firstLine,
    lastLine: read.page.lastLine,
    startByte: startByte ?? 0,
    next: read.page.next,
    // A live file has no state of its own here: what changes after this
    // moment is unread.
    seenAt: isStored(read.responsePath)
      ? read.updatedAt.getTime()
      : Date.now(),
  });
}

/**
 * The model knows a text it wrote itself, and stays informed about a file it
 * had read whole before its own edit.
 */
export function recordOwnChange(
  context: ToolExecutionContext | undefined,
  change: {
    path: string;
    content: string;
    updatedAt: Date;
    /** State of the file before the change. */
    previousUpdatedAt: Date | null;
    /** The model sent the whole text, not a part of it. */
    whole: boolean;
  },
): void {
  const ledger = context?.cortexLedger;
  if (!ledger) {
    return;
  }
  const key = readKey(change.path);
  const known = ledger.files.get(key);
  const knewAll =
    known !== undefined &&
    known.seenAt === change.previousUpdatedAt?.getTime() &&
    isFullyRead(known);
  if (!change.whole && !knewAll) {
    return;
  }
  const totalLines = change.content.split("\n").length;
  ledger.files.set(key, {
    totalLines,
    spans: [[1, totalLines]],
    seenAt: change.updatedAt.getTime(),
  });
}

/** Add the reads of earlier turns on this branch, compacted ones included. */
async function loadEarlierReads(
  threadId: string,
  ledger: CortexLedger,
): Promise<void> {
  if (!ledger.branchTipId) {
    return;
  }
  const room = ledger.resultCharLimit;
  // A result is stored plain or as { result: ... }. Only numbers leave the
  // database, never the file text.
  const { rows } = await db.execute<{
    tool: string | null;
    wrapped: string | null;
    path: string | null;
    content: number | string | null;
    totalLines: number | string | null;
    firstLine: number | string | null;
    lastLine: number | string | null;
    nextLine: number | string | null;
    nextByte: number | string | null;
    startByte: number | string | null;
    updatedAt: string | null;
    readAt: number | string;
    written: number | string | null;
  }>(sql`
    /* cortex-read-ledger */
    WITH RECURSIVE branch AS (
      SELECT id, parent_id, 1 AS depth
      FROM ${chatMessages}
      WHERE id = ${ledger.branchTipId} AND thread_id = ${threadId}
      UNION ALL
      SELECT m.id, m.parent_id, b.depth + 1
      FROM ${chatMessages} m
      INNER JOIN branch b ON m.id = b.parent_id AND m.thread_id = ${threadId}
      WHERE b.depth < ${HISTORY_MESSAGES}
    ), calls AS MATERIALIZED (
      SELECT b.depth, m.created_at, m.metadata->'toolCall' AS call
      FROM branch b
      INNER JOIN ${chatMessages} m ON m.id = b.id
      WHERE m.role = ${ChatMessageRole.TOOL}
    ), results AS MATERIALIZED (
      SELECT depth, created_at, call->>'toolName' AS tool,
        call->'args'->>'toolName' AS wrapped,
        COALESCE(call->'args'->'input', call->'args') AS args,
        CASE WHEN jsonb_typeof(call->'result'->'result') = 'object'
          THEN call->'result'->'result' ELSE call->'result' END AS result
      FROM calls
    )
    SELECT tool, wrapped, result->>'responsePath' AS path,
      length((result->'content')::text) AS content,
      result->>'totalLines' AS "totalLines",
      result->'page'->>'firstLine' AS "firstLine",
      result->'page'->>'lastLine' AS "lastLine",
      result->'page'->'next'->>'startLine' AS "nextLine",
      result->'page'->'next'->>'startByte' AS "nextByte",
      args->>'startByte' AS "startByte",
      result->>'updatedAt' AS "updatedAt",
      extract(epoch FROM created_at) * 1000 AS "readAt",
      length(result->>'responseContent')
        - length(replace(result->>'responseContent', chr(10), '')) + 1 AS written
    FROM results
    WHERE result->>'responsePath' IS NOT NULL
      AND (jsonb_typeof(result->'page') = 'object'
        OR result->>'responseContent' IS NOT NULL)
    ORDER BY depth DESC
  `);
  for (const row of rows) {
    const names = [row.tool, row.wrapped].map((name) =>
      name === null ? null : getPreferredName(name),
    );
    const updatedAt = row.updatedAt ? Date.parse(row.updatedAt) : Number.NaN;
    if (!row.path || Number.isNaN(updatedAt)) {
      continue;
    }
    const seenAt = isStored(row.path) ? updatedAt : Number(row.readAt);
    if (names.includes(CORTEX_WRITE_ALIAS) && Number(row.written) > 0) {
      const totalLines = Number(row.written);
      addPage(ledger, {
        path: row.path,
        totalLines,
        firstLine: 1,
        lastLine: totalLines,
        startByte: 0,
        seenAt,
      });
      continue;
    }
    // A page over the limit was cut after it was read, by older versions of
    // cortex-read or for a smaller model. How much arrived is not known.
    if (
      !names.includes(CORTEX_READ_ALIAS) ||
      !Number(row.totalLines) ||
      !Number(row.firstLine) ||
      Number(row.content) > room
    ) {
      continue;
    }
    addPage(ledger, {
      path: row.path,
      totalLines: Number(row.totalLines),
      firstLine: Number(row.firstLine),
      lastLine: Number(row.lastLine),
      startByte: Number(row.startByte ?? 0),
      next:
        row.nextLine === null
          ? undefined
          : {
              startLine: Number(row.nextLine),
              startByte: Number(row.nextByte ?? 0),
            },
      seenAt,
    });
  }
}

/** Reads of this run and of the turns before it. */
async function loadLedger(
  context: ToolExecutionContext,
  ledger: CortexLedger,
): Promise<void> {
  if (context.threadId) {
    ledger.earlier ??= loadEarlierReads(context.threadId, ledger);
  }
  await ledger.earlier;
}

export interface FileReadState {
  path: string;
  size: number | null;
  updatedAt: Date;
  /** "changed": read, but in an older state. */
  state: "read" | "partly" | "changed" | "unread";
}

/**
 * Every file under a folder with what this conversation knows of it, or null
 * outside an AI run and for roots that are not counted.
 */
export async function readStates({
  context,
  user,
  folder: rawFolder,
  locale,
}: {
  context: ToolExecutionContext | undefined;
  user: JwtPrivatePayloadType;
  folder: string;
  locale: CountryLanguage;
}): Promise<{ folder: string; files: FileReadState[] } | null> {
  const ledger = context?.cortexLedger;
  if (!ledger) {
    return null;
  }
  const folder = normalizeToCanonicalPath(normalizePath(rawFolder), locale);
  const roots =
    folder === "/"
      ? COUNTED_ROOTS
      : COUNTED_ROOTS.includes(getMountPrefix(folder, locale) ?? "")
        ? [folder]
        : [];
  if (roots.length === 0) {
    return null;
  }
  const scope = {
    userId: user.id,
    locale,
    isAdmin: user.roles.includes(UserPermissionRole.ADMIN),
  };
  const [listings] = await Promise.all([
    Promise.all(roots.map((root) => indexPath(scope, root))),
    loadLedger(context, ledger),
  ]);
  const files = listings
    .flatMap(({ entries }) => entries)
    // An unwritten template holds nothing of the user's.
    .filter((entry) => entry.nodeType === "file" && !entry.template)
    .map((entry): FileReadState => {
      const file = ledger.files.get(readKey(entry.path));
      const state = !file
        ? "unread"
        : entry.updatedAt.getTime() > file.seenAt
          ? "changed"
          : isFullyRead(file)
            ? "read"
            : "partly";
      return {
        path: entry.path,
        size: entry.size,
        updatedAt: entry.updatedAt,
        state,
      };
    });
  return { folder, files };
}

/**
 * The folder's coverage, or undefined where nothing is counted. A failed count
 * is an error row and no number: the lookup itself still answers.
 */
export async function cortexCoverage({
  logger,
  nameUnread,
  ...params
}: Parameters<typeof readStates>[0] & {
  logger: EndpointLogger;
  /** Listings name the unread files; a read only counts them. */
  nameUnread: boolean;
}): Promise<CortexCoverage | undefined> {
  try {
    const counted = await readStates(params);
    if (!counted) {
      return undefined;
    }
    const { folder, files } = counted;
    const count = (state: FileReadState["state"]): number =>
      files.filter((file) => file.state === state).length;
    const filesRead = count("read");
    const filesPartlyRead = count("partly");
    const filesChangedSince = count("changed");
    const unread = files.filter(({ state }) => state !== "read");
    return {
      folder,
      filesRead,
      filesTotal: files.length,
      ...(filesPartlyRead > 0 && { filesPartlyRead }),
      ...(filesChangedSince > 0 && { filesChangedSince }),
      // Before the first read the listing itself is the unread list.
      ...(nameUnread &&
        unread.length > 0 &&
        filesRead + filesPartlyRead + filesChangedSince > 0 && {
          unread: unread.slice(0, UNREAD_SHOWN).map(({ path }) => path),
        }),
      ...(folder === "/" && { notCounted: UNCOUNTED_ROOTS }),
    };
  } catch (error) {
    logger.error("Cortex coverage count failed", parseError(error));
    return undefined;
  }
}

/** The newest "check everything" of this chat, when files are still open. */
async function openAudit(
  params: Parameters<typeof readStates>[0],
): Promise<string | null> {
  const threadId = params.context?.threadId;
  if (!threadId) {
    return null;
  }
  const [audit] = await db
    .select({ id: cortexAudits.id, folder: cortexAudits.folder })
    .from(cortexAudits)
    .where(
      and(
        eq(cortexAudits.threadId, threadId),
        eq(cortexAudits.userId, params.user.id),
      ),
    )
    .orderBy(desc(cortexAudits.updatedAt))
    .limit(1);
  const counted = audit
    ? await readStates({ ...params, folder: audit.folder })
    : null;
  if (!audit || !counted) {
    return null;
  }
  const findings = await auditFindings(db, audit.id);
  const done = counted.files.filter((file) => isAudited(file, findings)).length;
  return done < counted.files.length
    ? `The check of ${audit.folder} started with ${CORTEX_AUDIT_ALIAS} is not finished: ${done} of ${counted.files.length} files have a finding.`
    : null;
}

/** The findings of one "check everything" by file. */
export async function auditFindings(
  store: Pick<typeof db, "select">,
  auditId: string,
): Promise<Map<string, AuditFinding>> {
  const rows = await store
    .select({
      path: cortexAuditFindings.path,
      finding: cortexAuditFindings.finding,
      checkedAt: cortexAuditFindings.checkedAt,
    })
    .from(cortexAuditFindings)
    .where(eq(cortexAuditFindings.auditId, auditId));
  return new Map(rows.map(({ path, ...finding }) => [path, finding]));
}

/** Whether the finding is about the file as it is now, whoever changed it. */
export function isAudited(
  file: Pick<FileReadState, "path" | "updatedAt">,
  findings: ReadonlyMap<string, AuditFinding>,
): boolean {
  const kept = findings.get(file.path);
  return (
    kept !== undefined && file.updatedAt.getTime() <= kept.checkedAt.getTime()
  );
}

/**
 * The true numbers of this run, in front of the model before it writes its
 * answer. Null until the run has read or changed something.
 */
export async function renderCortexReceipt(params: {
  context: ToolExecutionContext | undefined;
  user: JwtPrivatePayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
}): Promise<string | null> {
  const ledger = params.context?.cortexLedger;
  if (!ledger) {
    return null;
  }
  const audit = await openAudit({ ...params, folder: "/" }).catch(
    (error) => {
      params.logger.error("Open Cortex audit lookup failed", parseError(error));
      return null;
    },
  );
  if (!audit && ledger.files.size === 0 && ledger.changes.size === 0) {
    return null;
  }
  const coverage = await cortexCoverage({
    ...params,
    folder: "/",
    nameUnread: false,
  });
  const changed = [...ledger.changes];
  const more = changed.length - CHANGED_SHOWN;
  return [
    "**Counted by the server (not an estimate):**",
    coverage
      ? `This conversation has read ${coverage.filesRead} of ${coverage.filesTotal} files completely${coverage.filesPartlyRead ? `, ${coverage.filesPartlyRead} partly` : ""}${coverage.filesChangedSince ? `, ${coverage.filesChangedSince} changed after they were read` : ""}. Chats, uploads, searches and generated files are not counted.`
      : null,
    changed.length > 0
      ? `This turn changed ${changed.length} ${changed.length === 1 ? "file" : "files"}: ${changed.slice(0, CHANGED_SHOWN).join(", ")}${more > 0 ? ` and ${more} more` : ""}.`
      : "This turn changed no files.",
    audit,
    "Use these numbers when you say what you checked or changed. Do not call files checked that were not read.",
  ]
    .filter(Boolean)
    .join(" ");
}
