import "server-only";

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
import { Platform } from "next-vibe/platforms/platforms";

import {
  findOpenPeriod,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";

import { scopedTranslation } from "../[billId]/vat-correction/i18n";
import {
  bookVatCorrection,
  loadWaitingVatCorrections,
} from "../shared/vat-correction";
import type { OverdueVatCorrectionsResponse } from "./definition";

export class OverdueVatCorrectionsRepository {
  static async runFromCron(
    platform: Platform,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<OverdueVatCorrectionsResponse>> {
    if (platform !== Platform.CRON) {
      return fail({
        message: scopedTranslation.scopedT(locale).t("errors.forbidden.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    return await this.runDue(logger, locale);
  }

  /** Books what waited longer than its country allows, dated the last day. */
  static async runDue(
    logger: EndpointLogger,
    locale: CountryLanguage,
    now = new Date(),
    companyId?: string,
  ): Promise<ResponseType<OverdueVatCorrectionsResponse>> {
    const today = now.toISOString().slice(0, 10);
    try {
      const overdue = (
        await loadWaitingVatCorrections(db, { companyId })
      ).filter(({ due }) => due < today);
      let booked = 0;
      for (const { bill, due } of overdue) {
        const done = await db.transaction(async (tx) => {
          await lockLedgerCompany(tx, bill.companyId);
          // A person may have booked or undone it meanwhile.
          const [waiting] = await loadWaitingVatCorrections(tx, {
            billId: bill.id,
          });
          return (
            waiting &&
            (await findOpenPeriod(tx, bill.companyId, new Date(due))) &&
            (await bookVatCorrection(tx, waiting, { logger }))
          );
        });
        booked += done ? 1 : 0;
      }
      return success({ booked, blocked: overdue.length - booked });
    } catch (error) {
      logger.error("Overdue VAT corrections failed", parseError(error));
      return fail({
        message: scopedTranslation.scopedT(locale).t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
