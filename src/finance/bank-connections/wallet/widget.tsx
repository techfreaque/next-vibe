"use client";

import { Button } from "next-vibe/ui/components/button";
import { DatePicker } from "next-vibe/ui/components/date-picker";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import {
  pickerDateFromUtcDay,
  utcDayFromPickerDate,
} from "next-vibe/unified-ui/widgets/form-fields/date-field/calendar-date";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function WalletReadWidget({
  field: { children },
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const result = useWidgetValue<typeof definition.POST>()?.result;
  const form = useWidgetForm<typeof definition.POST>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const { push } = useWidgetNavigation();
  const connectionId = form?.watch("connectionId");
  const openInbox = (): void => {
    void import("../privacy/definition").then(({ default: privacy }) =>
      push(privacy.GET, { data: connectionId ? { connectionId } : undefined }),
    );
  };
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("wallet.title")}
        subtitle={t("wallet.description")}
      />
      <FormAlertWidget field={{}} />
      {result && (
        <Div className="flex max-w-xl flex-col gap-3 rounded-xl border bg-card p-4">
          <P className="font-semibold">
            {t(result.preview ? "previewResult" : "importResult")}
          </P>
          <DetailGrid columns={2}>
            <DetailField label={t("wallet.read")} value={result.read} />
            <DetailField
              label={t(result.preview ? "wallet.new" : "held")}
              value={result.held}
            />
            <DetailField label={t("wallet.known")} value={result.known} />
            <DetailField label={t("wallet.unpriced")} value={result.unpriced} />
          </DetailGrid>
          {interactive && !result.preview && (
            <Button type="button" className="self-start" onClick={openInbox}>
              {t("review")}
            </Button>
          )}
        </Div>
      )}
      {interactive &&
        (connectionId ? (
          <Div className="flex max-w-xl flex-col gap-4">
            <Div className="flex flex-col items-start gap-1">
              <Span className="text-sm">{t("wallet.from")}</Span>
              <DatePicker
                aria-label={t("wallet.from")}
                locale={locale}
                value={pickerDateFromUtcDay(form.watch("from"))}
                onChange={(date) => {
                  const day = utcDayFromPickerDate(date);
                  if (day) {
                    form.setValue("from", day.toISOString().slice(0, 10), {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }
                }}
              />
            </Div>
            <BooleanFieldWidget field={children.dryRun} fieldName="dryRun" />
            <SubmitButtonWidget<typeof definition.POST>
              field={{
                text: "wallet.action",
                className: "self-start min-h-11",
              }}
            />
          </Div>
        ) : (
          <Button type="button" className="self-start" onClick={openInbox}>
            {t("review")}
          </Button>
        ))}
    </WidgetShell>
  );
}
