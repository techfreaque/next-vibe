"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";
import { useMemo } from "react";

import { scopedTranslation } from "../i18n";
import { useSampleRecords } from "./sample-company/open-companies";
import { companySamples } from "./samples/app-samples";
import { type Sale, saleOf, withSale } from "./samples/sale";
import type { SiteApp } from "./site-app";
import { TryButton } from "./try-button";

export type SaleStep = "quote" | "order" | "invoice" | "bank";

/**
 * The same sale on the page and in the program: what is done there shows here.
 * `own` is what the visitor did with it, `shown` how the page tells it.
 */
function useSale(locale: CountryLanguage): { shown?: Sale; own?: Sale } {
  const live = useSampleRecords("trade", locale);
  return useMemo(() => {
    const records = live ?? companySamples("trade", locale);
    return {
      shown: saleOf(withSale(records, "trade", locale)),
      own: saleOf(records),
    };
  }, [live, locale]);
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
  const { shown: sale } = useSale(locale);
  const states: Record<SaleStep, string> = {
    quote: t("job.state.accepted"),
    order: t("job.state.invoiced"),
    invoice: t("job.state.sent", {
      number: sale?.invoice?.invoiceNumber ?? "",
    }),
    bank: t(sale?.line?.isMatched ? "job.state.matched" : "job.state.arrived"),
  };
  return (
    <Div
      aria-live="polite"
      className="flex min-h-12 flex-wrap items-center justify-center gap-x-5 text-base sm:min-h-14 sm:text-xl"
    >
      <Span className="font-semibold">
        {sale &&
          `${sale.customer}, ${new Intl.NumberFormat(toIntlLocale(locale), {
            style: "currency",
            currency: sale.currency,
          }).format(sale.total)}`}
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
  const { own: sale } = useSale(locale);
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
    : step === "bank" && sale.line?.isMatched === false
      ? ({
          app: bank,
          start: { app: "bank", screen: "bank", record: sale.line.id },
          label: t("job.openBank"),
        } as const)
      : ({
          app: documents,
          start: {
            app: "businessDocuments",
            screen: "invoices",
            record: sale.invoice.id,
          },
          label: t("job.see"),
        } as const);
  return <TryButton locale={locale} {...offer} />;
}
