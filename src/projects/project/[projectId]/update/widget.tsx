"use client";

import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useRef } from "react";

import { pickerDay, ProjectsBackButton } from "../../../shared/widget-parts";
import getDefinition from "../get/definition";
import type definition from "./definition";

export function ProjectUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const form = useWidgetForm<typeof definition.PATCH>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const projectId = form?.watch("projectId") ?? "";
  const c = field.children;

  // Open the form with the saved values.
  const getOptions = useMemo(
    () => ({
      read: {
        urlPathParams: { projectId },
        queryOptions: { enabled: projectId !== "" },
      },
    }),
    [projectId],
  );
  const saved = useEndpoint(getDefinition, getOptions, logger, user).read?.data;
  const filledFor = useRef<string | null>(null);
  useEffect(() => {
    if (!saved || !form || filledFor.current === saved.id) {
      return;
    }
    filledFor.current = saved.id;
    const opts = { shouldDirty: false } as const;
    form.setValue("name", saved.name, opts);
    form.setValue("status", saved.status, opts);
    form.setValue("code", saved.code ?? undefined, opts);
    form.setValue("partnerId", saved.partnerId, opts);
    form.setValue("managerEmployeeId", saved.managerEmployeeId, opts);
    form.setValue("billingMode", saved.billingMode, opts);
    form.setValue("hourlyRate", saved.hourlyRate ?? undefined, opts);
    form.setValue("fixedPrice", saved.fixedPrice ?? undefined, opts);
    form.setValue("budgetHours", saved.budgetHours ?? undefined, opts);
    form.setValue(
      "currency",
      CurrenciesArr.find((code) => code === saved.currency),
      opts,
    );
    form.setValue("startDate", pickerDay(saved.startDate), opts);
    form.setValue("endDate", pickerDay(saved.endDate), opts);
    form.setValue("description", saved.description ?? undefined, opts);
  }, [saved, form]);

  const openProject = (): void => {
    if (navigation.canGoBack) {
      navigation.pop();
      return;
    }
    if (projectId) {
      navigation.push(getDefinition.GET, { urlPathParams: { projectId } });
    }
  };

  if (data !== undefined) {
    return (
      <AdminForm
        title={data.project.name}
        description={data.project.code ?? undefined}
        backButton={<ProjectsBackButton />}
        primaryAction={
          <Button type="button" onClick={openProject}>
            {t("widget.openProject")}
          </Button>
        }
      >
        <ResultBanner
          variant="success"
          title={t("projectUpdate.success.title")}
          message={t("projectUpdate.success.description")}
        />
      </AdminForm>
    );
  }

  return (
    <AdminForm
      title={saved ? saved.name : t("projectUpdate.title")}
      description={t("projectUpdate.description")}
      backButton={<ProjectsBackButton />}
      primaryAction={
        <SubmitButtonWidget<typeof definition.PATCH>
          field={{ text: "widget.save" }}
        />
      }
    >
      <FormAlertWidget field={{}} />
      <AdminFormSection title={t("widget.sectionProject")} columns={2}>
        <TextFieldWidget
          fieldName="name"
          field={withValue(c.name, undefined, null)}
        />
        <SelectFieldWidget fieldName="status" field={c.status} />
        <EntityPickerFieldWidget
          fieldName="partnerId"
          field={withValue(c.partnerId, undefined, null)}
        />
        <EntityPickerFieldWidget
          fieldName="managerEmployeeId"
          field={withValue(c.managerEmployeeId, undefined, null)}
        />
        <TextFieldWidget
          fieldName="code"
          field={withValue(c.code, undefined, null)}
        />
      </AdminFormSection>
      <AdminFormSection title={t("widget.sectionBilling")} columns={2}>
        <SelectFieldWidget fieldName="billingMode" field={c.billingMode} />
        <CurrencySelectFieldWidget
          fieldName="currency"
          field={withValue(c.currency, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="hourlyRate"
          field={withValue(c.hourlyRate, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="fixedPrice"
          field={withValue(c.fixedPrice, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="budgetHours"
          field={withValue(c.budgetHours, undefined, null)}
        />
      </AdminFormSection>
      <AdminFormSection title={t("widget.sectionPlanning")} columns={2}>
        <DateFieldWidget
          fieldName="startDate"
          field={withValue(c.startDate, undefined, null)}
        />
        <DateFieldWidget
          fieldName="endDate"
          field={withValue(c.endDate, undefined, null)}
        />
        <Div className="@lg:col-span-2">
          <TextareaFieldWidget
            fieldName="description"
            field={withValue(c.description, undefined, null)}
          />
        </Div>
      </AdminFormSection>
    </AdminForm>
  );
}
