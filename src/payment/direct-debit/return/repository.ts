import "server-only";

import { and, eq, ne, sql } from "drizzle-orm";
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
import { CompanyAuthRepository } from "@/companies/repository";
import { paymentInvoices } from "@/payment/db";

import {
  directDebitCollectionItems,
  directDebitCollections,
  sepaMandates,
} from "../db";
import { DirectDebitItemStatus, MandateStatus, SequenceType } from "../enum";
import { scopedTranslation } from "../i18n";
import type {
  DirectDebitReturnRequest,
  DirectDebitReturnResponse,
} from "./definition";

/**
 * Return reasons that mean the mandate cannot be used again: closed or
 * wrong account, no or cancelled mandate, debtor deceased, refused by the
 * debtor's bank for good (ISO 20022 / EPC reason codes).
 */
export const MANDATE_ENDING_REASONS: ReadonlySet<string> = new Set([
  "AC01",
  "AC04",
  "AC06",
  "AC13",
  "MD01",
  "MD07",
  "SL01",
]);

export class DirectDebitReturnRepository {
  static async markReturned(
    data: DirectDebitReturnRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<DirectDebitReturnResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const member = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!member.success) {
        return member;
      }
      return await db.transaction(async (tx) => {
        const [item] = await tx
          .select({
            id: directDebitCollectionItems.id,
            status: directDebitCollectionItems.status,
            mandateId: directDebitCollectionItems.mandateId,
            sequenceType: directDebitCollectionItems.sequenceType,
            collectionDate: directDebitCollections.collectionDate,
            invoiceNumber: sql<string>`coalesce(${paymentInvoices.invoiceNumber}, ${paymentInvoices.id}::text)`,
          })
          .from(directDebitCollectionItems)
          .innerJoin(
            directDebitCollections,
            eq(
              directDebitCollections.id,
              directDebitCollectionItems.collectionId,
            ),
          )
          .innerJoin(
            paymentInvoices,
            eq(paymentInvoices.id, directDebitCollectionItems.invoiceId),
          )
          .where(
            and(
              eq(directDebitCollectionItems.id, data.itemId),
              eq(directDebitCollectionItems.companyId, data.companyId),
            ),
          )
          .for("update", { of: directDebitCollectionItems })
          .limit(1);
        if (!item) {
          return fail({
            message: t("returned.errors.notFound"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        if (item.status === DirectDebitItemStatus.RETURNED) {
          return fail({
            message: t("returned.errors.alreadyReturned"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        await tx
          .update(directDebitCollectionItems)
          .set({
            status: DirectDebitItemStatus.RETURNED,
            returnReason: data.reasonCode,
            returnedAt: new Date(),
          })
          .where(eq(directDebitCollectionItems.id, item.id));

        const mandateRevoked = MANDATE_ENDING_REASONS.has(data.reasonCode);
        if (mandateRevoked) {
          await tx
            .update(sepaMandates)
            .set({
              status: MandateStatus.REVOKED,
              revokedAt: new Date(),
              revokeReason: t("returned.revokeReason", {
                code: data.reasonCode,
              }),
              updatedAt: new Date(),
            })
            .where(
              and(
                eq(sepaMandates.id, item.mandateId),
                eq(sepaMandates.status, MandateStatus.ACTIVE),
              ),
            );
        } else if (item.sequenceType === SequenceType.FRST) {
          // A returned first collection was never a first collection: the
          // next file sends FRST again unless another one went through.
          const [other] = await tx
            .select({ id: directDebitCollectionItems.id })
            .from(directDebitCollectionItems)
            .where(
              and(
                eq(directDebitCollectionItems.mandateId, item.mandateId),
                eq(
                  directDebitCollectionItems.status,
                  DirectDebitItemStatus.SUBMITTED,
                ),
                ne(directDebitCollectionItems.id, item.id),
              ),
            )
            .limit(1);
          if (!other) {
            await tx
              .update(sepaMandates)
              .set({ lastCollectionOn: null, updatedAt: new Date() })
              .where(eq(sepaMandates.id, item.mandateId));
          }
        }
        logger.info("Direct debit return recorded", {
          companyId: data.companyId,
          itemId: item.id,
          reasonCode: data.reasonCode,
          byUser: userId,
        });
        return success({
          status: DirectDebitItemStatus.RETURNED,
          invoiceNumber: item.invoiceNumber,
          mandateRevoked,
        });
      });
    } catch (error) {
      logger.error("Failed to record a direct debit return", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
