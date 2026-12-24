import { expect, it } from "bun:test";

import { endsOnAnnouncedAction } from "./announced-action";

it("T-226: a reasoning block plus 'Ich schicke das Ticket ab' is an announced action", () => {
  expect(
    endsOnAnnouncedAction(
      "<think>call tool-help first.</think>Alles klar, ich passe das an. Ich schicke das Ticket mit dieser Formulierung ab.",
    ),
  ).toBe(true);
  expect(endsOnAnnouncedAction("Done. Now I'll call the search tool.")).toBe(
    true,
  );
});

it("finished answers, questions and reasoning-only text are not announcements", () => {
  expect(endsOnAnnouncedAction("Ticket T-225 ist raus. Ich melde mich.")).toBe(
    false,
  );
  expect(endsOnAnnouncedAction("Soll ich das Ticket jetzt abschicken?")).toBe(
    false,
  );
  expect(endsOnAnnouncedAction("<think>ich schicke es ab</think>")).toBe(false);
  expect(endsOnAnnouncedAction("")).toBe(false);
});
