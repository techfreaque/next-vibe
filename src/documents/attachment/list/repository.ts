/**
 * Attachment List Repository
 * Pages one company's files (metadata only), resolves each record's label
 * with one query per record type on the page and counts files per type.
 * Without a company it opens the caller's first company by name.
 */

import "server-only";

import {
  and,
  asc,
  count,
  desc,
  eq,
  ilike,
  isNull,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  activeCompanyOperationsMembership,
  companies,
  companyMembers,
} from "@/companies/db";
import { documentSearchPattern } from "@/finance/document-list";

import { recordAttachments } from "../../db";
import { AttachmentRecordType, AttachmentRecordTypeDB } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  ATTACHMENT_MANAGE_ROLES,
  ATTACHMENT_WRITE_ROLES,
  canDeleteAttachment,
  companyRole,
  forbidden,
  hiddenRecordsFilter,
  recordAccess,
  serverError,
} from "../shared/access";
import {
  type AttachmentRecordTypeKey,
  recordResolvers,
  type RecordSummary,
} from "../shared/record-resolver";
import type {
  AttachmentListRequestOutput,
  AttachmentListResponseOutput,
} from "./definition";

export class AttachmentListRepository {
  static async list(
    userId: string,
    data: AttachmentListRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AttachmentListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const pageSize = data.pageSize;
    const empty: AttachmentListResponseOutput = {
      selectedCompanyId: null,
      canWrite: false,
      canManage: false,
      total: 0,
      currentPage: 1,
      pageSizeApplied: pageSize,
      countsByType: {},
      attachments: [],
    };
    try {
      let companyId = data.companyId;
      if (!companyId) {
        const [first] = await db
          .select({ companyId: companyMembers.companyId })
          .from(companyMembers)
          .innerJoin(companies, eq(companies.id, companyMembers.companyId))
          .where(
            and(
              eq(companyMembers.userId, userId),
              activeCompanyOperationsMembership(),
              eq(companies.isActive, true),
            ),
          )
          .orderBy(asc(companies.name))
          .limit(1);
        if (!first) {
          return success(empty);
        }
        companyId = first.companyId;
      }
      const role = await companyRole(userId, companyId, logger, locale);
      if (!role) {
        return forbidden(locale);
      }
      const canManage = ATTACHMENT_MANAGE_ROLES.includes(role);
      if (data.includeDeleted && !canManage) {
        return fail({
          message: t("errors.includeDeleted"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      let acceptsFiles = true;
      if (data.recordType && data.recordId) {
        const record = await recordAccess(
          userId,
          companyId,
          role,
          data.recordType,
          data.recordId,
          logger,
          locale,
        );
        if (
          !record.success &&
          (data.recordType !== AttachmentRecordType.EXPENSE_REPORT ||
            record.errorType !== ErrorResponseTypes.NOT_FOUND)
        ) {
          return record;
        }
        acceptsFiles = record.success && record.data.acceptsFiles;
      }

      // Conditions without the record type, so group counts cover every type.
      const base: (SQL | undefined)[] = [
        eq(recordAttachments.companyId, companyId),
        hiddenRecordsFilter(role, companyId, userId),
        data.includeDeleted ? undefined : isNull(recordAttachments.deletedAt),
        data.recordId
          ? eq(recordAttachments.recordId, data.recordId)
          : undefined,
        data.folder
          ? sql`lower(${recordAttachments.folder}) = lower(${data.folder})`
          : undefined,
        data.tag
          ? sql`${recordAttachments.tags} @> ${JSON.stringify([data.tag])}::jsonb`
          : undefined,
      ];
      const company = companyId;
      const search = data.search?.trim();
      if (search) {
        const pattern = documentSearchPattern(search);
        base.push(
          or(
            ilike(recordAttachments.filename, pattern),
            ilike(recordAttachments.folder, pattern),
            ilike(recordAttachments.note, pattern),
            ...AttachmentRecordTypeDB.map((type) =>
              recordResolvers[type].matchesLabel(db, company, type, pattern),
            ),
          ),
        );
      }
      const where = and(
        ...base,
        data.recordType
          ? eq(recordAttachments.recordType, data.recordType)
          : undefined,
      );

      const [totals, groups] = await Promise.all([
        db.select({ value: count() }).from(recordAttachments).where(where),
        db
          .select({ type: recordAttachments.recordType, value: count() })
          .from(recordAttachments)
          .where(and(...base))
          .groupBy(recordAttachments.recordType),
      ]);
      const total = totals[0]?.value ?? 0;
      const lastPage = Math.max(1, Math.ceil(total / pageSize));
      const page = Math.min(data.page, lastPage);

      const rows = await db
        .select({
          id: recordAttachments.id,
          filename: recordAttachments.filename,
          folder: recordAttachments.folder,
          mimeType: recordAttachments.mimeType,
          length: recordAttachments.length,
          recordType: recordAttachments.recordType,
          recordId: recordAttachments.recordId,
          note: recordAttachments.note,
          tags: recordAttachments.tags,
          uploadedBy: users.publicName,
          uploadedByUserId: recordAttachments.uploadedByUserId,
          createdAt: recordAttachments.createdAt,
          deletedAt: recordAttachments.deletedAt,
        })
        .from(recordAttachments)
        .leftJoin(users, eq(users.id, recordAttachments.uploadedByUserId))
        .where(where)
        .orderBy(desc(recordAttachments.createdAt), desc(recordAttachments.id))
        .limit(pageSize)
        .offset((page - 1) * pageSize);

      // One label query per record type present on the page.
      const idsByType = new Map<AttachmentRecordTypeKey, Set<string>>();
      for (const row of rows) {
        const ids = idsByType.get(row.recordType) ?? new Set<string>();
        ids.add(row.recordId);
        idsByType.set(row.recordType, ids);
      }
      const summaries = new Map<string, RecordSummary>();
      await Promise.all(
        [...idsByType].map(async ([type, ids]) => {
          const described = await recordResolvers[type].describe(
            db,
            companyId,
            [...ids],
          );
          for (const [id, summary] of described) {
            summaries.set(`${type}:${id}`, summary);
          }
        }),
      );

      return success({
        selectedCompanyId: companyId,
        canWrite: acceptsFiles && ATTACHMENT_WRITE_ROLES.includes(role),
        canManage,
        total,
        currentPage: page,
        pageSizeApplied: pageSize,
        countsByType: Object.fromEntries(
          groups.map((group) => [group.type, group.value]),
        ),
        attachments: rows.map((row) => {
          const summary = summaries.get(`${row.recordType}:${row.recordId}`);
          return {
            ...row,
            recordLabel: summary?.label ?? "",
            isEvidence: summary?.evidence ?? false,
            canDelete:
              row.deletedAt === null &&
              !summary?.evidence &&
              canDeleteAttachment(role, userId, row.uploadedByUserId),
          };
        }),
      });
    } catch (error) {
      logger.error("Attachment list failed", parseError(error));
      return serverError(locale);
    }
  }
}
