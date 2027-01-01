"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DatePicker } from "next-vibe/ui/components/date-picker";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Label } from "next-vibe/ui/components/label";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { H2, P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { RecordCompactRow } from "next-vibe/unified-ui/templates/record/compact-row";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useEffect, useId } from "react";

import { formatAccountingDateInput } from "@/chart-of-accounts/shared/calendar-date";
import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";

import { TeamDayState, TimeOffRequestScope } from "../../enum";
import { formatDayRange, formatWeekday } from "../../shared/format";
import { HrBackButton, pickerDay } from "../../shared/widget-parts";
import { addDays, weekOf } from "../../shared/work-calendar";
import { type PersonOnDay, summarizeDay, teamOnDay } from "./day";
import type definition from "./definition";
import type { TeamDay, TimeOffTeamResponseOutput } from "./definition";

type Person = TimeOffTeamResponseOutput["people"][number];

function weekdayFormat(locale: CountryLanguage): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat(stableIntlLocale(locale), {
    weekday: "short",
    timeZone: "UTC",
  });
}

/** One day of one person in the week table. */
function DayCell({ day }: { day: TeamDay }): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const label = day.typeName ?? t(day.state);
  if (day.state === TeamDayState.THERE) {
    return <Span className="sr-only">{label}</Span>;
  }
  const leave =
    day.state === TeamDayState.AWAY || day.state === TeamDayState.REQUESTED;
  const trip = day.state === TeamDayState.TRIP;
  return (
    <Span
      title={
        leave
          ? `${t(day.state)}: ${label}`
          : trip
            ? `${label}: ${day.destination}`
            : label
      }
      className={cn(
        "block max-w-28 whitespace-normal break-words rounded px-1.5 py-1 text-xs",
        day.state === TeamDayState.AWAY && "bg-primary/15 font-medium",
        trip && "bg-muted font-medium",
        day.state === TeamDayState.REQUESTED && "border border-dashed",
        !leave && !trip && "text-muted-foreground",
      )}
    >
      {label}
    </Span>
  );
}

/** The seven days to choose from, each with who is there of who works. */
function WeekStrip({
  people,
  week,
  selected,
  onSelect,
}: {
  people: readonly Person[];
  week: readonly string[];
  selected: string;
  onSelect: (day: string) => void;
}): JSX.Element {
  const locale = useWidgetLocale();
  const weekday = weekdayFormat(locale);
  return (
    <Div className="grid grid-cols-7 gap-1 @lg:gap-2">
      {week.map((date) => {
        const { there, away, trip, asked } = teamOnDay(people, date);
        const working = there.length + away.length + trip.length + asked.length;
        return (
          <Button
            key={date}
            type="button"
            variant="outline"
            aria-pressed={date === selected}
            aria-label={summarizeDay(people, date, locale)}
            onClick={() => onSelect(date)}
            className={cn(
              "h-auto min-w-0 flex-col gap-0.5 px-1 py-2 font-normal",
              date === selected && "border-primary bg-primary/10",
            )}
          >
            <Span className="text-xs text-muted-foreground">
              {weekday.format(new Date(date))}
            </Span>
            <Span className="font-semibold tabular-nums">
              {Number(date.slice(8))}
            </Span>
            <Span className="text-xs tabular-nums">
              {working > 0 ? `${there.length}/${working}` : "–"}
            </Span>
          </Button>
        );
      })}
    </Div>
  );
}

export function TimeOffTeamWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const toolCompanyId = useToolCompanyId();
  const dateId = useId();
  const people = data?.people ?? [];
  const chosen = formatAccountingDateInput(form.watch("day"));
  const selected = chosen ?? data?.dayApplied;
  const loadedWeek = data ? weekOf(data.dayApplied) : [];
  const ready = selected !== undefined && loadedWeek.includes(selected);

  useEffect(() => {
    if (toolCompanyId && form.getValues("companyId") !== toolCompanyId) {
      form.setValue("companyId", toolCompanyId);
    }
  }, [form, toolCompanyId]);

  const choose = (day: string | undefined): void => {
    form.setValue("day", day ? new Date(day) : undefined, {
      shouldDirty: true,
    });
  };
  const openEmployee = (employeeId: string): void => {
    void import("../../employee/[employeeId]/get/definition").then(
      ({ default: employee }) =>
        navigation.push(employee.GET, { urlPathParams: { employeeId } }),
    );
  };
  const record = (): void => {
    void import("../request/create/definition").then(({ default: create }) =>
      navigation.push(create.POST, {
        data: { startDate: selected ? new Date(selected) : undefined },
      }),
    );
  };
  const openRequests = (
    scope?: typeof TimeOffRequestScope.TO_APPROVE,
  ): void => {
    void import("../request/list/definition").then(({ default: list }) =>
      navigation.push(list.GET, {
        data: { companyId: data?.selectedCompanyId ?? undefined, scope },
      }),
    );
  };

  const { there, away, trip, asked, off } = teamOnDay(people, selected ?? "");
  const describe = ({ state, typeName, destination, until }: TeamDay): string =>
    destination && until
      ? t("team.tripUntil", {
          place: destination,
          date: formatDayRange(until, until, locale),
        })
      : typeName && until
        ? t(
            state === TeamDayState.AWAY ? "team.awayUntil" : "team.askedUntil",
            {
              type: typeName,
              date: formatDayRange(until, until, locale),
            },
          )
        : t(state);
  const groups = [
    { id: "away", title: "team.away" as const, entries: away },
    { id: "trip", title: "team.trip" as const, entries: trip },
    { id: "asked", title: "team.asked" as const, entries: asked },
    { id: "there", title: "team.there" as const, entries: there },
    { id: "off", title: "team.off" as const, entries: off },
  ].filter((group) => group.entries.length > 0);

  const personRow = ({ person, day }: PersonOnDay<Person>): JSX.Element => (
    <RecordCompactRow
      key={person.employeeId}
      title={person.employeeName}
      details={day.state === TeamDayState.THERE ? undefined : describe(day)}
      onOpen={() => openEmployee(person.employeeId)}
    />
  );

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("team.title")}
        subtitle={t("team.description")}
        backButton={<HrBackButton />}
        actions={
          interactive ? (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => openRequests()}
              >
                {t("requestList.title")}
              </Button>
              {data?.canWrite ? (
                <Button type="button" onClick={record}>
                  {t("workflow.recordTimeOff")}
                </Button>
              ) : null}
            </>
          ) : undefined
        }
      />
      <FormAlertWidget field={{}} />
      {interactive ? (
        <Div className="grid gap-3 @lg:grid-cols-2">
          <Div className="min-w-0">
            <Label htmlFor={dateId}>{t("team.day.label")}</Label>
            <Div className="mt-1.5 flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={t("team.previousWeek")}
                disabled={!selected}
                onClick={() => selected && choose(addDays(selected, -7))}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Div className="min-w-0 flex-1">
                <DatePicker
                  id={dateId}
                  locale={locale}
                  value={selected ? pickerDay(selected) : undefined}
                  onChange={(picked) =>
                    choose(formatAccountingDateInput(picked))
                  }
                />
              </Div>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={t("team.nextWeek")}
                disabled={!selected}
                onClick={() => selected && choose(addDays(selected, 7))}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => choose(undefined)}
              >
                {t("team.today")}
              </Button>
            </Div>
          </Div>
          <EntityPickerFieldWidget
            fieldName="departmentId"
            field={field.children.departmentId}
            listData={
              data?.selectedCompanyId
                ? { companyId: data.selectedCompanyId }
                : undefined
            }
            showPrefilled
          />
        </Div>
      ) : null}
      {data && selected && ready ? (
        <>
          <Div className="flex flex-col gap-1">
            <H2 className="text-xl font-semibold">
              {summarizeDay(people, selected, locale)}
            </H2>
            {interactive && data.canDecide && asked.length > 0 ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="self-start"
                onClick={() => openRequests(TimeOffRequestScope.TO_APPROVE)}
              >
                {t("team.decide")}
              </Button>
            ) : null}
            {data.ownTeamOnly ? (
              <P className="text-sm text-muted-foreground">
                {t("figures.ownTeamOnly")}
              </P>
            ) : null}
          </Div>
          {people.length > 0 ? (
            <>
              <WeekStrip
                people={people}
                week={loadedWeek}
                selected={selected}
                onSelect={choose}
              />
              <RecordTable
                label={t("team.week")}
                columns={[
                  { id: "name", label: t("fields.employeeId.label") },
                  { id: "day", label: formatWeekday(selected, locale) },
                  ...loadedWeek.map((date) => ({
                    id: date,
                    label: weekdayFormat(locale).format(new Date(date)),
                  })),
                ]}
                rows={groups
                  .flatMap(({ entries }) => entries)
                  .map(({ person, day }) => ({
                    id: person.employeeId,
                    onOpen: () => openEmployee(person.employeeId),
                    cells: {
                      name: person.employeeName,
                      day: describe(day),
                      ...Object.fromEntries(
                        person.days.map((entry) => [
                          entry.date,
                          <DayCell key={entry.date} day={entry} />,
                        ]),
                      ),
                    },
                  }))}
                compact={
                  <Div className="flex flex-col gap-4">
                    {groups.map((group) => (
                      <SectionGroup
                        key={group.id}
                        title={t(group.title, {
                          count: String(group.entries.length),
                        })}
                      >
                        <Div className="flex flex-col">
                          {group.entries.map(personRow)}
                        </Div>
                      </SectionGroup>
                    ))}
                  </Div>
                }
              />
            </>
          ) : null}
        </>
      ) : (
        <LoadingBlock message={t("widget.loading")} />
      )}
    </WidgetShell>
  );
}
