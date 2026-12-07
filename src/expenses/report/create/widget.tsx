"use client";

import { Button } from "next-vibe/ui/components/button";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { ExpensesBackButton } from "../../shared/widget-parts";
import type definition from "./definition";

export function ExpenseReportCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const companyId = form?.watch("companyId");
  const c = field.children;

  const openReport = (): void => {
    const id = data?.report.id;
    if (!id) {
      return;
    }
    void import("../[reportId]/get/definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { reportId: id } }),
    );
  };

  if (data !== undefined) {
    return (
      <AdminForm
        title={data.report.reportNumber}
        description={`${data.report.title} · ${data.report.employeeName}`}
        backButton={<ExpensesBackButton />}
        primaryAction={
          <Button type="button" onClick={openReport}>
            {t("widget.openReport")}
          </Button>
        }
      >
        <ResultBanner
          variant="success"
          title={t("create.success.title")}
          message={t("create.success.description")}
        />
      </AdminForm>
    );
  }

  return (
    <AdminForm
      title={t("create.title")}
      description={t("create.description")}
      backButton={<ExpensesBackButton />}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "create.widget.submit" }}
        />
      }
    >
      <AdminFormSection title={t("widget.details")} columns={2}>
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={withValue(c.companyId, undefined, null)}
        />
        <EntityPickerFieldWidget
          fieldName="employeeId"
          field={withValue(c.employeeId, undefined, null)}
          listData={companyId ? { companyId } : undefined}
        />
        <TextFieldWidget
          fieldName="title"
          field={withValue(c.title, undefined, null)}
        />
        <CurrencySelectFieldWidget
          fieldName="currency"
          field={withValue(c.currency, undefined, null)}
        />
      </AdminFormSection>
      <Span className="text-sm text-muted-foreground">
        {t("create.widget.selfHint")}
      </Span>
      <FormAlertWidget field={{}} />
    </AdminForm>
  );
}
