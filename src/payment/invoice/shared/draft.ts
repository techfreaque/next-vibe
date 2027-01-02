/**
 * What a draft invoice says: customer, currency, due date, terms, lines and
 * total. Creating and editing a draft go through the same checks.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { UserRole, type UserRoleValue } from "next-vibe/identity/roles/enum";
import { z } from "zod";

import {
  companyBookingDay,
  type LedgerTransaction,
} from "@/chart-of-accounts/shared/ledger-write";
import {
  dueDateFromTerms,
  resolveDocumentCustomer,
} from "@/contacts/partner/shared/document-customer";
import { canNameUserAsCustomer } from "@/finance/document-company-scope";
import { DEFAULT_PAYMENT_DAYS } from "@/payment/payment-terms/schedule";
import {
  loadActiveTerm,
  scheduleForTerm,
  termDueDate,
} from "@/payment/payment-terms/shared";
import {
  getLineSettlementPolicy,
  LINE_SETTLEMENT_V1,
  supportsLineCentSettlement,
} from "@/tax/line-settlement";
import { scopedTranslation as regimeTranslation } from "@/tax/regime/i18n";
import { getCompanyTaxRegime } from "@/tax/regime/policy";

import type { paymentInvoices } from "../../db";
import type { InvoiceCreateRequestOutput } from "../create/definition";
import { scopedTranslation } from "../create/i18n";
import {
  type PreparedInvoiceLine,
  prepareInvoiceLine,
} from "../line/shared/prepare";

export type InvoiceDraftInput = Omit<
  InvoiceCreateRequestOutput,
  "companyId" | "lineItems"
> & {
  /** A line with an id changes that saved line, the others are new. */
  lineItems?: (NonNullable<InvoiceCreateRequestOutput["lineItems"]>[number] & {
    id?: string;
  })[];
};

type InvoiceValues = typeof paymentInvoices.$inferInsert;

const savedMetadataSchema = z.looseObject({
  customerId: z.string().optional(),
  partnerId: z.string().optional(),
  customerName: z.string().optional(),
  customerEmail: z.string().optional(),
});

export interface PreparedInvoiceDraft {
  values: Pick<
    InvoiceValues,
    "currency" | "amount" | "partnerId" | "paymentTermsId" | "dueDate" | "notes"
  > & { metadata: z.infer<typeof savedMetadataSchema> };
  lines: (PreparedInvoiceLine & { id?: string; sortOrder: number })[];
}

export async function prepareInvoiceDraft(
  tx: LedgerTransaction,
  {
    companyId,
    companyCurrency,
    userId,
    callerRoles,
    data,
    saved,
    locale,
  }: {
    companyId: string;
    companyCurrency: string | null | undefined;
    userId: string;
    callerRoles: readonly UserRoleValue[];
    data: InvoiceDraftInput;
    /** The draft being edited; what it was made from stays on it. */
    saved?: Pick<
      typeof paymentInvoices.$inferSelect,
      "currency" | "metadata"
    > & {
      lines: readonly {
        id: string;
        revenueAccountId: string | null;
        dimensionId: string | null;
      }[];
    };
    locale: CountryLanguage;
  },
): Promise<ResponseType<PreparedInvoiceDraft>> {
  const { t } = scopedTranslation.scopedT(locale);
  // Without a customer nobody could receive it.
  if (!data.partnerId && !data.customerId) {
    return fail({
      message: t("post.widget.customerMissing"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  const notFound = fail({
    message: t("post.errors.notFound.title"),
    errorType: ErrorResponseTypes.NOT_FOUND,
  });
  const parsedMetadata = savedMetadataSchema.safeParse(saved?.metadata);
  const savedMetadata = parsedMetadata.success ? parsedMetadata.data : {};

  const partner = data.partnerId
    ? await resolveDocumentCustomer(tx, data.partnerId, companyId)
    : null;
  if (data.partnerId && !partner) {
    return notFound;
  }
  if (
    data.customerId &&
    data.customerId !== savedMetadata.customerId &&
    !(await canNameUserAsCustomer(tx, {
      companyId,
      customerId: data.customerId,
      callerId: userId,
      callerIsPlatformAdmin: callerRoles.includes(UserRole.ADMIN),
    }))
  ) {
    return notFound;
  }

  const usualCurrency = z
    .enum(CurrenciesArr)
    .safeParse(saved?.currency ?? partner?.defaultCurrency ?? companyCurrency);
  const currency =
    data.currency ?? (usualCurrency.success ? usualCurrency.data : "EUR");
  const newSettlement = supportsLineCentSettlement(currency)
    ? LINE_SETTLEMENT_V1
    : undefined;
  const lineSettlement =
    saved?.currency === currency
      ? getLineSettlementPolicy(currency, saved.metadata)
      : newSettlement;

  // Payment terms picked on the invoice win; without a typed due date the
  // customer's terms apply. A typed due date without picked terms stays.
  const paymentTermsId =
    data.paymentTermsId ??
    (data.dueDate ? null : (partner?.customerPaymentTermsId ?? null));
  if (
    data.paymentTermsId &&
    !(await loadActiveTerm(tx, companyId, data.paymentTermsId))
  ) {
    return notFound;
  }
  // The day the invoice is issued on: the company's, not the server's.
  const today = await companyBookingDay(tx, companyId);
  const termsDueDate = paymentTermsId
    ? await termDueDate(tx, companyId, paymentTermsId, today)
    : null;
  const dueDate =
    termsDueDate ??
    (data.dueDate
      ? new Date(data.dueDate)
      : dueDateFromTerms(
          today,
          partner?.customerPaymentTermsDays ?? DEFAULT_PAYMENT_DAYS,
        ));

  const savedLines = new Map(saved?.lines.map((line) => [line.id, line]));
  const lines: PreparedInvoiceDraft["lines"] = [];
  for (const [sortOrder, line] of (data.lineItems ?? []).entries()) {
    const savedLine = line.id ? savedLines.get(line.id) : undefined;
    // Each saved line is used once, and only on its own invoice.
    if (line.id && !savedLines.delete(line.id)) {
      return notFound;
    }
    const prepared = await prepareInvoiceLine(
      tx,
      {
        companyId,
        userId,
        partnerId: partner?.id ?? null,
        currency,
        lineSettlement,
      },
      {
        ...line,
        revenueAccountId: line.revenueAccountId ?? savedLine?.revenueAccountId,
        dimensionId: line.dimensionId ?? savedLine?.dimensionId,
      },
      locale,
    );
    if (prepared.issue !== undefined) {
      return fail({
        message: prepared.issue,
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    lines.push({ ...prepared.line, id: line.id, sortOrder });
  }

  const totalUnits = lines.reduce(
    (total, line) => total + Math.round(line.lineTotal * 10_000),
    0,
  );
  const totalCents = Math.round(totalUnits / 100);
  if (!Number.isSafeInteger(totalCents) || totalCents > 9_999_999_999) {
    return fail({
      message: t("post.widget.itemsTotalError"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  const regime = await getCompanyTaxRegime(tx, companyId, today);
  if (regime.exempt && lines.some((line) => line.taxRate > 0)) {
    return fail({
      message: regimeTranslation.scopedT(locale).t("saleConflict"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  const sameCustomer =
    data.customerId === savedMetadata.customerId &&
    (partner?.id ?? undefined) === savedMetadata.partnerId;
  const schedule =
    termsDueDate && paymentTermsId
      ? await scheduleForTerm(
          tx,
          companyId,
          paymentTermsId,
          today,
          totalCents / 100,
        )
      : null;

  return success({
    values: {
      currency,
      amount: (totalCents / 100).toFixed(2),
      partnerId: partner?.id ?? null,
      paymentTermsId: termsDueDate ? paymentTermsId : null,
      dueDate,
      notes: data.notes ?? null,
      metadata: {
        ...savedMetadata,
        customerId: data.customerId,
        // Read by the list and issue checks as a fallback.
        partnerId: partner?.id,
        customerName:
          partner?.name ??
          (sameCustomer ? savedMetadata.customerName : undefined),
        customerEmail:
          partner?.email ??
          (sameCustomer ? savedMetadata.customerEmail : undefined),
        lineSettlement,
        // Read at issue by the country compliance checks.
        vatTreatment: data.vatTreatment,
        supplyDate: data.supplyDate?.toISOString().slice(0, 10),
        // Draft schedule; recomputed on the issue date at send.
        paymentSchedule: schedule?.stored,
      },
    },
    lines,
  });
}
