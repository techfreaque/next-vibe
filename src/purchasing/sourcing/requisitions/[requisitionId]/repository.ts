import "server-only";

import { desc, eq } from "drizzle-orm";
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

import { CompanyMemberRole } from "@/companies/enum";

import { purchaseRfqs } from "../../db";
import { RequisitionStatus } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { sourcingCompany } from "../../server";
import {
  findRequisition,
  loadRequisitionHeaders,
  loadRequisitionLines,
} from "../server";
import type { RequisitionDetailResponse } from "./definition";

export class RequisitionDetailRepository {
  static async get(
    requisitionId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<RequisitionDetailResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const row = await findRequisition(db, requisitionId, false);
      if (!row) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const company = await sourcingCompany(
        userId,
        row.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      const [header] = await loadRequisitionHeaders(db, row.companyId, {
        ids: [row.id],
      });
      if (!header) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const [decider] = row.decidedByUserId
        ? await db
            .select({ name: users.privateName })
            .from(users)
            .where(eq(users.id, row.decidedByUserId))
            .limit(1)
        : [];
      const [rfq] = await db
        .select({ id: purchaseRfqs.id })
        .from(purchaseRfqs)
        .where(eq(purchaseRfqs.requisitionId, row.id))
        .orderBy(desc(purchaseRfqs.createdAt))
        .limit(1);
      const lines = await loadRequisitionLines(db, row.id);
      const isRequester = row.requestedByUserId === userId;
      return success({
        requisition: {
          ...header,
          companyId: row.companyId,
          justification: row.justification,
          suggestedVendorId: row.suggestedVendorId,
          decidedBy: decider?.name ?? null,
          decidedAt: row.decidedAt?.toISOString() ?? null,
          decisionNote: row.decisionNote,
          purchaseOrderId: row.purchaseOrderId,
          rfqId: rfq?.id ?? null,
        },
        lines: lines.map((line) => ({
          id: line.id,
          productId: line.productId,
          description: line.description,
          quantity: line.quantity,
          unit: line.unit,
          estimatedUnitPrice: line.estimatedUnitPrice,
        })),
        canDecide:
          company.data.canApprove &&
          !isRequester &&
          row.status === RequisitionStatus.SUBMITTED,
        canCancel:
          (isRequester || company.data.canApprove) &&
          (row.status === RequisitionStatus.SUBMITTED ||
            row.status === RequisitionStatus.APPROVED),
        canConvert:
          company.data.canBuy && row.status === RequisitionStatus.APPROVED,
      });
    } catch (error) {
      logger.error("Failed to load a purchase requisition", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
