"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { UuidFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/uuid-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function IntercompanyReverseWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;
  return (
    <AdminForm
      width="wide"
      title={t("reverse.title")}
      description={t("reverse.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "reverse.submit", variant: "destructive" }}
        />
      }
      result={
        data ? (
          <DetailGrid columns={2}>
            <DetailField
              label={t("post.companyEntry")}
              value={data.companyEntryNumber}
            />
            <DetailField
              label={t("post.partnerEntry")}
              value={data.partnerEntryNumber}
            />
          </DetailGrid>
        ) : undefined
      }
    >
      <FormAlertWidget field={{}} />
      <AdminFormSection title={t("reverse.titleShort")} columns={2}>
        <UuidFieldWidget fieldName="transactionId" field={c.transactionId} />
        <TextFieldWidget fieldName="date" field={c.date} />
      </AdminFormSection>
    </AdminForm>
  );
}
