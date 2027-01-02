/**
 * run_code Widget (Web)
 * Code form, then the run: Python error, output, and the saved files as
 * download cards.
 */

"use client";

import { FileResults } from "next-vibe/agent/chat/storage/file-result";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Card, CardContent } from "next-vibe/ui/components/card";
import { Div } from "next-vibe/ui/components/div";
import { Download } from "next-vibe/ui/components/icons/Download";
import { FileText } from "next-vibe/ui/components/icons/FileText";
import { Pre } from "next-vibe/ui/components/pre";
import { Span } from "next-vibe/ui/components/span";
import { downloadFromUrl } from "next-vibe/ui/lib/download";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetLocale,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextArrayFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-array-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";

import { formatBytes } from "../../cortex/_shared/format-bytes";
import type definition from "./definition";

interface CustomWidgetProps {
  field: (typeof definition.POST)["fields"];
}

function fileName(path: string): string {
  return path.split("/").findLast((segment) => segment.length > 0) ?? path;
}

export function RunCodeWidget({ field }: CustomWidgetProps): React.JSX.Element {
  const value = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const isDisabled = useWidgetDisabled();
  const locale = useWidgetLocale();
  // The box in an answer: the files alone. Code and log are in the fold.
  const filesOnly = useWidgetResponseOnly() === true;
  const children = field.children;
  const code = form?.watch("code") ?? "";
  const output = [value?.stdout, value?.stderr]
    .filter((part): part is string => Boolean(part))
    .join("\n");

  if (filesOnly && value?.outputFiles?.length) {
    return <FileResults files={value.outputFiles} locale={locale} />;
  }

  // Partial result while earlier runs hold the sandbox.
  if (value?.queuePosition !== undefined) {
    return (
      <Div className="flex flex-col gap-3 px-4 pb-4">
        <Div
          className="flex items-center gap-2 rounded-md border bg-muted/40 p-3 text-sm text-muted-foreground"
          data-testid="run-code-queued"
        >
          <Badge variant="outline">
            {t("post.response.queuePosition.text")}
          </Badge>
          <Span>
            {t("post.widget.queued", { position: value.queuePosition })}
          </Span>
        </Div>
      </Div>
    );
  }

  return (
    <Div className="flex flex-col gap-3 px-4 pb-4">
      {!isDisabled && !value && (
        <Div className="flex flex-col gap-3 rounded-lg border bg-card p-4">
          <TextareaFieldWidget fieldName="code" field={children.code} />
          <TextArrayFieldWidget fieldName="files" field={children.files} />
          <FormAlertWidget field={{}} />
          <Div className="flex gap-2">
            <SubmitButtonWidget<typeof definition.POST>
              field={{
                text: "post.submitButton.label",
                loadingText: "post.submitButton.loadingText",
                icon: "play",
                variant: "primary",
              }}
            />
          </Div>
        </Div>
      )}

      {value && code && (
        <Div className="flex flex-col gap-1">
          <Span className="text-xs font-medium text-muted-foreground">
            {t("post.widget.code")}
          </Span>
          <Pre className="max-h-64 overflow-auto rounded-md border bg-muted/40 p-3 font-mono text-xs">
            {code}
          </Pre>
        </Div>
      )}

      {value?.outputFiles && value.outputFiles.length > 0 && (
        <Div className="flex flex-col gap-2" data-testid="run-code-files">
          {value.outputFiles.map((file) => (
            <Card
              key={file.path}
              className="border-green-500/20 bg-green-500/5"
            >
              <CardContent className="flex items-center gap-3 p-3">
                <Div className="rounded-full bg-green-500/10 p-2">
                  <FileText className="h-4 w-4 text-green-600" />
                </Div>
                <Div className="flex min-w-0 flex-1 flex-col">
                  <Span className="truncate text-sm font-medium">
                    {fileName(file.path)}
                  </Span>
                  <Span className="truncate font-mono text-xs text-muted-foreground">
                    {file.path}
                  </Span>
                </Div>
                <Badge variant="outline" className="shrink-0">
                  {formatBytes(file.size)}
                </Badge>
                <Button
                  variant="outline"
                  size="sm"
                  className="shrink-0 gap-1"
                  onClick={() =>
                    downloadFromUrl(fileName(file.path), file.downloadUrl)
                  }
                  data-testid="run-code-download"
                >
                  <Download className="h-3.5 w-3.5" />
                  {t("post.widget.download")}
                </Button>
              </CardContent>
            </Card>
          ))}
        </Div>
      )}

      {value?.error && (
        <Div className="flex flex-col gap-1">
          <Span className="text-xs font-medium text-destructive">
            {t("post.widget.failed")}
          </Span>
          <Pre className="max-h-64 overflow-auto rounded-md border border-destructive/30 bg-destructive/5 p-3 font-mono text-xs">
            {value.error}
          </Pre>
        </Div>
      )}

      {value && (
        <Div className="flex flex-col gap-1">
          <Span className="text-xs font-medium text-muted-foreground">
            {t("post.widget.output")}
          </Span>
          <Pre className="max-h-80 overflow-auto rounded-md border bg-muted/40 p-3 font-mono text-xs">
            {output || t("post.widget.noOutput")}
          </Pre>
        </Div>
      )}

      {value?.notes && value.notes.length > 0 && (
        <Div className="flex flex-col gap-1 text-xs text-muted-foreground">
          {value.notes.map((note) => (
            <Span key={note}>{note}</Span>
          ))}
        </Div>
      )}

      {value && (
        <Span className="text-xs text-muted-foreground">
          {t("post.widget.stats", {
            cpu: value.cpuSeconds,
            ms: value.wallMs,
          })}
        </Span>
      )}
    </Div>
  );
}
