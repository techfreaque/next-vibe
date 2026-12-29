/**
 * Cortex Dream Widget
 * The receipt of the last memory run.
 */

"use client";

import { Div } from "next-vibe/ui/components/div";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import type definitions from "./definition";
import { MemoryRunReceipt } from "./receipt";

export function CortexDreamWidget(): JSX.Element {
  const value = useWidgetValue<typeof definitions.GET>();
  const t = useWidgetTranslation<typeof definitions.GET>();
  if (useWidgetResponse()?.success === false) {
    return <FormAlertWidget field={{}} />;
  }
  if (!value) {
    return (
      <Div className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        <Span className="text-sm">{t("get.status.loading")}</Span>
      </Div>
    );
  }
  return value.last ? (
    <MemoryRunReceipt {...value.last} canUndo />
  ) : (
    <Span className="text-sm text-muted-foreground">{t("get.none")}</Span>
  );
}
