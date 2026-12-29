"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLogger,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect } from "react";

import { billDateToday } from "@/payment/bill/create/dates";

import { MandateAction } from "../enum";
import { groupedIban } from "../shared/mandate-words";
import mandateGet from "./[mandateId]/definition";
import type definition from "./definition";

export function DirectDebitMandateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const c = field.children;
  const revoking = form?.watch("action") === MandateAction.REVOKE;
  const interactive = useWidgetIsInteractive();
  const [mandateId, reference] = form.watch(["mandateId", "reference"]);
  const editing = Boolean(mandateId);
  const mandate = data?.mandate;
  const current = useApiQuery({
    endpoint: mandateGet.GET,
    urlPathParams: { mandateId: mandateId ?? "" },
    options: { enabled: interactive && editing },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  }).data?.mandate;
  // A change starts from what is stored; a new mandate was signed today.
  useEffect(() => {
    if (!interactive || revoking || mandate) {
      return;
    }
    if (!editing) {
      if (!form.getValues("signedOn")) {
        form.setValue("signedOn", billDateToday().toISOString().slice(0, 10));
      }
    } else if (current && reference === undefined) {
      form.setValue("reference", current.reference);
      form.setValue("signedOn", current.signedOn);
      form.setValue("iban", current.iban);
      form.setValue("bic", current.bic ?? "");
      form.setValue("debtorName", current.debtorName);
      form.setValue("note", current.note ?? "");
    }
  }, [current, editing, form, interactive, mandate, reference, revoking]);

  return (
    <AdminForm
      title={
        revoking
          ? t("mandate.revokeTitle")
          : editing
            ? t("mandate.changeTitle")
            : t("overview.addMandate")
      }
      about={current?.partnerName}
      description={
        revoking ? t("mandate.revokeDescription") : t("mandate.description")
      }
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: revoking ? "mandate.revokeSubmit" : "mandate.submit" }}
        />
      }
      saved={mandate !== undefined}
      result={
        mandate ? (
          <ResultBanner
            variant="success"
            title={
              revoking
                ? `${mandate.reference}: ${t(mandate.status)}`
                : `${t("mandate.success")}: ${mandate.reference}`
            }
            message={`${mandate.partnerName}, ${groupedIban(mandate.iban)}`}
          />
        ) : undefined
      }
    >
      {current && !mandate ? (
        <DetailGrid columns={3}>
          {/* A change has both as fields below. */}
          {revoking ? (
            <>
              <DetailField
                label={t("fields.iban")}
                value={groupedIban(current.iban)}
              />
              <DetailField
                label={t("fields.reference")}
                value={current.reference}
              />
            </>
          ) : null}
          <DetailField label={t("fields.scheme")} value={t(current.scheme)} />
        </DetailGrid>
      ) : null}
      {revoking ? (
        <TextFieldWidget fieldName="revokeReason" field={c.revokeReason} />
      ) : (
        <>
          <Div className="grid min-w-0 gap-4 @lg:grid-cols-2">
            <EntityPickerFieldWidget
              fieldName="companyId"
              field={c.companyId}
            />
            {editing ? null : (
              <EntityPickerFieldWidget
                fieldName="partnerId"
                field={c.partnerId}
                showPrefilled
              />
            )}
            <TextFieldWidget fieldName="iban" field={c.iban} />
            <TextFieldWidget fieldName="signedOn" field={c.signedOn} />
            {editing ? null : (
              <SelectFieldWidget fieldName="scheme" field={c.scheme} />
            )}
          </Div>
          <AdminFormMore title={t("mandate.more")} expanded={editing}>
            <TextFieldWidget fieldName="reference" field={c.reference} />
            <TextFieldWidget fieldName="debtorName" field={c.debtorName} />
            <TextFieldWidget fieldName="bic" field={c.bic} />
            <TextareaFieldWidget fieldName="note" field={c.note} />
          </AdminFormMore>
        </>
      )}
    </AdminForm>
  );
}
