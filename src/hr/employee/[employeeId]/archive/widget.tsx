"use client";

import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { HrActionPage } from "../../../shared/action-page";
import type definition from "./definition";

export function EmployeeArchiveWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const employeeId =
    useWidgetForm<typeof definition.POST>()?.watch("employeeId") ?? "";

  return (
    <HrActionPage
      title={t("employeeArchive.title")}
      description={data?.employee.name}
      consequence={t("employeeArchive.widget.consequence")}
      tone="warning"
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.archive" }}
        />
      }
      done={data !== undefined}
      doneTitle={t("employeeArchive.success.title")}
      doneMessage={t("employeeArchive.success.description")}
      doneAction={{
        label: t("widget.openEmployee"),
        onClick: () => {
          void import("../get/definition").then((def) =>
            navigation.push(def.default.GET, {
              urlPathParams: { employeeId },
            }),
          );
        },
      }}
    >
      <DateFieldWidget
        fieldName="endDate"
        field={withValue(field.children.endDate, undefined, null)}
      />
    </HrActionPage>
  );
}
