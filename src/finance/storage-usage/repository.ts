/**
 * Storage use for one company, read from the stored file sizes of the
 * accounting originals archive and the record attachments (live and removed;
 * removed files keep their bytes for the audit trail until retention allows
 * a purge).
 */

import "server-only";

import {
  and,
  type Column,
  desc,
  eq,
  gte,
  isNotNull,
  isNull,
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
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { SenseActor } from "next-vibe/dataflow/engine/executor";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { recordAttachments } from "@/documents/db";
import { accountingOriginals } from "@/finance/document-archive/db";
import {
  monthKey,
  monthRange,
  monthStart,
} from "@/finance/ledger-trends/model";

import type { StorageUsageRequest, StorageUsageResponse } from "./definition";
import { StorageStore, type StorageStoreType } from "./enum";
import { readStorageFigures, storageGrowthRange } from "./figures";
import { scopedTranslation } from "./i18n";
import { storageUsageDashboard } from "./layout";
import { buildGrowth, BYTES_PER_MB, projectStorage } from "./model";

const GROWTH_WINDOW = 12;
const LARGEST_LIMIT = 10;

function bytes(column: Column): SQL<string> {
  return sql<string>`coalesce(sum(${column}), 0)`;
}

export class StorageUsageRepository {
  static async dashboard(
    data: StorageUsageRequest,
    actor: SenseActor,
    logger: EndpointLogger,
  ): Promise<ResponseType<StorageUsageResponse>> {
    const { locale, user } = actor;
    if (!user.id) {
      const { t } = scopedTranslation.scopedT(locale);
      return fail({
        message: t("errors.unauthorized.description"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    const report = await this.calculate(data, user.id, logger, locale);
    if (!report.success) {
      return report;
    }
    if (data.figures?.length) {
      return success({
        ...report.data,
        ...readStorageFigures(report.data, locale, data.figures, data.range),
      });
    }
    const { t } = scopedTranslation.scopedT(locale);
    const { pricePerGbMonth, priceCurrency, quotaMb } = data;
    const result = await SenseDashboardRepository.open({
      shipped: storageUsageDashboard,
      title: t("title"),
      actor,
      companyId: data.companyId,
      canShare: await CompanyAuthRepository.managesCompany(
        user.id,
        data.companyId,
        logger,
        locale,
      ),
      period: data.period,
      editing: data.editing,
      defaultRange: storageGrowthRange(
        report.data.growth,
        report.data.snapshotAt,
      ),
      sourceParams: {
        ...(pricePerGbMonth === undefined ? {} : { pricePerGbMonth }),
        ...(priceCurrency === undefined ? {} : { priceCurrency }),
        ...(quotaMb === undefined ? {} : { quotaMb }),
      },
      logger,
    });
    return result.success
      ? success({ ...report.data, ...result.data })
      : result;
  }

  static async calculate(
    data: StorageUsageRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
    today?: Date,
  ): Promise<ResponseType<StorageUsageResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const auth = await CompanyAuthRepository.requireMember(
      userId,
      data.companyId,
      CompanyMemberRole.MEMBER,
      logger,
      locale,
    );
    if (!auth.success) {
      return auth;
    }

    try {
      const loaded = await db.transaction(
        async (tx) => {
          const [company] = await tx
            .select({
              name: companies.name,
              currency: companies.currency,
              snapshotAt: sql`transaction_timestamp()`.mapWith(
                accountingOriginals.recordedAt,
              ),
            })
            .from(companies)
            .where(eq(companies.id, data.companyId))
            .limit(1);
          if (!company) {
            return null;
          }
          const snapshotAt = today ?? company.snapshotAt;
          const months = monthRange(monthKey(snapshotAt), GROWTH_WINDOW);
          const windowStart = monthStart(months[0]);
          const count = sql<string>`count(*)`;

          const [originals] = await tx
            .select({ files: count, bytes: bytes(accountingOriginals.length) })
            .from(accountingOriginals)
            .where(eq(accountingOriginals.companyId, data.companyId));
          const attachmentTotals = await tx
            .select({
              removed: sql<boolean>`${recordAttachments.deletedAt} is not null`,
              files: count,
              bytes: bytes(recordAttachments.length),
            })
            .from(recordAttachments)
            .where(eq(recordAttachments.companyId, data.companyId))
            .groupBy(sql`${recordAttachments.deletedAt} is not null`);

          const duplicates = tx
            .select({
              copies: sql<number>`count(*)`.as("copies"),
              size: sql<number>`max(${recordAttachments.length})`.as("size"),
            })
            .from(recordAttachments)
            .where(
              and(
                eq(recordAttachments.companyId, data.companyId),
                isNull(recordAttachments.deletedAt),
              ),
            )
            .groupBy(recordAttachments.sha256)
            .having(sql`count(*) > 1`)
            .as("duplicates");
          const [duplicate] = await tx
            .select({
              files: sql<string>`coalesce(sum(${duplicates.copies} - 1), 0)`,
              bytes: sql<string>`coalesce(sum((${duplicates.copies} - 1) * ${duplicates.size}), 0)`,
            })
            .from(duplicates);

          const originalMonth = sql<string>`to_char(${accountingOriginals.recordedAt} AT TIME ZONE 'UTC', 'YYYY-MM')`;
          const originalGrowth = await tx
            .select({
              month: originalMonth,
              files: count,
              bytes: bytes(accountingOriginals.length),
            })
            .from(accountingOriginals)
            .where(
              and(
                eq(accountingOriginals.companyId, data.companyId),
                gte(accountingOriginals.recordedAt, windowStart),
              ),
            )
            .groupBy(originalMonth);
          const attachmentMonth = sql<string>`to_char(date_trunc('month', ${recordAttachments.createdAt}), 'YYYY-MM')`;
          const attachmentGrowth = await tx
            .select({
              month: attachmentMonth,
              files: count,
              bytes: bytes(recordAttachments.length),
            })
            .from(recordAttachments)
            .where(
              and(
                eq(recordAttachments.companyId, data.companyId),
                gte(recordAttachments.createdAt, windowStart),
              ),
            )
            .groupBy(attachmentMonth);

          const largestOriginals = await tx
            .select({
              id: accountingOriginals.id,
              filename: accountingOriginals.filename,
              bytes: accountingOriginals.length,
              storedAt: accountingOriginals.recordedAt,
            })
            .from(accountingOriginals)
            .where(eq(accountingOriginals.companyId, data.companyId))
            .orderBy(desc(accountingOriginals.length))
            .limit(LARGEST_LIMIT);
          const largestAttachments = await tx
            .select({
              id: recordAttachments.id,
              filename: recordAttachments.filename,
              bytes: recordAttachments.length,
              storedAt: recordAttachments.createdAt,
              removed: isNotNull(recordAttachments.deletedAt),
            })
            .from(recordAttachments)
            .where(eq(recordAttachments.companyId, data.companyId))
            .orderBy(desc(recordAttachments.length))
            .limit(LARGEST_LIMIT);

          return {
            company,
            snapshotAt,
            months,
            originals,
            attachmentTotals,
            duplicate,
            originalGrowth,
            attachmentGrowth,
            largestOriginals,
            largestAttachments,
          };
        },
        { isolationLevel: "repeatable read", accessMode: "read only" },
      );
      if (!loaded) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const live = loaded.attachmentTotals.find((row) => !row.removed);
      const removed = loaded.attachmentTotals.find((row) => row.removed);
      const stores: {
        store: StorageStoreType;
        files: number;
        bytes: number;
      }[] = [
        {
          store: StorageStore.ORIGINALS,
          files: Number(loaded.originals?.files ?? 0),
          bytes: Number(loaded.originals?.bytes ?? 0),
        },
        {
          store: StorageStore.ATTACHMENTS,
          files: Number(live?.files ?? 0),
          bytes: Number(live?.bytes ?? 0),
        },
        {
          store: StorageStore.DELETED_ATTACHMENTS,
          files: Number(removed?.files ?? 0),
          bytes: Number(removed?.bytes ?? 0),
        },
      ];
      const totalBytes = stores.reduce((s, store) => s + store.bytes, 0);
      const totalFiles = stores.reduce((s, store) => s + store.files, 0);

      const added = new Map<string, { bytes: number; files: number }>();
      for (const row of [
        ...loaded.originalGrowth,
        ...loaded.attachmentGrowth,
      ]) {
        const entry = added.get(row.month) ?? { bytes: 0, files: 0 };
        entry.bytes += Number(row.bytes);
        entry.files += Number(row.files);
        added.set(row.month, entry);
      }
      const addedInWindow = [...added.values()].reduce(
        (s, entry) => s + entry.bytes,
        0,
      );
      const growth = buildGrowth(
        loaded.months,
        added,
        totalBytes - addedInWindow,
      );
      const quotaBytes = data.quotaMb ? data.quotaMb * BYTES_PER_MB : null;
      const projection = projectStorage(
        totalBytes,
        growth,
        data.pricePerGbMonth ?? null,
        quotaBytes,
      );

      const largestFiles = [
        ...loaded.largestOriginals.map((file) => ({
          id: file.id,
          store: StorageStore.ORIGINALS,
          filename: file.filename,
          bytes: file.bytes,
          storedAt: file.storedAt.toISOString().slice(0, 10),
        })),
        ...loaded.largestAttachments.map((file) => ({
          id: file.id,
          store: file.removed
            ? StorageStore.DELETED_ATTACHMENTS
            : StorageStore.ATTACHMENTS,
          filename: file.filename,
          bytes: file.bytes,
          storedAt: file.storedAt.toISOString().slice(0, 10),
        })),
      ]
        .toSorted((a, b) => b.bytes - a.bytes)
        .slice(0, LARGEST_LIMIT);

      return success({
        reportCompanyName: loaded.company.name,
        snapshotAt: loaded.snapshotAt.toISOString(),
        priceCurrencyResponse:
          data.priceCurrency || (loaded.company.currency ?? "EUR"),
        totalBytes,
        totalFiles,
        stores,
        duplicateBytes: Number(loaded.duplicate?.bytes ?? 0),
        duplicateFiles: Number(loaded.duplicate?.files ?? 0),
        growth,
        ...projection,
        largestFiles,
      });
    } catch (error) {
      logger.error("Storage usage failed", parseError(error), {
        companyId: data.companyId,
      });
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
