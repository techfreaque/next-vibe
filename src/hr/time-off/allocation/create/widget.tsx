"use client";

import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { HrActionPage } from "../../../shared/action-page";
import { useAmountLabel } from "../../../shared/widget-parts";
import type definition from "./definition";

export function AllocationCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const amount = useAmountLabel();
  const c = field.children;
  const saved = data?.allocation;

  return (
    <HrActionPage
      title={t("allocationCreate.title")}
      description={
        saved
          ? `${saved.employeeName} · ${saved.typeName} ${saved.year}: ${amount(saved.amount, saved.unit)}`
          : t("allocationCreate.description")
      }
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.save" }}
        />
      }
      done={data !== undefined}
      doneTitle={t("allocationCreate.success.title")}
      doneMessage={t("allocationCreate.success.description")}
      doneAction={
        saved
          ? {
              label: t("widget.openEmployee"),
              onClick: () => {
                void import("../../../employee/[employeeId]/get/definition").then(
                  (def) =>
                    navigation.push(def.default.GET, {
                      urlPathParams: { employeeId: saved.employeeId },
                    }),
                );
              },
            }
          : undefined
      }
    >
      <EntityPickerFieldWidget fieldName="employeeId" field={c.employeeId} />
      <EntityPickerFieldWidget fieldName="typeId" field={c.typeId} />
      <NumberFieldWidget
        fieldName="year"
        field={withValue(c.year, undefined, null)}
      />
      <NumberFieldWidget
        fieldName="amount"
        field={withValue(c.amount, undefined, null)}
      />
      <TextFieldWidget
        fieldName="note"
        field={withValue(c.note, undefined, null)}
      />
    </HrActionPage>
  );
}
