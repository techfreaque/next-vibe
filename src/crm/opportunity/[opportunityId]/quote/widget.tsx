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
export function CrmOpportunityQuoteWidget(_props: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const estimateId = data?.estimate.id;
  const openQuote = (): void => {
    if (!estimateId) {
      return;
    }
    void import("@/payment/estimate/[estimateId]/get/definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { estimateId } }),
    );
  };
  return (
    <CrmFormPage
      title={data?.estimate.estimateNumber ?? t("opportunityQuote.title")}
      description={t("opportunityQuote.description")}
      consequence={t("opportunityQuote.widget.consequence")}
      labels={{ back: t("widget.back"), cancel: t("widget.cancel") }}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "opportunityQuote.title" }}
        />
      }
      done={data?.estimate !== undefined}
      doneTitle={t("opportunityQuote.success.title")}
      doneMessage={t("opportunityQuote.success.description")}
      doneAction={{
        label: t("opportunityGet.widget.openQuote"),
        onClick: openQuote,
      }}
    />
  );
}
