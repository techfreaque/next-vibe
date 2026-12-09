import { describe, expect, test } from "bun:test";

import { isMicrosoftConsumerMail } from "./microsoft-mail";

describe("isMicrosoftConsumerMail", () => {
  test.each([
    "a@outlook.com",
    "a@Hotmail.COM",
    "a@live.de",
    "a@msn.com",
    "a@hotmail.co.uk",
    "a@outlook.com.br",
    "a@live.com.au",
    "a@outlook.pl",
  ])("%s is Microsoft consumer mail", (address) => {
    expect(isMicrosoftConsumerMail(address)).toBe(true);
  });
  test.each([
    "a@gmail.com",
    "a@live.example.com",
    "a@outlook.example.co.uk",
    "a@notoutlook.com",
    "a@outlook",
    "a@outlook.",
    "outlook.com",
    "",
  ])("%s is not", (address) => {
    expect(isMicrosoftConsumerMail(address)).toBe(false);
  });
});
