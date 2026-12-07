"use client";

import {
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { CrmFormPage } from "../../../shared/form-page";
import type definition from "./definition";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function CrmActivityDoneWidget(_props: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const opportunityId = data?.activity.opportunityId;
  const openOpportunity = (): void => {
    if (!opportunityId) {
      return;
    }
    void import("../../../opportunity/[opportunityId]/get/definition").then(
      (def) =>
        navigation.push(def.default.GET, { urlPathParams: { opportunityId } }),
    );
  };
  return (
    <CrmFormPage
      title={data?.activity.summary ?? t("activityDone.title")}
      description={t("activityDone.description")}
      labels={{ back: t("widget.back"), cancel: t("widget.cancel") }}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "activityDone.title" }}
        />
      }
      done={data?.activity !== undefined}
      doneTitle={t("activityDone.success.title")}
      doneMessage={t("activityDone.success.description")}
      doneAction={{
        label: t("widget.openOpportunity"),
        onClick: openOpportunity,
      }}
    />
  );
}
