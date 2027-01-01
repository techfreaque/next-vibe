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

/**
 * Everybody on one day, by what they do. A request is neither there nor away,
 * and somebody on a business trip works, but not here.
 */
export function teamOnDay<TPerson extends Person>(
  people: readonly TPerson[],
  date: string,
): {
  there: PersonOnDay<TPerson>[];
  away: PersonOnDay<TPerson>[];
  trip: PersonOnDay<TPerson>[];
  /** Asked for leave, nobody has decided. */
  asked: PersonOnDay<TPerson>[];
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
    there: having(TeamDayState.THERE),
    away: having(TeamDayState.AWAY),
    trip: having(TeamDayState.TRIP),
    asked: having(TeamDayState.REQUESTED),
    off: having(TeamDayState.HOLIDAY, TeamDayState.FREE),
  };
}

export function summarizeDay(
  people: readonly Person[],
  date: string,
  locale: CountryLanguage,
): string {
  const { t } = scopedTranslation.scopedT(locale);
  const { there, away, trip, asked, off } = teamOnDay(people, date);
  const day = formatWeekday(date, locale);
  if (people.length === 0) {
    return t("widget.emptyEmployees");
  }
  const total = there.length + away.length + trip.length + asked.length;
  if (total > 0 && there.length === total) {
    return t("team.allThere", { day, total: String(total) });
  }
  if (total > 0) {
    return t("team.summary", {
      day,
      parts: [
        t("team.thereOf", {
          there: String(there.length),
          total: String(total),
        }),
        ...(away.length > 0
          ? [t("team.awayCount", { count: String(away.length) })]
          : []),
        ...(trip.length > 0
          ? [t("team.tripCount", { count: String(trip.length) })]
          : []),
        ...(asked.length > 0
          ? [t("team.askedCount", { count: String(asked.length) })]
          : []),
      ].join(", "),
    });
  }
  return off.some((entry) => entry.day.state === TeamDayState.HOLIDAY)
    ? t("team.holiday", { day })
    : t("team.nobodyWorks", { day });
}
