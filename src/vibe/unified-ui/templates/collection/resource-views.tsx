"use client";

import { Div } from "next-vibe/ui/components/div";
import { Li } from "next-vibe/ui/components/li";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { Section } from "next-vibe/ui/components/section";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { H3, P } from "next-vibe/ui/components/typography";
import { Ul } from "next-vibe/ui/components/ul";
import type { JSX } from "react";

import type { ResourceViewMode } from "../../../core/definition/resource-view-resolver";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import { toIntlLocale } from "../../../core/i18n/core/language-utils";
import type { WidgetData } from "../../../core/utils/json";
import { scopedTranslation } from "./i18n";
import { type ResourceAggregateGroup, resourceMeasureBars } from "./projection";

export function ResourceAggregate({
  groups,
  mode,
  label,
  measures,
  groupLabel,
  locale,
}: {
  groups: readonly ResourceAggregateGroup[];
  mode: Extract<ResourceViewMode, "pivot" | "graph">;
  label: string;
  measures: readonly { id: string; label: string }[];
  groupLabel: (value: WidgetData) => string;
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const number = new Intl.NumberFormat(toIntlLocale(locale));
  const records = groups.map((group) => ({
    id: group.key,
    cells: {
      dimension: groupLabel(group.value),
      ...Object.fromEntries(
        measures.map(({ id }, index) => [
          id,
          number.format(group.values[index] ?? 0),
        ]),
      ),
    },
  }));
  return (
    <SectionGroup title={t("fullPopulation")}>
      {mode === "graph" && groups.length > 0 && (
        <Div className="mb-3 grid min-w-0 gap-3 @lg:grid-cols-2">
          {measures.map((measure, index) => (
            <ResourceMeasureGraph
              key={measure.id}
              title={measure.label}
              series={resourceMeasureBars(groups, index)}
              groupLabel={groupLabel}
              number={number}
            />
          ))}
        </Div>
      )}
      <RecordTable
        label={t("fullPopulation")}
        columns={[{ id: "dimension", label }, ...measures]}
        rows={records}
        compact={null}
        empty={{ title: t("noGroup") }}
      />
    </SectionGroup>
  );
}

const groupColors = [
  "bg-chart-1",
  "bg-success",
  "bg-info",
  "bg-amber-700 dark:bg-chart-4",
  "bg-rose-700 dark:bg-chart-5",
];

function ResourceMeasureGraph({
  title,
  series,
  groupLabel,
  number,
}: {
  title: string;
  series: ReturnType<typeof resourceMeasureBars>;
  groupLabel: (value: WidgetData) => string;
  number: Intl.NumberFormat;
}): JSX.Element {
  return (
    <Section
      ariaLabel={title}
      tabIndex={0}
      className="min-w-0 rounded-lg border bg-background p-3 focus-visible:outline-2 focus-visible:outline-ring"
    >
      <H3 className="mb-3 text-sm font-semibold [overflow-wrap:anywhere]">
        {title}
      </H3>
      <Ul className="m-0 list-disc space-y-3 p-0 marker:text-transparent">
        {series.bars.map(({ key, labelValue, value, percent }, index) => {
          const displayValue = number.format(value);
          return (
            <Li key={key} className="min-w-0">
              <Div className="mb-1 flex min-w-0 items-baseline justify-between gap-3 text-sm">
                <P className="min-w-0 [overflow-wrap:anywhere]">
                  {groupLabel(labelValue)}
                </P>
                <P className="shrink-0 font-semibold tabular-nums">
                  {displayValue}
                </P>
              </Div>
              <Div
                aria-hidden="true"
                className="h-2.5 w-full overflow-hidden rounded-full bg-muted"
              >
                <Div style={{ width: `${percent}%`, height: "100%" }}>
                  <Div
                    className={`h-full rounded-full forced-colors:bg-[CanvasText] ${groupColors[index % groupColors.length]}`}
                  />
                </Div>
              </Div>
            </Li>
          );
        })}
      </Ul>
      {series.maximum > 0 && (
        <Div className="mt-2 flex justify-between text-xs tabular-nums text-muted-foreground">
          <P>{number.format(0)}</P>
          <P>{number.format(series.maximum)}</P>
        </Div>
      )}
    </Section>
  );
}
