"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { AssetCountResult } from "../../../enum";
import type definition from "./definition";

export function AssetCountRecordWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const c = field.children;
  const result = form?.watch("result");
  const unregistered = result === AssetCountResult.UNREGISTERED;
  return (
    <AdminForm
      title={t("counts.record.title")}
      description={t("counts.record.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "counts.record.submit" }}
        />
      }
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={t("counts.record.success")}
            message={t("counts.detail.pendingLeft", { count: data.pending })}
          />
        ) : undefined
      }
    >
      <AdminFormSection title={t("counts.record.titleShort")} columns={2}>
        <SelectFieldWidget fieldName="result" field={c.result} />
        {unregistered ? (
          <TextFieldWidget fieldName="description" field={c.description} />
        ) : null}
        {unregistered || result === AssetCountResult.MOVED ? (
          <TextFieldWidget
            fieldName="observedLocation"
            field={c.observedLocation}
          />
        ) : null}
        <TextFieldWidget fieldName="note" field={c.note} />
      </AdminFormSection>
    </AdminForm>
  );
}
