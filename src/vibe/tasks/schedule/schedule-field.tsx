"use client";

/**
 * When something repeats, as one line: "Every [2] [weeks] on [Sunday] at
 * [02:17]", with the next run below. What no choice says is typed as a cron
 * line, with its sentence and its next runs.
 */

import {
  clockParts,
  stableIntlLocale,
} from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { Span } from "next-vibe/ui/components/span";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { useViewerTimeZone } from "next-vibe/unified-ui/hooks/viewer-time-zone";
import type { JSX } from "react";
import { useEffect, useState } from "react";

import type { CountryLanguage } from "../../core/i18n/core/config";
import {
  formatCronSchedule,
  shortestGapMinutes,
  upcomingRuns,
} from "../cron-formatter";
import { scopedTranslation } from "../i18n";
import { cronInZone, ruleFromCron, ruleInZone } from "./from-cron";
import { startingNext } from "./occurrences";
import {
  completeRepeatRule,
  parseRepeatRule,
  type RepeatRule,
  writeRepeatRule,
} from "./rule";
import { ScheduleChoices } from "./schedule-choices";
import { describeRule } from "./sentence";
import { scheduleColumns } from "./stored";

/** Typing saves once, not on every key. */
const TYPING_MS = 700;
const PREVIEW_RUNS = 5;
const YEAR_SHOWN_AFTER_MS = 300 * 86_400_000;

interface ScheduleFieldProps {
  /** A cron line or a rule (`schedule/rule.ts`). Empty: still loading. */
  value: string;
  onChange: (schedule: string) => void;
  onBlur?: () => void;
  /** The zone a cron line is read in. */
  cronTimeZone?: string;
  /** Shortest distance between two runs. */
  minIntervalMinutes?: number;
  disabled?: boolean;
  /**
   * The value waits for a Save button. It then also takes what cannot be read,
   * so that saving says what is wrong and does not keep the old one unseen.
   */
  inForm?: boolean;
  locale: CountryLanguage;
}

/** What a new schedule starts with: every day at nine. */
export function newSchedule(timeZone: string, now: Date): string {
  const rule = completeRepeatRule("every 1 day at 09:00", timeZone, now);
  return rule ? writeRepeatRule(startingNext(rule, now)) : "0 9 * * *";
}

/** The choices that say the schedule; null when only the cron line does. */
function readChoices(
  schedule: string,
  cronTimeZone: string,
  timeZone: string,
  now: Date,
): RepeatRule | null {
  const rule = parseRepeatRule(schedule);
  if (rule) {
    return rule;
  }
  const cron = ruleFromCron(schedule, now);
  if (!cron) {
    return null;
  }
  const own = { ...cron, timeZone: cronTimeZone };
  return ruleInZone(own, timeZone, now) ?? own;
}

export function ScheduleField({
  value,
  onChange,
  onBlur,
  cronTimeZone = "UTC",
  minIntervalMinutes = 1,
  disabled = false,
  inForm = false,
  locale,
}: ScheduleFieldProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useLogger();
  const { timeZone } = useViewerTimeZone();
  const [now, setNow] = useState(() => new Date());

  const unfit = (schedule: string): string | null =>
    schedule === "" || readChoices(schedule, cronTimeZone, timeZone, now)
      ? null
      : schedule;
  const [shownFor, setShownFor] = useState(value);
  const [line, setLine] = useState(value);
  /** The typed cron line; null while the choices show. */
  const [cronText, setCronText] = useState(() => unfit(value));
  const [unsaved, setUnsaved] = useState<string | null>(null);
  /** Saved from here and not yet back as `value`. */
  const [sent, setSent] = useState<readonly string[]>([]);

  // A value from outside replaces what is shown, our own coming back does not.
  if (value !== shownFor) {
    setShownFor(value);
    const own = sent.lastIndexOf(value);
    if (own === -1) {
      setLine(value);
      setCronText(unfit(value));
      setUnsaved(null);
      setSent([]);
    } else {
      setSent(sent.slice(own + 1));
    }
  }

  const save = (next: string): void => {
    setUnsaved(null);
    if (next !== (sent.at(-1) ?? value)) {
      setSent([...sent, next]);
      onChange(next);
    }
  };
  const flush = (): void => {
    if (unsaved !== null) {
      save(unsaved);
    }
    onBlur?.();
  };
  useEffect(() => {
    if (unsaved === null) {
      return undefined;
    }
    const timer = setTimeout(() => save(unsaved), TYPING_MS);
    return (): void => clearTimeout(timer);
  });

  const isTooOften = (schedule: string): boolean => {
    const gap = shortestGapMinutes(schedule);
    return gap !== null && gap < minIntervalMinutes;
  };
  const show = (next: string, typing: boolean): void => {
    setNow(new Date());
    setLine(next);
    if (!scheduleColumns(next, timeZone) || isTooOften(next)) {
      setUnsaved(null);
    } else if (typing) {
      setUnsaved(next);
    } else {
      save(next);
    }
  };

  const shown = cronText ?? line;
  const isReadable = scheduleColumns(shown, timeZone, now) !== null;
  const tooOften = isReadable && isTooOften(shown);
  const nextRuns = (
    isReadable
      ? upcomingRuns(
          shown,
          cronText === null ? 1 : PREVIEW_RUNS,
          cronTimeZone,
          now,
        )
      : []
  ).map((run) =>
    new Intl.DateTimeFormat(stableIntlLocale(locale), {
      weekday: "long",
      month: "long",
      day: "numeric",
      ...(run.getTime() - now.getTime() > YEAR_SHOWN_AFTER_MS
        ? { year: "numeric" }
        : {}),
      ...clockParts(locale),
      timeZone,
    }).format(run),
  );
  const problem = tooOften ? (
    <Span role="alert" className="text-xs text-destructive">
      {t("cron.field.tooOften", { minutes: minIntervalMinutes })}
    </Span>
  ) : null;

  if (cronText === null) {
    // While the value loads the line stands there, and cannot be changed.
    const schedule = line === "" ? newSchedule(timeZone, now) : line;
    const rule = readChoices(schedule, cronTimeZone, timeZone, now);
    return rule ? (
      <ScheduleChoices
        rule={rule}
        isRule={parseRepeatRule(schedule) !== null}
        now={now}
        nextRun={nextRuns[0] ?? null}
        problem={problem}
        timeZone={timeZone}
        minIntervalMinutes={minIntervalMinutes}
        disabled={disabled || line === ""}
        locale={locale}
        onChange={show}
        onDone={flush}
        onTypeCron={() =>
          // A rule is kept until something else is typed.
          setCronText(scheduleColumns(line, timeZone)?.schedule ?? line)
        }
      />
    ) : (
      <Span className="font-mono text-sm">{line}</Span>
    );
  }

  const choices = readChoices(cronText, cronTimeZone, timeZone, now);
  // Told in the person's zone as the runs are, else with the zone named.
  const ownClock = cronInZone(cronText, cronTimeZone, timeZone, now);
  const sentence = choices
    ? describeRule(choices, locale, timeZone, now)
    : ownClock
      ? formatCronSchedule(ownClock, "UTC", locale, logger)
      : `${formatCronSchedule(cronText, "UTC", locale, logger)} ${t("cron.timezone", { timezone: cronTimeZone })}`;
  return (
    <Div className="flex flex-col gap-2">
      <Input
        type="text"
        value={cronText}
        aria-label={t("cron.field.cronLine")}
        aria-invalid={!isReadable || tooOften}
        disabled={disabled}
        spellCheck={false}
        className="max-w-sm font-mono"
        onChange={(event) => {
          const text = event.target.value;
          setCronText(text);
          if (scheduleColumns(text, timeZone)) {
            show(text, true);
          } else if (inForm) {
            save(text);
          } else {
            setUnsaved(null);
          }
        }}
        onBlur={flush}
      />
      {isReadable ? (
        <Span className="text-sm">{sentence}</Span>
      ) : (
        <Span role="alert" className="text-xs text-destructive">
          {t("cron.field.cronInvalid", { zone: cronTimeZone })}
        </Span>
      )}
      {problem}
      {nextRuns.length > 0 && !tooOften && (
        <Div className="flex flex-col gap-0.5 text-xs text-muted-foreground">
          <Span>{t("cron.field.nextRuns")}</Span>
          {nextRuns.map((run) => (
            <Span key={run} className="tabular-nums">
              {run}
            </Span>
          ))}
        </Div>
      )}
      <Span className="text-xs text-muted-foreground">
        {t("cron.field.cronHint", { zone: cronTimeZone })}
        {minIntervalMinutes > 1 &&
          ` ${t("cron.field.minimum", { minutes: minIntervalMinutes })}`}
      </Span>
      <Button
        type="button"
        variant="link"
        size="unset"
        disabled={disabled}
        className="self-start text-xs font-normal text-muted-foreground"
        onClick={() => {
          setCronText(null);
          show(
            readChoices(line, cronTimeZone, timeZone, now)
              ? line
              : newSchedule(timeZone, now),
            false,
          );
        }}
      >
        {t("cron.field.closeCron")}
      </Button>
    </Div>
  );
}
