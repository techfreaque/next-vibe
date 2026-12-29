/**
 * Cortex File Version Widget (all platforms)
 * One stored version: who changed it and when, what restoring it would change
 * in the current file, what the change itself did, the content, and restore
 * actions (this version, or the one right before the change).
 */

"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { History } from "next-vibe/ui/components/icons/History";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Pre } from "next-vibe/ui/components/pre";
import { SectionGroup } from "next-vibe/ui/components/section-group";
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
import { type JSX, useState } from "react";

import { CortexNav } from "../../_shared/cortex-nav";
import { formatBytes } from "../../_shared/format-bytes";
import { RevisionChanges } from "../../revert/widget/revision-changes";
import { FromTo, operationLabel } from "../from-to";
import { RestoreVersionButton } from "../restore/widget";
import { CORTEX_REVISION_SOURCE_LABELS } from "../source-labels";
import type definition from "./definition";

interface CustomWidgetProps {
  field: (typeof definition.GET)["fields"];
}

export function CortexRevisionViewWidget({
  field,
}: CustomWidgetProps): JSX.Element {
  const value = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const isDisabled = useWidgetDisabled();
  const navigation = useWidgetNavigation();
  const response = useWidgetResponse();
  const isPushed = navigation.canGoBack;
  const hasError = response?.success === false;
  const [showContent, setShowContent] = useState(false);

  const revisionId = value?.responseRevisionId;
  const date = value
    ? new Date(value.createdAt).toLocaleString(stableIntlLocale(locale))
    : "";

  return (
    <Div className="flex flex-col gap-4">
      <CortexNav
        path={value?.responsePath}
        actions={
          value ? (value.fileExists ? ["read", "history"] : ["history"]) : []
        }
        actionData={
          value
            ? {
                read: { path: value.responsePath },
                history: { path: value.responsePath },
              }
            : {}
        }
      />

      {!isDisabled && !isPushed && (
        <Div className="flex flex-col gap-3 px-4">
          <TextFieldWidget
            fieldName="revisionId"
            field={field.children.revisionId}
          />
          <FormAlertWidget field={{}} />
          <Div className="flex gap-2">
            <SubmitButtonWidget<typeof definition.GET>
              field={{
                text: "view.submitButton.label",
                loadingText: "view.submitButton.loadingText",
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
              <Span className="text-sm">{t("view.status.loading")}</Span>
            </Div>
          )}
        </Div>
      )}

      {value && (
        <Div className="flex flex-col gap-3 px-4 pb-4">
          {/* Header: when, who, which tool */}
          <Div className="flex flex-wrap items-center gap-2">
            <History className="h-4 w-4 shrink-0 text-muted-foreground" />
            <Span className="text-sm font-medium">
              {t("widget.versionTitle", { date })}
            </Span>
            {value.source ? (
              <Span className="text-xs text-muted-foreground">
                {t(CORTEX_REVISION_SOURCE_LABELS[value.source])}
              </Span>
            ) : null}
            {value.operation ? (
              <StatusPill
                status={value.operation}
                label={operationLabel(value.operation, value, t)}
                variant="muted"
              />
            ) : null}
            <FromTo change={value} locale={locale} />
            {value.isCurrent ? (
              <StatusPill
                status="current"
                label={t("widget.current")}
                variant="success"
              />
            ) : null}
            <Span className="text-xs text-muted-foreground">
              {formatBytes(value.size)}
            </Span>
          </Div>

          {!value.fileExists && (
            <Span className="rounded-md border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-xs">
              {t("widget.fileGone")}
            </Span>
          )}

          {/* Restore actions */}
          {revisionId ? (
            <Div className="flex flex-wrap items-start gap-2">
              {value.isCurrent ? null : (
                <RestoreVersionButton
                  revisionId={revisionId}
                  path={value.responsePath}
                  date={date}
                  beforeChange={false}
                  label={t("widget.restore")}
                />
              )}
              <RestoreVersionButton
                revisionId={revisionId}
                path={value.responsePath}
                date={date}
                beforeChange
                label={t("widget.restoreBefore")}
              />
            </Div>
          ) : null}

          {/* What restoring would change */}
          <SectionGroup title={t("response.currentDiff.content")}>
            {value.currentDiff ? (
              <RevisionChanges
                path={value.responsePath}
                diff={value.currentDiff}
                revisionId={null}
              />
            ) : (
              <Span className="text-xs text-muted-foreground">
                {t("widget.sameAsCurrent")}
              </Span>
            )}
          </SectionGroup>

          {/* What the change itself did */}
          {value.changeDiff ? (
            <SectionGroup title={t("response.changeDiff.content")}>
              <RevisionChanges
                path={value.responsePath}
                diff={value.changeDiff}
                revisionId={null}
              />
            </SectionGroup>
          ) : null}

          {/* Full content of this version */}
          <Div className="flex flex-col gap-2">
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => setShowContent((shown) => !shown)}
              className="self-start"
            >
              {showContent ? t("widget.hideContent") : t("widget.showContent")}
            </Button>
            {showContent ? (
              value.content.length > 0 ? (
                <Pre className="max-w-full overflow-x-auto whitespace-pre-wrap break-words rounded-lg border bg-muted/20 p-3 font-mono text-xs">
                  {value.content}
                </Pre>
              ) : (
                <Span className="text-xs italic text-muted-foreground">
                  {t("widget.emptyContent")}
                </Span>
              )
            ) : null}
          </Div>
        </Div>
      )}
    </Div>
  );
}
