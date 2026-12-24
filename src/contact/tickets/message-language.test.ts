import { expect, it } from "bun:test";

import {
  detectMessageLanguage,
  ticketLocaleForMessage,
} from "./message-language";

const german =
  "In den Bug Support Mails steht nicht mehr drin ob oder wie viel Credits man bekommen hat. Ich sehe aber einige Buchungen und es wäre schön, wenn das wieder kommuniziert wird.";

it("detects German written on an English page and keeps matching or unsure pages", () => {
  expect(detectMessageLanguage(german)).toBe("de");
  expect(ticketLocaleForMessage("en-GLOBAL", german)).toBe("de-DE");
  expect(ticketLocaleForMessage("de-AT", german)).toBe("de-AT");
  expect(ticketLocaleForMessage("en-GLOBAL", "Ok danke")).toBe("en-GLOBAL");
  expect(
    detectMessageLanguage(
      "I cannot see the credits in my support mails anymore, can you check that for me please",
    ),
  ).toBe("en");
});
