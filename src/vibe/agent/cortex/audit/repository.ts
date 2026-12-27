import "server-only";

import { and, desc, eq, sql } from "drizzle-orm";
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
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  auditFindings,
  type FileReadState,
  isAudited,
  readStates,
} from "../_shared/read-ledger";
import { normalizePath, normalizeToCanonicalPath } from "../repository";
import { type AuditFinding, cortexAuditFindings, cortexAudits } from "./db";
import type {
  CortexAuditRequestOutput,
  CortexAuditResponseOutput,
} from "./definition";
import type { CortexAuditT } from "./i18n";

/** Files named per call, so a long workspace is worked off in batches. */
const NEXT_FILES = 10;
/** Room for the other fields of the answer. */
const ENVELOPE_CHARS = 4_000;

export class CortexAuditRepository {
  /**
   * Keep findings and answer with what is still open. A finding counts only
   * for a file that reached the model whole in its present state.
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
    const { threadId, cortexLedger } = toolExecutionContext;
    if (!threadId || !cortexLedger) {
      return fail({
        message: t("post.errors.onlyInChat"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    try {
      const counted = await readStates({
        context: toolExecutionContext,
        user,
        folder: data.path,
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
      for (const { path: rawPath, finding } of data.findings ?? []) {
        const path = normalizeToCanonicalPath(normalizePath(rawPath), locale);
        const file = byPath.get(path) ?? byPath.get(`${path}.md`);
        if (file?.state === "read") {
          accepted.set(file.path, { finding, checkedAt: file.updatedAt });
        } else {
          const state = file?.state ?? "missing";
          rejected.push({ path, reason: t(`post.rejected.${state}`), state });
        }
      }
      const findings = await CortexAuditRepository.keep({
        userId: user.id,
        threadId,
        folder,
        accepted,
        restart: data.restart === true,
      });

      const isDone = (file: FileReadState): boolean =>
        isAudited(file, findings);
      const open = files.filter((file) => !isDone(file));
      const done = files.filter(isDone);
      const room = cortexLedger.resultCharLimit - ENVELOPE_CHARS;
      const page: CortexAuditResponseOutput["allFindings"] = [];
      let chars = 0;
      const from = data.findingsFrom ?? 0;
      // Findings are read back once at the end, not with every batch.
      if (open.length === 0 || data.findingsFrom !== undefined) {
        for (const file of done.slice(from)) {
          const item = {
            path: file.path,
            finding: findings.get(file.path)?.finding ?? "",
          };
          chars += JSON.stringify(item).length;
          if (page.length > 0 && chars > room) {
            break;
          }
          page.push(item);
        }
      }
      const next = from + page.length;
      return success({
        folder,
        filesDone: done.length,
        filesTotal: files.length,
        complete: open.length === 0,
        note:
          open.length === 0
            ? t("post.state.complete", { total: files.length })
            : t("post.state.open", {
                done: done.length,
                total: files.length,
                open: open.length,
              }),
        toCheck: open
          .slice(0, NEXT_FILES)
          .map(({ path, state }) => ({ path, read: state === "read" })),
        rejected,
        allFindings: page,
        ...(page.length > 0 && next < done.length && { findingsNext: next }),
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

  /** Add findings to the audit of this chat and folder; one call at a time. */
  private static async keep({
    userId,
    threadId,
    folder,
    accepted,
    restart,
  }: {
    userId: string;
    threadId: string;
    folder: string;
    accepted: ReadonlyMap<string, AuditFinding>;
    restart: boolean;
  }): Promise<Map<string, AuditFinding>> {
    return db.transaction(async (tx) => {
      await tx.execute(
        sql`SELECT pg_advisory_xact_lock(hashtextextended(${`cortex-audit:${userId}:${threadId}:${folder}`}, 0))`,
      );
      const [open] = restart
        ? []
        : await tx
            .select({ id: cortexAudits.id })
            .from(cortexAudits)
            .where(
              and(
                eq(cortexAudits.userId, userId),
                eq(cortexAudits.threadId, threadId),
                eq(cortexAudits.folder, folder),
              ),
            )
            .orderBy(desc(cortexAudits.createdAt))
            .limit(1);
      const [audit] = open
        ? await tx
            .update(cortexAudits)
            .set({ updatedAt: new Date() })
            .where(eq(cortexAudits.id, open.id))
            .returning({ id: cortexAudits.id })
        : await tx
            .insert(cortexAudits)
            .values({ userId, threadId, folder })
            .returning({ id: cortexAudits.id });
      if (!audit) {
        return new Map();
      }
      if (accepted.size > 0) {
        await tx
          .insert(cortexAuditFindings)
          .values(
            [...accepted].map(([path, finding]) => ({
              auditId: audit.id,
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
      return auditFindings(tx, audit.id);
    });
  }
}
