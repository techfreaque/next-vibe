"use client";

import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { Button } from "next-vibe/ui/components/button";
import { Details } from "next-vibe/ui/components/details";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { Span } from "next-vibe/ui/components/span";
import { Summary } from "next-vibe/ui/components/summary";
import { P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { supportsTextFileDownload } from "next-vibe/ui/lib/download";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FileBox } from "next-vibe/unified-ui/widgets/form-fields/file-field/file-box";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TagsFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/tags-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { UuidFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/uuid-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useId, useState } from "react";

import {
  AttachmentRecordType,
  AttachmentRecordTypeOptions,
  isCompanyFileType,
} from "../../enum";
import {
  attachmentRecordPickers,
  isPickableRecordType,
} from "../shared/definition-shared";
import {
  ATTACHMENT_ACCEPT,
  formatFileSize,
  MAX_ATTACHMENT_BYTES,
} from "../shared/limits";
import {
  AttachmentRecordLink,
  openAttachmentCustomerForm,
} from "../shared/record-link";
import { ShareAttachmentButton } from "../shared/share-attachment";
import { useFileReader } from "../shared/use-file-reader";
import type definition from "./definition";

export function AttachmentUploadWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const result = useWidgetValue<typeof definition.POST>();
  const response = useWidgetResponse();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const inputId = useId();
  const [fileInputVersion, setFileInputVersion] = useState(0);
  const [selectedName, setSelectedName] = useState<string>();
  const [dismissedUploadId, setDismissedUploadId] = useState<string>();
  const saved =
    result?.id && result.id !== dismissedUploadId ? result : undefined;
  const [companyId, recordType, recordId, filename] = form
    ? form.watch(["companyId", "recordType", "recordId", "filename"])
    : [undefined, undefined, undefined, undefined];
  // Opened from a record page, the record is given; opened from the Documents
  // app, the owner chooses the kind of record and then the record by name.
  const [companyGiven] = useState(Boolean(companyId));
  const [recordGiven] = useState(Boolean(recordType && recordId));
  useEffect(() => {
    if (!form || recordGiven) {
      return undefined;
    }
    let previousType: typeof recordType | undefined =
      form.getValues("recordType");
    const changes = form.watch((values, { name }) => {
      if (name === "recordType" && values.recordType !== previousType) {
        previousType = values.recordType;
        form.setValue("recordId", undefined, { shouldDirty: true });
      }
    });
    return (): void => changes.unsubscribe();
  }, [form, recordGiven]);

  const {
    pick,
    pending,
    problem: fileError,
  } = useFileReader((file) => {
    setSelectedName(file?.filename);
    form?.setValue("contentBase64", file?.contentBase64 ?? "", {
      shouldDirty: true,
    });
    form?.setValue("filename", file?.filename ?? "", { shouldDirty: true });
    form?.setValue("mimeType", file?.mimeType ?? "", { shouldDirty: true });
  });

  const extension = selectedName?.slice(selectedName.lastIndexOf("."));
  const changedExtension = Boolean(
    filename &&
    extension &&
    !filename.trim().toLowerCase().endsWith(extension.toLowerCase()),
  );
  const errorType =
    response?.success === false ? response.errorType.errorKey : undefined;
  const duplicate =
    errorType === ErrorResponseTypes.CONFLICT.errorKey &&
    recordType !== AttachmentRecordType.EXPENSE_REPORT;
  const fieldError =
    response?.success === false &&
    (duplicate || errorType === ErrorResponseTypes.VALIDATION_ERROR.errorKey)
      ? response.message
      : undefined;

  const backToDocuments = (): void => {
    if (navigation.canGoBack) {
      navigation.pop();
      return;
    }
    void import("../list/definition").then(({ default: list }) =>
      navigation.push(list.GET, { data: { companyId } }),
    );
  };
  const hasDestination = Boolean(
    companyId && (isCompanyFileType(recordType) || recordId),
  );

  if (responseOnly || (!interactive && result?.id)) {
    return (
      <WidgetShell layout="compact">
        {result?.id ? (
          <Span>
            {`${t("upload.widget.attached", { filename: result.savedFilename })} | ${t(result.savedRecordType)} | ${formatFileSize(result.length, locale)} | ${result.id}`}
          </Span>
        ) : (
          <Span>{t("upload.description")}</Span>
        )}
      </WidgetShell>
    );
  }

  if (interactive && saved) {
    return (
      <WidgetShell layout="compact">
        <Div className="mx-auto flex w-full max-w-2xl flex-col gap-3">
          <Div aria-live="polite" className="flex flex-col gap-1">
            <P className="m-0 text-lg font-semibold wrap-anywhere">
              {t("filing.saved", { filename: saved.savedFilename })}
            </P>
            <Span className="text-sm text-muted-foreground">
              {[
                saved.savedFolder
                  ? t("filing.inFolder", { folder: saved.savedFolder })
                  : t("filing.withoutFolder"),
                t(saved.savedRecordType),
              ].join(" · ")}
            </Span>
            {!isCompanyFileType(saved.savedRecordType) &&
              saved.savedRecordLabel && (
                <AttachmentRecordLink
                  recordId={saved.savedRecordId}
                  recordType={saved.savedRecordType}
                  label={saved.savedRecordLabel}
                />
              )}
          </Div>
          <Div className="flex flex-wrap gap-2">
            <Button type="button" onClick={backToDocuments}>
              {t("filing.back")}
            </Button>
            {companyId &&
              saved.savedRecordType === AttachmentRecordType.COMPANY && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    openAttachmentCustomerForm(navigation, companyId, saved.id)
                  }
                >
                  {t("linkCustomer.title")}
                </Button>
              )}
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void import("../[attachmentId]/download/definition").then(
                  ({ default: download }) =>
                    navigation.push(download.GET, {
                      urlPathParams: { attachmentId: saved.id },
                    }),
                );
              }}
            >
              {t("filing.open")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setDismissedUploadId(saved.id);
                pick(undefined);
                setFileInputVersion((version) => version + 1);
                form?.setValue("note", undefined, { shouldDirty: true });
                form?.setValue("tags", undefined, { shouldDirty: true });
              }}
            >
              {t("upload.widget.another")}
            </Button>
          </Div>
          <ShareAttachmentButton attachmentId={saved.id} />
        </Div>
      </WidgetShell>
    );
  }

  return (
    <WidgetShell layout="compact">
      <Div className="mx-auto flex w-full max-w-2xl flex-col gap-3">
        {!fieldError && <FormAlertWidget field={{}} />}
        {interactive && !supportsTextFileDownload ? (
          <P className="text-muted-foreground">
            {t("download.widget.webOnly")}
          </P>
        ) : null}
        {interactive && supportsTextFileDownload && (
          <>
            {!companyGiven && (
              <EntityPickerFieldWidget
                fieldName="companyId"
                field={field.children.companyId}
              />
            )}
            <Div className="flex flex-col gap-1.5">
              <Label htmlFor={inputId}>{t("fields.contentBase64.label")}</Label>
              <FileBox
                key={fileInputVersion}
                id={inputId}
                accept={ATTACHMENT_ACCEPT}
                aria-describedby={`${inputId}-help`}
                aria-invalid={Boolean(fileError || fieldError)}
                onFiles={([file]) => pick(file)}
              />
              <Span
                id={`${inputId}-help`}
                className="text-sm text-muted-foreground"
              >
                {t("upload.widget.hint", {
                  size: formatFileSize(MAX_ATTACHMENT_BYTES, locale),
                })}
              </Span>
              {pending && (
                <Span
                  aria-live="polite"
                  className="text-sm text-muted-foreground"
                >
                  {t("upload.widget.reading")}
                </Span>
              )}
              {fileError || fieldError ? (
                <Span role="alert" className="text-sm text-destructive">
                  {fileError === "tooLarge"
                    ? t("errors.tooLarge", {
                        size: formatFileSize(MAX_ATTACHMENT_BYTES, locale),
                      })
                    : fileError === "unreadable"
                      ? t("errors.invalidContent")
                      : fieldError}
                </Span>
              ) : null}
              {duplicate && !fileError && (
                <Div className="flex flex-col items-start gap-1">
                  <Span className="text-sm text-muted-foreground">
                    {t("filing.duplicateNext")}
                  </Span>
                  <Button
                    type="button"
                    variant="link"
                    className="h-auto p-0"
                    onClick={backToDocuments}
                  >
                    {t("filing.back")}
                  </Button>
                </Div>
              )}
            </Div>
            {selectedName && (
              <Div className="flex flex-col gap-1">
                <TextFieldWidget
                  fieldName="filename"
                  field={field.children.filename}
                />
                {changedExtension && (
                  <Span role="alert" className="text-sm text-destructive">
                    {t("filing.keepExtension")}
                  </Span>
                )}
              </Div>
            )}
            <TextFieldWidget
              fieldName="folder"
              field={{
                ...field.children.folder,
                theme: { descriptionStyle: "inline" },
              }}
            />
            {!recordGiven && (
              <Details className="rounded-md border px-3 py-2">
                <Summary className="cursor-pointer text-sm font-medium">
                  {t("filing.linkRecord")}
                </Summary>
                <Div className="flex flex-col gap-2 pt-3">
                  <SelectFieldWidget
                    fieldName="recordType"
                    field={{
                      ...field.children.recordType,
                      label: "upload.widget.destination",
                      options: AttachmentRecordTypeOptions.filter(
                        (option) =>
                          isCompanyFileType(option.value) ||
                          isPickableRecordType(option.value),
                      ),
                    }}
                  />
                  {recordType === AttachmentRecordType.PRIVATE_COMPANY && (
                    <P className="text-sm text-muted-foreground">
                      {t("upload.widget.privateFileHint")}
                    </P>
                  )}
                  {isPickableRecordType(recordType) && (
                    <EntityPickerFieldWidget
                      key={recordType}
                      fieldName="recordId"
                      field={attachmentRecordPickers[recordType]}
                      listData={companyId ? { companyId } : undefined}
                    />
                  )}
                  {recordType &&
                    !isCompanyFileType(recordType) &&
                    !isPickableRecordType(recordType) && (
                      <UuidFieldWidget
                        fieldName="recordId"
                        field={field.children.recordId}
                      />
                    )}
                </Div>
              </Details>
            )}
            <Details className="rounded-md border px-3 py-2">
              <Summary className="cursor-pointer text-sm font-medium">
                {t("filing.extras")}
              </Summary>
              <Div className="flex flex-col gap-3 pt-3">
                <TextareaFieldWidget
                  fieldName="note"
                  field={field.children.note}
                />
                <TagsFieldWidget fieldName="tags" field={field.children.tags} />
              </Div>
            </Details>
            <Div className="flex justify-end">
              <SubmitButtonWidget<typeof definition.POST>
                disabled={
                  pending ||
                  !filename?.trim() ||
                  changedExtension ||
                  !hasDestination
                }
                field={{ text: "filing.save" }}
              />
            </Div>
          </>
        )}
      </Div>
    </WidgetShell>
  );
}
