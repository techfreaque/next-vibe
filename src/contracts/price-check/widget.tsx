"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { PriceDifferenceTable } from "../price-table";
import type definition from "./definition";

export function PriceCheckWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const intlLocale = toIntlLocale(useWidgetLocale());
  const { push } = useWidgetNavigation();
  const c = field.children;
  const currency = data?.differences[0]?.currency ?? "EUR";

  const openOne = (contractId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../[contractId]/definition");
      push(def.default.GET, { urlPathParams: { contractId } });
    })();
  };

  return (
    <AdminForm
      width="wide"
      title={t("priceCheck.title")}
      description={t("priceCheck.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "list.show" }}
        />
      }
      result={
        data ? (
          <Div className="flex flex-col gap-4">
            <DetailGrid columns={2}>
              <DetailField
                label={t("priceCheck.overpaid")}
                value={formatMoney(data.overpaid, currency, intlLocale)}
              />
              <DetailField
                label={t("priceCheck.underbilled")}
                value={formatMoney(data.underbilled, currency, intlLocale)}
              />
            </DetailGrid>
            {data.differences.length > 0 ? (
              <ResultBanner variant="info" title={t("priceCheck.auditHint")} />
            ) : null}
            <PriceDifferenceTable
              rows={data.differences}
              t={t}
              intlLocale={intlLocale}
              onOpenContract={openOne}
              showContract
            />
          </Div>
        ) : undefined
      }
    >
      <AdminFormSection title={t("priceCheck.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <SelectFieldWidget fieldName="kind" field={c.kind} />
        <TextFieldWidget fieldName="from" field={c.from} />
        <TextFieldWidget fieldName="to" field={c.to} />
      </AdminFormSection>
    </AdminForm>
  );
}
