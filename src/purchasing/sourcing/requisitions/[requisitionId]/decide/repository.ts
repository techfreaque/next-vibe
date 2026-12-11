import "server-only";

import { eq } from "drizzle-orm";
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

import { purchaseRequisitions } from "../../../db";
import {
  RequisitionDecision,
  RequisitionStatus,
  type RequisitionStatusValue,
} from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { sourcingCompany } from "../../../server";
import { findRequisition } from "../../server";
import type {
  RequisitionDecideRequest,
  RequisitionDecideResponse,
} from "./definition";

export class RequisitionDecideRepository {
  static async decide(
    requisitionId: string,
    data: RequisitionDecideRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<RequisitionDecideResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const owner = await findRequisition(db, requisitionId, false);
      if (!owner) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const company = await sourcingCompany(
        userId,
        owner.companyId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      return await db.transaction(async (tx) => {
        const row = await findRequisition(tx, requisitionId, true);
        if (!row) {
          return fail({
            message: t("errors.notFound.description"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        const isRequester = row.requestedByUserId === userId;
        let next: RequisitionStatusValue;
        if (data.decision === RequisitionDecision.CANCEL) {
          if (!isRequester && !company.data.canApprove) {
            return fail({
              message: t("errors.approverOnly"),
              errorType: ErrorResponseTypes.FORBIDDEN,
            });
          }
          if (
            row.status !== RequisitionStatus.SUBMITTED &&
            row.status !== RequisitionStatus.APPROVED
          ) {
            return fail({
              message: t("errors.requisitionClosed"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
          next = RequisitionStatus.CANCELLED;
        } else {
          if (!company.data.canApprove) {
            return fail({
              message: t("errors.approverOnly"),
              errorType: ErrorResponseTypes.FORBIDDEN,
            });
          }
          // Four-eyes rule: nobody approves or rejects their own request.
          if (isRequester) {
            return fail({
              message: t("errors.selfApproval"),
              errorType: ErrorResponseTypes.FORBIDDEN,
            });
          }
          if (row.status !== RequisitionStatus.SUBMITTED) {
            return fail({
              message: t("errors.notWaiting"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
          if (data.decision === RequisitionDecision.REJECT && !data.note) {
            return fail({
              message: t("errors.reasonRequired"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          next =
            data.decision === RequisitionDecision.APPROVE
              ? RequisitionStatus.APPROVED
              : RequisitionStatus.REJECTED;
        }
        await tx
          .update(purchaseRequisitions)
          .set({
            status: next,
            decidedByUserId: userId,
            decidedAt: new Date(),
            decisionNote: data.note?.trim() || null,
            updatedAt: new Date(),
          })
          .where(eq(purchaseRequisitions.id, row.id));
        logger.info("Purchase requisition decided", {
          requisitionId: row.id,
          status: next,
        });
        return success({
          requisitionNumber: row.requisitionNumber,
          status: next,
        });
      });
    } catch (error) {
      logger.error(
        "Failed to decide a purchase requisition",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
