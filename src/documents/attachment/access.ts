/**
 * Company access for attachments: the caller's role in the company and the
 * role sets that may upload, manage (see deleted files, delete any file).
 */

import "server-only";

import { eq, ne, or, type SQL } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { CompanyMember } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import {
  isOwnOrManagedReport,
  loadReportAccess,
  reportTakesReceipts,
  seesAllReports,
} from "@/expenses/shared/access";

import { recordAttachments } from "../db";
import { AttachmentRecordType } from "../enum";
import { scopedTranslation } from "../i18n";
import type { AttachmentRecordTypeKey } from "./record-resolver";

export type CompanyRole = CompanyMember["role"];

/** Roles that may upload files. VIEWER reads only. */
export const ATTACHMENT_WRITE_ROLES: readonly CompanyRole[] = [
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
  CompanyMemberRole.MEMBER,
  CompanyMemberRole.ACCOUNTANT,
];

/** Roles that may delete any file and list deleted files. */
export const ATTACHMENT_MANAGE_ROLES: readonly CompanyRole[] = [
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
];

export function canDeleteAttachment(
  role: CompanyRole,
  userId: string,
  uploaderId: string | null,
): boolean {
  return (
    ATTACHMENT_MANAGE_ROLES.includes(role) ||
    (userId === uploaderId && ATTACHMENT_WRITE_ROLES.includes(role))
  );
}

/** The caller's active role in the company, or null when not a member. */
export async function companyRole(
  userId: string,
  companyId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
  client: Pick<typeof db, "select"> = db,
): Promise<CompanyRole | null> {
  const member = await CompanyAuthRepository.requireMember(
    userId,
    companyId,
    CompanyMemberRole.VIEWER,
    logger,
    locale,
    client,
  );
  return member.success ? member.data.role : null;
}

export function forbidden(locale: CountryLanguage): ErrorResponseType {
  const { t } = scopedTranslation.scopedT(locale);
  return fail({
    message: t("errors.forbidden.description"),
    errorType: ErrorResponseTypes.FORBIDDEN,
  });
}

export function notFound(locale: CountryLanguage): ErrorResponseType {
  const { t } = scopedTranslation.scopedT(locale);
  return fail({
    message: t("errors.notFound.description"),
    errorType: ErrorResponseTypes.NOT_FOUND,
  });
}

export function serverError(locale: CountryLanguage): ErrorResponseType {
  const { t } = scopedTranslation.scopedT(locale);
  return fail({
    message: t("errors.server.description"),
    errorType: ErrorResponseTypes.INTERNAL_ERROR,
  });
}

/**
 * Files the caller's role may not see in a company listing: receipts on
 * expense reports that are neither their own nor of an employee they
 * manage. Undefined when the role sees every record.
 */
export function hiddenRecordsFilter(
  role: CompanyRole,
  companyId: string,
  userId: string,
): SQL | undefined {
  if (seesAllReports(role)) {
    return undefined;
  }
  return or(
    ne(recordAttachments.recordType, AttachmentRecordType.EXPENSE_REPORT),
    isOwnOrManagedReport(recordAttachments.recordId, companyId, userId),
  );
}

/**
 * Record-level access on top of company membership. An expense report is
 * NOT_FOUND unless the caller may read the report itself; every other
 * record is open to all members. `acceptsFiles` is false once the record
 * takes no new uploads (posted, paid or cancelled expense report).
 */
export async function recordAccess(
  userId: string,
  companyId: string,
  recordType: AttachmentRecordTypeKey,
  recordId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<{ acceptsFiles: boolean }>> {
  if (recordType !== AttachmentRecordType.EXPENSE_REPORT) {
    return success({ acceptsFiles: true });
  }
  const access = await loadReportAccess(recordId, userId, logger, locale);
  if (!access.success) {
    return access.errorType === ErrorResponseTypes.NOT_FOUND
      ? notFound(locale)
      : serverError(locale);
  }
  if (access.data.report.companyId !== companyId) {
    return notFound(locale);
  }
  return success({ acceptsFiles: reportTakesReceipts(access.data.report) });
}

/** Metadata of one attachment (no bytes), or undefined when the id is unknown. */
export async function findAttachment(
  attachmentId: string,
): Promise<
  | Omit<typeof recordAttachments.$inferSelect, "contents" | "deletedByUserId">
  | undefined
> {
  const [row] = await db
    .select({
      id: recordAttachments.id,
      companyId: recordAttachments.companyId,
      recordType: recordAttachments.recordType,
      recordId: recordAttachments.recordId,
      filename: recordAttachments.filename,
      mimeType: recordAttachments.mimeType,
      length: recordAttachments.length,
      sha256: recordAttachments.sha256,
      note: recordAttachments.note,
      tags: recordAttachments.tags,
      uploadedByUserId: recordAttachments.uploadedByUserId,
      createdAt: recordAttachments.createdAt,
      deletedAt: recordAttachments.deletedAt,
    })
    .from(recordAttachments)
    .where(eq(recordAttachments.id, attachmentId))
    .limit(1);
  return row;
}
