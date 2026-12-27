/**
 * Cortex Revert Widget (Web + native)
 * Form for a revision id + the restored file and its diff.
 */

"use client";

import { Badge } from "next-vibe/ui/components/badge";
import { Card, CardContent } from "next-vibe/ui/components/card";
import { Div } from "next-vibe/ui/components/div";
import { Check } from "next-vibe/ui/components/icons/Check";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { CortexNav } from "../../_shared/cortex-nav";
import { formatBytes } from "../../_shared/format-bytes";
import { AskedFields } from "../../preview/change-preview";
import { AskedVersion } from "../../revisions/restore/asked-version";
import type definition from "../definition";
import { RevisionChanges } from "./revision-changes";

interface CustomWidgetProps {
  field: (typeof definition.POST)["fields"];
}

export function CortexRevertWidget({ field }: CustomWidgetProps): JSX.Element {
  const value = useWidgetValue<typeof definition.POST>();
  const children = field.children;
  const form = useWidgetForm<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const isDisabled = useWidgetDisabled();

  return (
    <Div className="flex flex-col gap-4">
      <CortexNav
        path={value?.responsePath}
        actions={value ? ["list", "read", "edit"] : ["list"]}
        actionData={
          value
            ? {
                list: { path: value.responsePath },
                read: { path: value.responsePath },
                edit: { path: value.responsePath },
              }
            : {}
        }
      />

      {!isDisabled && (
        <Div className="flex flex-col gap-3 p-4 border rounded-lg bg-card mx-4">
          <AskedFields
            change={
              <AskedVersion
                revisionId={form?.watch("revisionId")}
                beforeChange
              />
            }
          >
            <TextFieldWidget
              fieldName="revisionId"
              field={children.revisionId}
            />
            <BooleanFieldWidget fieldName="force" field={children.force} />
            <FormAlertWidget field={{}} />
            <Div className="flex gap-2">
              <SubmitButtonWidget<typeof definition.POST>
                field={{
                  text: "post.submitButton.label",
                  loadingText: "post.submitButton.loadingText",
                  icon: "rotate-ccw",
                  variant: "primary",
                }}
              />
            </Div>
          </AskedFields>
        </Div>
      )}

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
                </Div>
                <Div className="flex items-center gap-2 shrink-0">
                  {value.forced ? (
                    <Badge variant="outline">
                      {t("post.response.forced.text")}
                    </Badge>
                  ) : null}
                  <Badge variant={value.changed ? "default" : "outline"}>
                    {value.changed
                      ? t("post.response.changed.text")
                      : t("post.widget.noLineChanges")}
                  </Badge>
                  <Badge variant="outline">{formatBytes(value.size)}</Badge>
                </Div>
              </Div>
            </CardContent>
          </Card>
          <RevisionChanges
            path={value.responsePath}
            diff={value.diff}
            revisionId={value.newRevisionId}
          />
        </Div>
      )}
    </Div>
  );
}
