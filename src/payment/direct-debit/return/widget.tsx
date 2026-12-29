"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import collectionGet from "../collection/[collectionId]/definition";
import {
  MANDATE_ENDING_REASONS,
  RETURN_REASON_CODES,
  RETURN_REASON_KEYS,
} from "../shared/return-reasons";
import type definition from "./definition";

export function DirectDebitReturnWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const { push } = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.POST>();
  const [collectionId, itemId, reasonCode] = form.watch([
    "collectionId",
    "itemId",
    "reasonCode",
  ]);
  const item = useApiQuery({
    endpoint: collectionGet.GET,
    urlPathParams: { collectionId: collectionId ?? "" },
    options: { enabled: interactive && Boolean(collectionId) },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  }).data?.items.find((entry) => entry.id === itemId);
  const chosen = reasonCode?.trim().toUpperCase() ?? "";
  const openFiles = (): void => {
    void import("../definition").then(({ default: files }) => push(files.GET));
  };
  const c = field.children;

  if (interactive && !itemId) {
    return (
      <AdminForm
        title={t("returned.title")}
        description={t("returned.description")}
      >
        <ResultBanner
          variant="info"
          title={t("returned.pickTitle")}
          message={t("returned.pickHint")}
        >
          <Button type="button" size="sm" onClick={openFiles}>
            {t("fields.collections")}
          </Button>
        </ResultBanner>
      </AdminForm>
    );
  }

  return (
    <AdminForm
      title={t("returned.title")}
      about={item?.partnerName}
      description={t("returned.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "returned.submit" }}
        />
      }
      saved={data !== undefined}
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={t("returned.done", { invoice: data.invoiceNumber })}
            message={[
              data.mandateRevoked ? t("returned.mandateRevoked") : null,
              data.invoicePaid ? t("returned.stillPaid") : null,
              data.mandateRevoked || data.invoicePaid
                ? null
                : t("returned.invoiceOpenAgain"),
            ]
              .filter(Boolean)
              .join(" ")}
          />
        ) : undefined
      }
    >
      {item ? (
        <DetailGrid columns={3}>
          <DetailField
            label={t("fields.invoiceNumber")}
            value={item.invoiceNumber}
          />
          <DetailField
            label={t("fields.amount")}
            value={formatMoney(item.amount, item.currency, locale)}
          />
          <DetailField
            label={t("fields.collectionNumber")}
            value={`${item.collectionNumber}, ${formatDocDate(item.collectionDate, locale)}`}
          />
        </DetailGrid>
      ) : null}
      {interactive ? (
        <Div className="flex flex-col gap-2">
          <Label>{t("returned.question")}</Label>
          <Div className="flex flex-wrap gap-2">
            {RETURN_REASON_CODES.map((code) => (
              <Button
                key={code}
                type="button"
                size="sm"
                variant={chosen === code ? "default" : "outline"}
                aria-pressed={chosen === code}
                className="h-auto min-h-9 text-start whitespace-normal"
                onClick={(): void =>
                  form.setValue("reasonCode", code, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
              >
                {`${t(RETURN_REASON_KEYS[code])} (${code})`}
              </Button>
            ))}
          </Div>
        </Div>
      ) : null}
      <TextFieldWidget fieldName="reasonCode" field={c.reasonCode} />
      {interactive && MANDATE_ENDING_REASONS.has(chosen) ? (
        <Span className="text-sm text-muted-foreground">
          {t("returned.endsMandate")}
        </Span>
      ) : null}
    </AdminForm>
  );
}
