"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect } from "react";

import { type EditableLine, LinesEditor } from "../../lines-editor";
import type definition from "./definition";

export function RequisitionCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const intlLocale = toIntlLocale(useWidgetLocale());
  const { push } = useWidgetNavigation();
  const c = field.children;
  const lines: EditableLine[] = form?.watch("lines") ?? [];

  useEffect(() => {
    if (form && (form.getValues("lines") ?? []).length === 0) {
      form.setValue("lines", [{ description: "", quantity: 1 }]);
    }
  }, [form]);

  const openOne = (requisitionId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../[requisitionId]/definition");
      push(def.default.GET, { urlPathParams: { requisitionId } });
    })();
  };

  return (
    <AdminForm
      width="wide"
      title={t("requisitions.create.title")}
      description={t("requisitions.create.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "requisitions.create.submit" }}
        />
      }
      saved={data !== undefined}
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={`${t("requisitions.create.success")}: ${data.requisitionNumber}`}
            message={`${t("fields.estimatedTotal")}: ${formatMoney(data.estimatedTotal, data.currencyOut, intlLocale)}. ${t("requisitions.create.next")}`}
          >
            <Button
              size="sm"
              variant="outline"
              onClick={(): void => openOne(data.requisitionId)}
            >
              {t("requisitions.list.open")}
            </Button>
          </ResultBanner>
        ) : undefined
      }
    >
      <AdminFormSection title={t("requisitions.create.what")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <TextFieldWidget fieldName="title" field={c.title} />
        <TextFieldWidget fieldName="neededBy" field={c.neededBy} />
        <EntityPickerFieldWidget
          fieldName="suggestedVendorId"
          field={c.suggestedVendorId}
          listData={{ companyId: form?.watch("companyId") }}
        />
        <CurrencySelectFieldWidget
          emptyIsCompanyCurrency
          fieldName="currency"
          field={c.currency}
        />
        <TextareaFieldWidget
          fieldName="justification"
          field={c.justification}
        />
      </AdminFormSection>
      <AdminFormSection title={t("fields.lines")}>
        <LinesEditor
          lines={lines}
          companyId={form?.watch("companyId")}
          currency={form?.watch("currency")}
          showMissing={form?.formState.isSubmitted === true}
          withPrice
          onChange={(next): void => {
            form?.setValue("lines", next, {
              shouldDirty: true,
              shouldValidate: form.formState.isSubmitted,
            });
          }}
          labels={{
            item: t("fields.item"),
            quantity: t("fields.quantity"),
            unit: t("fields.unit"),
            price: t("fields.estimatedUnitPrice"),
            fromProducts: t("fields.fromProducts"),
            total: t("fields.estimatedTotal"),
            add: t("requisitions.create.addLine"),
            remove: t("requisitions.create.removeLine"),
          }}
        />
      </AdminFormSection>
    </AdminForm>
  );
}
