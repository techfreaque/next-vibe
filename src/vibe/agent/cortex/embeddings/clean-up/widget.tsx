"use client";

import { useTranslation } from "next-vibe/core/i18n/core/client";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetDisabled,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";

import type definition from "./definition";
import type { CortexCleanUpResponseOutput } from "./definition";
import { scopedTranslation } from "./i18n";

interface WidgetProps {
  field: (typeof definition.POST)["fields"];
}

/** The counts in reading order. */
const CLEAN_UP_COUNTS = [
  "chats",
  "uploads",
  "results",
  "skills",
  "tasks",
  "earlierNames",
  "renamed",
  "unsure",
] as const satisfies readonly (keyof CortexCleanUpResponseOutput)[];

export function CortexCleanUpWidget({ field }: WidgetProps): React.JSX.Element {
  const value = useWidgetValue<typeof definition.POST>();
  const isDisabled = useWidgetDisabled();
  const { locale } = useTranslation();
  const { t } = scopedTranslation.scopedT(locale);

  return (
    <Div className="flex flex-col gap-4">
      {!isDisabled && (
        <Div className="flex flex-col gap-3 rounded-lg border bg-card p-4">
          <Span className="text-sm text-muted-foreground">
            {t("post.description")}
          </Span>
          <BooleanFieldWidget
            fieldName="dryRun"
            field={field.children.dryRun}
          />
          <FormAlertWidget field={{}} />
          <SubmitButtonWidget<typeof definition.POST>
            field={{
              text: "post.submitButton.label",
              loadingText: "post.submitButton.loadingText",
              icon: "trash",
              variant: "primary",
            }}
          />
        </Div>
      )}
      {value && (
        <Div className="flex flex-col gap-2 rounded-lg border bg-card p-4">
          <Span className="text-sm font-medium">
            {value.done ? t("post.response.done") : t("post.response.counted")}
          </Span>
          {CLEAN_UP_COUNTS.map((name) => (
            <Div key={name} className="flex justify-between gap-4 text-sm">
              <Span className="text-muted-foreground">
                {t(`post.response.${name}`)}
              </Span>
              <Span className="tabular-nums">
                {value[name].toLocaleString(locale)}
              </Span>
            </Div>
          ))}
        </Div>
      )}
    </Div>
  );
}
