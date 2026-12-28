import { expect, it } from "bun:test";

import {
  detectMessageLanguage,
  localeForTicketMessages,
} from "./message-language";

const german =
  "In meinen Support-Mails steht nicht mehr, wie viele Credits ich bekommen habe. Könnt ihr das bitte überprüfen?";
const spanish =
  "Ahora escribo en español porque prefiero recibir la respuesta en este idioma. Gracias por vuestra ayuda.";
const russian =
  "У меня не получается открыть настройки, помогите пожалуйста.";

it("uses the latest identifiable requester's language, independently of the page", () => {
  expect(localeForTicketMessages([german], "en-GLOBAL")).toBe("de-DE");
  expect(localeForTicketMessages([german], "de-AT")).toBe("de-AT");
  expect(localeForTicketMessages(["👍", spanish, german], "de-AT")).toBe("es-ES");
  expect(localeForTicketMessages(["👍"], "de-AT")).toBe("en-GLOBAL");
});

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
  expect(detectMessageLanguage("https://example.com/some-error-message 👍")).toBeNull();
});
