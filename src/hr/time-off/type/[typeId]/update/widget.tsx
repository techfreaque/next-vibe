"use client";

import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { HrActionPage } from "../../../../shared/action-page";
import type definition from "./definition";

export function TimeOffTypeUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const navigation = useWidgetNavigation();
  const c = field.children;

  return (
    <HrActionPage
      title={t("typeUpdate.title")}
      description={data?.type.name ?? t("typeUpdate.description")}
      submit={
        <SubmitButtonWidget<typeof definition.PATCH>
          field={{ text: "widget.save" }}
        />
      }
      done={data !== undefined}
      doneTitle={t("typeUpdate.success.title")}
      doneMessage={t("typeUpdate.success.description")}
      doneAction={{
        label: t("widget.allTypes"),
        onClick: () => {
          void import("../../list/definition").then((def) =>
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
      <BooleanFieldWidget
        fieldName="isActive"
        field={withValue(c.isActive, undefined, null)}
      />
    </HrActionPage>
  );
}
