"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function WithholdingRemitWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;
  return (
    <AdminForm
      title={t("withholdingRemit.title")}
      description={t("withholdingRemit.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "withholdingRemit.submit" }}
        />
      }
      saved={data !== undefined}
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={`${data.record.payeeName}: ${t(data.record.status)}`}
          />
        ) : undefined
      }
    >
      <AdminFormSection title={t("withholdingRemit.titleShort")} columns={2}>
        <DateFieldWidget fieldName="settledOn" field={c.settledOn} />
        <TextFieldWidget fieldName="settlementRef" field={c.settlementRef} />
      </AdminFormSection>
    </AdminForm>
  );
}
