"use client";

import { isAgentPlatform, isCliPlatform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { Pre } from "next-vibe/ui/components/pre";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "next-vibe/ui/components/table";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetLocale,
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { alertFormats } from "@/messenger/alert-cases/format";

import type definition from "./definition";
import type { DayCount, SignupDailyMailResponse } from "./definition";

export function SignupDailyMailWidget({
  field: { children },
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const { number } = alertFormats(useWidgetLocale());
  const platform = useWidgetPlatform();
  const responseOnly = useWidgetResponseOnly();
  const result = useWidgetValue<typeof definition.POST>();
  const compare = ({ before, average }: DayCount): string =>
    t("compare", {
      before: number.format(before),
      average: number.format(average),
    });
  const figures = result
    ? [
        { label: t("figures.accounts"), count: result.accounts },
        { label: t("figures.automated"), count: result.automated },
        { label: t("figures.verified"), count: result.verified },
      ]
    : [];
  const tables: {
    title: string;
    groups: SignupDailyMailResponse["sources"];
  }[] = result
    ? [
        { title: t("sources"), groups: result.sources },
        { title: t("countries"), groups: result.countries },
      ].filter(({ groups }) => groups.length > 0)
    : [];

  if (responseOnly && (isCliPlatform(platform) || isAgentPlatform(platform))) {
    return (
      <Pre>
        {result
          ? [
              result.subject,
              t(result.sent ? "sent" : "notSent"),
              "",
              ...figures.map(
                ({ label, count }) =>
                  `${label}: ${number.format(count.day)} (${compare(count)})`,
              ),
              ...tables.flatMap(({ title, groups }) => [
                "",
                title,
                ...groups.map(
                  ({ name, ...count }) =>
                    `  ${name}: ${number.format(count.day)} (${compare(count)})`,
                ),
              ]),
            ].join("\n")
          : ""}
      </Pre>
    );
  }

  return (
    <AdminForm
      title={t("title")}
      description={t("description")}
      primaryAction={<SubmitButtonWidget field={children.submit} />}
      result={
        result ? (
          <Div className="flex flex-col gap-4">
            <ResultBanner
              variant={result.sent ? "success" : "info"}
              title={result.subject}
            >
              {t(result.sent ? "sent" : "notSent")}
            </ResultBanner>
            <Div className="grid gap-3 sm:grid-cols-3">
              {figures.map(({ label, count }) => (
                <MetricCard
                  key={label}
                  label={label}
                  value={number.format(count.day)}
                  description={compare(count)}
                />
              ))}
            </Div>
            {tables.map(({ title, groups }) => (
              <SectionGroup key={title} title={title}>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("columns.name")}</TableHead>
                      <TableHead className="text-right">
                        {t("figures.accounts")}
                      </TableHead>
                      <TableHead className="text-right">
                        {t("columns.before")}
                      </TableHead>
                      <TableHead className="text-right">
                        {t("columns.average")}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {groups.map(({ name, day, before, average }) => (
                      <TableRow key={name}>
                        <TableCell>{name}</TableCell>
                        {[day, before, average].map((value, index) => (
                          <TableCell
                            key={index}
                            className="text-right tabular-nums"
                          >
                            {number.format(value)}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </SectionGroup>
            ))}
          </Div>
        ) : undefined
      }
    >
      <DateFieldWidget
        fieldName="day"
        utcCalendarDay
        field={withValue(children.day, undefined, null)}
      />
      <BooleanFieldWidget
        fieldName="send"
        field={withValue(children.send, undefined, null)}
      />
    </AdminForm>
  );
}
