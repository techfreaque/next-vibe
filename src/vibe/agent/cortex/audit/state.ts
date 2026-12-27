import "server-only";

/**
 * Where a check of many files stands. The list of files comes from the
 * workspace itself and "checked" from the stored findings, so the numbers are
 * the platform's own. The tool and the prompt both read them here.
 */
import { and, desc, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";

import {
  changedSince,
  type CountedFile,
  countedFiles,
} from "../_shared/read-ledger";
import { type AuditFinding, cortexAuditFindings, cortexAudits } from "./db";

export type CheckRow = typeof cortexAudits.$inferSelect;

export interface CheckState {
  id: string;
  folder: string;
  startedAt: Date;
  closedAt: Date | null;
  checked: Array<{ path: string; finding: string }>;
  /** Files without a finding about their present state. */
  open: string[];
}

/** The newest check of a chat that this user started. */
export async function latestCheck(
  store: Pick<typeof db, "select">,
  {
    userId,
    threadId,
    folder,
  }: { userId: string; threadId: string; folder?: string },
): Promise<CheckRow | undefined> {
  const [row] = await store
    .select()
    .from(cortexAudits)
    .where(
      and(
        eq(cortexAudits.userId, userId),
        eq(cortexAudits.threadId, threadId),
        folder === undefined ? undefined : eq(cortexAudits.folder, folder),
      ),
    )
    .orderBy(desc(cortexAudits.createdAt))
    .limit(1);
  return row;
}

/** The findings of one check by file. */
export async function checkFindings(
  store: Pick<typeof db, "select">,
  checkId: string,
): Promise<Map<string, AuditFinding>> {
  const rows = await store
    .select({
      path: cortexAuditFindings.path,
      finding: cortexAuditFindings.finding,
      checkedAt: cortexAuditFindings.checkedAt,
    })
    .from(cortexAuditFindings)
    .where(eq(cortexAuditFindings.auditId, checkId))
    .orderBy(cortexAuditFindings.path);
  return new Map(rows.map(({ path, ...finding }) => [path, finding]));
}

/** Whether the finding is about the file as it is now, whoever changed it. */
export function isChecked(
  file: Pick<CountedFile, "path" | "updatedAt">,
  findings: ReadonlyMap<string, AuditFinding>,
): boolean {
  const kept = findings.get(file.path);
  return kept !== undefined && !changedSince(file, kept.checkedAt.getTime());
}

/**
 * A closed check stays as it was: files that change or appear later belong to
 * the next one. An open check follows the workspace.
 */
export async function checkState(
  row: CheckRow,
  user: JwtPrivatePayloadType,
  locale: CountryLanguage,
): Promise<CheckState> {
  const findings = await checkFindings(db, row.id);
  const base = {
    id: row.id,
    folder: row.folder,
    startedAt: row.createdAt,
    closedAt: row.closedAt,
  };
  if (row.closedAt) {
    return {
      ...base,
      checked: [...findings].map(([path, { finding }]) => ({ path, finding })),
      open: [],
    };
  }
  const files =
    (await countedFiles({ user, folder: row.folder, locale }))?.files ?? [];
  const checked: CheckState["checked"] = [];
  const open: string[] = [];
  for (const file of files) {
    if (isChecked(file, findings)) {
      const finding = findings.get(file.path)?.finding ?? "";
      checked.push({ path: file.path, finding });
    } else {
      open.push(file.path);
    }
  }
  return { ...base, checked, open };
}
