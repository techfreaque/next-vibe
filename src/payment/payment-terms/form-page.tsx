"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Label } from "next-vibe/ui/components/label";
import { NumberInput } from "next-vibe/ui/components/number-input";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { useWidgetNavigation } from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { DecimalInput } from "next-vibe/unified-ui/widgets/form-fields/number-field/decimal-input";
import type { JSX, ReactNode } from "react";

/**
 * The form page every payment terms create, edit and archive widget uses:
 * back, title, fields, the server error, submit; after success a short
 * confirmation.
 */
export function TermsFormPage({
  title,
  description,
  consequence,
  submit,
  done,
  doneTitle,
  doneMessage,
  labels,
  children,
}: {
  title: string;
  description?: string;
  consequence?: string;
  submit: ReactNode;
  done: boolean;
  doneTitle: string;
  doneMessage: string;
  labels: { back: string; cancel: string };
  children?: ReactNode;
}): JSX.Element {
  const navigation = useWidgetNavigation();
  const backButton = navigation.canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
      className="-ml-1 gap-1.5 self-start"
    >
      <ChevronLeft className="h-4 w-4" />
      {labels.back}
    </Button>
  ) : undefined;

  if (done) {
    return (
      <AdminForm title={title} backButton={backButton}>
        <ResultBanner
          variant="success"
          title={doneTitle}
          message={doneMessage}
        />
      </AdminForm>
    );
  }

  return (
    <AdminForm
      title={title}
      description={description}
      backButton={backButton}
      secondaryActions={
        navigation.canGoBack ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => navigation.pop()}
          >
            {labels.cancel}
          </Button>
        ) : undefined
      }
      primaryAction={submit}
    >
      {consequence && (
        <Span className="text-sm text-muted-foreground">{consequence}</Span>
      )}
      {children}
    </AdminForm>
  );
}

export interface TermLineDraft {
  percent: number;
  days: number;
  endOfMonth?: boolean;
  discountPercent?: number | null;
  discountDays?: number | null;
}

export const NEW_TERM_LINE: TermLineDraft = {
  percent: 100,
  days: 30,
  endOfMonth: false,
  discountPercent: null,
  discountDays: null,
};

/** Sum of the shares in percent, four decimals. */
export function termLinesSum(lines: readonly TermLineDraft[]): number {
  return (
    Math.round(
      lines.reduce((total, line) => total + line.percent, 0) * 10_000,
    ) / 10_000
  );
}

/** Instalment rows: share, days, end of month, discount and discount days. */
export function TermLinesEditor({
  lines,
  onChange,
  locale,
  labels,
}: {
  lines: readonly TermLineDraft[];
  onChange: (lines: TermLineDraft[]) => void;
  locale: CountryLanguage;
  labels: {
    title: string;
    hint: string;
    percent: string;
    days: string;
    endOfMonth: string;
    discountPercent: string;
    discountDays: string;
    add: string;
    remove: string;
    total: string;
  };
}): JSX.Element {
  const patch = (index: number, change: Partial<TermLineDraft>): void => {
    onChange(
      lines.map((line, position) =>
        position === index ? { ...line, ...change } : line,
      ),
    );
  };
  const sum = termLinesSum(lines);
  return (
    <Div className="flex flex-col gap-2">
      <Span className="text-sm font-medium">{labels.title}</Span>
      <Span className="text-sm text-muted-foreground">{labels.hint}</Span>
      {lines.map((line, index) => (
        <Div
          // Lines have no id until saved; position is the identity here.
          // eslint-disable-next-line react/no-array-index-key
          key={index}
          className="grid grid-cols-2 items-end gap-2 rounded-sm border p-3 @2xl:grid-cols-[repeat(5,minmax(0,1fr))_auto]"
        >
          <Div className="flex flex-col gap-1">
            <Label>{labels.percent}</Label>
            <DecimalInput
              aria-label={labels.percent}
              presentation="percent-points"
              stepper={{ min: 0, max: 100, step: 1 }}
              locale={locale}
              value={line.percent}
              onChange={(percent) => patch(index, { percent })}
            />
          </Div>
          <Div className="flex flex-col gap-1">
            <Label>{labels.days}</Label>
            <NumberInput
              aria-label={labels.days}
              min={0}
              step={1}
              locale={locale}
              value={line.days}
              onChange={(days) => patch(index, { days })}
            />
          </Div>
          <Div className="flex flex-col gap-1">
            <Label>{labels.discountPercent}</Label>
            <DecimalInput
              aria-label={labels.discountPercent}
              presentation="percent-points"
              stepper={{ min: 0, max: 100, step: 0.5 }}
              locale={locale}
              value={line.discountPercent ?? 0}
              onClear={() => patch(index, { discountPercent: null })}
              onChange={(discountPercent) =>
                patch(index, {
                  discountPercent:
                    discountPercent === 0 ? null : discountPercent,
                })
              }
            />
          </Div>
          <Div className="flex flex-col gap-1">
            <Label>{labels.discountDays}</Label>
            <NumberInput
              aria-label={labels.discountDays}
              min={0}
              step={1}
              locale={locale}
              value={line.discountDays ?? 0}
              onChange={(discountDays) => patch(index, { discountDays })}
            />
          </Div>
          <Div className="flex items-center gap-2 pb-2">
            <Checkbox
              checked={line.endOfMonth ?? false}
              onCheckedChange={(endOfMonth) => patch(index, { endOfMonth })}
              aria-label={labels.endOfMonth}
            />
            <Span className="text-sm">{labels.endOfMonth}</Span>
          </Div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-destructive"
            disabled={lines.length <= 1}
            onClick={() =>
              onChange([...lines.slice(0, index), ...lines.slice(index + 1)])
            }
          >
            {labels.remove}
          </Button>
        </Div>
      ))}
      <Div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!Number.isFinite(sum)}
          onClick={() =>
            onChange([
              ...lines,
              { ...NEW_TERM_LINE, percent: Math.max(0, 100 - sum) },
            ])
          }
        >
          {labels.add}
        </Button>
        <Span
          className={
            sum === 100
              ? "text-sm tabular-nums text-muted-foreground"
              : "text-sm tabular-nums text-destructive"
          }
        >
          {labels.total}
        </Span>
      </Div>
    </Div>
  );
}
