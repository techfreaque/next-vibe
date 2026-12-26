import { expect, it } from "bun:test";

import {
  endsOnAnnouncedAction,
  visibleTextEchoesReasoning,
} from "./announced-action";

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

it("T-237: reasoning echoed as the visible answer is detected and still ends on the announcement", () => {
  const plan =
    "Flow wants me to review the manifests. I need to find the files. Let me search.";
  const content = `<think>${plan}</think>${plan}`;
  expect(visibleTextEchoesReasoning(content)).toBe(true);
  expect(endsOnAnnouncedAction(content)).toBe(true);
  expect(
    visibleTextEchoesReasoning(`<think>${plan}</think>Ich suche die Dateien.`),
  ).toBe(false);
});
