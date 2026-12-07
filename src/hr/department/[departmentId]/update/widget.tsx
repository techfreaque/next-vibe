"use client";

import { Button } from "next-vibe/ui/components/button";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { HrActionPage } from "../../../shared/action-page";
import type definition from "./definition";

export function DepartmentUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const navigation = useWidgetNavigation();
  const departmentId =
    useWidgetForm<typeof definition.PATCH>()?.watch("departmentId") ?? "";
  const c = field.children;

  const archive = (): void => {
    void import("../archive/definition").then((def) =>
      navigation.push(def.default.POST, { urlPathParams: { departmentId } }),
    );
  };

  return (
    <HrActionPage
      title={t("departmentUpdate.title")}
      description={data?.department.name ?? t("departmentUpdate.description")}
      submit={
        <SubmitButtonWidget<typeof definition.PATCH>
          field={{ text: "widget.save" }}
        />
      }
      done={data !== undefined}
      doneTitle={t("departmentUpdate.success.title")}
      doneMessage={t("departmentUpdate.success.description")}
      doneAction={{
        label: t("widget.allDepartments"),
        onClick: () => {
          void import("../../list/definition").then((def) =>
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
      <Button type="button" variant="outline" onClick={archive}>
        {t("widget.archive")}
      </Button>
    </HrActionPage>
  );
}
