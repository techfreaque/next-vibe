"use client";

import { Button } from "next-vibe/ui/components/button";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useOpenSaved } from "next-vibe/unified-ui/hooks/use-open-saved";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import {
  useToolCompanyId,
  useWorkspaceCompany,
} from "@/companies/_shared/workspace-company-context";

import { RecurringScheduleForm } from "../shared/schedule-form";
import type definition from "./definition";

export function RecurringCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const { replace } = useWidgetNavigation();
  const toolCompanyId = useToolCompanyId();
  const companyId = form.watch("companyId");
  const company = useWorkspaceCompany()?.companies.find(
    ({ id }) => id === companyId,
  );

  const openSaved = (scheduleId: string): void => {
    void import("../[scheduleId]/get/definition").then((get) =>
      replace(get.default.GET, { urlPathParams: { scheduleId } }),
    );
  };
  useOpenSaved(data?.scheduleId, openSaved);

  if (data?.scheduleId) {
    return (
      <WidgetShell layout="page">
        <ResultBanner variant="success" title={t("recurring.createSuccess")}>
          <Button
            type="button"
            size="sm"
            onClick={() => openSaved(data.scheduleId)}
          >
            {t("recurring.open")}
          </Button>
        </ResultBanner>
      </WidgetShell>
    );
  }
  return (
    <RecurringScheduleForm
      fields={field.children}
      companyId={companyId}
      companyCurrency={company?.currency ?? undefined}
      title={t("recurring.createTitle")}
      subtitle={t("recurring.createDescription")}
      companyPicker={
        !toolCompanyId && (
          <EntityPickerFieldWidget
            fieldName="companyId"
            field={field.children.companyId}
          />
        )
      }
    >
      <SubmitButtonWidget<typeof definition.POST>
        field={{ text: "recurring.save", loadingText: "recurring.saving" }}
      />
    </RecurringScheduleForm>
  );
}
