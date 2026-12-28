import "server-only";

import { eq, sql } from "drizzle-orm";
import type {
  CortexLedger,
  ToolExecutionContext,
} from "next-vibe/core/execution-context";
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
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  type FileReadState,
  readPageWithin,
  readStates,
  recordCortexRead,
  unreadFrom,
} from "../_shared/read-ledger";
import { CORTEX_AUDIT_ALIAS, CORTEX_READ_ALIAS } from "../constants";
import { scopedTranslation as readTranslation } from "../read/i18n";
import { CortexReadRepository } from "../read/repository";
import { normalizePath, normalizeToCanonicalPath } from "../repository";
import { type AuditFinding, cortexAuditFindings, cortexAudits } from "./db";
import type {
  CortexAuditRequestOutput,
  CortexAuditResponseOutput,
} from "./definition";
import type { CortexAuditT } from "./i18n";
import { checkFindings, isChecked, latestCheck } from "./state";

/** Files handed over per call, when their texts are short. */
const BATCH_FILES = 20;
/** Room for the other fields of the answer. */
const ENVELOPE_CHARS = 4_000;
/** Room the path and the line numbers of one file take next to its text. */
const FILE_CHARS = 400;
/** A smaller rest of the room is not worth the beginning of another file. */
const MIN_PAGE_CHARS = 1_000;

type Batch = Pick<CortexAuditResponseOutput, "toCheck" | "rejected">;

export class CortexAuditRepository {
  /**
   * Keep findings and hand over the next files that have none. A finding
   * counts only for a file whose whole present text reached the model.
   */
  static async audit({
    data,
    user,
    locale,
    toolExecutionContext,
    logger,
    t,
  }: {
    data: CortexAuditRequestOutput;
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    toolExecutionContext: ToolExecutionContext;
    logger: EndpointLogger;
    t: CortexAuditT;
  }): Promise<ResponseType<CortexAuditResponseOutput>> {
    const { threadId, cortexLedger: ledger } = toolExecutionContext;
    if (!threadId || !ledger) {
      return fail({
        message: t("post.errors.onlyInChat"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    try {
      const current = await latestCheck(db, { userId: user.id, threadId });
      const goesOn =
        current !== undefined &&
        (current.closedAt === null || current.id === ledger.check?.id);
      const counted = await readStates({
        context: toolExecutionContext,
        user,
        folder: data.path ?? (goesOn ? current.folder : "/"),
        locale,
      });
      if (!counted) {
        return fail({
          message: t("post.errors.notCounted"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const { folder, files } = counted;
      const byPath = new Map(files.map((file) => [file.path, file]));
      const rejected: CortexAuditResponseOutput["rejected"] = [];
      const accepted = new Map<string, AuditFinding>();
      for (const { path: rawPath, status, finding } of data.findings ?? []) {
        const path = normalizeToCanonicalPath(normalizePath(rawPath), locale);
        const file = byPath.get(path) ?? byPath.get(`${path}.md`);
        const text = status === "finding" ? (finding?.trim() ?? "") : "";
        if (file?.state === "read" && status === "finding" && text === "") {
          rejected.push({
            path,
            reason: t("post.rejected.empty"),
            state: "empty",
          });
        } else if (file?.state === "read") {
          accepted.set(file.path, {
            finding: text,
            checkedAt: file.updatedAt,
          });
        } else {
          const state = file?.state ?? "missing";
          rejected.push({ path, reason: t(`post.rejected.${state}`), state });
        }
      }
      const check = await CortexAuditRepository.keep({
        userId: user.id,
        threadId,
        folder,
        accepted,
        restart: data.restart === true,
        readsBack: data.findingsFrom !== undefined,
        ledger,
      });
      if (!check) {
        logger.error("Cortex audit was not stored", { threadId });
        return fail({
          message: t("post.errors.server.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      const { findings } = check;
      const open = files.filter((file) => !isChecked(file, findings));
      const done = files.filter((file) => isChecked(file, findings));
      // Reading a closed check back does not look for newer files.
      const complete =
        open.length === 0 || (check.closed && data.findingsFrom !== undefined);
      if (complete !== check.closed) {
        await db
          .update(cortexAudits)
          .set({ closedAt: complete ? new Date() : null })
          .where(eq(cortexAudits.id, check.id));
      }
      const batch = complete
        ? { toCheck: [], rejected: [] }
        : await CortexAuditRepository.nextBatch({
            open,
            repeat: accepted.size === 0,
            user,
            locale,
            toolExecutionContext,
            ledger,
            handed: check.handed,
            logger,
            t,
          });

      const found = done.flatMap(({ path }) => {
        const finding = findings.get(path)?.finding;
        return finding ? [{ path, finding }] : [];
      });
      // Findings are read back once at the end, not with every batch.
      const from = data.findingsFrom ?? 0;
      const page =
        complete || data.findingsFrom !== undefined
          ? CortexAuditRepository.pageOf(
              found.slice(from),
              ledger.resultCharLimit - ENVELOPE_CHARS,
            )
          : [];
      const counts = {
        done: done.length,
        total: complete ? done.length : files.length,
      };
      return success({
        folder,
        filesDone: counts.done,
        filesTotal: counts.total,
        complete,
        note: complete
          ? t("post.state.complete", { total: counts.total })
          : t("post.state.open", { ...counts, open: open.length }),
        next: CortexAuditRepository.nextStep(folder, complete, batch, t),
        toCheck: batch.toCheck,
        rejected: [...rejected, ...batch.rejected],
        allFindings: page,
        ...(page.length > 0 &&
          from + page.length < found.length && {
            findingsNext: from + page.length,
          }),
      });
    } catch (error) {
      logger.error("Cortex audit failed", {
        threadId,
        error: parseError(error),
      });
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** What the model does now, with the complete call: no schema lookup. */
  private static nextStep(
    folder: string,
    complete: boolean,
    batch: Batch,
    t: CortexAuditT,
  ): string {
    if (complete) {
      return t("post.next.complete");
    }
    const [first, second] = batch.toCheck;
    if (!first) {
      return t("post.next.unreadable");
    }
    const call = `${CORTEX_AUDIT_ALIAS} ${JSON.stringify({
      path: folder,
      findings: [
        { path: first.path, status: "finding", finding: "..." },
        ...(second ? [{ path: second.path, status: "clean" }] : []),
      ],
    })}`;
    return batch.toCheck.some(({ content }) => content !== undefined)
      ? t("post.next.check", { call })
      : t("post.next.owed", { call, read: CORTEX_READ_ALIAS });
  }

  private static pageOf<T extends { path: string; finding: string }>(
    items: readonly T[],
    room: number,
  ): T[] {
    const page: T[] = [];
    let chars = 0;
    for (const item of items) {
      chars += JSON.stringify(item).length;
      if (page.length > 0 && chars > room) {
        break;
      }
      page.push(item);
    }
    return page;
  }

  /**
   * The text of the next open files, as much as one result holds. A long file
   * goes on in the next call where this one stopped.
   */
  private static async nextBatch({
    open,
    repeat,
    user,
    locale,
    toolExecutionContext,
    ledger,
    handed,
    logger,
    t,
  }: {
    open: readonly FileReadState[];
    /** This call brought no finding. */
    repeat: boolean;
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    toolExecutionContext: ToolExecutionContext;
    ledger: CortexLedger;
    handed: Set<string>;
    logger: EndpointLogger;
    t: CortexAuditT;
  }): Promise<Batch> {
    // Whole texts the run already holds and still owes a finding for.
    const owed = open.filter(
      ({ path, state }) => state === "read" && handed.has(path),
    );
    const batch: Batch = {
      toCheck: owed
        .slice(0, BATCH_FILES)
        .map(({ path }) => ({ path, read: true })),
      rejected: [],
    };
    // More text before the first one is answered would only pile up.
    if (repeat && owed.length > 0) {
      return batch;
    }
    const { t: readT } = readTranslation.scopedT(locale);
    let room = ledger.resultCharLimit - ENVELOPE_CHARS;
    for (const file of open) {
      if (batch.toCheck.length >= BATCH_FILES || room < MIN_PAGE_CHARS) {
        break;
      }
      if (owed.includes(file)) {
        continue;
      }
      const read = await CortexReadRepository.readFile({
        userId: user.id,
        user,
        locale,
        path: file.path,
        maxBytes: Number.MAX_SAFE_INTEGER,
        resolveByName: false,
        logger,
        t: readT,
      });
      if (!read.success || read.data.nodeType !== "file") {
        batch.rejected.push({
          path: file.path,
          reason: t("post.rejected.unreadable"),
          state: "unreadable",
        });
        continue;
      }
      // The first part of a file this check hands over starts at its top.
      const start = handed.has(file.path)
        ? unreadFrom(ledger, file)
        : { startLine: 1, startByte: 0 };
      const { content, page, totalLines } = readPageWithin(
        read.data.content,
        { ...start, maxBytes: Number.MAX_SAFE_INTEGER },
        Math.max(room - FILE_CHARS, MIN_PAGE_CHARS / 2),
      );
      const { updatedAt } = read.data;
      recordCortexRead(toolExecutionContext, start.startByte, {
        responsePath: file.path,
        nodeType: "file",
        totalLines,
        updatedAt,
        page,
      });
      handed.add(file.path);
      batch.toCheck.push({
        path: file.path,
        read: false,
        content,
        totalLines,
        page,
        updatedAt,
        ...(start.startByte > 0 && { startByte: start.startByte }),
      });
      room -= JSON.stringify(content).length + FILE_CHARS;
    }
    return batch;
  }

  /** Add findings to the check of this chat and folder; one call at a time. */
  private static async keep({
    userId,
    threadId,
    folder,
    accepted,
    restart,
    readsBack,
    ledger,
  }: {
    userId: string;
    threadId: string;
    folder: string;
    accepted: ReadonlyMap<string, AuditFinding>;
    restart: boolean;
    /** The call pages through the findings of a check that may be closed. */
    readsBack: boolean;
    ledger: CortexLedger;
  }): Promise<{
    id: string;
    closed: boolean;
    findings: Map<string, AuditFinding>;
    handed: Set<string>;
  } | null> {
    const kept = await db.transaction(async (tx) => {
      await tx.execute(
        sql`SELECT pg_advisory_xact_lock(hashtextextended(${`cortex-audit:${userId}:${threadId}:${folder}`}, 0))`,
      );
      const last = restart
        ? undefined
        : await latestCheck(tx, { userId, threadId, folder });
      // A finished check is over: asked again in a later turn, it starts anew.
      const goesOn =
        last !== undefined &&
        (last.closedAt === null || readsBack || last.id === ledger.check?.id);
      const [check] = goesOn
        ? await tx
            .update(cortexAudits)
            .set({ updatedAt: new Date() })
            .where(eq(cortexAudits.id, last.id))
            .returning()
        : await tx
            .insert(cortexAudits)
            .values({ userId, threadId, folder })
            .returning();
      if (!check) {
        return null;
      }
      if (accepted.size > 0) {
        await tx
          .insert(cortexAuditFindings)
          .values(
            [...accepted].map(([path, finding]) => ({
              auditId: check.id,
              userId,
              path,
              ...finding,
            })),
          )
          .onConflictDoUpdate({
            target: [cortexAuditFindings.auditId, cortexAuditFindings.path],
            set: {
              finding: sql`excluded.finding`,
              checkedAt: sql`excluded.checked_at`,
            },
          });
      }
      return {
        id: check.id,
        closed: check.closedAt !== null,
        findings: await checkFindings(tx, check.id),
      };
    });
    if (!kept) {
      return null;
    }
    if (ledger.check?.id !== kept.id) {
      ledger.check = { id: kept.id, handed: new Set() };
    }
    return { ...kept, handed: ledger.check.handed };
  }
}
