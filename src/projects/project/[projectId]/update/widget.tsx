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
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useRef } from "react";

import { pickerDay, ProjectsBackButton } from "../../../shared/widget-parts";
import { ProjectFormFields } from "../../shared/project-form-fields";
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
      <Div className="grid min-w-0 gap-4 @lg:grid-cols-2">
        <TextFieldWidget
          fieldName="name"
          field={withValue(c.name, undefined, null)}
        />
        <TextFieldWidget
          fieldName="code"
          field={withValue(c.code, undefined, null)}
        />
        <SelectFieldWidget fieldName="status" field={c.status} />
      </Div>
      <ProjectFormFields
        fields={c}
        companyId={saved?.companyId}
        saved={saved}
      />
    </AdminForm>
  );
}
