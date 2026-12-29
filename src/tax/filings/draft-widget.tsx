"use client";

import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { P } from "next-vibe/ui/components/typography";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { useOpenSaved } from "next-vibe/unified-ui/hooks/use-open-saved";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FileFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/file-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useId } from "react";

import definition from "./definition";
import { FilingKind, FilingMode } from "./enum";
import { DayField } from "./shared/day-field";
import { TaxPeriodSelect, TextChoice } from "./shared/period-select";

export function FilingDraftWidget({
  field,
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const [kind, previousId, mode, period, companyId, periodFrom, periodTo] =
    form.watch([
      "kind",
      "previousId",
      "mode",
      "period",
      "companyId",
      "periodFrom",
      "periodTo",
    ]);
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { push } = useWidgetNavigation();
  const previousInputId = useId();
  const earlier =
    useApiQuery({
      endpoint: definition.GET,
      requestData: {
        companyId,
        period: period || undefined,
        page: 1,
        pageSize: 100,
      },
      options: { enabled: interactive && Boolean(companyId) },
      logger,
      user,
    }).data?.filings ?? [];
  const result = useWidgetValue<typeof definition.POST>();
  const statements = kind === FilingKind.STATEMENTS;
  useOpenSaved(result?.filingId, (filingId) => {
    void import("./[filingId]/definition").then(({ default: record }) =>
      push(record.GET, { urlPathParams: { filingId } }),
    );
  });
  return result ? (
    <ResultBanner
      variant="success"
      title={t("draft.saved")}
      message={t(result.state)}
    />
  ) : (
    <AdminForm
      title={t("draft.title")}
      description={t("draft.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "draft.save" }}
        />
      }
    >
      <Div className="grid min-w-0 items-start gap-4 @lg:grid-cols-2">
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={field.children.companyId}
        />
        <SelectFieldWidget fieldName="kind" field={field.children.kind} />
        <SelectFieldWidget fieldName="mode" field={field.children.mode} />
        {statements ? (
          <>
            <DayField
              label={t("fields.from")}
              locale={locale}
              value={periodFrom}
              onChange={(day) =>
                form.setValue("periodFrom", day, { shouldDirty: true })
              }
            />
            <DayField
              label={t("fields.to")}
              locale={locale}
              value={periodTo}
              onChange={(day) =>
                form.setValue("periodTo", day, { shouldDirty: true })
              }
            />
          </>
        ) : (
          <TaxPeriodSelect
            label={t("fields.period")}
            emptyLabel={t("draft.choosePeriod")}
            locale={locale}
            value={period}
            onChange={(next) => {
              form.setValue("period", next, {
                shouldDirty: true,
                shouldValidate: form.formState.isSubmitted,
              });
              if (next !== period && previousId) {
                form.setValue("previousId", undefined, { shouldDirty: true });
                form.setValue("relation", undefined, { shouldDirty: true });
              }
            }}
          />
        )}
        <TextChoice
          id={previousInputId}
          label={t("fields.previous")}
          emptyLabel={t("draft.firstFiling")}
          value={previousId ?? undefined}
          options={earlier
            .filter((filing) => filing.kind === kind && filing.mode === mode)
            .map((filing) => ({
              value: filing.id,
              label: `${filing.name}, ${formatDocDate(filing.createdAt, locale)}`,
            }))}
          onChange={(next) => {
            form.setValue("previousId", next, { shouldDirty: true });
            if (!next) {
              form.setValue("relation", undefined, { shouldDirty: true });
            }
          }}
        />
        {previousId && (
          <SelectFieldWidget
            fieldName="relation"
            field={field.children.relation}
          />
        )}
        {kind !== FilingKind.CONTROL && (
          <TextFieldWidget
            fieldName="formCode"
            field={field.children.formCode}
          />
        )}
        <FileFieldWidget fieldName="artifact" field={field.children.artifact} />
      </Div>
      <P className="text-sm text-muted-foreground">
        {t(
          kind === FilingKind.CONTROL
            ? "draft.controlHelp"
            : "draft.attachmentHelp",
        )}
      </P>
      {mode === FilingMode.SANDBOX && (
        <P className="text-sm text-muted-foreground">
          {t("actions.simulationHelp")}
        </P>
      )}
    </AdminForm>
  );
}
