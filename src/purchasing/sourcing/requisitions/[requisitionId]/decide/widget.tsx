"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useChosenByOpener } from "next-vibe/unified-ui/hooks/use-chosen-by-opener";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { useRequisitionLine } from "../../use-requisition-line";
import type definition from "./definition";

export function RequisitionDecideWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;
  const form = useWidgetForm<typeof definition.POST>();
  const decision = form?.watch("decision");
  const chosen = useChosenByOpener("decision");
  const about = useRequisitionLine(form?.watch("requisitionId"));
  return (
    <AdminForm
      title={
        chosen && decision ? t(decision) : t("requisitions.decide.title")
      }
      overrideTitle={chosen}
      description={about ?? t("requisitions.decide.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: decision ?? "requisitions.decide.submit" }}
        />
      }
      saved={data !== undefined}
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={`${data.requisitionNumber}: ${t(data.status)}`}
          />
        ) : undefined
      }
    >
      <AdminFormSection title={t("requisitions.decide.titleShort")}>
        {chosen ? null : (
          <SelectFieldWidget fieldName="decision" field={c.decision} />
        )}
        <TextareaFieldWidget fieldName="note" field={c.note} />
      </AdminFormSection>
    </AdminForm>
  );
}
