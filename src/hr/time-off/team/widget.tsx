"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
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
import { type JSX, useEffect } from "react";

import { formatAccountingDateInput } from "@/chart-of-accounts/shared/calendar-date";
import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";

import { TeamDayState, TimeOffRequestScope } from "../../enum";
import { formatDayRange, formatWeekday } from "../../shared/format";
import { weekdayFormat, WeekNav, WeekStrip } from "../../shared/week";
import { HrBackButton } from "../../shared/widget-parts";
import { weekOf } from "../../shared/work-calendar";
import { type PersonOnDay, summarizeDay, teamOnDay } from "./day";
import type definition from "./definition";
import type { TeamDay, TimeOffTeamResponseOutput } from "./definition";

type Person = TimeOffTeamResponseOutput["people"][number];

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
          <WeekNav selected={selected} onChoose={choose} />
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
                week={loadedWeek}
                selected={selected}
                onSelect={choose}
                count={(date) => {
                  const day = teamOnDay(people, date);
                  const working =
                    day.there.length +
                    day.away.length +
                    day.trip.length +
                    day.asked.length;
                  return working > 0 ? `${day.there.length}/${working}` : "–";
                }}
                describe={(date) => summarizeDay(people, date, locale)}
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
