/**
 * Cortex Changes Widget (all platforms)
 * What was changed lately, one block per request: when, by whom, in which
 * chat, which files. Each block can be undone as a whole.
 */

"use client";

import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { History } from "next-vibe/ui/components/icons/History";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { CortexNav } from "../../_shared/cortex-nav";
import { LoadFailed } from "../load-failed";
import { ChangeList } from "./change-block";
import definition from "./definition";

export function CortexChangesWidget(): JSX.Element {
  const value = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const failed = useWidgetResponse()?.success === false;

  return (
    <Div className="flex flex-col gap-4">
      <CortexNav actions={[]} actionData={{}} />
      <Div className="flex flex-col gap-3 px-4 pb-4">
        {failed ? (
          <LoadFailed
            endpoint={definition.GET}
            name={t("changes.titleShort")}
          />
        ) : null}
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
        {value && value.changes.length > 0 ? (
          <ChangeList changes={value.changes} />
        ) : null}
      </Div>
    </Div>
  );
}
