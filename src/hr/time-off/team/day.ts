/** What one day of the team looks like, counted and in words. Client-safe. */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { TeamDayState, type TeamDayStateValue } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { formatWeekday } from "../../shared/format";
import type { TeamDay } from "./definition";

interface Person {
  days: TeamDay[];
}

export interface PersonOnDay<TPerson> {
  person: TPerson;
  day: TeamDay;
}

/** Everybody on one day, by what they do. A request still counts as there. */
export function teamOnDay<TPerson extends Person>(
  people: readonly TPerson[],
  date: string,
): {
  there: PersonOnDay<TPerson>[];
  away: PersonOnDay<TPerson>[];
  off: PersonOnDay<TPerson>[];
} {
  const all = people.flatMap((person) => {
    const day = person.days.find((entry) => entry.date === date);
    return day ? [{ person, day }] : [];
  });
  const having = (
    ...states: (typeof TeamDayStateValue)[]
  ): PersonOnDay<TPerson>[] =>
    all.filter((entry) => states.includes(entry.day.state));
  return {
    there: [...having(TeamDayState.REQUESTED), ...having(TeamDayState.THERE)],
    away: having(TeamDayState.AWAY),
    off: having(TeamDayState.HOLIDAY, TeamDayState.FREE),
  };
}

export function summarizeDay(
  people: readonly Person[],
  date: string,
  locale: CountryLanguage,
): string {
  const { t } = scopedTranslation.scopedT(locale);
  const { there, away, off } = teamOnDay(people, date);
  const day = formatWeekday(date, locale);
  if (people.length === 0) {
    return t("widget.emptyEmployees");
  }
  if (there.length > 0 && away.length === 0) {
    return t("team.allThere", { day, total: String(there.length) });
  }
  if (there.length + away.length > 0) {
    return t("team.summary", {
      day,
      there: String(there.length),
      total: String(there.length + away.length),
      away: String(away.length),
    });
  }
  return off.some((entry) => entry.day.state === TeamDayState.HOLIDAY)
    ? t("team.holiday", { day })
    : t("team.nobodyWorks", { day });
}
