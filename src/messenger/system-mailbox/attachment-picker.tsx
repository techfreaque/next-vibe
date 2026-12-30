"use client";

import { fileToBase64 } from "next-vibe/agent/chat/incognito/file-utils";
import { Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetPlatform,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FileBox } from "next-vibe/unified-ui/widgets/form-fields/file-field/file-box";
import { type JSX, useId, useRef, useState } from "react";

import {
  ATTACHMENT_ACCEPT,
  ATTACHMENT_TYPES,
  formatFileSize,
  MAX_FILENAME_LENGTH,
} from "@/documents/attachment/shared/limits";

import {
  MAIL_ATTACHMENT_BYTES,
  MAIL_ATTACHMENT_COUNT,
  mailAttachmentsField,
  type UploadedMailAttachment,
} from "./attachment-fields";
import { scopedTranslation } from "./i18n";

type PickerProblem = "tooLarge" | "tooMany" | "invalid" | "unreadable";

/** One picker for ticket composers and mailbox forms. */
export function useMailAttachmentPicker(
  onChange?: (files: UploadedMailAttachment[]) => void,
  /** Names of files already in the form, such as those the AI put there. */
  prefilled: readonly string[] = [],
): {
  picker: JSX.Element | null;
  blocked: boolean;
  files: UploadedMailAttachment[];
  clear: () => void;
} {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const size = formatFileSize(MAIL_ATTACHMENT_BYTES, locale);
  const platform = useWidgetPlatform();
  const disabled = useWidgetDisabled();
  const submitting = useWidgetIsSubmitting();
  const inputId = useId();
  const revision = useRef(0);
  const [resetKey, setResetKey] = useState(0);
  const [files, setFiles] = useState<UploadedMailAttachment[]>([]);
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState<PickerProblem | null>(null);
  const clear = (resetInput = true): void => {
    revision.current++;
    if (resetInput) {
      setResetKey(revision.current);
    }
    setPending(false);
    setProblem(null);
    setFiles([]);
    onChange?.([]);
  };
  const pick = async (choice: readonly File[]): Promise<void> => {
    clear(false);
    const version = revision.current;
    if (choice.length > MAIL_ATTACHMENT_COUNT) {
      setProblem("tooMany");
      return;
    }
    if (
      choice.reduce((sum, file) => sum + file.size, 0) > MAIL_ATTACHMENT_BYTES
    ) {
      setProblem("tooLarge");
      return;
    }
    if (
      choice.some(
        (file) =>
          !file.size ||
          file.name.length > MAX_FILENAME_LENGTH ||
          !Object.hasOwn(
            ATTACHMENT_TYPES,
            file.name.split(".").at(-1)?.toLowerCase() ?? "",
          ),
      )
    ) {
      setProblem("invalid");
      return;
    }
    if (!choice.length) {
      return;
    }
    setPending(true);
    try {
      const encoded = await Promise.all(
        choice.map(async (file) => ({
          filename: file.name,
          contentBase64: await fileToBase64(file),
        })),
      );
      if (version === revision.current) {
        setFiles(encoded);
        onChange?.(encoded);
      }
    } catch {
      if (version === revision.current) {
        setProblem("unreadable");
      }
    } finally {
      if (version === revision.current) {
        setPending(false);
      }
    }
  };

  const fieldDisabled = disabled || Boolean(submitting);
  const names = files.length
    ? files.map(({ filename }) => filename)
    : prefilled;
  const picker =
    platform === Platform.CLI || platform === Platform.MCP ? null : (
      <Div className="flex min-w-0 flex-col gap-1">
        <Label htmlFor={inputId}>{t("attachments.label")}</Label>
        <FileBox
          key={resetKey}
          id={inputId}
          accept={ATTACHMENT_ACCEPT}
          aria-label={t("attachments.label")}
          aria-describedby={`${inputId}-hint${problem ? ` ${inputId}-error` : ""}`}
          aria-invalid={Boolean(problem)}
          disabled={fieldDisabled}
          multiple
          empty
          onFiles={(choice) => void pick(choice)}
        />
        {names.length > 0 && (
          <Span className="text-sm [overflow-wrap:anywhere]">
            {names.join(", ")}
          </Span>
        )}
        <Span id={`${inputId}-hint`} className="text-xs text-muted-foreground">
          {t("attachments.hint", { size, count: MAIL_ATTACHMENT_COUNT })}
        </Span>
        {problem && (
          <Span
            id={`${inputId}-error`}
            role="alert"
            className="text-sm text-destructive"
          >
            {t(`attachments.${problem}`, {
              size,
              count: MAIL_ATTACHMENT_COUNT,
            })}
          </Span>
        )}
        {(names.length > 0 || problem || pending) && (
          <Button
            type="button"
            className="w-fit"
            size="sm"
            variant="ghost"
            disabled={fieldDisabled}
            onClick={() => clear()}
          >
            {t("attachments.remove")}
          </Button>
        )}
      </Div>
    );
  return { picker, blocked: pending || problem !== null, files, clear };
}

export function useMailAttachmentForm(): {
  picker: JSX.Element | null;
  blocked: boolean;
} {
  const form = useWidgetForm();
  const value = mailAttachmentsField.schema.safeParse(
    form.watch("attachments"),
  ).data;
  const names = value?.map((file) =>
    typeof file === "string"
      ? (file.split("?")[0]?.split("/").at(-1) ?? file)
      : file.filename,
  );
  return useMailAttachmentPicker((files) => {
    form.setValue("attachments", files.length ? files : undefined, {
      shouldDirty: true,
      shouldValidate: true,
    });
  }, names);
}
