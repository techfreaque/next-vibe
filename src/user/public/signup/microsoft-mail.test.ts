import { describe, expect, test } from "bun:test";

import { isMicrosoftConsumerMail } from "./microsoft-mail";
import { isDeferredMicrosoftDomain } from "./verification-deferred";

describe("isMicrosoftConsumerMail", () => {
  test.each([
    "a@outlook.com",
    "a@Hotmail.COM",
    "a@live.de",
    "a@live.cn",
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

describe("isDeferredMicrosoftDomain", () => {
  const configured = new Set([
    "outlook.com",
    "hotmail.com",
    "live.com",
    "msn.com",
    "windowslive.com",
  ]);

  test.each([
    "a@outlook.com",
    "a@live.cn",
    "a@live.co.uk",
    "a@live.com.au",
    "a@hotmail.fr",
    "a@outlook.de",
    "a@outlook.com.br",
  ])("defers regional Microsoft consumer domain %s when brand .com is deferred", (address) => {
    expect(isDeferredMicrosoftDomain(address, configured)).toBe(true);
  });

  test.each([
    "a@outlook.example",
    "a@live.example",
    "a@gmail.com",
    "a@live.example.com",
  ])("does not defer non-ccTLD or non-Microsoft address %s", (address) => {
    expect(isDeferredMicrosoftDomain(address, configured)).toBe(false);
  });

  test("does not defer any Microsoft domain when deferred set is empty", () => {
    expect(isDeferredMicrosoftDomain("a@live.cn", new Set())).toBe(false);
    expect(isDeferredMicrosoftDomain("a@outlook.com", new Set())).toBe(false);
  });
});
