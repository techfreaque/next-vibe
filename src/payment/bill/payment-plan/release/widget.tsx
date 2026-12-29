"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

const REASON_KEYS = {
  held: "release.reasons.held",
  notApproved: "release.reasons.notApproved",
  noIban: "release.reasons.noIban",
} as const;

export function PaymentPlanReleaseWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const { push } = useWidgetNavigation();
  const c = field.children;

  const openBatch = (batchId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../../payment-batch/[batchId]/get/definition");
      push(def.default.GET, { urlPathParams: { batchId } });
    })();
  };

  return (
    <AdminForm
      title={t("release.title")}
      description={t("release.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "release.submit" }}
        />
      }
      result={
        data ? (
          <Div className="flex flex-col gap-3">
            <ResultBanner
              variant="success"
              title={`${t("release.success")}: ${data.batchNumber}`}
              message={t("release.created", {
                count: data.itemCount,
                amount: formatMoney(
                  data.controlSum,
                  data.currencyOut,
                  intlLocale,
                ),
                date: formatDocDate(data.executionDate, locale),
              })}
            >
              <Button
                size="sm"
                variant="outline"
                onClick={(): void => openBatch(data.batchId)}
              >
                {t("release.openBatch")}
              </Button>
            </ResultBanner>
            {data.skipped.length > 0 ? (
              <ResultBanner
                variant="warning"
                title={t("release.skippedTitle", {
                  count: data.skipped.length,
                })}
                message={data.skipped
                  .map(
                    (bill) =>
                      `${bill.supplierName} ${bill.billNumber ?? ""}: ${t(REASON_KEYS[bill.reason])}`,
                  )
                  .join("; ")}
              />
            ) : null}
          </Div>
        ) : undefined
      }
    >
      <Div className="grid min-w-0 gap-4 @lg:grid-cols-2">
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <TextFieldWidget fieldName="payDate" field={c.payDate} />
        <CurrencySelectFieldWidget
          emptyIsCompanyCurrency
          fieldName="currency"
          field={c.currency}
        />
      </Div>
    </AdminForm>
  );
}
