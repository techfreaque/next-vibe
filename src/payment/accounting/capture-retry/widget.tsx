"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { scopedTranslation as evidenceTranslation } from "../i18n";
import type definitions from "./definition";

export function CaptureRetryWidget({
  field: { children },
}: {
  field: typeof definitions.POST.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.POST>();
  const data = useWidgetValue<typeof definitions.POST>();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const numbers = new Intl.NumberFormat(stableIntlLocale(locale));
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("post.title")}
        subtitle={t("post.description")}
      />
      {interactive && !responseOnly && (
        <Div className="flex max-w-xl flex-col gap-4">
          <NumberFieldWidget field={children.limit} fieldName="limit" />
          <TextFieldWidget
            field={children.whopPaymentId}
            fieldName="whopPaymentId"
          />
          <BooleanFieldWidget field={children.dryRun} fieldName="dryRun" />
          <SubmitButtonWidget<typeof definitions.POST>
            field={{ text: "post.submit" }}
          />
        </Div>
      )}
      <FormAlertWidget field={{}} />
      {data && (
        <>
          <DetailGrid columns={2}>
            <DetailField
              label={t("post.response.dueCount")}
              value={numbers.format(data.dueCount)}
            />
            <DetailField
              label={t("post.response.postedCount")}
              value={numbers.format(data.postedCount)}
            />
            <DetailField
              label={t("post.response.pendingCount")}
              value={numbers.format(data.pendingCount)}
            />
            <DetailField
              label={t("post.response.abandonedCount")}
              value={numbers.format(data.abandonedCount)}
            />
            <DetailField
              label={t("post.response.dryRun")}
              value={data.dryRunApplied ? t("post.yes") : t("post.no")}
            />
          </DetailGrid>
          {interactive && !responseOnly && (
            <Button
              type="button"
              variant="outline"
              className="self-start"
              onClick={() => {
                void import("../definition").then(({ default: accounting }) =>
                  navigation.push(accounting.GET),
                );
              }}
            >
              {evidenceTranslation.scopedT(locale).t("openEvidence")}
            </Button>
          )}
        </>
      )}
    </WidgetShell>
  );
}
