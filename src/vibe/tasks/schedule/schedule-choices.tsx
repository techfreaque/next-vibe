"use client";

/**
 * The choices of the schedule field: one line, and what opens from it (several
 * days, more times, hours of the day, a first and a last day).
 */

import { dayInTimeZone } from "next-vibe/core/utils/time-zone";
import { Button } from "next-vibe/ui/components/button";
import { DatePicker } from "next-vibe/ui/components/date-picker";
import { Div } from "next-vibe/ui/components/div";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { X } from "next-vibe/ui/components/icons/X";
import { Input } from "next-vibe/ui/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "next-vibe/ui/components/toggle-group";
import type { JSX, ReactNode } from "react";
import { useState } from "react";

import type { CountryLanguage } from "../../core/i18n/core/config";
import { cn } from "../../unified-ui/_shared/cn";
import { scopedTranslation } from "../i18n";
import { isMondayToFriday } from "./from-cron";
import { startingNext } from "./occurrences";
import {
  clockText,
  dayNumber,
  isIntervalUnit,
  MONDAY_TO_FRIDAY,
  parseClock,
  REPEAT_LIMITS,
  REPEAT_NTHS,
  REPEAT_UNITS,
  type RepeatDays,
  type RepeatRule,
  type RepeatUnit,
  WEEKDAYS_FROM_MONDAY,
  WHOLE_DAY,
  writeRepeatRule,
} from "./rule";
import {
  countForm,
  dayWord,
  isWeekdayBeforeNth,
  monthName,
  nthName,
  weekdayList,
  weekdayName,
} from "./sentence";

const MONTHS = [...Array(12).keys()];
const MONTH_DAYS = [...Array(31).keys()].map((day) => day + 1);
/** How much later than the last one a further time is offered. */
const NEXT_TIME_MINUTES = 4 * 60;
/** Every control of the line: the height of the app's own inputs. */
const BOX = "h-9 w-auto";

/** What changes with the unit. The first day is no part of it. */
function inUnit(
  rule: RepeatRule,
  unit: RepeatUnit,
): Omit<RepeatRule, "start" | "until" | "timeZone"> {
  const interval = isIntervalUnit(unit);
  const every = Math.min(rule.every, REPEAT_LIMITS[unit]);
  const byMonth = unit === "months" || unit === "years";
  const wasByMonth = rule.unit === "months" || rule.unit === "years";
  let days: RepeatDays = { kind: "all" };
  if (byMonth) {
    days = wasByMonth ? rule.days : { kind: "monthDays", days: [1] };
  } else if (unit === "weeks") {
    days =
      rule.days.kind === "weekdays"
        ? rule.days
        : { kind: "weekdays", weekdays: [1] };
  } else if (interval && rule.days.kind === "weekdays") {
    days = isIntervalUnit(rule.unit) ? rule.days : days;
  }
  return {
    unit,
    every,
    days,
    times: interval
      ? []
      : rule.times.length > 0
        ? rule.times
        : [rule.window.from],
    window: interval && isIntervalUnit(rule.unit) ? rule.window : WHOLE_DAY,
  };
}

function toDate(day: string): Date {
  return new Date(`${day}T00:00:00`);
}

function toDay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${String(date.getDate()).padStart(2, "0")}`;
}

/** An interval that runs around the clock, at whatever minute it begins. */
function isAllDay(rule: RepeatRule): boolean {
  const step = rule.every * (rule.unit === "hours" ? 60 : 1);
  return rule.window.from < step && rule.window.to === WHOLE_DAY.to;
}

/**
 * A box that is typed into. What it can read shows at once and is saved on
 * leaving it, on Enter or after a pause.
 */
function TypedBox({
  type,
  value,
  label,
  disabled,
  className,
  onText,
  onDone,
}: {
  type: "text" | "time";
  value: string;
  label: string;
  disabled: boolean;
  className: string;
  onText?: (text: string) => void;
  onDone: (text: string | null) => void;
}): JSX.Element {
  const [text, setText] = useState<string | null>(null);
  const done = (): void => {
    onDone(text);
    setText(null);
  };
  return (
    <Input
      type={type}
      value={text ?? value}
      aria-label={label}
      disabled={disabled}
      className={className}
      onChange={(event) => {
        setText(event.target.value);
        onText?.(event.target.value);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          done();
        }
      }}
      onBlur={done}
    />
  );
}

function Choice<TValue extends string>({
  value,
  label,
  options,
  disabled,
  onChange,
}: {
  value: TValue;
  label: string;
  options: readonly { value: TValue; label: string }[];
  disabled: boolean;
  onChange: (value: TValue) => void;
}): JSX.Element {
  return (
    <Select
      value={value}
      disabled={disabled}
      onValueChange={(next: string) => {
        const option = options.find((entry) => entry.value === next);
        if (option) {
          onChange(option.value);
        }
      }}
    >
      <SelectTrigger aria-label={label} className={cn(BOX, "gap-2")}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function Word({ children }: { children: ReactNode }): JSX.Element {
  return <Span className="text-sm text-muted-foreground">{children}</Span>;
}

export function ScheduleChoices({
  rule,
  isRule,
  now,
  nextRun,
  problem,
  timeZone,
  minIntervalMinutes,
  disabled,
  locale,
  onChange,
  onDone,
  onTypeCron,
}: {
  rule: RepeatRule;
  /** False for a cron line that is only shown as choices. */
  isRule: boolean;
  now: Date;
  nextRun: string | null;
  /** Why this is not saved. */
  problem: ReactNode;
  /** The person's own zone. */
  timeZone: string;
  minIntervalMinutes: number;
  disabled: boolean;
  locale: CountryLanguage;
  onChange: (schedule: string, typing: boolean) => void;
  onDone: () => void;
  onTypeCron: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [moreOpen, setMoreOpen] = useState(false);
  const [severalDays, setSeveralDays] = useState(false);
  const [hoursOpen, setHoursOpen] = useState(false);

  const interval = isIntervalUnit(rule.unit);
  const byMonth = rule.unit === "months" || rule.unit === "years";
  const today = dayInTimeZone(now, rule.timeZone);
  // A first day the person chose, beyond the next one that fits.
  const startsLater =
    dayNumber(rule.start) > dayNumber(startingNext(rule, now).start);
  const { days } = rule;

  const change = (patch: Partial<RepeatRule>, typing = false): void => {
    const next = { ...rule, ...patch };
    // A new rhythm counts from its next day. A new time keeps the rhythm.
    const sameRhythm =
      isRule &&
      (["every", "unit", "days"] as const).every((key) => !(key in patch));
    onChange(
      writeRepeatRule(
        sameRhythm || patch.start || startsLater
          ? next
          : startingNext(next, now),
      ),
      typing,
    );
  };

  const unitOptions = REPEAT_UNITS.filter(
    (unit) => unit !== "minutes" || minIntervalMinutes < 60,
  ).map((unit) => ({
    value: unit,
    label: t(`cron.field.units.${unit}.${countForm(rule.every, locale)}`),
  }));

  const weekdays = days.kind === "weekdays" ? days.weekdays : [];
  const weekdayChoice =
    severalDays || (weekdays.length > 1 && !isMondayToFriday(days))
      ? "several"
      : isMondayToFriday(days)
        ? "mondayToFriday"
        : String(weekdays[0] ?? 1);
  const weekdayToggles = (
    <ToggleGroup
      type="multiple"
      size="sm"
      disabled={disabled}
      value={weekdays.map(String)}
      onValueChange={(next) => {
        const chosen = WEEKDAYS_FROM_MONDAY.filter((day) =>
          next.includes(String(day)),
        ).toSorted((a, b) => a - b);
        if (interval && chosen.length % 7 === 0) {
          change({ days: { kind: "all" } });
        } else if (chosen.length > 0) {
          change({ days: { kind: "weekdays", weekdays: chosen } });
        }
      }}
      className="flex-wrap justify-start"
    >
      {WEEKDAYS_FROM_MONDAY.map((day) => (
        <ToggleGroupItem
          key={day}
          value={String(day)}
          variant="outline"
          className="text-sm text-muted-foreground data-[state=on]:border-primary data-[state=on]:bg-primary/10 data-[state=on]:text-foreground"
        >
          {weekdayName(day, locale)}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );

  const isWeekdayFirst = isWeekdayBeforeNth(locale);
  const nthWeekday =
    days.kind === "nth" ? (
      <Choice
        value={String(days.weekday)}
        label={t("cron.field.onWeekday")}
        disabled={disabled}
        options={WEEKDAYS_FROM_MONDAY.map((day) => ({
          value: String(day),
          label: weekdayName(day, locale),
        }))}
        onChange={(day) => change({ days: { ...days, weekday: Number(day) } })}
      />
    ) : null;
  const monthDayChoice =
    days.kind === "monthDays"
      ? days.days.join(",")
      : days.kind === "nth"
        ? days.nth
        : "lastDay";
  const skippedDay =
    days.kind === "monthDays" ? days.days.findLast((day) => day > 28) : null;
  const startMonth = Number(rule.start.slice(5, 7)) - 1;

  const timeBox = (
    time: number,
    name: string,
    onTime: (next: number, typing: boolean) => void,
    // Several times are sorted: one moves only when it is typed to its end.
    live = true,
  ): JSX.Element => {
    const read = (text: string, typing: boolean): void => {
      const next = parseClock(text.slice(0, 5));
      if (next !== null && next !== time) {
        onTime(next, typing);
      }
    };
    return (
      <TypedBox
        type="time"
        value={clockText(time)}
        label={name}
        disabled={disabled}
        className={BOX}
        onText={live ? (text) => read(text, true) : undefined}
        onDone={(text) => {
          if (text !== null && !live) {
            read(text, false);
          }
          onDone();
        }}
      />
    );
  };

  const hasMore =
    rule.until !== null || startsLater || (interval && weekdays.length > 0);
  const between = hoursOpen || !isAllDay(rule);
  const showMore = moreOpen || hasMore;
  const MoreArrow = showMore ? ChevronDown : ChevronRight;
  return (
    <Div className="flex flex-col gap-2">
      <Div className="flex flex-wrap items-center gap-2">
        <Word>{t(`cron.field.units.${rule.unit}.every`)}</Word>
        <TypedBox
          type="text"
          value={String(rule.every)}
          label={t(`cron.field.units.${rule.unit}.every`)}
          disabled={disabled}
          className="h-9 w-14 text-center"
          onText={(text) => {
            const every = /^\d+$/.test(text.trim()) ? Number(text) : 0;
            if (every >= 1 && every <= REPEAT_LIMITS[rule.unit]) {
              change({ every }, true);
            }
          }}
          onDone={onDone}
        />
        <Choice
          value={rule.unit}
          label={t(`cron.field.units.${rule.unit}.every`)}
          options={unitOptions}
          disabled={disabled}
          onChange={(unit) => {
            setSeveralDays(false);
            change(inUnit(rule, unit));
          }}
        />
        {rule.unit === "weeks" && (
          <Div className="flex items-center gap-2">
            {dayWord(days, locale) && <Word>{dayWord(days, locale)}</Word>}
            <Choice
              value={weekdayChoice}
              label={t("cron.field.onWeekday")}
              disabled={disabled}
              options={[
                ...WEEKDAYS_FROM_MONDAY.map((day) => ({
                  value: String(day),
                  label: weekdayName(day, locale),
                })),
                {
                  value: "mondayToFriday",
                  label: t("cron.repeat.mondayToFriday"),
                },
                {
                  value: "several",
                  label:
                    weekdays.length > 1 && !isMondayToFriday(days)
                      ? weekdayList(weekdays, locale)
                      : t("cron.field.severalDays"),
                },
              ]}
              onChange={(choice) => {
                setSeveralDays(choice === "several");
                if (choice !== "several") {
                  change({
                    days: {
                      kind: "weekdays",
                      weekdays:
                        choice === "mondayToFriday"
                          ? MONDAY_TO_FRIDAY
                          : [Number(choice)],
                    },
                  });
                }
              }}
            />
          </Div>
        )}
        {byMonth && (
          <>
            <Div className="flex flex-wrap items-center gap-2">
              <Word>{dayWord(days, locale)}</Word>
              {isWeekdayFirst && nthWeekday}
              <Choice
                value={monthDayChoice}
                label={t("cron.field.onWeekday")}
                disabled={disabled}
                options={[
                  ...(days.kind === "monthDays" && days.days.length > 1
                    ? [{ value: monthDayChoice, label: days.days.join(", ") }]
                    : []),
                  ...MONTH_DAYS.map((day) => ({
                    value: String(day),
                    label: String(day),
                  })),
                  { value: "lastDay", label: t("cron.field.lastDay") },
                  // "first Monday"; once chosen, the weekday has its own box.
                  ...REPEAT_NTHS.map((nth) => ({
                    value: nth,
                    label:
                      days.kind === "nth"
                        ? nthName(nth, days.weekday, locale)
                        : (isWeekdayFirst
                            ? [weekdayName(1, locale), nthName(nth, 1, locale)]
                            : [nthName(nth, 1, locale), weekdayName(1, locale)]
                          ).join(" "),
                  })),
                ]}
                onChange={(choice) => {
                  const nth = REPEAT_NTHS.find((entry) => entry === choice);
                  if (nth) {
                    const weekday = days.kind === "nth" ? days.weekday : 1;
                    change({ days: { kind: "nth", nth, weekday } });
                  } else if (choice === "lastDay") {
                    change({ days: { kind: "lastDay" } });
                  } else {
                    const chosen = choice.split(",").map(Number);
                    change({ days: { kind: "monthDays", days: chosen } });
                  }
                }}
              />
              {!isWeekdayFirst && nthWeekday}
            </Div>
            {rule.unit === "years" && (
              <Choice
                value={String(startMonth)}
                label={t("cron.field.units.months.one")}
                disabled={disabled}
                options={MONTHS.map((month) => ({
                  value: String(month),
                  label: monthName(month, locale),
                }))}
                onChange={(month) => {
                  const start = `${today.slice(0, 4)}-${String(Number(month) + 1).padStart(2, "0")}-01`;
                  change({
                    start: startingNext({ ...rule, start }, now).start,
                  });
                }}
              />
            )}
          </>
        )}
        {interval ? (
          <>
            <Choice
              value={
                rule.window.from <
                  rule.every * (rule.unit === "hours" ? 60 : 1) &&
                rule.window.to === WHOLE_DAY.to
                  ? "allDay"
                  : "between"
              }
              label={t("cron.field.onlyBetween")}
              disabled={disabled}
              options={[
                { value: "allDay", label: t("cron.field.allDay") },
                { value: "between", label: t("cron.field.onlyBetween") },
              ]}
              onChange={(choice) => {
                setHoursOpen(choice === "between");
                change({
                  window:
                    choice === "allDay"
                      ? WHOLE_DAY
                      : { from: 8 * 60, to: 18 * 60 },
                });
              }}
            />
            {between && (
              <>
                {timeBox(
                  rule.window.from,
                  t("cron.field.onlyBetween"),
                  (from, typing) => {
                    if (from <= rule.window.to) {
                      change({ window: { ...rule.window, from } }, typing);
                    }
                  },
                )}
                <Word>{t("cron.field.and")}</Word>
                {timeBox(rule.window.to, t("cron.field.and"), (to, typing) => {
                  if (to >= rule.window.from) {
                    change({ window: { ...rule.window, to } }, typing);
                  }
                })}
              </>
            )}
          </>
        ) : (
          <>
            {rule.times.map((time, index) => (
              <Div
                key={`${rule.times.length}-${index}`}
                className="flex items-center gap-2"
              >
                {index === 0 && <Word>{t("cron.field.at")}</Word>}
                {timeBox(
                  time,
                  t("cron.field.at"),
                  (next, typing) =>
                    change({ times: rule.times.with(index, next) }, typing),
                  rule.times.length === 1,
                )}
                {rule.times.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={disabled}
                    aria-label={t("cron.field.removeTime")}
                    className="-ml-2 h-9 w-7 text-muted-foreground"
                    onClick={() =>
                      change({ times: rule.times.toSpliced(index, 1) })
                    }
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                )}
              </Div>
            ))}
          </>
        )}
        {/* The clock times above are of the rule, the next run is the person's. */}
        {rule.timeZone !== timeZone && (
          <Word>{t("cron.timezone", { timezone: rule.timeZone })}</Word>
        )}
      </Div>
      {rule.unit === "weeks" && weekdayChoice === "several" && weekdayToggles}
      {problem}
      {/* What is switched off has no next run. */}
      {!problem && !disabled && (
        <Span className="text-xs text-muted-foreground">
          {nextRun
            ? t("cron.field.nextRun", { time: nextRun })
            : t("cron.field.ended")}
        </Span>
      )}
      {skippedDay && (
        <Span className="text-xs text-muted-foreground">
          {t("cron.field.shortMonths", { day: skippedDay })}
        </Span>
      )}
      {!hasMore && (
        <Button
          type="button"
          variant="link"
          size="unset"
          aria-expanded={showMore}
          className="gap-1 self-start text-xs font-normal text-muted-foreground"
          onClick={() => setMoreOpen(!moreOpen)}
        >
          <MoreArrow className="h-3.5 w-3.5 shrink-0" />
          {t(showMore ? "cron.field.less" : "cron.field.more")}
        </Button>
      )}
      {showMore && (
        <Div className="flex flex-col gap-3 border-l pl-4">
          {interval && weekdayToggles}
          {!interval && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled}
              className="self-start"
              onClick={() => {
                let time = rule.times.at(-1) ?? 0;
                do {
                  time = (time + NEXT_TIME_MINUTES) % 1440;
                } while (rule.times.includes(time));
                change({ times: [...rule.times, time] });
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              {t("cron.field.addTime")}
            </Button>
          )}
          <Div className="flex flex-wrap gap-x-4 gap-y-3">
            <Div className="flex flex-col gap-1.5">
              <Word>{t("cron.field.starts")}</Word>
              <DatePicker
                value={toDate(rule.start)}
                locale={locale}
                disabled={disabled}
                aria-label={t("cron.field.starts")}
                onChange={(date) => date && change({ start: toDay(date) })}
              />
            </Div>
            <Div className="flex flex-col gap-1.5">
              <Word>{t("cron.field.ends")}</Word>
              <DatePicker
                value={rule.until ? toDate(rule.until) : undefined}
                locale={locale}
                disabled={disabled}
                placeholder={t("cron.field.noEnd")}
                aria-label={t("cron.field.ends")}
                onChange={(date) =>
                  change({ until: date ? toDay(date) : null })
                }
              />
            </Div>
          </Div>
          {minIntervalMinutes > 1 && (
            <Span className="text-xs text-muted-foreground">
              {t("cron.field.minimum", { minutes: minIntervalMinutes })}
            </Span>
          )}
          <Button
            type="button"
            variant="link"
            size="unset"
            disabled={disabled}
            className="self-start text-xs font-normal text-muted-foreground"
            onClick={onTypeCron}
          >
            {t("cron.field.openCron")}
          </Button>
        </Div>
      )}
    </Div>
  );
}
