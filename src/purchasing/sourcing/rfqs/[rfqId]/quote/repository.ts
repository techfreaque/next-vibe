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
import { contactPartners } from "@/contacts/db";

import { purchaseRfqQuoteLines, purchaseRfqVendors } from "../../../db";
import { RfqStatus, RfqVendorStatus } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { centsToDecimal, lineAmountCents } from "../../../scoring";
import { isCompanyVendor, sourcingCompany } from "../../../server";
import { findRfq, loadRfqLines } from "../../server";
import type { RfqQuoteRequest, RfqQuoteResponse } from "./definition";

export class RfqQuoteRepository {
  /**
   * Records (or replaces) one supplier's answer. Uninvited suppliers are
   * added on the way: a quote that arrives unasked still counts.
   */
  static async quote(
    rfqId: string,
    data: RfqQuoteRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<RfqQuoteResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const owner = await findRfq(db, rfqId, false);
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
        const rfq = await findRfq(tx, rfqId, true);
        if (!rfq || rfq.status !== RfqStatus.OPEN) {
          return fail({
            message: t("errors.rfqClosed"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        if (
          !(await isCompanyVendor(tx, rfq.companyId, userId, data.vendorId))
        ) {
          return fail({
            message: t("errors.vendorInvalid"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const lines = await loadRfqLines(tx, rfq.id);
        const lineById = new Map(lines.map((line) => [line.id, line]));
        const prices = data.declined
          ? []
          : (data.prices ?? []).filter(
              (price): price is { rfqLineId: string; unitPrice: number } =>
                price.unitPrice !== undefined,
            );
        if (prices.some((price) => !lineById.has(price.rfqLineId))) {
          return fail({
            message: t("errors.lineInvalid"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        if (!data.declined && prices.length === 0) {
          return fail({
            message: t("errors.noPrices"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const unique = new Map(prices.map((price) => [price.rfqLineId, price]));
        let totalCents = BigInt(0);
        for (const price of unique.values()) {
          const line = lineById.get(price.rfqLineId);
          if (line) {
            totalCents += lineAmountCents(line.quantity, price.unitPrice);
          }
        }
        const status = data.declined
          ? RfqVendorStatus.DECLINED
          : RfqVendorStatus.QUOTED;
        const quoteTotal =
          status === RfqVendorStatus.QUOTED ? centsToDecimal(totalCents) : null;

        const [existing] = await tx
          .select({
            id: purchaseRfqVendors.id,
            revision: purchaseRfqVendors.revision,
            status: purchaseRfqVendors.status,
          })
          .from(purchaseRfqVendors)
          .where(
            and(
              eq(purchaseRfqVendors.rfqId, rfq.id),
              eq(purchaseRfqVendors.vendorId, data.vendorId),
            ),
          )
          .for("update")
          .limit(1);
        const revision =
          existing && existing.status !== RfqVendorStatus.INVITED
            ? existing.revision + 1
            : 1;
        const values = {
          status,
          respondedAt: new Date(),
          validUntil: data.declined ? null : (data.validUntil ?? null),
          leadTimeDays: data.declined ? null : (data.leadTimeDays ?? null),
          quoteTotal,
          notes: data.notes?.trim() || null,
          revision,
          updatedAt: new Date(),
        };
        let rfqVendorId: string;
        if (existing) {
          await tx
            .update(purchaseRfqVendors)
            .set(values)
            .where(eq(purchaseRfqVendors.id, existing.id));
          rfqVendorId = existing.id;
        } else {
          const [inserted] = await tx
            .insert(purchaseRfqVendors)
            .values({
              rfqId: rfq.id,
              companyId: rfq.companyId,
              vendorId: data.vendorId,
              ...values,
            })
            .returning({ id: purchaseRfqVendors.id });
          if (!inserted) {
            tx.rollback();
            return fail({
              message: t("errors.server.description"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
          }
          rfqVendorId = inserted.id;
        }
        await tx
          .delete(purchaseRfqQuoteLines)
          .where(eq(purchaseRfqQuoteLines.rfqVendorId, rfqVendorId));
        if (unique.size > 0) {
          await tx.insert(purchaseRfqQuoteLines).values(
            [...unique.values()].map((price) => ({
              rfqVendorId,
              rfqLineId: price.rfqLineId,
              unitPrice: String(price.unitPrice),
            })),
          );
        }
        const [vendor] = await tx
          .select({ name: contactPartners.name })
          .from(contactPartners)
          .where(eq(contactPartners.id, data.vendorId))
          .limit(1);
        logger.info("Supplier quote recorded", {
          rfqId: rfq.id,
          status,
          revision,
        });
        return success({
          vendorName: vendor?.name ?? "",
          statusOut: status,
          quoteTotal,
          quotedLines: unique.size,
          totalLines: lines.length,
          revision,
        });
      });
    } catch (error) {
      logger.error("Failed to record a supplier quote", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
