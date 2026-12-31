/**
 * When a newsletter reaches whom. Mails leave between 10:00 and 18:00 in the
 * reader's own time zone, evenly over the hour, paying readers first. The
 * plan shown before a release and the job that sends use the same functions.
 */

import type { Languages } from "next-vibe/core/i18n/core/config";

import { type ReaderGroup, readerGroups } from "../write/reader-group";

export interface SendingLimits {
  /** Mails an hour for all released newsletters together. */
  maxPerHour: number;
  /** Mails in the first hour of a newsletter. */
  firstHour: number;
}

/** Readers with the same country, language and group are interchangeable. */
export interface WaitingReaders {
  country: string | null;
  language: Languages;
  group: ReaderGroup;
  count: number;
}

export interface PlannedHour {
  /** Start of the hour, UTC. */
  hour: Date;
  counts: Record<ReaderGroup, number>;
  languages: Partial<Record<Languages, number>>;
}

const OPEN_HOUR = 10;
const CLOSE_HOUR = 18;
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
/** A run takes this many minutes' share at most, so a pause ends without a flood. */
const CATCH_UP_MINUTES = 4;
/** The rest of the bulk mail budget is for journey mails, which are due at a time. */
const NEWSLETTER_SHARE = 0.8;
/** A plan that needs longer than this is not worth showing. */
const PLAN_DAYS = 7;

/**
 * Countries too wide for one window over all their zones: the zones most
 * people live in. A mail there leaves while it is daytime in each of them.
 */
const WIDE_COUNTRIES: Readonly<Record<string, readonly string[]>> = {
  US: ["America/New_York", "America/Los_Angeles"],
  CA: ["America/Toronto", "America/Vancouver"],
  RU: ["Europe/Moscow", "Asia/Yekaterinburg"],
  AU: ["Australia/Sydney", "Australia/Perth"],
  BR: ["America/Sao_Paulo", "America/Manaus"],
  MX: ["America/Mexico_City", "America/Tijuana"],
};

/** The pace the mail logins allow; a number set by a person can only lower it. */
export function sendingLimits(
  wanted: { maxPerHour?: number; firstHour: number },
  bulkPerHour: number,
): SendingLimits {
  return {
    maxPerHour: Math.min(
      wanted.maxPerHour ?? Number.POSITIVE_INFINITY,
      Math.max(1, Math.floor(bulkPerHour * NEWSLETTER_SHARE)),
    ),
    firstHour: wanted.firstHour,
  };
}

const zonesByCountry = new Map<string, readonly string[]>();

function zonesOf(country: string | null): readonly string[] {
  if (!country || !/^[A-Z]{2}$/.test(country)) {
    return ["UTC"];
  }
  let zones = zonesByCountry.get(country);
  if (!zones) {
    const known =
      WIDE_COUNTRIES[country] ??
      new Intl.Locale(`und-${country}`).getTimeZones?.();
    zones = known?.length ? known : ["UTC"];
    zonesByCountry.set(country, zones);
  }
  return zones;
}

const clocks = new Map<string, Intl.DateTimeFormat>();

/** Local time as minutes since midnight. */
function localMinute(zone: string, at: Date): number {
  let clock = clocks.get(zone);
  if (!clock) {
    clock = new Intl.DateTimeFormat("en-GB", {
      timeZone: zone,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    clocks.set(zone, clock);
  }
  const [hour, minute] = clock.format(at).split(":").map(Number);
  return (hour ?? 0) * 60 + (minute ?? 0);
}

/** Minutes until the window closes for this country, or null while closed. */
export function minutesLeft(country: string | null, at: Date): number | null {
  let left = Number.POSITIVE_INFINITY;
  for (const zone of zonesOf(country)) {
    const minute = localMinute(zone, at);
    if (minute < OPEN_HOUR * 60 || minute >= CLOSE_HOUR * 60) {
      return null;
    }
    left = Math.min(left, CLOSE_HOUR * 60 - minute);
  }
  return left;
}

/** Whoever can get a mail now, in sending order: group first, then the window that closes first. */
export function openNow<T extends Pick<WaitingReaders, "country" | "group">>(
  waiting: readonly T[],
  at: Date,
): T[] {
  return waiting
    .flatMap((entry) => {
      const left = minutesLeft(entry.country, at);
      return left === null ? [] : [{ entry, left }];
    })
    .toSorted(
      (a, b) =>
        readerGroups.indexOf(a.entry.group) -
          readerGroups.indexOf(b.entry.group) || a.left - b.left,
    )
    .map(({ entry }) => entry);
}

/** Mails of an edition's plan that are due by the end of its minute `step`. */
function dueBy(step: number, { maxPerHour, firstHour }: SendingLimits): number {
  const minutes = Math.max(0, step + 1);
  const first = Math.min(firstHour, maxPerHour);
  return (
    Math.floor((Math.min(minutes, 60) * first) / 60) +
    Math.floor((Math.max(0, minutes - 60) * maxPerHour) / 60)
  );
}

/**
 * Mails that may leave at `at`. Every minute adds its share and every mail
 * takes one, so a scheduler that looks only every few minutes keeps the pace
 * too. `sent` holds the times of all newsletter mails of the last hour, in any
 * order. No 60 minutes ever hold more than the limit, however often the job runs.
 */
export function mailsDue(
  startedAt: Date,
  sent: readonly Date[],
  at: Date,
  limits: SendingLimits,
): number {
  const now = at.getTime();
  const start = Math.floor(startedAt.getTime() / MINUTE);
  const stepOf = (time: number): number => Math.floor(time / MINUTE) - start;
  const sentIn = new Map<number, number>();
  let inHour = 0;
  let sinceStart = 0;
  for (const mail of sent) {
    const time = mail.getTime();
    const step = stepOf(time);
    sentIn.set(step, (sentIn.get(step) ?? 0) + 1);
    inHour += time > now - HOUR ? 1 : 0;
    sinceStart += time >= startedAt.getTime() ? 1 : 0;
  }
  const step = stepOf(now);
  let due = 0;
  for (let minute = Math.max(0, step - 59); minute <= step; minute++) {
    const planned = dueBy(minute, limits);
    due =
      Math.min(
        due + planned - dueBy(minute - 1, limits),
        planned - dueBy(minute - CATCH_UP_MINUTES, limits),
      ) - (sentIn.get(minute) ?? 0);
  }
  const firstHourLeft =
    now - startedAt.getTime() < HOUR
      ? limits.firstHour - sinceStart
      : Number.POSITIVE_INFINITY;
  return Math.max(0, Math.min(due, limits.maxPerHour - inHour, firstHourLeft));
}

/** Plays the job minute by minute: how many mails of which group in which hour. */
export function planSending(
  readers: readonly WaitingReaders[],
  from: Date,
  limits: SendingLimits,
  startedAt?: Date,
  sent: readonly Date[] = [],
): PlannedHour[] {
  let recent = [...sent];
  const waiting = readers.map((entry) => ({ ...entry }));
  const hours: PlannedHour[] = [];
  let started = startedAt;
  const end = from.getTime() + PLAN_DAYS * 24 * HOUR;
  for (let time = from.getTime(); time < end; time += MINUTE) {
    const left = waiting.filter(({ count }) => count > 0);
    if (!left.length) {
      break;
    }
    const at = new Date(time);
    const open = openNow(left, at);
    if (!open.length) {
      continue;
    }
    started ??= at;
    recent = recent.filter((mail) => mail.getTime() > time - HOUR);
    let quota = mailsDue(started, recent, at, limits);
    for (const entry of open) {
      const taken = Math.min(quota, entry.count);
      if (!taken) {
        break;
      }
      quota -= taken;
      entry.count -= taken;
      recent.push(...Array.from({ length: taken }, () => at));
      const hour = new Date(Math.floor(time / HOUR) * HOUR);
      let row = hours.at(-1);
      if (row?.hour.getTime() !== hour.getTime()) {
        row = {
          hour,
          counts: { active: 0, churned: 0, never: 0 },
          languages: {},
        };
        hours.push(row);
      }
      row.counts[entry.group] += taken;
      row.languages[entry.language] =
        (row.languages[entry.language] ?? 0) + taken;
    }
  }
  return hours;
}
