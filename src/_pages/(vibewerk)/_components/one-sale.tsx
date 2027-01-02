"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";
import { useMemo } from "react";

import type { AppSamples } from "@/_pages/_components/samples/app-samples";
import { EstimateStatus } from "@/payment/enum";
import { SalesInvoiceStatus } from "@/sales/enum";

import { scopedTranslation } from "../i18n";
import { useSampleRecords } from "./sample-company/open-companies";
import { companySamples } from "./samples/app-samples";
import type { SiteApp } from "./site-app";
import { TryButton } from "./try-button";

export type SaleStep = "quote" | "order" | "invoice" | "bank";

interface Sale {
  customer: string;
  /** The quote with its currency, as the page writes it. */
  total: string;
  billed: boolean;
  /** Its number, once the invoice is out. */
  invoice?: string;
  /** The transfer of the customer, once there is one. */
  payment?: { matched: boolean };
}

/** The sale the page follows: the newest quote a customer said yes to. */
function saleOf(
  { quotes, salesOrders, invoices, bank }: AppSamples,
  locale: CountryLanguage,
): Sale | undefined {
  const quote = quotes?.estimates.find(
    ({ status }) => status === EstimateStatus.ACCEPTED,
  );
  if (!quote) {
    return undefined;
  }
  const { customerName: customer, total, currency } = quote;
  const order = salesOrders.orders.find(
    (row) => row.partnerName === customer && row.total === total,
  );
  const invoice = invoices.invoices.find(
    (row) => row.customerName === customer && Number(row.amount) === total,
  );
  const line = bank.lines.find(
    (row) => row.counterparty === customer && Number(row.amount) === total,
  );
  return {
    customer: customer ?? "",
    total: new Intl.NumberFormat(toIntlLocale(locale), {
      style: "currency",
      currency,
    }).format(total),
    billed: order?.invoiceStatus === SalesInvoiceStatus.INVOICED,
    invoice: invoice?.invoiceNumber ?? undefined,
    payment: line && { matched: line.isMatched === true },
  };
}

/** The same sale on the page and in the program: what is done there shows here. */
function useSale(locale: CountryLanguage): Sale | undefined {
  const live = useSampleRecords("trade", locale);
  return useMemo(
    () => saleOf(live ?? companySamples("trade", locale), locale),
    [live, locale],
  );
}

/** Customer, amount and how far the sale is at this step. */
export function SaleLine({
  locale,
  step,
}: {
  locale: CountryLanguage;
  step: SaleStep;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const sale = useSale(locale);
  const states: Record<SaleStep, string> = {
    quote: t("job.state.accepted"),
    order: t(sale?.billed ? "job.state.invoiced" : "job.state.toInvoice"),
    invoice: sale?.invoice
      ? t("job.state.sent", { number: sale.invoice })
      : t("job.state.noInvoice"),
    bank: t(
      sale?.payment
        ? sale.payment.matched
          ? "job.state.matched"
          : "job.state.arrived"
        : "job.state.noMoney",
    ),
  };
  return (
    <Div
      aria-live="polite"
      className="flex min-h-12 flex-wrap items-center justify-center gap-x-5 text-base sm:min-h-14 sm:text-xl"
    >
      <Span className="font-semibold">
        {sale?.customer}, {sale?.total}
      </Span>
      <Span className="font-semibold text-primary">{states[step]}</Span>
    </Div>
  );
}

/** What the visitor can do for this sale now, in the app that does it. */
export function SaleAction({
  locale,
  apps,
  step,
  onBilled,
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
  step: SaleStep;
  /** The visitor sent the invoice and put its window away. */
  onBilled: () => void;
}): JSX.Element | undefined {
  const { t } = scopedTranslation.scopedT(locale);
  const sale = useSale(locale);
  const appOf = (key: SiteApp["key"]): SiteApp | undefined =>
    apps.find((app) => app.key === key);
  const sales = appOf("sales");
  const bank = appOf("bank");
  const documents = appOf("businessDocuments");
  if (!sales || !bank || !documents) {
    return undefined;
  }
  // One button all the way, or its open window would go with it.
  const offer = !sale?.invoice
    ? ({
        app: sales,
        start: { job: "quoteToInvoice" },
        label: t("job.open"),
        result: t("job.sent"),
        finishLabel: t("job.next"),
        onDone: onBilled,
      } as const)
    : step === "bank" && sale.payment?.matched === false
      ? ({
          app: bank,
          start: { app: "bank", screen: "bank" },
          label: t("job.openBank"),
        } as const)
      : ({
          app: documents,
          start: { app: "businessDocuments", screen: "invoices" },
          label: t("job.see"),
        } as const);
  return <TryButton locale={locale} {...offer} />;
}
