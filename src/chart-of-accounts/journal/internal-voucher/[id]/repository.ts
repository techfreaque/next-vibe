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

import { internalVouchers } from "../db";
import { scopedTranslation } from "../i18n";
import { InternalVoucherRepository } from "../repository";
import type { InternalVoucherRecord } from "../shared/schema";

export class InternalVoucherRecordRepository {
  static async get(
    id: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<{ voucher: InternalVoucherRecord }>> {
    const { t } = scopedTranslation.scopedT(locale);
    const notFound = fail({
      message: t("errors.notFound.title"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    try {
      const [row] = await db
        .select({ companyId: internalVouchers.companyId })
        .from(internalVouchers)
        .where(eq(internalVouchers.id, id))
        .limit(1);
      if (!row) {
        return notFound;
      }
      const result = await InternalVoucherRepository.read(
        { companyId: row.companyId, voucherId: id, pageSize: 1 },
        userId,
        logger,
        locale,
      );
      if (!result.success) {
        return result.errorType === ErrorResponseTypes.INTERNAL_ERROR
          ? result
          : notFound;
      }
      const voucher = result.data.vouchers[0];
      return voucher ? success({ voucher }) : notFound;
    } catch (error) {
      logger.error("Error reading an internal voucher", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
