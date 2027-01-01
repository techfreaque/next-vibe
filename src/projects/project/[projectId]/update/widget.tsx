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
import { useFillFromSaved } from "next-vibe/unified-ui/hooks/use-fill-from-saved";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useMemo } from "react";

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
  useFillFromSaved(form, saved, (fill, record) => {
    fill("name", record.name);
    fill("status", record.status);
    fill("code", record.code ?? undefined);
    fill("partnerId", record.partnerId);
    fill("managerEmployeeId", record.managerEmployeeId);
    fill("billingMode", record.billingMode);
    fill("hourlyRate", record.hourlyRate ?? undefined);
    fill("fixedPrice", record.fixedPrice ?? undefined);
    fill("budgetHours", record.budgetHours ?? undefined);
    fill(
      "currency",
      CurrenciesArr.find((code) => code === record.currency),
    );
    fill("startDate", pickerDay(record.startDate));
    fill("endDate", pickerDay(record.endDate));
    fill("description", record.description ?? undefined);
  });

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
