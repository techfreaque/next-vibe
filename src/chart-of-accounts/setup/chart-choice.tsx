"use client";

import { ChoiceCards } from "next-vibe/ui/components/choice-cards";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { type JSX, useMemo } from "react";

import { DATEV_CHARTS } from "@/tax/compliance/profiles";

import accountList from "../account/list/definition";
import { scopedTranslation } from "./i18n";

type DatevChart = (typeof DATEV_CHARTS)[number];

/**
 * The one-time choice between the German charts. A company that already has
 * accounts keeps its chart and sees no choice.
 */
export function ChartChoice({
  companyId,
  country,
  value,
  onChange,
}: {
  companyId: string | undefined;
  country: string | undefined;
  value: DatevChart | undefined;
  onChange: (chart: DatevChart) => void;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const enabled = country === "DE" && !!companyId;
  const options = useMemo(
    () => ({
      read: {
        initialState: { companyId, pageSize: 1 },
        queryOptions: { enabled },
        formOptions: { autoSubmit: true, debounceMs: 0, persistForm: false },
      },
    }),
    [companyId, enabled],
  );
  const { read } = useEndpoint(accountList, options, logger, user);
  if (!enabled || read?.data?.total !== 0) {
    return null;
  }
  const hints = {
    DE_SKR03: t("post.chart.skr03"),
    DE_SKR04: t("post.chart.skr04"),
  } satisfies Record<DatevChart, string>;
  return (
    <Div className="flex flex-col gap-2">
      <ChoiceCards
        id="chart-choice"
        label={t("post.chart.label")}
        aria-describedby="chart-choice-once"
        value={value ?? DATEV_CHARTS[0]}
        options={DATEV_CHARTS.map((chart) => ({
          value: chart,
          title: t(`enums.chart.${chart}`),
          hint: hints[chart],
        }))}
        onChange={onChange}
      />
      <P id="chart-choice-once" className="text-sm text-muted-foreground">
        {t("post.chart.once")}
      </P>
    </Div>
  );
}
