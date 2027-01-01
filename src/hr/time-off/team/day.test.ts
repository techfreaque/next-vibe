import { expect, it } from "bun:test";

import { TeamDayState } from "../../enum";
import { summarizeDay, teamOnDay } from "./day";

const DAY = "2027-01-12";
const person = (state: (typeof TeamDayState)[keyof typeof TeamDayState]) => ({
  days: [{ date: DAY, state, typeName: null, destination: null, until: null }],
});
const there = person(TeamDayState.THERE);
const asked = person(TeamDayState.REQUESTED);
const away = person(TeamDayState.AWAY);
const trip = person(TeamDayState.TRIP);

it("says that all are there only when nobody asked for leave", () => {
  expect(summarizeDay([there, there], DAY, "en-GLOBAL")).toBe(
    "Tue, Jan 12: everyone's in (2)",
  );
  expect(summarizeDay([there, asked], DAY, "en-GLOBAL")).toBe(
    "Tue, Jan 12: 1 of 2 are in, 1 waiting for a decision",
  );
  expect(summarizeDay([asked], DAY, "en-GLOBAL")).toBe(
    "Tue, Jan 12: 0 of 1 are in, 1 waiting for a decision",
  );
});

it("does not count a business trip as there", () => {
  expect(summarizeDay([there, trip], DAY, "en-GLOBAL")).toBe(
    "Tue, Jan 12: 1 of 2 are in, 1 on a business trip",
  );
});

it("counts everybody in exactly one group", () => {
  const people = [there, asked, away, trip, person(TeamDayState.FREE)];
  const groups = teamOnDay(people, DAY);
  expect(Object.values(groups).map(({ length }) => length)).toEqual([
    1, 1, 1, 1, 1,
  ]);
  expect(summarizeDay(people, DAY, "de-DE")).toContain(
    "1 von 4 da, 1 abwesend, 1 auf Dienstreise, 1 beantragt, noch nicht entschieden",
  );
});
