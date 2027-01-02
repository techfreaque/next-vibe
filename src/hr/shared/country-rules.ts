/**
 * Country rules for people at work: the public holidays nobody takes leave
 * for, and the breaks and rest between working days. Countries without an
 * entry get a "not configured" state, never a borrowed rule. Client-safe.
 */

type HolidayRule = (
  | { /** Same date every year, "MM-DD". */ day: string }
  | { /** Days after Easter Sunday. */ easter: number }
  | { /** The Wednesday before 23 November (Saxony). */ repentance: true }
) & {
  /** First and last year it is a day off. */
  from?: number;
  until?: number;
  /** Years a law turned it into a workday. */
  except?: readonly number[];
  /** Only in these regions. Without it: the whole country. */
  regions?: readonly string[];
};

interface HolidayProfile {
  holidays: readonly HolidayRule[];
  /** How a company may have written its region, per region code. */
  regions?: Readonly<Record<string, readonly string[]>>;
  /** Regions have days of their own that this profile does not know. */
  openRegions?: true;
}

const GOOD_FRIDAY = { easter: -2 };
const EASTER_MONDAY = { easter: 1 };
const ASCENSION = { easter: 39 };
const WHIT_MONDAY = { easter: 50 };
const CORPUS_CHRISTI = { easter: 60 };

const PROFILES: Readonly<Record<string, HolidayProfile>> = {
  // State holiday laws. Days of single towns (Augsburg, parts of Saxony and
  // Thuringia, Assumption Day by parish in Bavaria) go on the work schedule.
  DE: {
    holidays: [
      { day: "01-01" },
      { day: "01-06", regions: ["BW", "BY", "ST"] },
      { day: "03-08", regions: ["BE"], from: 2019 },
      { day: "03-08", regions: ["MV"], from: 2023 },
      GOOD_FRIDAY,
      { easter: 0, regions: ["BB"] },
      EASTER_MONDAY,
      { day: "05-01" },
      ASCENSION,
      { easter: 49, regions: ["BB"] },
      WHIT_MONDAY,
      { ...CORPUS_CHRISTI, regions: ["BW", "BY", "HE", "NW", "RP", "SL"] },
      { day: "08-15", regions: ["SL"] },
      { day: "09-20", regions: ["TH"], from: 2019 },
      { day: "10-03" },
      { day: "10-31", regions: ["BB", "MV", "SN", "ST", "TH"] },
      { day: "10-31", regions: ["HB", "HH", "NI", "SH"], from: 2018 },
      { day: "11-01", regions: ["BW", "BY", "NW", "RP", "SL"] },
      { repentance: true, regions: ["SN"] },
      { day: "12-25" },
      { day: "12-26" },
    ],
    regions: {
      BW: ["Baden-Württemberg", "Baden-Wuerttemberg"],
      BY: ["Bayern", "Bavaria"],
      BE: ["Berlin"],
      BB: ["Brandenburg"],
      HB: ["Bremen"],
      HH: ["Hamburg"],
      HE: ["Hessen", "Hesse"],
      MV: ["Mecklenburg-Vorpommern", "Mecklenburg-Western Pomerania"],
      NI: ["Niedersachsen", "Lower Saxony"],
      NW: ["Nordrhein-Westfalen", "North Rhine-Westphalia", "NRW"],
      RP: ["Rheinland-Pfalz", "Rhineland-Palatinate"],
      SL: ["Saarland"],
      SN: ["Sachsen", "Saxony"],
      ST: ["Sachsen-Anhalt", "Saxony-Anhalt"],
      SH: ["Schleswig-Holstein"],
      TH: ["Thüringen", "Thueringen", "Thuringia"],
    },
  },
  AT: {
    holidays: [
      { day: "01-01" },
      { day: "01-06" },
      EASTER_MONDAY,
      { day: "05-01" },
      ASCENSION,
      WHIT_MONDAY,
      CORPUS_CHRISTI,
      { day: "08-15" },
      { day: "10-26" },
      { day: "11-01" },
      { day: "12-08" },
      { day: "12-25" },
      { day: "12-26" },
    ],
  },
  // Act 241/1993 with its consolidation changes: 1 September and 17 November
  // stay state holidays but are workdays, 8 May and 15 September were
  // workdays in 2026 only.
  SK: {
    holidays: [
      { day: "01-01" },
      { day: "01-06" },
      GOOD_FRIDAY,
      EASTER_MONDAY,
      { day: "05-01" },
      { day: "05-08", except: [2026] },
      { day: "07-05" },
      { day: "08-29" },
      { day: "09-01", until: 2023 },
      { day: "09-15", except: [2026] },
      { day: "11-01" },
      { day: "11-17", until: 2024 },
      { day: "12-24" },
      { day: "12-25" },
      { day: "12-26" },
    ],
  },
  CZ: {
    holidays: [
      { day: "01-01" },
      GOOD_FRIDAY,
      EASTER_MONDAY,
      { day: "05-01" },
      { day: "05-08" },
      { day: "07-05" },
      { day: "07-06" },
      { day: "09-28" },
      { day: "10-28" },
      { day: "11-17" },
      { day: "12-24" },
      { day: "12-25" },
      { day: "12-26" },
    ],
  },
  PL: {
    holidays: [
      { day: "01-01" },
      { day: "01-06" },
      { easter: 0 },
      EASTER_MONDAY,
      { day: "05-01" },
      { day: "05-03" },
      { easter: 49 },
      CORPUS_CHRISTI,
      { day: "08-15" },
      { day: "11-01" },
      { day: "11-11" },
      { day: "12-24", from: 2025 },
      { day: "12-25" },
      { day: "12-26" },
    ],
  },
  FR: {
    holidays: [
      { day: "01-01" },
      EASTER_MONDAY,
      { day: "05-01" },
      { day: "05-08" },
      ASCENSION,
      WHIT_MONDAY,
      { day: "07-14" },
      { day: "08-15" },
      { day: "11-01" },
      { day: "11-11" },
      { day: "12-25" },
    ],
  },
  IT: {
    holidays: [
      { day: "01-01" },
      { day: "01-06" },
      { easter: 0 },
      EASTER_MONDAY,
      { day: "04-25" },
      { day: "05-01" },
      { day: "06-02" },
      { day: "08-15" },
      { day: "10-04", from: 2026 },
      { day: "11-01" },
      { day: "12-08" },
      { day: "12-25" },
      { day: "12-26" },
    ],
  },
  ES: {
    openRegions: true,
    holidays: [
      { day: "01-01" },
      { day: "01-06" },
      GOOD_FRIDAY,
      { day: "05-01" },
      { day: "08-15" },
      { day: "10-12" },
      { day: "11-01" },
      { day: "12-06" },
      { day: "12-08" },
      { day: "12-25" },
    ],
  },
};

const DAY_MS = 86_400_000;

/** Easter Sunday of the Gregorian calendar (anonymous algorithm), as UTC time. */
export function easterSunday(year: number): number {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = (19 * a + b - Math.floor(b / 4) + 15) % 30;
  const shifted = d - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3);
  const h = (shifted + 30) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return Date.UTC(year, month - 1, day);
}

function dateOf(rule: HolidayRule, year: number): string {
  if ("day" in rule) {
    return `${String(year).padStart(4, "0")}-${rule.day}`;
  }
  if ("easter" in rule) {
    return new Date(easterSunday(year) + rule.easter * DAY_MS)
      .toISOString()
      .slice(0, 10);
  }
  const latest = new Date(Date.UTC(year, 10, 22));
  const back = (latest.getUTCDay() + 4) % 7;
  return new Date(latest.getTime() - back * DAY_MS).toISOString().slice(0, 10);
}

/** Where somebody works, as employee and company record it. */
export interface Workplace {
  country: string | null;
  region: string | null;
}

/** The workplace of an employee: their own country, or the company's. */
export function workplaceOf(
  employeeCountry: string | null,
  company: Workplace | undefined,
): Workplace {
  const country = employeeCountry ?? company?.country ?? null;
  return {
    country,
    region: country === company?.country ? (company?.region ?? null) : null,
  };
}

function regionCode(
  profile: HolidayProfile,
  region: string | null,
): string | undefined {
  const written = region?.trim().toLocaleLowerCase("en");
  return Object.entries(profile.regions ?? {}).find(
    ([code, names]) =>
      written !== undefined &&
      [code, ...names].some((name) => name.toLocaleLowerCase("en") === written),
  )?.[0];
}

/**
 * What the profile knows about a workplace. MISSING: no calendar for the
 * country. REGION_UNKNOWN: regions have days of their own, and the company
 * does not say which region it is in. NATIONAL: the days of the regions are
 * not in the profile.
 */
export type HolidayCoverage =
  | "FULL"
  | "REGION_UNKNOWN"
  | "NATIONAL"
  | "MISSING";

export function holidayCoverage({
  country,
  region,
}: Workplace): HolidayCoverage {
  const profile = country ? PROFILES[country] : undefined;
  if (!profile) {
    return "MISSING";
  }
  if (profile.openRegions) {
    return "NATIONAL";
  }
  return profile.regions && !regionCode(profile, region)
    ? "REGION_UNKNOWN"
    : "FULL";
}

/** Public holidays from `start` to `end`, both included, oldest first. */
export function publicHolidays(
  { country, region }: Workplace,
  start: string,
  end: string,
): string[] {
  const profile = country ? PROFILES[country] : undefined;
  if (!profile) {
    return [];
  }
  const code = regionCode(profile, region);
  const first = Number(start.slice(0, 4));
  const last = Number(end.slice(0, 4));
  const days = new Set<string>();
  for (let year = first; year <= last; year += 1) {
    for (const rule of profile.holidays) {
      const inForce =
        year >= (rule.from ?? 0) &&
        year <= (rule.until ?? year) &&
        !rule.except?.includes(year);
      const here =
        !rule.regions || (code !== undefined && rule.regions.includes(code));
      const date = dateOf(rule, year);
      if (inForce && here && date >= start && date <= end) {
        days.add(date);
      }
    }
  }
  return [...days].toSorted();
}

export interface WorkingTimeRules {
  /** Unpaid break a day owes from a length of work on, longest day last. */
  breaks: readonly {
    hours: number;
    minutes: number;
    /** The day that is exactly this long owes it already. */
    atLeast?: true;
  }[];
  /** A shorter pause does not count as a break. */
  breakPartMinutes?: number;
  /** Rest between the end of one working day and the next start. */
  restHours: number;
  maxDayHours?: number;
}

/**
 * The general rule of each country's working time law for adults. Collective
 * agreements and exceptions differ, so it only ever produces a note. Poland's
 * breaks are paid working time and are not deducted, so none is listed.
 */
const WORKING_TIME: Readonly<Record<string, WorkingTimeRules>> = {
  // ArbZG §3 to §5.
  DE: {
    breaks: [
      { hours: 6, minutes: 30 },
      { hours: 9, minutes: 45 },
    ],
    breakPartMinutes: 15,
    restHours: 11,
    maxDayHours: 10,
  },
  // AZG §9, §11, §12.
  AT: { breaks: [{ hours: 6, minutes: 30 }], restHours: 11, maxDayHours: 12 },
  // Zákonník práce §91, §92.
  SK: { breaks: [{ hours: 6, minutes: 30 }], restHours: 12 },
  // Zákoník práce §88, §90.
  CZ: { breaks: [{ hours: 6, minutes: 30 }], restHours: 11 },
  // Kodeks pracy art. 132.
  PL: { breaks: [], restHours: 11 },
  // Code du travail L3121-16, L3121-18, L3131-1.
  FR: {
    breaks: [{ hours: 6, minutes: 20, atLeast: true }],
    restHours: 11,
    maxDayHours: 10,
  },
  // D.Lgs. 66/2003 art. 7 and 8.
  IT: { breaks: [{ hours: 6, minutes: 10 }], restHours: 11 },
  // Estatuto de los Trabajadores art. 34.
  ES: { breaks: [{ hours: 6, minutes: 15 }], restHours: 12 },
};

/** Nothing for a country without a rule here: never a borrowed one. */
export function workingTimeRules({
  country,
}: Workplace): WorkingTimeRules | undefined {
  return country ? WORKING_TIME[country] : undefined;
}
