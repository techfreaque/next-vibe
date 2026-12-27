/**
 * Cortex Changes Widget (all platforms)
 * What was changed lately, one block per request: when, by whom, in which
 * chat, which files. Each block can be undone as a whole.
 */

"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { History } from "next-vibe/ui/components/icons/History";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetLocale,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import { CortexNav } from "../../_shared/cortex-nav";
import { CORTEX_REVISION_SOURCE_LABELS } from "../source-labels";
import { UndoChangeButton } from "../undo/widget";
import { ChangedFiles } from "./changed-files";
import type definition from "./definition";

export function CortexChangesWidget(): JSX.Element {
  const value = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const failed = useWidgetResponse()?.success === false;

  return (
    <Div className="flex flex-col gap-4">
      <CortexNav actions={[]} actionData={{}} />
      <Div className="flex flex-col gap-3 px-4 pb-4">
        {failed ? <FormAlertWidget field={{}} /> : null}
        {!value && !failed ? (
          <Div className="flex items-center justify-center gap-2 py-16 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <Span className="text-sm">{t("changes.status.loading")}</Span>
          </Div>
        ) : null}
        {value?.changes.length === 0 ? (
          <EmptyBlock
            icon={<History className="h-8 w-8" />}
            title={t("widget.noChangesTitle")}
            message={t("widget.noChangesMessage")}
          />
        ) : null}
        {value?.changes.map((change) => (
          <Div
            key={change.changeId}
            className="flex flex-col gap-2 rounded-lg border bg-card p-3"
          >
            <Div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Span className="text-sm font-medium">
                {change.chatTitle ??
                  (change.source
                    ? t(CORTEX_REVISION_SOURCE_LABELS[change.source])
                    : t("widget.oneChange"))}
              </Span>
              <Span className="text-xs text-muted-foreground">
                {new Date(change.changedAt).toLocaleString(
                  stableIntlLocale(locale),
                )}
              </Span>
            </Div>
            <ChangedFiles change={change} />
            {change.fileCount > 0 ? (
              <UndoChangeButton
                changeId={change.changeId}
                label={t("widget.undoChange")}
              />
            ) : null}
          </Div>
        ))}
      </Div>
    </Div>
  );
}
