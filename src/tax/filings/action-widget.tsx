"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FileFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/file-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useState } from "react";

import definition from "./definition";
import { FilingAction, FilingStatus } from "./enum";
import { DayField } from "./shared/day-field";
import { FilingDownloadButton } from "./shared/download-button";
import {
  type FilingSelection,
  filingSelection,
} from "./shared/filing-selection";

export function FilingActionWidget({
  field,
}: {
  field: typeof definition.PATCH.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const form = useWidgetForm<typeof definition.PATCH>();
  const navigation = useWidgetNavigation();
  const locale = useWidgetLocale();
  const [
    action,
    companyId,
    filingId,
    artifactSha256,
    submittedOn,
    acknowledgedOn,
  ] = form.watch([
    "action",
    "companyId",
    "filingId",
    "artifactSha256",
    "submittedOn",
    "acknowledgedOn",
  ]);
  const [selected, setSelected] = useState<FilingSelection>();
  const [openedFromFiling] = useState(
    Boolean(filingId && action && artifactSha256),
  );
  const selectedName =
    selected?.id === filingId && selected?.companyId === companyId
      ? selected?.name
      : undefined;
  const pickFiling = (): void => {
    navigation.push(definition.GET, {
      data: { companyId },
      renderInModal: true,
      pickerCallback: (value) => {
        const parsed = filingSelection.safeParse(value);
        if (parsed.success) {
          setSelected(parsed.data);
          form.setValue("companyId", parsed.data.companyId, {
            shouldDirty: true,
          });
          form.setValue("filingId", parsed.data.id, {
            shouldDirty: true,
            shouldValidate: true,
          });
          form.setValue("artifactSha256", parsed.data.artifactSha256, {
            shouldDirty: true,
          });
        }
      },
    });
  };
  const result = useWidgetValue<typeof definition.PATCH>();
  return result ? (
    <WidgetShell layout="page">
      <WidgetHeader title={t(result.state)} />
      {result.original && (
        <>
          <FilingDownloadButton
            original={result.original}
            label={t("actions.saveOriginal")}
          />
          <DetailField
            label={t("fields.sha256")}
            value={result.original.sha256}
          />
          <P>{t("actions.exportHelp")}</P>
        </>
      )}
      {result.sandboxReference && (
        <>
          <P>{t("actions.simulationHelp")}</P>
          <DetailField
            label={t("fields.simulation")}
            value={result.sandboxReference}
          />
        </>
      )}
      {result.state === FilingStatus.CONFIRMED && !result.original && (
        <P>{t("actions.confirmedHelp")}</P>
      )}
    </WidgetShell>
  ) : (
    <AdminForm
      title={action ? t(action) : t("actions.title")}
      description={t("actions.description")}
      primaryAction={
        filingId && action ? (
          <SubmitButtonWidget<typeof definition.PATCH>
            field={{ text: action }}
          />
        ) : null
      }
    >
      <Div className="grid min-w-0 items-start gap-3 @lg:grid-cols-2">
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={field.children.companyId}
        />
        {!openedFromFiling && (
          <>
            {selectedName && <P>{selectedName}</P>}
            <Button type="button" variant="outline" onClick={pickFiling}>
              {t("actions.chooseFiling")}
            </Button>
            <SelectFieldWidget
              fieldName="action"
              field={field.children.action}
            />
          </>
        )}
        {action === FilingAction.CONFIRM && (
          <>
            <TextFieldWidget
              fieldName="receiptIssuer"
              field={field.children.receiptIssuer}
            />
            <TextFieldWidget
              fieldName="receiptReference"
              field={field.children.receiptReference}
            />
            <DayField
              label={t("fields.submitted")}
              locale={locale}
              value={submittedOn}
              onChange={(day) =>
                form.setValue("submittedOn", day, { shouldDirty: true })
              }
            />
            <DayField
              label={t("fields.acknowledged")}
              locale={locale}
              value={acknowledgedOn}
              onChange={(day) =>
                form.setValue("acknowledgedOn", day, { shouldDirty: true })
              }
            />
            <FileFieldWidget
              fieldName="receipt"
              field={field.children.receipt}
            />
            <BooleanFieldWidget
              fieldName="positiveReceipt"
              field={field.children.positiveReceipt}
            />
          </>
        )}
      </Div>
      {action === FilingAction.CONFIRM && (
        <P className="text-sm text-muted-foreground">
          {t("actions.receiptHelp")}
        </P>
      )}
      {action === FilingAction.EXPORT && (
        <P className="text-sm text-muted-foreground">
          {t("actions.exportHelp")}
        </P>
      )}
      {action === FilingAction.SIMULATE && (
        <P className="text-sm text-muted-foreground">
          {t("actions.simulationHelp")}
        </P>
      )}
    </AdminForm>
  );
}
