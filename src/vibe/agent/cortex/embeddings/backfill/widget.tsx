/**
 * Cortex backfill: count what is missing and what it costs, fill it, stop it.
 */

"use client";

import { useTranslation } from "next-vibe/core/i18n/core/client";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetDisabled,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";

import type definition from "./definition";
import type { CortexBackfillResponseOutput } from "./definition";
import { scopedTranslation } from "./i18n";

interface WidgetProps {
  field: (typeof definition.POST)["fields"];
}

/** The counts in reading order. */
const COUNTS = [
  "chats",
  "uploads",
  "searches",
  "gens",
  "skills",
  "tasks",
  "vectors",
  "copiedText",
  "failed",
] as const satisfies readonly (keyof CortexBackfillResponseOutput)[];

export function CortexBackfillWidget({
  field,
}: WidgetProps): React.JSX.Element {
  const value = useWidgetValue<typeof definition.POST>();
  const isDisabled = useWidgetDisabled();
  const { locale } = useTranslation();
  const { t } = scopedTranslation.scopedT(locale);
  const usd = (amount: number): string =>
    amount.toLocaleString(locale, {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 4,
    });

  return (
    <Div className="flex flex-col gap-4">
      {!isDisabled && (
        <Div className="flex flex-col gap-3 rounded-lg border bg-card p-4">
          <Span className="text-sm text-muted-foreground">
            {t("post.widget.hint")}
          </Span>
          <SelectFieldWidget fieldName="action" field={field.children.action} />
          <NumberFieldWidget
            fieldName="maxCostUsd"
            field={field.children.maxCostUsd}
          />
          <BooleanFieldWidget fieldName="force" field={field.children.force} />
          <FormAlertWidget field={{}} />
          <SubmitButtonWidget<typeof definition.POST>
            field={{
              text: "post.submitButton.label",
              loadingText: "post.submitButton.loadingText",
              icon: "cpu",
              variant: "primary",
            }}
          />
        </Div>
      )}

      {value && (
        <Div className="flex flex-col gap-2 rounded-lg border bg-card p-4">
          <Span className="text-sm font-medium">
            {t(`post.state.${value.state}`)}
          </Span>
          {value.state !== "none" && (
            <>
              <Span className="text-xs text-muted-foreground">
                {t(
                  value.filled
                    ? "post.response.filled"
                    : "post.response.counted",
                )}
              </Span>
              <Div className="flex justify-between gap-4 text-sm">
                <Span className="text-muted-foreground">
                  {t("post.response.accounts")}
                </Span>
                <Span className="tabular-nums">
                  {`${value.accounts.toLocaleString(locale)} / ${value.accountsTotal.toLocaleString(locale)}`}
                </Span>
              </Div>
              {COUNTS.map((name) => (
                <Div key={name} className="flex justify-between gap-4 text-sm">
                  <Span className="text-muted-foreground">
                    {t(`post.response.${name}`)}
                  </Span>
                  <Span className="tabular-nums">
                    {value[name].toLocaleString(locale)}
                  </Span>
                </Div>
              ))}
              <Div className="flex justify-between gap-4 text-sm">
                <Span className="text-muted-foreground">
                  {t(
                    value.filled
                      ? "post.response.costUsd"
                      : "post.response.estimatedUsd",
                  )}
                </Span>
                <Span className="tabular-nums">
                  {value.filled
                    ? `${usd(value.costUsd)} / ${usd(value.limitUsd)}`
                    : usd(value.costUsd)}
                </Span>
              </Div>
            </>
          )}
        </Div>
      )}
    </Div>
  );
}
