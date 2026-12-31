"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";
import type { PaymentBatchRemindResponse } from "./definition";

/** Who was told, or that everyone already knows today. */
export function PaymentBatchReminded({
  reminded,
}: PaymentBatchRemindResponse): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  return (
    <ResultBanner
      variant={reminded.length > 0 ? "success" : "info"}
      title={
        reminded.length > 0
          ? t("remind.sent", { names: reminded.join(", ") })
          : t("remind.already")
      }
    />
  );
}

export function PaymentBatchRemindWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  return (
    <AdminForm
      title={t("remind.title")}
      description={t("remind.description")}
      saved={data !== undefined}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "remind.titleShort" }}
        />
      }
      result={data ? <PaymentBatchReminded {...data} /> : undefined}
    >
      <EntityPickerFieldWidget
        fieldName="batchId"
        field={field.children.batchId}
      />
    </AdminForm>
  );
}
