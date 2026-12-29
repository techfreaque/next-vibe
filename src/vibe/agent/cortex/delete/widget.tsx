/**
 * Cortex Delete Widget (Web)
 * File/folder deletion with result display.
 */

"use client";

import { useTranslation } from "next-vibe/core/i18n/core/client";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Card, CardContent } from "next-vibe/ui/components/card";
import { Div } from "next-vibe/ui/components/div";
import { Trash2 } from "next-vibe/ui/components/icons/Trash2";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { useEffect, useMemo } from "react";

import { CortexNav, parentDir } from "../_shared/cortex-nav";
import cortexListDefinitions from "../list/definition";
import { ApprovalFields } from "../preview/change-preview";
import previewDefinitions from "../preview/definition";
import cortexTreeDefinitions from "../tree/definition";
import type definition from "./definition";
import { scopedTranslation } from "./i18n";

interface CustomWidgetProps {
  field: (typeof definition.DELETE)["fields"];
}

export function CortexDeleteWidget({
  field,
}: CustomWidgetProps): React.JSX.Element {
  const value = useWidgetValue<typeof definition.DELETE>();
  const children = field.children;
  const isDisabled = useWidgetDisabled();
  const form = useWidgetForm<typeof definition.DELETE>();
  const { locale } = useTranslation();
  const { t } = scopedTranslation.scopedT(locale);
  const isFile = useIsFileTarget();
  const navigation = useWidgetNavigation();
  const path = form?.watch("path") ?? "";
  const recursive = form?.watch("recursive");
  const logger = useWidgetLogger();

  // After a delete, every cached folder listing / tree refetches, so the
  // view the user returns to no longer shows the deleted node.
  const deletedPath = value?.responsePath;
  useEffect(() => {
    if (!deletedPath) {
      return;
    }
    void apiClient.refetchEndpointVariants(cortexListDefinitions.GET, logger);
    void apiClient.refetchEndpointVariants(cortexTreeDefinitions.GET, logger);
  }, [deletedPath, logger]);

  return (
    <Div className="flex flex-col gap-4">
      {/* Top nav */}
      <CortexNav
        path={value?.responsePath}
        actions={value ? ["list"] : ["list", "read"]}
        actionData={
          value
            ? {
                list: { path: value.responsePath },
              }
            : {}
        }
      />

      {/* Form */}
      {!isDisabled && (
        <ApprovalFields
          request={{
            change: "delete",
            path,
            recursive,
          }}
        >
          <Div className="flex flex-col gap-3 p-4 border rounded-lg bg-card mx-4">
            <TextFieldWidget fieldName="path" field={children.path} />
            {/* "Include contents" only means something for a folder */}
            {!isFile && (
              <BooleanFieldWidget
                fieldName="recursive"
                field={children.recursive}
              />
            )}
            <FormAlertWidget field={{}} />
            <Div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={!path.trim()}
                onClick={() =>
                  navigation.push(previewDefinitions.POST, {
                    data: { change: "delete", path, recursive },
                  })
                }
              >
                {t("delete.submitButton.preview")}
              </Button>
              <SubmitButtonWidget<typeof definition.DELETE>
                field={{
                  text: "delete.submitButton.label",
                  loadingText: "delete.submitButton.loadingText",
                  icon: "trash",
                  variant: "destructive",
                }}
              />
            </Div>
          </Div>
        </ApprovalFields>
      )}

      {/* Response */}
      {value && (
        <Div className="px-4 pb-4">
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="p-4">
              <Div className="flex items-center gap-3">
                <Div className="rounded-full bg-red-500/10 p-2">
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Div>
                <Div className="flex-1 min-w-0">
                  <Span className="font-mono text-sm font-medium block truncate">
                    {value.responsePath}
                  </Span>
                </Div>
                <Badge variant="destructive" className="shrink-0">
                  {value.nodesDeleted} {t("delete.response.nodesDeleted.text")}
                </Badge>
              </Div>
            </CardContent>
          </Card>
        </Div>
      )}
    </Div>
  );
}

/**
 * True when the path in the form points at an existing file (not a folder).
 * Looks the node up in its parent folder listing.
 */
function useIsFileTarget(): boolean {
  const form = useWidgetForm<typeof definition.DELETE>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const rawPath = form?.watch("path");
  const path = (typeof rawPath === "string" ? rawPath : "").replace(/\/$/, "");
  const parent = path ? parentDir(path) : "/";

  const listEndpoint = useEndpoint(
    cortexListDefinitions,
    useMemo(
      () => ({
        read: {
          initialState: { path: parent },
          formOptions: { autoSubmit: true, debounceMs: 300 },
          queryOptions: { staleTime: 0, refetchOnWindowFocus: false },
        },
      }),
      // initial state only; later path changes go through setValue below
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [],
    ),
    logger,
    user,
  );

  const listForm = listEndpoint.read?.form;
  useEffect(() => {
    if (listForm && listForm.getValues("path") !== parent) {
      listForm.setValue("path", parent, { shouldDirty: true });
    }
  }, [listForm, parent]);

  if (!path) {
    return false;
  }
  const entry = (listEndpoint.read?.data?.entries ?? []).find(
    (e) => e.entryPath === path,
  );
  return (
    entry !== undefined &&
    (entry.nodeType === "file" || entry.nodeType === "enums.nodeType.file")
  );
}
