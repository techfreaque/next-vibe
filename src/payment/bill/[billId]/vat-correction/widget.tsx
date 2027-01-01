"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useState } from "react";
import { z } from "zod";

import billDefinition, { type BillGetResponseOutput } from "../get/definition";
import definition from "./definition";
import { scopedTranslation } from "./i18n";

export function BillVatCorrectionWidget({
  field: { children },
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const submitting = useWidgetIsSubmitting();
  const onSubmit = useWidgetOnSubmit();
  const [billId, documentNumber, receivedOn] = form.watch([
    "billId",
    "documentNumber",
    "receivedOn",
  ]);
  const [openedForBill] = useState(() => Boolean(billId));
  const backButton = interactive && navigation.canGoBack && (
    <Button type="button" variant="ghost" onClick={() => navigation.pop()}>
      {t("back")}
    </Button>
  );
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("title")}
        subtitle={t("description")}
      />
      <FormAlertWidget field={{}} />
      {data?.bookedOn ? (
        <ResultBanner
          variant="success"
          title={t("success.title")}
          message={t("success.description")}
        >
          <DetailGrid>
            <DetailField
              label={t("amount")}
              value={formatMoney(data.amount, data.currency, locale)}
            />
            <DetailField
              label={t("bookedOn")}
              value={formatDocDate(data.bookedOn, locale)}
            />
          </DetailGrid>
          {interactive && (
            <Button
              type="button"
              size="sm"
              onClick={() =>
                navigation.canGoBack
                  ? navigation.pop()
                  : navigation.replace(billDefinition.GET, {
                      urlPathParams: { billId },
                    })
              }
            >
              {t("openBill")}
            </Button>
          )}
        </ResultBanner>
      ) : (
        interactive && (
          <Div className="flex max-w-xl flex-col gap-4">
            {!openedForBill && (
              <EntityPickerFieldWidget
                fieldName="billId"
                field={children.billId}
              />
            )}
            <TextFieldWidget
              fieldName="documentNumber"
              field={children.documentNumber}
            />
            <DateFieldWidget
              utcCalendarDay
              localizedDate
              fieldName="receivedOn"
              field={children.receivedOn}
            />
            <Div className="flex flex-wrap items-center justify-end gap-2">
              {backButton}
              <Button
                type="button"
                disabled={
                  submitting ||
                  !z.uuid().safeParse(billId).success ||
                  !documentNumber?.trim() ||
                  !receivedOn
                }
                onClick={() => onSubmit?.()}
              >
                {t("submit")}
              </Button>
            </Div>
          </Div>
        )
      )}
    </WidgetShell>
  );
}

/** On the bill: what its discount still takes back of the VAT, and from when. */
export function BillVatCorrectionNote({
  bill,
}: {
  bill: Pick<
    BillGetResponseOutput,
    "id" | "currency" | "canManage" | "vatCorrection"
  >;
}): JSX.Element | null {
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const { t } = scopedTranslation.scopedT(locale);
  const correction = bill.vatCorrection;
  if (!correction) {
    return null;
  }
  const amount = formatMoney(correction.amount, bill.currency, locale);
  const date = formatDocDate(correction.day, locale);
  if (correction.state === "booked") {
    return (
      <P className="text-sm text-muted-foreground">
        {correction.documentNumber
          ? t("booked.withDocument", {
              amount,
              date,
              number: correction.documentNumber,
            })
          : t("booked.withoutDocument", { amount, date })}
      </P>
    );
  }
  return (
    <Div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 text-sm">
      <Div className="min-w-0 flex-1 basis-64">
        <P className="font-medium">{t("waiting.title")}</P>
        <P className="text-muted-foreground">
          {t("waiting.text", { amount, date })}
        </P>
      </Div>
      {interactive && bill.canManage && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() =>
            navigation.push(definition.POST, {
              urlPathParams: { billId: bill.id },
            })
          }
        >
          {t("title")}
        </Button>
      )}
    </Div>
  );
}
