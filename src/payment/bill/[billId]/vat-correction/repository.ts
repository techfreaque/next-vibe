/**
 * Gives deducted VAT back once the supplier's corrected invoice arrived. The
 * rules of the country decide the day: see shared/vat-correction.ts.
 */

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
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";

import {
  findOpenPeriod,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { unitsToAmount } from "@/payment/settlement";

import { paymentBills } from "../../../db";
import {
  bookVatCorrection,
  loadWaitingVatCorrections,
  vatCorrectionDay,
} from "../../shared/vat-correction";
import type {
  BillVatCorrectionRequest,
  BillVatCorrectionResponse,
} from "./definition";
import { scopedTranslation } from "./i18n";

export class BillVatCorrectionRepository {
  static async documentArrived(
    billId: string,
    data: BillVatCorrectionRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<BillVatCorrectionResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const [bill] = await db
        .select({ companyId: paymentBills.companyId })
        .from(paymentBills)
        .where(eq(paymentBills.id, billId));
      if (!bill) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const auth = await CompanyAuthRepository.requireMember(
        userId,
        bill.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }
      return await db.transaction(async (tx) => {
        await lockLedgerCompany(tx, bill.companyId);
        const [waiting] = await loadWaitingVatCorrections(tx, { billId });
        if (!waiting) {
          return fail({
            message: t("nothingWaiting"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const receivedOn = data.receivedOn.toISOString().slice(0, 10);
        if (
          receivedOn < waiting.paidOn ||
          receivedOn > new Date().toISOString().slice(0, 10)
        ) {
          return fail({
            message: t("invalidDay", {
              date: formatDocDate(waiting.paidOn, locale),
            }),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const day = vatCorrectionDay(waiting, receivedOn);
        const booked =
          (await findOpenPeriod(tx, bill.companyId, new Date(day))) &&
          (await bookVatCorrection(tx, waiting, {
            arrived: { number: data.documentNumber, receivedOn },
            userId,
            logger,
          }));
        if (!booked) {
          return fail({
            message: t("closedPeriod", { date: formatDocDate(day, locale) }),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        return success({
          amount: unitsToAmount(waiting.units),
          currency: waiting.bill.currency,
          bookedOn: day,
        });
      });
    } catch (error) {
      logger.error("Failed to book a VAT correction", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
