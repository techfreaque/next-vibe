"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function ClientOverviewWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const c = field.children;

  return (
    <AdminForm
      width="wide"
      title={t("get.title")}
      description={t("get.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "get.show" }}
        />
      }
      result={
        data?.view ? (
          <SenseDashboardWidget inline filters={<></>} />
        ) : undefined
      }
    >
      <AdminFormSection title={t("get.titleShort")} columns={2}>
        <TextFieldWidget fieldName="search" field={c.search} />
        <BooleanFieldWidget fieldName="onlyOpen" field={c.onlyOpen} />
      </AdminFormSection>
    </AdminForm>
  );
}
