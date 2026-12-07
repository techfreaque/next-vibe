"use client";

import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { HrActionPage } from "../../shared/action-page";
import type definition from "./definition";

export function DepartmentCreateWidget({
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
      title={t("departmentCreate.title")}
      description={data?.department.name ?? t("departmentCreate.description")}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.save" }}
        />
      }
      done={data !== undefined}
      doneTitle={t("departmentCreate.success.title")}
      doneMessage={t("departmentCreate.success.description")}
      doneAction={{
        label: t("widget.allDepartments"),
        onClick: () => {
          void import("../list/definition").then((def) =>
            navigation.push(def.default.GET, {
              data: { companyId: data?.department.companyId },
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
      <EntityPickerFieldWidget
        fieldName="parentId"
        field={withValue(c.parentId, undefined, null)}
      />
      <EntityPickerFieldWidget
        fieldName="managerEmployeeId"
        field={withValue(c.managerEmployeeId, undefined, null)}
      />
      <BooleanFieldWidget
        fieldName="createDimension"
        field={withValue(c.createDimension, undefined, null)}
      />
    </HrActionPage>
  );
}
