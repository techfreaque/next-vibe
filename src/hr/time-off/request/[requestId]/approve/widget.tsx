"use client";

import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { HrActionPage } from "../../../../shared/action-page";
import { useAmountLabel } from "../../../../shared/widget-parts";
import type definition from "./definition";

export function TimeOffRequestApproveWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const amount = useAmountLabel();
  const saved = data?.request;

  return (
    <HrActionPage
      title={t("requestApprove.title")}
      description={
        saved
          ? `${saved.employeeName} · ${saved.typeName}: ${amount(saved.amount, saved.unit)} · ${t(saved.status)}`
          : t("requestApprove.description")
      }
      consequence={t("requestApprove.widget.consequence")}
      tone="info"
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.approve" }}
        />
      }
      done={saved !== undefined}
      doneTitle={t("requestApprove.success.title")}
      doneMessage={t("requestApprove.success.description")}
      doneAction={{
        label: t("widget.allRequests"),
        onClick: () => {
          void import("../../list/definition").then((def) =>
            navigation.push(def.default.GET, {
              data: { companyId: saved?.companyId },
            }),
          );
        },
      }}
    >
      <TextareaFieldWidget
        fieldName="decisionNote"
        field={withValue(field.children.decisionNote, undefined, null)}
      />
    </HrActionPage>
  );
}
