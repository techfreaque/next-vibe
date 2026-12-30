/**
 * Payment Batch Export Repository
 * Generates ISO 20022 SEPA pain.001.001.03 XML (EUR) or structured CSV/JSON summaries
 * for APPROVED / EXPORTED batches without altering AP bill balances or GL entries.
 */

import "server-only";

import { and, asc, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { lockLedgerCompany } from "@/chart-of-accounts/shared/ledger-write";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { findUnreviewedPaymentIban } from "@/finance/audit-controls/payment-iban";

import {
  paymentBatches,
  type PaymentBatchExportFormatValue,
  paymentBatchItems,
} from "../../db";
import { defaultPaymentBatchExportFormat } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  buildPaymentBatchCsvExport,
  buildPaymentBatchJsonExport,
} from "../../model";
import {
  amountToCents,
  buildSepaPain001Xml,
  formatCentsDecimal,
  isValidIban,
} from "../../sepa-pain001";
import type {
  PaymentBatchExportRequestOutput,
  PaymentBatchExportResponseOutput,
  PaymentBatchExportUrlPathParams,
} from "./definition";

export class PaymentBatchExportRepository {
  static async exportBatch(
    userId: string,
    urlPathParams: PaymentBatchExportUrlPathParams,
    data: PaymentBatchExportRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<PaymentBatchExportResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const [observed] = await db
        .select({ companyId: paymentBatches.companyId })
        .from(paymentBatches)
        .where(eq(paymentBatches.id, urlPathParams.batchId))
        .limit(1);

      if (!observed) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const authResult = await CompanyAuthRepository.requireMember(
        userId,
        observed.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!authResult.success) {
        return authResult;
      }

      return await db.transaction(async (tx) => {
        await lockLedgerCompany(tx, observed.companyId);

        const txAuth = await CompanyAuthRepository.requireMember(
          userId,
          observed.companyId,
          CompanyMemberRole.ACCOUNTANT,
          logger,
          locale,
          tx,
        );
        if (!txAuth.success) {
          return txAuth;
        }

        const [batch] = await tx
          .select()
          .from(paymentBatches)
          .where(
            and(
              eq(paymentBatches.id, urlPathParams.batchId),
              eq(paymentBatches.companyId, observed.companyId),
            ),
          )
          .limit(1)
          .for("update");

        if (!batch) {
          return fail({
            message: t("errors.notFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }

        if (batch.status !== "APPROVED" && batch.status !== "EXPORTED") {
          return fail({
            message: t("errors.exportRequiresApproved", {
              status: batch.status,
            }),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        const items = await tx
          .select()
          .from(paymentBatchItems)
          .where(eq(paymentBatchItems.batchId, batch.id))
          .orderBy(asc(paymentBatchItems.createdAt), asc(paymentBatchItems.id));

        if (items.length === 0) {
          return fail({
            message: t("errors.emptyItems"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const unreviewedBill = await findUnreviewedPaymentIban(
          tx,
          batch.companyId,
          items,
        );
        if (unreviewedBill !== null) {
          return fail({
            message: t("errors.supplierIbanReviewRequired", {
              billNumber: unreviewedBill,
            }),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        const currency = batch.currency.trim().toUpperCase();
        const requestedFormat: PaymentBatchExportFormatValue =
          data.format ?? defaultPaymentBatchExportFormat(currency);

        if (requestedFormat === "sepa_pain001" && currency !== "EUR") {
          return fail({
            message: t("errors.sepaRequiresEur", { currency }),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const disclaimer = t("disclaimer");
        let content: string;
        let sha256: string;
        let fileName: string;
        let mimeType: string;
        let controlSum: string;

        if (requestedFormat === "sepa_pain001") {
          if (!isValidIban(batch.debtorIban)) {
            return fail({
              message: t("errors.invalidDebtorIban", {
                iban: batch.debtorIban,
              }),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          for (const item of items) {
            if (!isValidIban(item.creditorIban)) {
              return fail({
                message: t("errors.invalidCreditorIban", {
                  iban: item.creditorIban,
                  billNumber: item.billNumber,
                }),
                errorType: ErrorResponseTypes.VALIDATION_ERROR,
              });
            }
          }

          const sepa = buildSepaPain001Xml({
            messageId: `MSG-${batch.batchNumber}`,
            paymentInfoId: `PMT-${batch.batchNumber}`,
            creationDateTime: batch.approvedAt ?? batch.createdAt,
            requestedExecutionDate: batch.requestedExecutionDate,
            debtorName: batch.debtorName,
            debtorIban: batch.debtorIban,
            debtorBic: batch.debtorBic,
            currency,
            items: items.map((item) => ({
              endToEndId: item.endToEndId,
              amountCents: amountToCents(item.amount),
              creditorName: item.supplierName,
              creditorIban: item.creditorIban,
              creditorBic: item.creditorBic,
              remittanceInfo: item.remittanceInfo,
            })),
          });
          content = sepa.xml;
          sha256 = sepa.sha256;
          fileName = `${batch.batchNumber.toLowerCase()}-pain.001.001.03.xml`;
          mimeType = "application/xml;charset=utf-8";
          controlSum = sepa.ctrlSum;
        } else if (requestedFormat === "csv") {
          const csv = buildPaymentBatchCsvExport(batch, items);
          content = csv.content;
          sha256 = csv.sha256;
          fileName = csv.fileName;
          mimeType = csv.mimeType;
          controlSum = formatCentsDecimal(
            items.reduce((sum, item) => sum + amountToCents(item.amount), 0),
          );
        } else {
          const json = buildPaymentBatchJsonExport(batch, items, disclaimer);
          content = json.content;
          sha256 = json.sha256;
          fileName = json.fileName;
          mimeType = json.mimeType;
          controlSum = formatCentsDecimal(
            items.reduce((sum, item) => sum + amountToCents(item.amount), 0),
          );
        }

        const now = new Date();
        const exportedAt = batch.exportedAt ?? now;
        const exportedByUserId = batch.exportedByUserId ?? userId;
        const storedSha256 =
          batch.status === "APPROVED" ? sha256 : (batch.exportSha256 ?? sha256);

        const [updated] = await tx
          .update(paymentBatches)
          .set({
            status: "EXPORTED",
            exportedByUserId,
            exportedAt,
            exportSha256: storedSha256,
            updatedAt: now,
          })
          .where(eq(paymentBatches.id, batch.id))
          .returning();

        if (!updated) {
          return fail({
            message: t("errors.server.title"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }

        logger.info("AP payment batch exported", {
          batchId: updated.id,
          batchNumber: updated.batchNumber,
          format: requestedFormat,
          sha256,
          itemCount: items.length,
          controlSum,
        });

        return success({
          batchIdResponse: updated.id,
          batchNumber: updated.batchNumber,
          status: updated.status,
          formatResponse: requestedFormat,
          fileName,
          mimeType,
          currency,
          itemCount: items.length,
          controlSum,
          sha256,
          content,
          disclaimer,
          exportedAt: updated.exportedAt ?? exportedAt,
        });
      });
    } catch (error) {
      logger.error("Failed to export payment batch", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
