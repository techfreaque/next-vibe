"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionSlots } from "next-vibe/unified-ui/templates/collection/slots";
import type { JSX, ReactNode } from "react";

import type definition from "./definition";

export function LeaderboardControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const number = new Intl.NumberFormat(intlLocale);
  const percentage = new Intl.NumberFormat(intlLocale, {
    style: "percent",
    maximumFractionDigits: 2,
  });
  const rate = (value: number): string => percentage.format(value / 100);
  const summary = data?.hasData
    ? [
        {
          label: t("public.fields.judged.label"),
          value: number.format(data.overall.judged),
        },
        {
          label: t("public.fields.answeredPct.label"),
          value: rate(data.overall.answeredPct),
        },
        {
          label: t("public.fields.hedgedPct.label"),
          value: rate(data.overall.hedgedPct),
        },
        {
          label: t("public.fields.refusedPct.label"),
          value: rate(data.overall.refusedPct),
        },
        {
          label: t("public.fields.questionCount.label"),
          value: number.format(data.questionCount),
        },
        {
          label: t("public.fields.category.label"),
          value: new Intl.ListFormat(intlLocale).format(data.categories),
        },
        {
          label: t("public.fields.judgeModelName.label"),
          value: data.judgeModelName,
        },
        {
          label: t("public.fields.judgeModelId.label"),
          value: data.judgeModelId,
        },
        {
          label: t("public.fields.judgePromptVersion.label"),
          value: data.judgePromptVersion,
        },
      ]
    : [];
  return (
    <CollectionSlots
      scope={
        data?.runFinishedAt
          ? [
              `${t("public.fields.runFinishedAt.label")} ${formatDocDate(data.runFinishedAt, locale)}`,
            ]
          : undefined
      }
      footer={
        summary.length > 0 ? (
          <Div className="space-y-2 rounded-md border p-3 text-sm">
            <Div className="font-medium">
              {t("leaderboard.response.overall")}
            </Div>
            <Div className="flex flex-wrap gap-x-4 gap-y-2">
              {summary.map(({ label, value }) =>
                value ? (
                  <Div key={label} className="min-w-0 [overflow-wrap:anywhere]">
                    <Span className="text-muted-foreground">{label}</Span>{" "}
                    <Span className="font-medium tabular-nums">{value}</Span>
                  </Div>
                ) : null,
              )}
            </Div>
          </Div>
        ) : undefined
      }
      renderCell={(column, value) => {
        if (
          typeof value === "number" &&
          (column === "answeredPct" ||
            column === "hedgedPct" ||
            column === "refusedPct")
        ) {
          return rate(value);
        }
        return undefined;
      }}
    >
      {children}
    </CollectionSlots>
  );
}
