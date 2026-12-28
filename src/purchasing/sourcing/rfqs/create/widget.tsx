"use client";

import { Button } from "next-vibe/ui/components/button";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetForm,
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

export function RfqCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const { push } = useWidgetNavigation();
  const c = field.children;
  const lines: EditableLine[] = form?.watch("lines") ?? [];

  useEffect(() => {
    if (form && (form.getValues("lines") ?? []).length === 0) {
      form.setValue("lines", [{ description: "", quantity: 1 }]);
    }
  }, [form]);

  const openOne = (rfqId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../[rfqId]/definition");
      push(def.default.GET, { urlPathParams: { rfqId } });
    })();
  };

  return (
    <AdminForm
      width="wide"
      title={t("rfqs.create.title")}
      description={t("rfqs.create.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "rfqs.create.submit" }}
        />
      }
      saved={data !== undefined}
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={`${t("rfqs.create.success")}: ${data.rfqNumber}`}
            message={t("rfqs.create.next")}
          >
            <Button
              size="sm"
              variant="outline"
              onClick={(): void => openOne(data.rfqId)}
            >
              {t("rfqs.list.open")}
            </Button>
          </ResultBanner>
        ) : undefined
      }
    >
      <AdminFormSection title={t("rfqs.create.what")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <TextFieldWidget fieldName="title" field={c.title} />
        <TextFieldWidget fieldName="responseDue" field={c.responseDue} />
        <CurrencySelectFieldWidget
          emptyIsCompanyCurrency
          fieldName="currency"
          field={c.currency}
        />
        <TextareaFieldWidget fieldName="notes" field={c.notes} />
      </AdminFormSection>
      <AdminFormSection title={t("fields.lines")}>
        <LinesEditor
          lines={lines}
          companyId={form?.watch("companyId")}
          currency={form?.watch("currency")}
          showMissing={form?.formState.isSubmitted === true}
          withPrice={false}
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
            add: t("rfqs.create.addLine"),
            remove: t("rfqs.create.removeLine"),
          }}
        />
      </AdminFormSection>
    </AdminForm>
  );
}
