/** The first invoice: setup and first month, as a draft without a number. */

import "server-only";

import { randomUUID } from "node:crypto";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";

import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { paymentInvoiceLines, paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";
import { prepareInvoiceDraft } from "@/payment/invoice/shared/draft";

import { scopedTranslation } from "../i18n";
import { instanceAddress } from "./address";
import { type CloudOffer, cloudProductNames, type CloudSaleVat } from "./offer";

export async function writeFirstInvoice(
  tx: LedgerTransaction,
  {
    offer,
    vat,
    partnerId,
    buyerId,
    instanceName,
    locale,
  }: {
    offer: CloudOffer;
    vat: CloudSaleVat;
    partnerId: string;
    /** Who ordered: the payment rules look at this person. */
    buyerId: string;
    instanceName: string;
    locale: CountryLanguage;
  },
): Promise<ResponseType<string>> {
  const { t } = scopedTranslation.scopedT(locale);
  const names = cloudProductNames(locale);
  const draft = await prepareInvoiceDraft(tx, {
    companyId: offer.sellerCompanyId,
    companyCurrency: offer.currency,
    userId: offer.sellerUserId,
    callerRoles: [],
    data: {
      partnerId,
      currency: offer.currency,
      vatTreatment: vat.treatment,
      notes: t("order.invoiceNote", {
        address: instanceAddress(instanceName),
      }),
      lineItems: [
        { ...offer.setup, name: names.setup },
        { ...offer.monthly, name: names.monthly },
      ].map((product) => ({
        description: product.name,
        productId: product.productId,
        quantity: 1,
        unitPrice: product.price,
        taxRate: vat.rate,
      })),
    },
    locale,
  });
  if (!draft.success) {
    return draft;
  }
  const { values, lines } = draft.data;
  const invoiceId = randomUUID();
  await tx.insert(paymentInvoices).values({
    ...values,
    id: invoiceId,
    userId: offer.sellerUserId,
    companyId: offer.sellerCompanyId,
    providerInvoiceId: `cloud-${invoiceId}`,
    status: InvoiceStatus.DRAFT,
    metadata: { ...values.metadata, customerId: buyerId },
  });
  await tx
    .insert(paymentInvoiceLines)
    .values(lines.map((line) => ({ ...line, invoiceId })));
  return success(invoiceId);
}
