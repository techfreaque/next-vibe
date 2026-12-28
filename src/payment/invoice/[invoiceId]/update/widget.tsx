"use client";

import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useOpenSaved } from "next-vibe/unified-ui/hooks/use-open-saved";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef } from "react";
import { z } from "zod";

import { InvoiceStatus } from "../../../enum";
import { InvoiceDraftForm } from "../../shared/draft-form";
import { useInvoiceActionContext } from "../get/hooks";
import type definition from "./definition";

export function InvoiceUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const form = useWidgetForm<typeof definition.PATCH>();
  const locale = useWidgetLocale();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const invoiceId = form.watch("invoiceId");
  const { invoice, loading } = useInvoiceActionContext(
    invoiceId,
    interactive && !data?.invoice,
  );

  // Open the form with the saved values.
  const filledFor = useRef<string | null>(null);
  useEffect(() => {
    if (!invoice || filledFor.current === invoice.id) {
      return;
    }
    filledFor.current = invoice.id;
    const opts = { shouldDirty: false } as const;
    const currency = z.enum(CurrenciesArr).safeParse(invoice.currency);
    form.setValue("partnerId", invoice.partnerId ?? undefined, opts);
    form.setValue("customerId", invoice.customerId ?? undefined, opts);
    form.setValue("paymentTermsId", invoice.paymentTermsId ?? undefined, opts);
    form.setValue(
      "dueDate",
      invoice.paymentTermsId ? undefined : (invoice.dueDate ?? undefined),
      opts,
    );
    form.setValue("supplyDate", invoice.supplyDate ?? undefined, opts);
    form.setValue("vatTreatment", invoice.vatTreatment ?? undefined, opts);
    form.setValue("currency", currency.data, opts);
    form.setValue("notes", invoice.notes ?? undefined, opts);
    form.setValue(
      "lineItems",
      invoice.lines.map((line) => ({
        id: line.id,
        productId: line.productId ?? undefined,
        description: line.description,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        taxRate: line.taxRate ?? 0,
      })),
      opts,
    );
  }, [form, invoice]);

  const openInvoice = (id: string): void => {
    if (navigation.canGoBack) {
      navigation.pop();
      return;
    }
    void import("../get/definition").then((get) =>
      navigation.replace(get.default.GET, { urlPathParams: { invoiceId: id } }),
    );
  };
  useOpenSaved(data?.invoice?.id, openInvoice);

  if (data?.invoice) {
    const { id, amount, currency } = data.invoice;
    return (
      <WidgetShell layout="page">
        <ResultBanner
          variant="success"
          title={t("update.success.title")}
          message={formatMoney(amount, currency, locale)}
        >
          <Button type="button" size="sm" onClick={() => openInvoice(id)}>
            {t("post.widget.viewButton")}
          </Button>
        </ResultBanner>
      </WidgetShell>
    );
  }

  const issued = invoice && invoice.status !== InvoiceStatus.DRAFT;
  if (issued || (interactive && loading && !invoice)) {
    return (
      <AdminForm
        title={t("update.title")}
        description={invoice?.customerName ?? undefined}
        primaryAction={
          issued ? (
            <Button type="button" onClick={() => openInvoice(invoice.id)}>
              {t("post.widget.viewButton")}
            </Button>
          ) : null
        }
      >
        {issued ? (
          <ResultBanner variant="warning" title={t("update.onlyDrafts")} />
        ) : (
          <LoadingBlock />
        )}
      </AdminForm>
    );
  }

  return (
    <InvoiceDraftForm
      editing
      fields={field.children}
      companyId={invoice?.companyId ?? undefined}
      companyCurrency={invoice?.currency}
      title={t("update.title")}
      subtitle={t("update.description")}
    >
      <SubmitButtonWidget<typeof definition.PATCH>
        field={{
          text: "update.submit",
          loadingText: "post.widget.saving",
        }}
      />
    </InvoiceDraftForm>
  );
}
