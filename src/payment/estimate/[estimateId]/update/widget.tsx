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
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { useOpenSaved } from "next-vibe/unified-ui/hooks/use-open-saved";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef } from "react";

import { EstimateStatus } from "../../../enum";
import { EstimateDraftForm } from "../../shared/draft-form";
import estimateGetDefinition from "../get/definition";
import type definition from "./definition";

export function EstimateUpdateWidget({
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
  const estimateId = form.watch("estimateId");
  const read = useApiQuery({
    endpoint: estimateGetDefinition.GET,
    urlPathParams: { estimateId: estimateId ?? "" },
    options: { enabled: interactive && Boolean(estimateId) && !data?.estimate },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  });
  const estimate = read.data?.id === estimateId ? read.data : undefined;

  // Open the form with the saved values.
  const filledFor = useRef<string | null>(null);
  useEffect(() => {
    if (!estimate || filledFor.current === estimate.id) {
      return;
    }
    filledFor.current = estimate.id;
    const opts = { shouldDirty: false } as const;
    form.setValue("partnerId", estimate.partnerId ?? undefined, opts);
    form.setValue("customerId", estimate.customerId ?? undefined, opts);
    if (!estimate.partnerId) {
      form.setValue("customerName", estimate.customerName ?? undefined, opts);
      form.setValue("customerEmail", estimate.customerEmail ?? undefined, opts);
    }
    form.setValue(
      "currency",
      CurrenciesArr.find((code) => code === estimate.currency),
      opts,
    );
    form.setValue("validUntil", estimate.validUntil ?? undefined, opts);
    form.setValue("title", estimate.title ?? undefined, opts);
    form.setValue("notes", estimate.notes ?? undefined, opts);
    form.setValue("terms", estimate.terms ?? undefined, opts);
    form.setValue(
      "lines",
      estimate.lines.map((line) => ({
        productId: line.productId ?? undefined,
        description: line.description,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        taxRate: line.taxRate,
      })),
      opts,
    );
  }, [estimate, form]);

  const openQuote = (id: string): void => {
    if (navigation.canGoBack) {
      navigation.pop();
      return;
    }
    navigation.replace(estimateGetDefinition.GET, {
      urlPathParams: { estimateId: id },
    });
  };
  useOpenSaved(data?.estimate?.id, openQuote);

  if (data?.estimate) {
    const { id, estimateNumber, total, currency } = data.estimate;
    return (
      <WidgetShell layout="page">
        <ResultBanner
          variant="success"
          title={t("update.success")}
          message={`${estimateNumber} · ${formatMoney(total, currency, locale)}`}
        >
          <Button type="button" size="sm" onClick={() => openQuote(id)}>
            {t("post.widget.viewButton")}
          </Button>
        </ResultBanner>
      </WidgetShell>
    );
  }

  const sent = estimate && estimate.status !== EstimateStatus.DRAFT;
  if (sent || (interactive && read.isLoading && !estimate)) {
    return (
      <AdminForm
        title={t("update.title")}
        description={estimate?.estimateNumber}
        primaryAction={
          sent ? (
            <Button type="button" onClick={() => openQuote(estimate.id)}>
              {t("post.widget.viewButton")}
            </Button>
          ) : null
        }
      >
        {sent ? (
          <ResultBanner variant="warning" title={t("update.onlyDrafts")} />
        ) : (
          <LoadingBlock />
        )}
      </AdminForm>
    );
  }

  return (
    <EstimateDraftForm
      fields={field.children}
      companyId={estimate?.companyId}
      companyCurrency={estimate?.currency}
      title={t("update.title")}
      subtitle={
        [estimate?.estimateNumber, estimate?.customerName]
          .filter(Boolean)
          .join(" · ") || t("update.description")
      }
    >
      <SubmitButtonWidget<typeof definition.PATCH>
        field={{ text: "update.submit" }}
      />
    </EstimateDraftForm>
  );
}
