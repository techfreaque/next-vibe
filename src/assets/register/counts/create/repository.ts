import "server-only";

import { and, eq, like, lte, ne, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";

import { fixedAssets } from "../../../db";
import { AssetStatus } from "../../../enum";
import {
  fixedAssetAssignments,
  fixedAssetCountLines,
  fixedAssetCounts,
} from "../../db";
import { AssetCountStatus } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { findDepartment, registerCompany } from "../../server";
import type {
  AssetCountCreateRequest,
  AssetCountCreateResponse,
} from "./definition";

export class AssetCountCreateRepository {
  static async create(
    data: AssetCountCreateRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AssetCountCreateResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      return await db.transaction(async (tx) => {
        const company = await registerCompany(
          userId,
          data.companyId,
          CompanyMemberRole.ACCOUNTANT,
          logger,
          locale,
          tx,
        );
        if (!company.success) {
          return company;
        }
        // Serialize count numbering per company.
        await tx
          .select({ id: companies.id })
          .from(companies)
          .where(eq(companies.id, data.companyId))
          .for("update");
        if (data.scopeDepartmentId) {
          const department = await findDepartment(
            tx,
            data.companyId,
            data.scopeDepartmentId,
          );
          if (!department) {
            return fail({
              message: t("errors.departmentInvalid"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
        }

        const assets = await tx
          .select({
            id: fixedAssets.id,
            inventoryNumber: fixedAssets.inventoryNumber,
            name: fixedAssets.name,
            location: fixedAssets.location,
            responsiblePerson: fixedAssets.responsiblePerson,
            acquisitionCost: fixedAssets.acquisitionCost,
            currency: fixedAssets.currency,
          })
          .from(fixedAssets)
          .leftJoin(
            fixedAssetAssignments,
            eq(fixedAssetAssignments.assetId, fixedAssets.id),
          )
          .where(
            and(
              eq(fixedAssets.companyId, data.companyId),
              ne(fixedAssets.status, AssetStatus.RETIRED),
              lte(fixedAssets.acquiredOn, data.countDate),
              data.scopeLocation
                ? sql`lower(btrim(${fixedAssets.location})) = lower(btrim(${data.scopeLocation}))`
                : undefined,
              data.scopeDepartmentId
                ? eq(fixedAssetAssignments.departmentId, data.scopeDepartmentId)
                : undefined,
            ),
          )
          .orderBy(fixedAssets.location, fixedAssets.inventoryNumber);
        if (assets.length === 0) {
          return fail({
            message: t("errors.noAssetsInScope"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const prefix = `AC-${data.countDate.slice(0, 4)}-`;
        const [existing] = await tx
          .select({ count: sql<number>`count(*)::int` })
          .from(fixedAssetCounts)
          .where(
            and(
              eq(fixedAssetCounts.companyId, data.companyId),
              like(fixedAssetCounts.countNumber, `${prefix}%`),
            ),
          );
        const countNumber = `${prefix}${String((existing?.count ?? 0) + 1).padStart(3, "0")}`;
        const [count] = await tx
          .insert(fixedAssetCounts)
          .values({
            companyId: data.companyId,
            countNumber,
            countDate: data.countDate,
            scopeLocation: data.scopeLocation ?? null,
            scopeDepartmentId: data.scopeDepartmentId ?? null,
            status: AssetCountStatus.OPEN,
            notes: data.notes?.trim() ? data.notes.trim() : null,
            createdByUserId: userId,
          })
          .returning({ id: fixedAssetCounts.id });
        if (!count) {
          tx.rollback();
          return fail({
            message: t("errors.server.description"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
        await tx.insert(fixedAssetCountLines).values(
          assets.map((asset) => ({
            countId: count.id,
            companyId: data.companyId,
            assetId: asset.id,
            inventoryNumber: asset.inventoryNumber,
            description: asset.name,
            expectedLocation: asset.location,
            expectedResponsible: asset.responsiblePerson,
            bookCost: asset.acquisitionCost,
            currency: asset.currency,
          })),
        );
        return success({
          countId: count.id,
          countNumber,
          lineCount: assets.length,
        });
      });
    } catch (error) {
      logger.error("Failed to start an asset count", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
