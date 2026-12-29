/**
 * Build Widget (React Web)
 */

"use client";

import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import {
  useWidgetForm,
  useWidgetOnSubmit,
  useWidgetTranslation,
  useWidgetValue,
} from "../../../unified-ui/_shared/use-widget-context";
import type definition from "./definition";

function formatDuration(ms: number): string {
  if (ms < 1000) {
    return `${ms}ms`;
  }
  if (ms < 60_000) {
    return `${(ms / 1000).toFixed(1)}s`;
  }
  const m = Math.floor(ms / 60_000);
  const s = Math.round((ms % 60_000) / 1000);
  return `${m}m ${s}s`;
}

export function BuildResultWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm();
  const onSubmit = useWidgetOnSubmit();
  const value = useWidgetValue<typeof definition.POST>();

  if (!value) {
    return (
      <Div className="flex flex-col gap-4 p-4">
        {form && onSubmit && (
          <Button onClick={onSubmit} size="sm">
            {t("widget.run")}
          </Button>
        )}
      </Div>
    );
  }

  const hasErrors = value.errors && value.errors.length > 0;

  return (
    <Div className="flex flex-col gap-4 p-4">
      {/* Header */}
      <Div className="flex items-center justify-between">
        <Div className="flex items-center gap-2">
          <Span className="text-base font-semibold">
            {value.success ? t("widget.complete") : t("widget.failed")}
          </Span>
          <Badge variant={value.success ? "default" : "destructive"}>
            {value.success ? "✓" : "✗"}
          </Badge>
        </Div>
        <Span className="text-xs text-muted-foreground font-mono">
          {formatDuration(value.duration)}
        </Span>
      </Div>

      {/* Steps */}
      {value.steps && value.steps.length > 0 && (
        <Div className="flex flex-wrap gap-2">
          {value.steps.map((step) => (
            <Badge
              key={step.label}
              variant={
                step.skipped ? "outline" : step.ok ? "secondary" : "destructive"
              }
              className="text-xs gap-1"
            >
              <Span>{step.skipped ? "–" : step.ok ? "✓" : "✗"}</Span>
              <Span>{step.label}</Span>
            </Badge>
          ))}
        </Div>
      )}

      {/* Errors */}
      {hasErrors && (
        <Div className="rounded-md bg-destructive/10 border border-destructive/20 p-3 flex flex-col gap-1">
          {value.errors!.map((err, i) => (
            <P key={i} className="text-xs text-destructive font-mono">
              {err}
            </P>
          ))}
        </Div>
      )}

      {/* Re-run */}
      {form && onSubmit && (
        <Button
          onClick={onSubmit}
          variant="outline"
          size="sm"
          className="w-fit"
        >
          {t("widget.runAgain")}
        </Button>
      )}
    </Div>
  );
}
