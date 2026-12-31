import { expect, it } from "bun:test";

import {
  detectMessageLanguage,
  isInAnotherLanguage,
  localeForTicketMessages,
} from "./message-language";

const german =
  "In meinen Support-Mails steht nicht mehr, wie viele Credits ich bekommen habe. Könnt ihr das bitte überprüfen?";
const spanish =
  "Ahora escribo en español porque prefiero recibir la respuesta en este idioma. Gracias por vuestra ayuda.";
const russian = "У меня не получается открыть настройки, помогите пожалуйста.";
const english =
  "I cannot sign in to my account and would appreciate your help.";

it("uses the latest identifiable requester's language, independently of the page", () => {
  expect(localeForTicketMessages([german], "en-GLOBAL")).toBe("de-DE");
  expect(localeForTicketMessages([german], "de-AT")).toBe("de-AT");
  expect(localeForTicketMessages(["👍", spanish, german], "de-AT")).toBe(
    "es-ES",
  );
  expect(localeForTicketMessages(["👍"], "de-AT")).toBe("de-AT");
  expect(localeForTicketMessages(["👍"])).toBe("en-GLOBAL");
});

it("keeps the language of several messages when one pastes a foreign text", () => {
  const pasted = `${english}\n\nThe assistant can export the finished table as a file.`;
  const mixed = `${german}\n\nThe file is ready.\n\n${german}`;
  const locale = (...oldestFirst: string[]): string =>
    localeForTicketMessages(oldestFirst.toReversed(), "en-GLOBAL");
  expect(locale(english, english, mixed, german, "👍", german, pasted)).toBe(
    "de-DE",
  );
  expect(locale(german, german, pasted, german, pasted)).toBe("de-DE");
  expect(locale(german, german, pasted, spanish)).toBe("de-DE");
  expect(locale(german, german, spanish, "👍", spanish)).toBe("es-ES");
  expect(locale(german, german, spanish, spanish, german)).toBe("es-ES");
});

it("treats only clearly foreign text as another language", () => {
  expect(isInAnotherLanguage(english, "de-DE")).toBe(true);
  expect(isInAnotherLanguage(german, "de-AT")).toBe(false);
  expect(isInAnotherLanguage("WebP OK 👍", "de-DE")).toBe(false);
});

it.each(["en-US", "en-IN"] as const)(
  "keeps %s for both clear and ambiguous English",
  (locale) => {
    expect(detectMessageLanguage(english)).toBe("en");
    expect(localeForTicketMessages([english], locale)).toBe(locale);
    expect(
      localeForTicketMessages(["The signup screen is stuck."], locale),
    ).toBe(locale);
  },
);

it("uses English when the latest identified language has no translation", () => {
  expect(detectMessageLanguage(russian)).toBe("ru");
  expect(localeForTicketMessages([russian, german], "de-DE")).toBe("en-GLOBAL");
});

it("detects Indonesian and Hindi and ignores quoted or technical material", () => {
  expect(
    detectMessageLanguage(
      "Pembayaran saya ditolak dan saya tidak bisa mengakses akun saya.",
    ),
  ).toBe("id");
  expect(
    detectMessageLanguage(
      "कृपया मेरी मदद करें, मुझे अपने खाते में प्रवेश करने में परेशानी हो रही है।",
    ),
  ).toBe("hi");
  expect(detectMessageLanguage(`${spanish}\n> ${german.repeat(5)}`)).toBe("es");
  expect(
    detectMessageLanguage("https://example.com/some-error-message 👍"),
  ).toBeNull();
});
