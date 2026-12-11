/**
 * Custom Widget for Chat History Import
 * Export file dropzone with short how-to; after import, a result card with the
 * counts, a link that opens the imported folder, and an action to import
 * another file without reloading.
 */

"use client";

import type { ResponseType } from "next-vibe/core/route/response.schema";
import { Button, type ButtonMouseEvent } from "next-vibe/ui/components/button";
import { Div, type DivDragEvent } from "next-vibe/ui/components/div";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "next-vibe/ui/components/form/form";
import { AlertCircle } from "next-vibe/ui/components/icons/AlertCircle";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { CheckCircle } from "next-vibe/ui/components/icons/CheckCircle";
import { FileText } from "next-vibe/ui/components/icons/FileText";
import { Upload } from "next-vibe/ui/components/icons/Upload";
import { X } from "next-vibe/ui/components/icons/X";
import {
  Input,
  type InputChangeEvent,
  type InputRefObject,
} from "next-vibe/ui/components/input";
import { Li } from "next-vibe/ui/components/li";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { Ul } from "next-vibe/ui/components/ul";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetContext,
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsSubmitting,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useCallback, useMemo, useRef, useState } from "react";

import { CHAT_IMPORT_MAX_BYTES } from "./constants";
import type definition from "./definition";
import type { ChatImportPostResponseOutput } from "./definition";

interface CustomWidgetProps {
  field: (typeof definition.POST)["fields"];
}

interface SelectedFileMeta {
  name: string;
  size: number;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb.toFixed(1)} KB`;
  }
  return `${(kb / 1024).toFixed(1)} MB`;
}

export function shouldShowImportResult<T>(
  data: ChatImportPostResponseOutput | undefined,
  response: ResponseType<T> | undefined,
  dismissedResponse: ResponseType<T> | undefined,
  responseOnly: boolean | undefined,
): boolean {
  if (!data?.folderId) {
    return false;
  }
  if (responseOnly) {
    return true;
  }
  return response !== dismissedResponse;
}

function ImportResult({
  result,
  backButton,
  onImportAnother,
  responseOnly,
}: {
  result: ChatImportPostResponseOutput;
  backButton: (typeof definition.POST)["fields"]["children"]["backButton"];
  onImportAnother: () => void;
  responseOnly: boolean | undefined;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const source = t(result.source);

  return (
    <WidgetShell>
      {!responseOnly && (
        <Div className="flex flex-row gap-2">
          <NavigateButtonWidget field={backButton} />
        </Div>
      )}

      <Div className="flex items-center gap-2 text-sm font-medium text-success">
        <CheckCircle className="h-4 w-4 shrink-0" />
        <Span>
          {result.imported > 0
            ? t("post.result.imported", { count: result.imported, source })
            : t("post.result.nothingNew", { source })}
        </Span>
      </Div>

      <Div className="flex flex-col gap-1 rounded-lg border bg-muted/30 p-3 text-sm text-muted-foreground">
        <Span>
          {t("post.result.stats", {
            messages: result.messages,
            duplicates: result.duplicates,
            failed: result.failed,
          })}
        </Span>
        {result.remaining > 0 && (
          <Span className="font-medium text-foreground">
            {t("post.result.remaining", { remaining: result.remaining })}
          </Span>
        )}
      </Div>

      <Div className="flex flex-wrap items-center justify-end gap-2">
        {!responseOnly && (
          <Button type="button" variant="outline" onClick={onImportAnother}>
            <Upload className="mr-2 h-4 w-4" />
            {t("post.result.importAnother")}
          </Button>
        )}
        <Button asChild>
          <Link href={result.folderUrl}>
            {t("post.result.openFolder")}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </Div>
    </WidgetShell>
  );
}

export function ChatImportContainer({ field }: CustomWidgetProps): JSX.Element {
  const children = field.children;
  const data = useWidgetValue<typeof definition.POST>();
  const response = useWidgetResponse();
  const responseOnly = useWidgetResponseOnly();
  const isDisabled = useWidgetDisabled();
  const isSubmitting = useWidgetIsSubmitting() ?? false;
  const isBusy = isDisabled || isSubmitting;
  const form = useWidgetForm<typeof definition.POST>();
  const { t: tField } = useWidgetContext();
  const t = useWidgetTranslation<typeof definition.POST>();
  const emptyField = useMemo(() => ({}), []);

  const fileInputRef = useRef<InputRefObject>(null);
  const [selectedFile, setSelectedFile] = useState<SelectedFileMeta | null>(
    null,
  );
  const [isDragging, setIsDragging] = useState(false);
  const [dismissedResponse, setDismissedResponse] =
    useState<ReturnType<typeof useWidgetResponse>>(undefined);

  const openPicker = useCallback((): void => {
    if (isBusy) {
      return;
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
      fileInputRef.current.click?.();
    }
  }, [isBusy]);

  const readFile = useCallback(
    (file: File | undefined, onChange: (value: string) => void): void => {
      if (!file) {
        return;
      }
      if (file.size > CHAT_IMPORT_MAX_BYTES) {
        setSelectedFile(null);
        form?.setValue("conversations", "", { shouldValidate: false });
        form?.setError("conversations", {
          type: "manual",
          message: "post.conversations.validation.tooLarge",
        });
        return;
      }
      form?.clearErrors("conversations");
      setSelectedFile({ name: file.name, size: file.size });
      const reader = new FileReader();
      reader.addEventListener("load", (): void => {
        const raw = typeof reader.result === "string" ? reader.result : "";
        const commaIndex = raw.indexOf(",");
        const base64 = commaIndex >= 0 ? raw.slice(commaIndex + 1) : raw;
        onChange(base64);
      });
      reader.addEventListener("error", (): void => {
        setSelectedFile(null);
        onChange("");
      });
      reader.readAsDataURL(file);
    },
    [form],
  );

  const handleDragOver = useCallback(
    (e: DivDragEvent): void => {
      e.preventDefault();
      if (!isBusy) {
        setIsDragging(true);
      }
    },
    [isBusy],
  );

  const handleDragLeave = useCallback((): void => {
    setIsDragging(false);
  }, []);

  const handleButtonClick = useCallback(
    (e: ButtonMouseEvent): void => {
      e.stopPropagation();
      openPicker();
    },
    [openPicker],
  );

  const handleImportAnother = useCallback((): void => {
    setDismissedResponse(response);
    setSelectedFile(null);
    setIsDragging(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    form?.reset({ conversations: "" });
    form?.clearErrors();
  }, [form, response]);

  if (shouldShowImportResult(data, response, dismissedResponse, responseOnly)) {
    if (data) {
      return (
        <ImportResult
          result={data}
          backButton={children.backButton}
          onImportAnother={handleImportAnother}
          responseOnly={responseOnly}
        />
      );
    }
  }

  return (
    <WidgetShell>
      <Div className="flex flex-row gap-2">
        <NavigateButtonWidget field={children.backButton} />
        <SubmitButtonWidget<typeof definition.POST>
          field={children.submitButton}
        />
      </Div>

      <Div className="flex flex-col gap-1 text-sm text-muted-foreground">
        <Span className="font-medium text-foreground">{t("post.intro")}</Span>
        <Span className="text-xs">{t("post.supported")}</Span>
      </Div>

      <Div className="flex flex-col gap-1.5 rounded-lg border bg-muted/30 p-3">
        <Span className="text-sm font-medium">{t("post.howTo.title")}</Span>
        <Ul className="list-disc space-y-0.5 pl-4 text-xs text-muted-foreground">
          <Li>{t("post.howTo.chatgpt")}</Li>
          <Li>{t("post.howTo.claude")}</Li>
          <Li>{t("post.howTo.privacy")}</Li>
        </Ul>
      </Div>

      <FormAlertWidget field={emptyField} />

      {form && (
        <FormField
          control={form.control}
          name="conversations"
          render={({ field: formField, fieldState }) => {
            const handleInputChange = (e: InputChangeEvent<"file">): void => {
              readFile(e.target.files?.[0], formField.onChange);
            };

            const handleDrop = (e: DivDragEvent): void => {
              e.preventDefault();
              setIsDragging(false);
              if (isBusy) {
                return;
              }
              readFile(e.dataTransfer.files[0], formField.onChange);
            };

            const handleClear = (e: ButtonMouseEvent): void => {
              e.stopPropagation();
              if (isBusy) {
                return;
              }
              setSelectedFile(null);
              if (fileInputRef.current) {
                fileInputRef.current.value = "";
              }
              formField.onChange("");
              form.clearErrors("conversations");
            };

            return (
              <FormItem className="flex flex-col gap-2">
                <Div className="flex flex-col gap-0.5">
                  <FormLabel className="text-sm font-medium">
                    {t("post.conversations.label")}
                  </FormLabel>
                  <Span className="text-xs text-muted-foreground">
                    {t("post.conversations.description")}
                  </Span>
                </Div>

                <FormControl>
                  <Input
                    ref={fileInputRef}
                    type="file"
                    accept={children.conversations.accept}
                    name={formField.name}
                    disabled={isBusy}
                    aria-label={t("post.conversations.label")}
                    // Visually hidden, not display:none: a blocked submit
                    // focuses this control and reads its inline error (prod
                    // 521a8801: with display:none the form found no field to
                    // focus and fell back to a form-level alert).
                    className="sr-only"
                    onBlur={formField.onBlur}
                    onChange={handleInputChange}
                  />
                </FormControl>

                {selectedFile ? (
                  <Div
                    className={cn(
                      "flex items-center gap-3 rounded-xl border bg-muted/30 px-4 py-3 transition-colors",
                      isDragging && "border-primary bg-primary/5",
                      fieldState.error && "border-destructive",
                    )}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                  >
                    <Span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <FileText className="h-4 w-4" />
                    </Span>
                    <Div className="flex min-w-0 flex-1 flex-col">
                      <Span className="truncate text-sm font-medium text-foreground">
                        {selectedFile.name}
                      </Span>
                      <Span className="text-xs text-muted-foreground">
                        {formatFileSize(selectedFile.size)}
                      </Span>
                    </Div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isBusy}
                      onClick={handleButtonClick}
                    >
                      {t("post.picker.change")}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={isBusy}
                      aria-label={t("post.picker.clear")}
                      title={t("post.picker.clear")}
                      onClick={handleClear}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </Div>
                ) : (
                  <Div
                    className={cn(
                      "flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-muted/20 px-4 py-6 text-center transition-colors",
                      !isBusy &&
                        "cursor-pointer hover:border-primary/50 hover:bg-muted/40",
                      isDragging && "border-primary bg-primary/5",
                      fieldState.error && "border-destructive",
                      isBusy && "cursor-not-allowed opacity-60",
                    )}
                    onClick={openPicker}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                  >
                    <Span className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <Upload className="h-5 w-5" />
                    </Span>
                    <Span className="text-sm text-muted-foreground">
                      {t("post.picker.prompt")}
                    </Span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isBusy}
                      onClick={handleButtonClick}
                    >
                      {t("post.picker.choose")}
                    </Button>
                  </Div>
                )}

                {fieldState.error && (
                  <Div className="flex items-center gap-1.5 text-destructive">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <FormMessage t={tField} />
                  </Div>
                )}
              </FormItem>
            );
          }}
        />
      )}
    </WidgetShell>
  );
}
