"use client";

import {
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { HrActionPage } from "../../../shared/action-page";
import type definition from "./definition";

export function DepartmentArchiveWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();

  return (
    <HrActionPage
      title={t("departmentArchive.title")}
      description={data?.department.name}
      consequence={t("departmentArchive.widget.consequence")}
      tone="warning"
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.archive" }}
        />
      }
      done={data !== undefined}
      doneTitle={t("departmentArchive.success.title")}
      doneMessage={t("departmentArchive.success.description")}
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
    />
  );
}
