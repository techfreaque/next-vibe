/**
 * Company access for attachments: the caller's role in the company and the
 * role sets that may upload, manage (see deleted files, delete any file).
 */

import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { CompanyMember } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { recordAttachments } from "../db";
import { scopedTranslation } from "../i18n";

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
