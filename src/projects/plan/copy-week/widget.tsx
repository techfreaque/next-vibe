"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { ProjectsBackButton } from "../../shared/widget-parts";
import type definition from "./definition";

export function PlanCopyWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;
  const companyId = form.watch("companyId");
  const move = form.watch("move");

  const show = (): void => {
    void import("../week/definition").then(({ default: week }) =>
      navigation.replace(week.GET, {
        data: {
          companyId,
          day: data ? new Date(data.toMonday) : undefined,
        },
      }),
    );
  };

  if (data !== undefined) {
    return (
      <AdminForm
        title={t("plan.copy.success.title")}
        overrideTitle
        backButton={<ProjectsBackButton />}
        primaryAction={
          <Button type="button" onClick={show}>
            {t("plan.widget.showWeek")}
          </Button>
        }
      >
        <ResultBanner
          variant="success"
          title={t("plan.copy.success.title")}
          message={[
            t(move ? "plan.widget.moved" : "plan.widget.copied", {
              count: String(data.copied),
            }),
            ...(data.alreadyPlanned > 0
              ? [
                  t("plan.widget.alreadyPlanned", {
                    count: String(data.alreadyPlanned),
                  }),
                ]
              : []),
            ...(data.clashCount > 0
              ? [t("plan.widget.clashes", { count: String(data.clashCount) })]
              : []),
          ].join(" · ")}
        />
      </AdminForm>
    );
  }

  return (
    <AdminForm
      title={t("plan.copy.title")}
      description={t("plan.copy.description")}
      backButton={<ProjectsBackButton />}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: move ? "plan.copy.submitMove" : "plan.copy.submit" }}
        />
      }
    >
      <Div className="grid min-w-0 gap-4 @lg:grid-cols-2">
        <DateFieldWidget
          fieldName="fromWeek"
          field={withValue(c.fromWeek, undefined, null)}
        />
        <DateFieldWidget
          fieldName="toWeek"
          field={withValue(c.toWeek, undefined, null)}
        />
        <EntityPickerFieldWidget
          fieldName="employeeId"
          field={withValue(c.employeeId, undefined, null)}
          listData={companyId ? { companyId } : undefined}
        />
        <Div className="@lg:col-span-2">
          <BooleanFieldWidget
            fieldName="move"
            field={withValue(c.move, undefined, null)}
          />
        </Div>
      </Div>
    </AdminForm>
  );
}
