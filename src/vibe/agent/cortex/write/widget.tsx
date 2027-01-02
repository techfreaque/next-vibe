/**
 * Cortex Write Widget (Web)
 * File writer with path input, content textarea, and success display.
 */

"use client";

import { FileResults } from "next-vibe/agent/chat/storage/file-result";
import { useTranslation } from "next-vibe/core/i18n/core/client";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Badge } from "next-vibe/ui/components/badge";
import { Card, CardContent } from "next-vibe/ui/components/card";
import { Div } from "next-vibe/ui/components/div";
import { Check } from "next-vibe/ui/components/icons/Check";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetResponseOnly,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";

import { CortexNav } from "../_shared/cortex-nav";
import { DomainEnrichment } from "../_shared/domain-enrichment";
import { formatBytes } from "../_shared/format-bytes";
import { ApprovalFields } from "../preview/change-preview";
import { RevisionChanges } from "../revert/widget/revision-changes";
import type definition from "./definition";
import { scopedTranslation } from "./i18n";

interface CustomWidgetProps {
  field: (typeof definition.POST)["fields"];
}

export function CortexWriteWidget({
  field,
}: CustomWidgetProps): React.JSX.Element {
  const value = useWidgetValue<typeof definition.POST>();
  const children = field.children;
  const isDisabled = useWidgetDisabled();
  const form = useWidgetForm<typeof definition.POST>();
  const { locale } = useTranslation();
  const { t } = scopedTranslation.scopedT(locale);

  // The box in an answer: the file alone. Path and changes are in the fold.
  const fileOnly = useWidgetResponseOnly() === true;
  if (fileOnly && value?.downloadUrl) {
    return (
      <FileResults
        files={[
          {
            path: value.responsePath,
            downloadUrl: value.downloadUrl,
            size: value.size,
          },
        ]}
        locale={locale}
      />
    );
  }

  return (
    <Div className="flex flex-col gap-4">
      {/* Top nav */}
      <CortexNav
        path={value?.responsePath}
        actions={
          value ? ["list", "read", "edit", "move", "delete"] : ["list", "read"]
        }
        actionData={
          value
            ? {
                list: { path: value.responsePath },
                read: { path: value.responsePath },
                edit: { path: value.responsePath },
                move: { from: value.responsePath },
                delete: { path: value.responsePath },
              }
            : {}
        }
      />

      {/* Form */}
      {!isDisabled && (
        <ApprovalFields
          request={{
            change: "write",
            path: form?.watch("path") ?? "",
            content: form?.watch("content"),
          }}
        >
          <Div className="flex flex-col gap-3 p-4 border rounded-lg bg-card mx-4">
            <TextFieldWidget fieldName="path" field={children.path} />
            <TextareaFieldWidget fieldName="content" field={children.content} />
            <BooleanFieldWidget
              fieldName="createParents"
              field={children.createParents}
            />
            <FormAlertWidget field={{}} />
            <Div className="flex gap-2">
              <SubmitButtonWidget<typeof definition.POST>
                field={{
                  text: "post.submitButton.label",
                  loadingText: "post.submitButton.loadingText",
                  icon: "save",
                  variant: "primary",
                }}
              />
            </Div>
          </Div>
        </ApprovalFields>
      )}

      {/* Response */}
      {value && (
        <Div className="flex flex-col gap-3 px-4 pb-4">
          <Card className="border-green-500/20 bg-green-500/5">
            <CardContent className="p-4">
              <Div className="flex items-center gap-3">
                <Div className="rounded-full bg-green-500/10 p-2">
                  <Check className="h-4 w-4 text-green-500" />
                </Div>
                <Div className="flex-1 min-w-0">
                  <Span className="font-mono text-sm font-medium block truncate">
                    {value.responsePath}
                  </Span>
                  <Span className="text-xs text-muted-foreground">
                    {new Date(value.updatedAt).toLocaleString(
                      stableIntlLocale(locale),
                    )}
                  </Span>
                </Div>
                <Div className="flex items-center gap-2 shrink-0">
                  <Badge variant={value.created ? "default" : "secondary"}>
                    {value.created
                      ? t("post.response.created.text")
                      : t("post.response.updated.text")}
                  </Badge>
                  <Badge variant="outline">{formatBytes(value.size)}</Badge>
                  {value.pinned ? (
                    <Badge
                      variant={value.pinFits === false ? "warning" : "outline"}
                    >
                      {t("post.response.pinned.text")}
                    </Badge>
                  ) : null}
                </Div>
              </Div>
            </CardContent>
          </Card>
          {value.note ? (
            <Span className="text-xs text-muted-foreground">{value.note}</Span>
          ) : null}
          <RevisionChanges
            path={value.responsePath}
            diff={value.diff}
            revisionId={value.revisionId}
          />
          <DomainEnrichment responsePath={value.responsePath} />
        </Div>
      )}
    </Div>
  );
}
