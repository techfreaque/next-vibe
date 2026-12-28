/**
 * Edit Invoice Draft Repository
 * Rewrites a DRAFT invoice. Lines keep their id, because booked hours and
 * other records point at them.
 */

import "server-only";

import { and, eq, notInArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { UserRoleValue } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import { lockLedgerCompany } from "@/chart-of-accounts/shared/ledger-write";
import { getDocumentAccess } from "@/finance/document-company-scope";

import { paymentInvoiceLines, paymentInvoices } from "../../../db";
import { InvoiceStatus } from "../../../enum";
import { scopedTranslation } from "../../create/i18n";
import { prepareInvoiceDraft } from "../../shared/draft";
import type {
  InvoiceUpdateRequestOutput,
  InvoiceUpdateResponseOutput,
} from "./definition";

export class InvoiceUpdateRepository {
  static async updateDraft(
    invoiceId: string,
    userId: string,
    data: InvoiceUpdateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
    callerRoles: readonly UserRoleValue[] = [],
  ): Promise<ResponseType<InvoiceUpdateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const notFound = fail({
      message: t("update.notFound"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    const issued = fail({
      message: t("update.onlyDrafts"),
      errorType: ErrorResponseTypes.CONFLICT,
    });
    try {
      return await db.transaction(async (tx) => {
        const [found] = await tx
          .select({ companyId: paymentInvoices.companyId })
          .from(paymentInvoices)
          .where(eq(paymentInvoices.id, invoiceId))
          .limit(1);
        if (!found) {
          return notFound;
        }
        // An unfinished online checkout has no company and is no document.
        if (!found.companyId) {
          return issued;
        }
        const { companyId } = found;
        // Company first, then the invoice: the order issuing it uses.
        const company = await lockLedgerCompany(tx, companyId);
        const [invoice] = await tx
          .select()
          .from(paymentInvoices)
          .where(eq(paymentInvoices.id, invoiceId))
          .limit(1)
          .for("update");
        if (!invoice) {
          return notFound;
        }
        if (!(await getDocumentAccess(userId, invoice, tx))?.canManage) {
          return fail({
            message: t("post.errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        if (invoice.status !== InvoiceStatus.DRAFT) {
          return issued;
        }
        const savedLines = await tx
          .select({
            id: paymentInvoiceLines.id,
            revenueAccountId: paymentInvoiceLines.revenueAccountId,
            dimensionId: paymentInvoiceLines.dimensionId,
          })
          .from(paymentInvoiceLines)
          .where(eq(paymentInvoiceLines.invoiceId, invoiceId));
        const draft = await prepareInvoiceDraft(tx, {
          companyId,
          companyCurrency: company?.currency,
          userId,
          callerRoles,
          data,
          saved: {
            currency: invoice.currency,
            metadata: invoice.metadata,
            lines: savedLines,
          },
          locale,
        });
        if (!draft.success) {
          return draft;
        }
        const { values, lines } = draft.data;
        const updatedAt = new Date();
        const kept = lines.flatMap(({ id }) => (id ? [id] : []));
        await tx
          .delete(paymentInvoiceLines)
          .where(
            and(
              eq(paymentInvoiceLines.invoiceId, invoiceId),
              kept.length > 0
                ? notInArray(paymentInvoiceLines.id, kept)
                : undefined,
            ),
          );
        for (const { id, ...line } of lines) {
          await (id
            ? tx
                .update(paymentInvoiceLines)
                .set({ ...line, updatedAt })
                .where(eq(paymentInvoiceLines.id, id))
            : tx.insert(paymentInvoiceLines).values({ ...line, invoiceId }));
        }
        await tx
          .update(paymentInvoices)
          .set({ ...values, updatedAt })
          .where(eq(paymentInvoices.id, invoiceId));
        logger.debug("Invoice draft edited", {
          invoiceId,
          lines: lines.length,
        });
        return success({
          invoice: {
            id: invoiceId,
            amount: values.amount,
            currency: values.currency,
          },
        });
      });
    } catch (error) {
      logger.error("Failed to edit the invoice draft", {
        error: parseError(error).message,
      });
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
