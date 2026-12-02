"use client";

import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import {
  useIsMcp,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type { CodingAgentT } from "../i18n";
import type definition from "./definition";
import type { QuotaWindow } from "./schema";

function WindowSummary({
  title,
  quota,
  t,
}: {
  title: string;
  quota: QuotaWindow | null;
  t: CodingAgentT;
}): JSX.Element {
  const unavailable = t("codingAgent.usage.unavailable");
  if (!quota) {
    return <Span>{`${title} · ${unavailable}`}</Span>;
  }
  return (
    <Span>
      {t("codingAgent.usage.windowSummary", {
        title,
        used: quota.usedPercent,
        target:
          quota.targetPercent === null
            ? unavailable
            : `${quota.targetPercent}%`,
        reset: quota.resetsAt ?? unavailable,
      })}
    </Span>
  );
}

export function UsageWidget({
  field,
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const value = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const responseOnly = useWidgetResponseOnly();
  const isMcp = useIsMcp();
  if (isMcp && value) {
    return <Span>{JSON.stringify(value)}</Span>;
  }
  return (
    <Div className="flex flex-col gap-3 p-4">
      {!responseOnly && (
        <>
          <FormAlertWidget field={{}} />
          <BooleanFieldWidget
            fieldName="refresh"
            field={field.children.refresh}
          />
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "codingAgent.usage.title", icon: "activity" }}
          />
        </>
      )}
      {value && (
        <Span className="font-semibold">
          {t("codingAgent.usage.recommended", {
            provider: value.recommend
              ? t(value.recommend)
              : t("codingAgent.usage.unavailable"),
          })}
        </Span>
      )}
      {value?.providers.map((row) => (
        <Div key={row.provider} className="flex flex-col gap-1">
          <Span className="font-semibold">{t(row.provider)}</Span>
          {row.capturedAt && (
            <Span className="text-muted-foreground">
              {t("codingAgent.usage.snapshot", { at: row.capturedAt })}
            </Span>
          )}
          <WindowSummary
            title={t("codingAgent.usage.weekly")}
            quota={row.weekly}
            t={t}
          />
          <WindowSummary
            title={t("codingAgent.usage.fiveHour")}
            quota={row.fiveHour}
            t={t}
          />
        </Div>
      ))}
    </Div>
  );
}

UsageWidget.cliWidget = true;
