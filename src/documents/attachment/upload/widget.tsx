"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { supportsTextFileDownload } from "next-vibe/ui/lib/download";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FileBox } from "next-vibe/unified-ui/widgets/form-fields/file-field/file-box";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TagsFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/tags-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { UuidFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/uuid-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useId, useRef, useState } from "react";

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
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const inputId = useId();
  const [fileInputVersion, setFileInputVersion] = useState(0);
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
  const chosenType = useRef(recordType);
  useEffect(() => {
    if (recordGiven || chosenType.current === recordType) {
      return;
    }
    chosenType.current = recordType;
    form?.setValue("recordId", undefined, { shouldDirty: true });
  }, [form, recordGiven, recordType]);

  const {
    pick,
    pending,
    problem: fileError,
  } = useFileReader((file) => {
    form?.setValue("contentBase64", file?.contentBase64 ?? "", {
      shouldDirty: true,
    });
    form?.setValue("filename", file?.filename ?? "", { shouldDirty: true });
    form?.setValue("mimeType", file?.mimeType ?? "", { shouldDirty: true });
  });

  const submitText = isCompanyFileType(recordType)
    ? "list.widget.upload"
    : "upload.widget.submit";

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

  return (
    <WidgetShell layout="compact">
      <P className="text-sm text-muted-foreground">
        {t("upload.widget.hint", {
          size: formatFileSize(MAX_ATTACHMENT_BYTES, locale),
        })}
      </P>
      <FormAlertWidget field={{}} />

      {interactive && !supportsTextFileDownload ? (
        <P className="text-muted-foreground">{t("download.widget.webOnly")}</P>
      ) : null}
      {interactive && saved ? (
        <Div className="flex flex-col gap-3">
          <P>
            {t("upload.widget.attached", { filename: saved.savedFilename })}
          </P>
          <Div className="flex flex-wrap gap-2">
            <Button
              type="button"
              className="whitespace-normal"
              onClick={() => {
                void import("../[attachmentId]/download/definition").then(
                  ({ default: download }) =>
                    navigation.push(download.GET, {
                      urlPathParams: { attachmentId: saved.id },
                    }),
                );
              }}
            >
              {t("list.widget.download")}
            </Button>
            <Button
              type="button"
              variant="outline"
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
        </Div>
      ) : null}
      {interactive && supportsTextFileDownload && !saved && (
        <Div className="flex flex-col gap-3">
          {!companyGiven && (
            <EntityPickerFieldWidget
              fieldName="companyId"
              field={field.children.companyId}
            />
          )}
          {!recordGiven && (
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
          )}
          {recordType === AttachmentRecordType.PRIVATE_COMPANY && (
            <P className="text-sm text-muted-foreground">
              {t("upload.widget.privateFileHint")}
            </P>
          )}
          {!recordGiven && isPickableRecordType(recordType) && (
            <EntityPickerFieldWidget
              key={recordType}
              fieldName="recordId"
              field={attachmentRecordPickers[recordType]}
              listData={companyId ? { companyId } : undefined}
            />
          )}
          {!recordGiven && !recordType && (
            <P className="text-sm text-muted-foreground">
              {t("upload.widget.chooseTypeHint")}
            </P>
          )}
          {!recordGiven &&
            recordType &&
            !isCompanyFileType(recordType) &&
            !isPickableRecordType(recordType) && (
              <UuidFieldWidget
                fieldName="recordId"
                field={field.children.recordId}
              />
            )}
          <Div className="flex flex-col gap-1.5">
            <Label htmlFor={inputId}>{t("upload.widget.pick")}</Label>
            <FileBox
              key={fileInputVersion}
              id={inputId}
              accept={ATTACHMENT_ACCEPT}
              onFiles={([file]) => pick(file)}
            />
            {pending && (
              <Span className="text-sm text-muted-foreground">
                {t("upload.widget.reading")}
              </Span>
            )}
            {fileError && (
              <Span className="text-sm text-destructive">
                {fileError === "tooLarge"
                  ? t("errors.tooLarge", {
                      size: formatFileSize(MAX_ATTACHMENT_BYTES, locale),
                    })
                  : t("errors.invalidContent")}
              </Span>
            )}
          </Div>
          <TextareaFieldWidget fieldName="note" field={field.children.note} />
          <TagsFieldWidget fieldName="tags" field={field.children.tags} />
          <Div className="flex justify-end gap-2">
            {!pending && filename && hasDestination ? (
              <SubmitButtonWidget<typeof definition.POST>
                field={{ text: submitText }}
              />
            ) : (
              <Button type="button" disabled>
                {t(submitText)}
              </Button>
            )}
          </Div>
        </Div>
      )}
    </WidgetShell>
  );
}
