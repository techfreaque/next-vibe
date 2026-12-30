"use client";

import { Button } from "next-vibe/ui/components/button";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { type EditablePrice, PricesEditor } from "../../shared/editors";
import type definition from "./definition";

export function ContractTermsWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const prices: EditablePrice[] = form?.watch("prices") ?? [];
  const c = field.children;
  const { push } = useWidgetNavigation();
  const contractId = form.watch("contractId");
  const openContract = (): void => {
    if (typeof contractId !== "string") {
      return;
    }
    void import("../definition").then(({ default: contract }) =>
      push(contract.GET, { urlPathParams: { contractId } }),
    );
  };
  const renews = !useWidgetIsInteractive() || form.watch("autoRenew") === true;
  return (
    <AdminForm
      width="wide"
      title={t("terms.title")}
      description={t("terms.description")}
      saved={data !== undefined}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "terms.submit" }}
        />
      }
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={`${data.contractNumber}: ${t("terms.success")}`}
            message={`${t("fields.version")} ${data.version}`}
          >
            {typeof contractId === "string" ? (
              <Button size="sm" onClick={openContract}>
                {t("create.openContract")}
              </Button>
            ) : null}
          </ResultBanner>
        ) : undefined
      }
    >
      <AdminFormSection title={t("create.term")} columns={2}>
        <TextFieldWidget fieldName="title" field={c.title} />
        <TextFieldWidget fieldName="endDate" field={c.endDate} />
        <BooleanFieldWidget fieldName="openEnded" field={c.openEnded} />
        <NumberFieldWidget
          presentation="quantity"
          fieldName="noticeDays"
          field={c.noticeDays}
        />
        <NumberFieldWidget
          presentation="quantity"
          fieldName="reminderDays"
          field={c.reminderDays}
        />
        <BooleanFieldWidget fieldName="autoRenew" field={c.autoRenew} />
        {renews ? (
          <NumberFieldWidget
            presentation="quantity"
            fieldName="renewalMonths"
            field={c.renewalMonths}
          />
        ) : null}
      </AdminFormSection>
      <AdminFormSection title={t("create.money")} columns={2}>
        <NumberFieldWidget
          presentation="money"
          fieldName="monthlyAmount"
          field={c.monthlyAmount}
        />
        <NumberFieldWidget
          presentation="money"
          fieldName="totalValue"
          field={c.totalValue}
        />
        <NumberFieldWidget
          presentation="quantity"
          fieldName="priceTolerancePercent"
          field={c.priceTolerancePercent}
        />
        <TextareaFieldWidget fieldName="terms" field={c.terms} />
      </AdminFormSection>
      <AdminFormSection title={t("fields.prices")}>
        <ResultBanner variant="info" title={t("terms.pricesHint")} />
        <PricesEditor
          prices={prices}
          onChange={(next): void => {
            form?.setValue("prices", next, { shouldDirty: true });
          }}
          labels={{
            item: t("fields.item"),
            unit: t("fields.unit"),
            price: t("fields.unitPrice"),
            add: t("create.addPrice"),
            remove: t("create.remove"),
          }}
        />
      </AdminFormSection>
      <AdminFormSection title={t("fields.note")}>
        <TextareaFieldWidget fieldName="note" field={c.note} />
      </AdminFormSection>
    </AdminForm>
  );
}
