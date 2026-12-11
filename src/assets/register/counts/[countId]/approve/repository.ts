import "server-only";

import { and, eq } from "drizzle-orm";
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

import { fixedAssets } from "../../../../db";
import { AssetStatus } from "../../../../enum";
import { fixedAssetCountLines, fixedAssetCounts } from "../../../db";
import {
  AssetCountResult,
  AssetCountStatus,
  AssetTransferSource,
} from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  applyAssetTransfer,
  latestTransferDate,
  registerCompany,
} from "../../../server";
import { findCount } from "../../server";
import type {
  AssetCountApproveRequest,
  AssetCountApproveResponse,
} from "./definition";

export class AssetCountApproveRepository {
  static async approve(
    countId: string,
    data: AssetCountApproveRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AssetCountApproveResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      return await db.transaction(async (tx) => {
        const count = await findCount(tx, countId, true);
        if (!count) {
          return fail({
            message: t("errors.notFound.description"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        const company = await registerCompany(
          userId,
          count.companyId,
          CompanyMemberRole.ACCOUNTANT,
          logger,
          locale,
          tx,
        );
        if (!company.success) {
          return company;
        }
        if (count.status !== AssetCountStatus.OPEN) {
          return fail({
            message: t("errors.countClosed"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const lines = await tx
          .select({
            assetId: fixedAssetCountLines.assetId,
            inventoryNumber: fixedAssetCountLines.inventoryNumber,
            description: fixedAssetCountLines.description,
            expectedLocation: fixedAssetCountLines.expectedLocation,
            observedLocation: fixedAssetCountLines.observedLocation,
            result: fixedAssetCountLines.result,
          })
          .from(fixedAssetCountLines)
          .where(eq(fixedAssetCountLines.countId, count.id));
        if (lines.some((line) => line.result === AssetCountResult.PENDING)) {
          return fail({
            message: t("errors.pendingLines"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        let movedApplied = 0;
        let movedSkipped = 0;
        for (const line of lines) {
          if (
            line.result !== AssetCountResult.MOVED ||
            !line.assetId ||
            !line.observedLocation
          ) {
            continue;
          }
          const [asset] = await tx
            .select({
              id: fixedAssets.id,
              status: fixedAssets.status,
              location: fixedAssets.location,
              responsiblePerson: fixedAssets.responsiblePerson,
              revision: fixedAssets.revision,
            })
            .from(fixedAssets)
            .where(
              and(
                eq(fixedAssets.id, line.assetId),
                eq(fixedAssets.companyId, count.companyId),
              ),
            )
            .for("update");
          const lastDate = asset
            ? await latestTransferDate(tx, count.companyId, asset.id)
            : null;
          // Moved since the count started (or retired): the newer record wins.
          if (
            !asset ||
            asset.status === AssetStatus.RETIRED ||
            asset.location !== line.expectedLocation ||
            (lastDate !== null && lastDate > count.countDate)
          ) {
            movedSkipped += 1;
            continue;
          }
          await applyAssetTransfer(tx, asset, {
            companyId: count.companyId,
            assetId: asset.id,
            transferDate: count.countDate,
            source: AssetTransferSource.COUNT,
            toLocation: line.observedLocation,
            reason: count.countNumber,
            countId: count.id,
            userId,
          });
          movedApplied += 1;
        }

        await tx
          .update(fixedAssetCounts)
          .set({
            status: AssetCountStatus.APPROVED,
            approvedByUserId: userId,
            approvedAt: new Date(),
            approvalNote: data.approvalNote?.trim()
              ? data.approvalNote.trim()
              : null,
            updatedAt: new Date(),
          })
          .where(eq(fixedAssetCounts.id, count.id));

        return success({
          movedApplied,
          movedSkipped,
          damaged: lines.filter(
            (line) => line.result === AssetCountResult.DAMAGED,
          ).length,
          unregistered: lines.filter(
            (line) => line.result === AssetCountResult.UNREGISTERED,
          ).length,
          missingAssets: lines.flatMap((line) =>
            line.result === AssetCountResult.MISSING && line.assetId
              ? [
                  {
                    assetId: line.assetId,
                    inventoryNumber: line.inventoryNumber ?? "",
                    name: line.description,
                  },
                ]
              : [],
          ),
        });
      });
    } catch (error) {
      logger.error("Failed to approve an asset count", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
