import "server-only";

import { aliasedTable, and, desc, eq, or } from "drizzle-orm";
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

import { CompanyMemberRole } from "@/companies/enum";
import { hrDepartments, hrEmployees } from "@/hr/db";

import { fixedAssets } from "../../../db";
import { fixedAssetTransfers } from "../../db";
import { scopedTranslation } from "../../i18n";
import { registerCompany } from "../../server";
import type {
  AssetTransfersRequest,
  AssetTransfersResponse,
} from "./definition";

const TRANSFER_LIMIT = 500;

export class AssetTransfersRepository {
  static async list(
    data: AssetTransfersRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AssetTransfersResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const company = await registerCompany(
        userId,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      const fromDepartment = aliasedTable(hrDepartments, "from_department");
      const toDepartment = aliasedTable(hrDepartments, "to_department");
      const fromEmployee = aliasedTable(hrEmployees, "from_employee");
      const toEmployee = aliasedTable(hrEmployees, "to_employee");
      const rows = await db
        .select({
          id: fixedAssetTransfers.id,
          assetId: fixedAssetTransfers.assetId,
          inventoryNumber: fixedAssets.inventoryNumber,
          assetName: fixedAssets.name,
          transferDate: fixedAssetTransfers.transferDate,
          source: fixedAssetTransfers.source,
          fromLocation: fixedAssetTransfers.fromLocation,
          toLocation: fixedAssetTransfers.toLocation,
          fromResponsible: fixedAssetTransfers.fromResponsible,
          toResponsible: fixedAssetTransfers.toResponsible,
          fromDepartment: fromDepartment.name,
          toDepartment: toDepartment.name,
          fromEmployee: fromEmployee.name,
          toEmployee: toEmployee.name,
          reason: fixedAssetTransfers.reason,
          createdAt: fixedAssetTransfers.createdAt,
        })
        .from(fixedAssetTransfers)
        .innerJoin(fixedAssets, eq(fixedAssets.id, fixedAssetTransfers.assetId))
        .leftJoin(
          fromDepartment,
          eq(fromDepartment.id, fixedAssetTransfers.fromDepartmentId),
        )
        .leftJoin(
          toDepartment,
          eq(toDepartment.id, fixedAssetTransfers.toDepartmentId),
        )
        .leftJoin(
          fromEmployee,
          eq(fromEmployee.id, fixedAssetTransfers.fromEmployeeId),
        )
        .leftJoin(
          toEmployee,
          eq(toEmployee.id, fixedAssetTransfers.toEmployeeId),
        )
        .where(
          and(
            eq(fixedAssetTransfers.companyId, data.companyId),
            data.assetId
              ? eq(fixedAssetTransfers.assetId, data.assetId)
              : undefined,
            data.departmentId
              ? or(
                  eq(fixedAssetTransfers.fromDepartmentId, data.departmentId),
                  eq(fixedAssetTransfers.toDepartmentId, data.departmentId),
                )
              : undefined,
          ),
        )
        .orderBy(
          desc(fixedAssetTransfers.transferDate),
          desc(fixedAssetTransfers.createdAt),
        )
        .limit(TRANSFER_LIMIT);
      return success({
        canManage: company.data.canManage,
        transfers: rows.map((row) => ({
          ...row,
          createdAt: row.createdAt.toISOString(),
        })),
      });
    } catch (error) {
      logger.error("Failed to list asset transfers", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
