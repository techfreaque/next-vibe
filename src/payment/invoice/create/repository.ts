/**
 * Invoice Create Repository
 * Creates a new AR invoice in DRAFT status with auto-incremented sequence number per company
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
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
import { nextCompanyInvoiceSequence } from "@/finance/document-number";

import { paymentInvoiceLines, paymentInvoices } from "../../db";
import { InvoiceStatus } from "../../enum";
import { InvoiceSendRepository } from "../[invoiceId]/send/repository";
import { prepareInvoiceDraft } from "../shared/draft";
import type {
  InvoiceCreateRequestOutput,
  InvoiceCreateResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";

export class InvoiceCreateRepository {
  static async createInvoice(
    userId: string,
    data: InvoiceCreateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
    callerRoles: readonly UserRoleValue[] = [],
  ): Promise<ResponseType<InvoiceCreateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const scope = { companyId: data.companyId };
      if (!(await getDocumentAccess(userId, scope))?.canManage) {
        return fail({
          message: t("post.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      const saved = await db.transaction(async (tx) => {
        const company = await lockLedgerCompany(tx, data.companyId);
        if (!(await getDocumentAccess(userId, scope, tx))?.canManage) {
          return fail({
            message: t("post.errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        const draft = await prepareInvoiceDraft(tx, {
          companyId: data.companyId,
          companyCurrency: company?.currency,
          userId,
          callerRoles,
          data,
          locale,
        });
        if (!draft.success) {
          return draft;
        }
        const { values, lines } = draft.data;
        const nextSeq = await nextCompanyInvoiceSequence(tx, data.companyId);
        const arInvoiceId = `AR-${data.companyId.slice(0, 8)}-${String(nextSeq).padStart(6, "0")}`;

        const [invoice] = await tx
          .insert(paymentInvoices)
          .values({
            userId,
            companyId: data.companyId,
            providerInvoiceId: arInvoiceId,
            invoiceSequenceNumber: nextSeq,
            status: InvoiceStatus.DRAFT,
            ...values,
          })
          .returning();

        if (!invoice) {
          return fail({
            message: t("post.errors.server.title"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }

        if (lines.length > 0) {
          await tx
            .insert(paymentInvoiceLines)
            .values(lines.map((line) => ({ ...line, invoiceId: invoice.id })));
        }

        logger.debug("AR invoice created", {
          invoiceId: invoice.id,
          companyId: data.companyId,
          seq: nextSeq,
        });

        return success({
          success: true,
          message: null,
          invoice: {
            id: invoice.id,
            companyId: invoice.companyId ?? null,
            customerId: data.customerId ?? null,
            partnerId: invoice.partnerId,
            invoiceSequenceNumber: invoice.invoiceSequenceNumber ?? null,
            currency: invoice.currency,
            status: invoice.status,
            dueDate: invoice.dueDate ?? null,
            notes: invoice.notes ?? null,
            amount: invoice.amount,
            createdAt: invoice.createdAt,
            updatedAt: invoice.updatedAt,
          },
        });
      });
      if (!data.issueNow || !saved.success) {
        return saved;
      }

      // Keep the draft available for editing if issuing fails validation.
      const issued = await InvoiceSendRepository.sendInvoice(
        userId,
        { invoiceId: saved.data.invoice.id },
        logger,
        locale,
      );
      return success({
        ...saved.data,
        message: issued.success ? null : issued.message,
        invoice: issued.success
          ? {
              ...saved.data.invoice,
              status: InvoiceStatus.OPEN,
              invoiceNumber: issued.data.invoiceNumber,
              dueDate: issued.data.dueDate,
              notes: issued.data.notes,
              updatedAt: issued.data.updatedAt,
            }
          : saved.data.invoice,
      });
    } catch (error) {
      const parsed = parseError(error);
      logger.error("Failed to create AR invoice", { error: parsed.message });
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
