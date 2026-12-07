"use client";

import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { HrActionPage } from "../../../shared/action-page";
import type definition from "./definition";

export function TimeOffTypeCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const c = field.children;

  return (
    <HrActionPage
      title={t("typeCreate.title")}
      description={data?.type.name ?? t("typeCreate.description")}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.save" }}
        />
      }
      done={data !== undefined}
      doneTitle={t("typeCreate.success.title")}
      doneMessage={t("typeCreate.success.description")}
      doneAction={{
        label: t("widget.allTypes"),
        onClick: () => {
          void import("../list/definition").then((def) =>
            navigation.push(def.default.GET, {
              data: { companyId: data?.type.companyId },
            }),
          );
        },
      }}
    >
      <TextFieldWidget
        fieldName="name"
        field={withValue(c.name, undefined, null)}
      />
      <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
      <TextFieldWidget
        fieldName="code"
        field={withValue(c.code, undefined, null)}
      />
      <SelectFieldWidget fieldName="unit" field={c.unit} />
      <BooleanFieldWidget
        fieldName="isPaid"
        field={withValue(c.isPaid, undefined, null)}
      />
      <BooleanFieldWidget
        fieldName="requiresApproval"
        field={withValue(c.requiresApproval, undefined, null)}
      />
      <BooleanFieldWidget
        fieldName="requiresAllocation"
        field={withValue(c.requiresAllocation, undefined, null)}
      />
      <NumberFieldWidget
        fieldName="sortOrder"
        field={withValue(c.sortOrder, undefined, null)}
      />
    </HrActionPage>
  );
}
