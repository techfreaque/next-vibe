/**
 * When a newsletter reaches whom. Mails leave between 10:00 and 18:00 in the
 * reader's own time zone, evenly minute by minute, paying readers first. The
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

/** Mails that may leave in the clock minute of `at`: the hour spread evenly. */
export function mailsInMinute(
  startedAt: Date,
  at: Date,
  { maxPerHour, firstHour }: SendingLimits,
): number {
  const minute = Math.floor(at.getTime() / MINUTE);
  const sinceStart = minute - Math.floor(startedAt.getTime() / MINUTE);
  const rate = sinceStart < 60 ? Math.min(firstHour, maxPerHour) : maxPerHour;
  const step = sinceStart % 60;
  return Math.floor(((step + 1) * rate) / 60) - Math.floor((step * rate) / 60);
}

/** Plays the job minute by minute: how many mails of which group in which hour. */
export function planSending(
  readers: readonly WaitingReaders[],
  from: Date,
  limits: SendingLimits,
  startedAt?: Date,
): PlannedHour[] {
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
    let quota = mailsInMinute(started, at, limits);
    for (const entry of open) {
      const taken = Math.min(quota, entry.count);
      if (!taken) {
        break;
      }
      quota -= taken;
      entry.count -= taken;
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
