"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { P } from "next-vibe/ui/components/typography";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useState } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { FileDropArea } from "@/finance/file-drop-area";

import { DocumentProblems } from "../shared/document-parts";
import type definition from "./definition";

/** Drop an e-invoice, or type a document by hand, and check it next. */
export function ReviewIntakeWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const data = useWidgetValue<typeof definition.POST>();
  const toolCompanyId = useToolCompanyId();
  const { push } = useWidgetNavigation();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const [fileName, setFileName] = useState<string>();

  const readFile = (file: File | undefined): void => {
    if (!file) {
      return;
    }
    void file.arrayBuffer().then((buffer) => {
      // The bytes travel unchanged: the file is kept as the original.
      let binary = "";
      for (const byte of new Uint8Array(buffer)) {
        binary += String.fromCharCode(byte);
      }
      form.setValue("file", btoa(binary), { shouldDirty: true });
      form.setValue("sourceFilename", file.name, { shouldDirty: true });
      setFileName(file.name);
      return buffer;
    });
  };

  const fromMail = Boolean(form.watch("mailPartId"));
  const item = data?.item;
  const checkNow = (): void => {
    if (item) {
      void import("../[reviewId]/resolve/definition").then((def) =>
        push(def.default.POST, {
          urlPathParams: { reviewId: item.id },
          data: { companyId: item.companyId },
        }),
      );
    }
  };
  const c = field.children;

  return (
    <AdminForm
      title={t("intake.title")}
      description={t("intake.description")}
      saved={Boolean(item)}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "intake.submit", loadingText: "intake.submitting" }}
        />
      }
      result={
        item ? (
          <>
            <ResultBanner
              variant="success"
              title={t("intake.success.title")}
              message={
                data.reused
                  ? t("intake.reusedNotice")
                  : t("intake.success.description")
              }
            >
              {interactive ? (
                <Button
                  type="button"
                  size="sm"
                  className="mt-2 self-start"
                  onClick={checkNow}
                >
                  {t("intake.openReview")}
                </Button>
              ) : null}
            </ResultBanner>
            <DocumentProblems item={item} />
          </>
        ) : undefined
      }
    >
      {!toolCompanyId ? (
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
      ) : null}
      {fromMail ? (
        <P className="text-sm @lg:col-span-2">
          {t("intake.fromMail")}: {form.watch("sourceFilename")}
        </P>
      ) : interactive ? (
        <FileDropArea
          accept=".xml,.pdf,application/xml,text/xml,application/pdf"
          chooseLabel={t("intake.chooseFile")}
          replaceLabel={t("intake.replaceFile")}
          hint={t("intake.fileHint")}
          fileName={fileName}
          onFile={readFile}
        />
      ) : null}
      <AdminFormMore title={t("intake.more")}>
        <TextFieldWidget fieldName="supplierName" field={c.supplierName} />
        <TextFieldWidget fieldName="documentNumber" field={c.documentNumber} />
        <TextFieldWidget fieldName="issueDate" field={c.issueDate} />
        <TextFieldWidget fieldName="dueDate" field={c.dueDate} />
        <NumberFieldWidget fieldName="subtotal" field={c.subtotal} />
        <NumberFieldWidget fieldName="taxAmount" field={c.taxAmount} />
        <NumberFieldWidget fieldName="totalAmount" field={c.totalAmount} />
        <CurrencySelectFieldWidget fieldName="currency" field={c.currency} />
        <SelectFieldWidget fieldName="documentType" field={c.documentType} />
        <SelectFieldWidget fieldName="sourceChannel" field={c.sourceChannel} />
        <TextFieldWidget
          fieldName="supplierVatNumber"
          field={c.supplierVatNumber}
        />
        <TextFieldWidget fieldName="supplierIban" field={c.supplierIban} />
        <Div className="@lg:col-span-2">
          <TextareaFieldWidget fieldName="ublXml" field={c.ublXml} />
        </Div>
        <BooleanFieldWidget
          fieldName="forceDuplicate"
          field={c.forceDuplicate}
        />
      </AdminFormMore>
    </AdminForm>
  );
}
