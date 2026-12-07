"use client";

import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { CrmFormPage } from "../../../shared/form-page";
import type definition from "./definition";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function CrmOpportunityReopenWidget(_props: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const opportunityId =
    useWidgetForm<typeof definition.POST>()?.watch("opportunityId") ?? "";
  const openOpportunity = (): void => {
    void import("../get/definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { opportunityId } }),
    );
  };
  return (
    <CrmFormPage
      title={data?.opportunity.title ?? t("opportunityReopen.title")}
      description={t("opportunityReopen.description")}
      consequence={t("opportunityReopen.widget.consequence")}
      labels={{ back: t("widget.back"), cancel: t("widget.cancel") }}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "opportunityReopen.title" }}
        />
      }
      done={data?.opportunity !== undefined}
      doneTitle={t("opportunityReopen.success.title")}
      doneMessage={t("opportunityReopen.success.description")}
      doneAction={{
        label: t("widget.openOpportunity"),
        onClick: openOpportunity,
      }}
    />
  );
}
