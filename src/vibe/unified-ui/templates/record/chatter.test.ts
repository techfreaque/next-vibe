import { expect, test } from "bun:test";

import { chatterDays } from "./chatter";

test("an event without a time comes after what its caller lists before it", () => {
  const at = (hours: number): Date => new Date(2027, 0, 2, hours, 5);
  const [day] = chatterDays([
    { id: "created", label: "Created", date: at(14) },
    { id: "issued", label: "Issued", date: at(0), dateOnly: true },
    { id: "mail", label: "Sent", date: at(15) },
    { id: "money", label: "Paid", date: at(0), dateOnly: true },
  ]);
  expect(day?.events.map(({ id }) => id)).toEqual([
    "money",
    "mail",
    "issued",
    "created",
  ]);
});

test("another day keeps its place", () => {
  const days = chatterDays([
    { id: "created", label: "Created", date: new Date(2027, 0, 2, 9) },
    {
      id: "issued",
      label: "Issued",
      date: new Date(2027, 0, 1),
      dateOnly: true,
    },
  ]);
  expect(days.map(({ events }) => events[0]?.id)).toEqual([
    "created",
    "issued",
  ]);
});
