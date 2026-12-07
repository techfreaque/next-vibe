"use client";

import {
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { HrActionPage } from "../../../../shared/action-page";
import { useAmountLabel } from "../../../../shared/widget-parts";
import type definition from "./definition";

export function TimeOffRequestSubmitWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const amount = useAmountLabel();
  const saved = data?.request;

  return (
    <HrActionPage
      title={t("requestSubmit.title")}
      description={
        saved
          ? `${saved.employeeName} · ${saved.typeName}: ${amount(saved.amount, saved.unit)} · ${t(saved.status)}`
          : t("requestSubmit.description")
      }
      consequence={t("requestSubmit.widget.consequence")}
      tone="info"
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.submit" }}
        />
      }
      done={saved !== undefined}
      doneTitle={t("requestSubmit.success.title")}
      doneMessage={t("requestSubmit.success.description")}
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
    />
  );
}
