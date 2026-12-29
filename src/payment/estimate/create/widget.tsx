"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useOpenSaved } from "next-vibe/unified-ui/hooks/use-open-saved";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";
import { useWatch } from "react-hook-form";

import { useWorkspaceCompany } from "@/companies/_shared/workspace-company-context";

import { EstimateDraftForm } from "../shared/draft-form";
import type definition from "./definition";

export function EstimateCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof definition.POST>();
  const companyId = useWatch({ control: form.control, name: "companyId" });
  const workspace = useWorkspaceCompany();

  const handleSend = (estimateId: string): void => {
    void import("../[estimateId]/send/definition").then((send) =>
      navigation.push(send.default.POST, {
        urlPathParams: { estimateId },
        renderInModal: true,
      }),
    );
  };
  const handleView = (estimateId: string): void => {
    void import("../[estimateId]/get/definition").then((def) =>
      navigation.replace(def.default.GET, { urlPathParams: { estimateId } }),
    );
  };
  useOpenSaved(data?.estimate.id, handleView);

  if (data?.estimate) {
    return (
      <WidgetShell layout="page">
        <ResultBanner
          variant="success"
          title={t("post.response.success")}
          message={`${data.estimate.estimateNumber} · ${formatMoney(data.estimate.total, data.estimate.currency, locale)}`}
        >
          <Div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              type="button"
              onClick={() => handleSend(data.estimate.id)}
            >
              {t("post.widget.send")}
            </Button>
            <Button
              size="sm"
              type="button"
              variant="outline"
              onClick={() => handleView(data.estimate.id)}
            >
              {t("post.widget.viewButton")}
            </Button>
          </Div>
        </ResultBanner>
      </WidgetShell>
    );
  }
  return (
    <EstimateDraftForm
      fields={field.children}
      companyId={companyId}
      companyCurrency={
        workspace?.companies.find((company) => company.id === companyId)
          ?.currency
      }
      companyPicker={
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={withValue(field.children.companyId, undefined, null)}
        />
      }
      title={t("post.title")}
      subtitle={t("post.description")}
    >
      <SubmitButtonWidget<typeof definition.POST>
        field={{ text: "post.widget.submit" }}
      />
    </EstimateDraftForm>
  );
}
