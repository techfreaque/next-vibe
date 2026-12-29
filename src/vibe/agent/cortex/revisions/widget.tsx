/**
 * Cortex File History Widget (all platforms)
 * Stored versions of one file, newest first: when, who (AI or user), which
 * tool, line stats. Each row opens the version (diffs, content) or restores it
 * after a confirmation.
 */

"use client";

import { Button, type ButtonMouseEvent } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Eye } from "next-vibe/ui/components/icons/Eye";
import { History } from "next-vibe/ui/components/icons/History";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { ListItem } from "next-vibe/ui/components/list-item";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import {
  useWidgetDisabled,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { CortexNav } from "../_shared/cortex-nav";
import { formatBytes } from "../_shared/format-bytes";
import { CORTEX_REVISION_LIMITS_PER_FILE } from "./constants";
import type definition from "./definition";
import { FromTo, operationLabel } from "./from-to";
import { RestoreVersionButton } from "./restore/widget";
import { CORTEX_REVISION_SOURCE_LABELS } from "./source-labels";

/** Line-stat markers, same as the diff view. */
const ADDED = "+";
const REMOVED = "-";

interface CustomWidgetProps {
  field: (typeof definition.GET)["fields"];
}

export function CortexHistoryWidget({ field }: CustomWidgetProps): JSX.Element {
  const value = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const isDisabled = useWidgetDisabled();
  const navigation = useWidgetNavigation();
  const response = useWidgetResponse();
  const isPushed = navigation.canGoBack;
  const hasError = response?.success === false;

  const handleView =
    (revisionId: string) =>
    (e: ButtonMouseEvent): void => {
      e.stopPropagation();
      void (async (): Promise<void> => {
        const def = await import("./view/definition");
        navigation.push(def.default.GET, { data: { revisionId } });
      })();
    };

  return (
    <Div className="flex flex-col gap-4">
      <CortexNav
        path={value?.responsePath}
        actions={value?.fileExists ? ["read", "edit"] : []}
        actionData={
          value
            ? {
                read: { path: value.responsePath },
                edit: { path: value.responsePath },
              }
            : {}
        }
      />

      {!isDisabled && !isPushed && (
        <Div className="flex flex-col gap-3 px-4">
          <TextFieldWidget fieldName="path" field={field.children.path} />
          <FormAlertWidget field={{}} />
          <Div className="flex gap-2">
            <SubmitButtonWidget<typeof definition.GET>
              field={{
                text: "list.submitButton.label",
                loadingText: "list.submitButton.loadingText",
                icon: "history",
                variant: "primary",
              }}
            />
          </Div>
        </Div>
      )}

      {isPushed && !value && (
        <Div className="flex flex-col gap-3 px-4 pb-4">
          {hasError ? (
            <FormAlertWidget field={{}} />
          ) : (
            <Div className="flex items-center justify-center gap-2 py-16 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              <Span className="text-sm">{t("list.status.loading")}</Span>
            </Div>
          )}
        </Div>
      )}

      {value && (
        <Div className="flex flex-col gap-3 px-4 pb-4">
          <Div className="flex items-center gap-2">
            <History className="h-4 w-4 shrink-0 text-muted-foreground" />
            <Span className="min-w-0 flex-1 truncate font-mono text-sm font-medium">
              {value.responsePath}
            </Span>
            <Span className="shrink-0 text-xs text-muted-foreground">
              {t("response.total.text")}: {value.total}
            </Span>
          </Div>

          {!value.fileExists && (
            <Span className="rounded-md border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-xs">
              {t("widget.fileGone")}
            </Span>
          )}

          {value.revisions.length === 0 ? (
            <EmptyBlock
              icon={<History className="h-8 w-8" />}
              title={t("widget.emptyTitle")}
              message={t("widget.emptyMessage", {
                perFile: CORTEX_REVISION_LIMITS_PER_FILE,
              })}
            />
          ) : (
            <Div className="flex flex-col gap-2">
              {value.revisions.map((revision) => {
                const date = new Date(revision.createdAt).toLocaleString(
                  locale,
                );
                return (
                  <ListItem
                    key={revision.revisionId}
                    title={date}
                    subtitle={
                      revision.source
                        ? t(CORTEX_REVISION_SOURCE_LABELS[revision.source])
                        : undefined
                    }
                    badges={
                      <>
                        {revision.operation ? (
                          <StatusPill
                            status={revision.operation}
                            label={operationLabel(
                              revision.operation,
                              revision,
                              t,
                            )}
                            variant="muted"
                          />
                        ) : null}
                        {revision.isCurrent ? (
                          <StatusPill
                            status="current"
                            label={t("widget.current")}
                            variant="success"
                          />
                        ) : null}
                      </>
                    }
                    meta={
                      <>
                        <FromTo change={revision} locale={locale} />
                        {revision.added !== null &&
                        revision.removed !== null ? (
                          <Span className="font-mono">
                            <Span className="text-green-700 dark:text-green-400">
                              {ADDED}
                              {revision.added}
                            </Span>{" "}
                            <Span className="text-red-700 dark:text-red-400">
                              {REMOVED}
                              {revision.removed}
                            </Span>
                          </Span>
                        ) : null}
                        <Span>{formatBytes(revision.size)}</Span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="xs"
                          onClick={handleView(revision.revisionId)}
                          className="gap-1.5"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          {t("widget.view")}
                        </Button>
                        {revision.isCurrent ? null : (
                          <RestoreVersionButton
                            revisionId={revision.revisionId}
                            path={value.responsePath}
                            date={date}
                            beforeChange={false}
                            label={t("widget.restore")}
                          />
                        )}
                      </>
                    }
                  />
                );
              })}
            </Div>
          )}
        </Div>
      )}
    </Div>
  );
}
