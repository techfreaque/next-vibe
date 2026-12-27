/**
 * Cortex Propose Widget (Web)
 * The files an assistant wants to change, on the confirmation card.
 */

"use client";

import { Badge } from "next-vibe/ui/components/badge";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetForm,
  useWidgetTranslation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";

import type definition from "./definition";

export function CortexProposeWidget(): React.JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const changes = form.watch("changes") ?? [];
  return (
    <Div className="flex flex-col gap-3">
      <FormAlertWidget field={{}} />
      {changes.map(({ path, action, what }, index) => (
        <Div
          key={`${path}-${String(index)}`}
          className="flex flex-col gap-1 rounded-lg border border-border/60 bg-muted/20 px-3 py-2"
        >
          <Div className="flex items-start gap-2">
            <Badge
              variant={action === "delete" ? "destructive" : "outline"}
              className="shrink-0 text-xs"
            >
              {t(`post.action.${action}`)}
            </Badge>
            <Span className="min-w-0 break-all font-mono text-xs leading-5">
              {path}
            </Span>
          </Div>
          <Span className="text-sm text-muted-foreground">{what}</Span>
        </Div>
      ))}
    </Div>
  );
}
