import { expect, test } from "bun:test";
import type { NestedValue } from "next-vibe/core/i18n/core/shared-translation-utils";

import { translations as de } from "./i18n/de";
import { translations as en } from "./i18n/en";
import { translations as austrian } from "./i18n/de-at";
import { translations as american } from "./i18n/en-us";

const INFORMAL =
  /(?<!\p{L})(du|dir|dich|dein(e[rsmn]?)?|gib|prüfe?(?!\.\.\.)|schau|melde|öffne|versuche?|wähle?|klicke|klick (auf|den)|warte|schreib|schließ|setz|lege?|schick|nimm|lies)(?!\p{L})/iu;

/**
 * Shared German texts that no page or mail of this site shows: the chat offer,
 * the newsletter, referral codes, and endpoint texts for the command line.
 */
const NOT_SHOWN: Record<string, RegExp> = {
  "user/public/login": /^options\./,
  "user/public/signup":
    /^(email\.|fields\.(subscribeToNewsletter|referralCode|supportedSkillId)\.)/,
  "user/public/reset-password": /^(confirm\.(email|response)|request\.(email|groups|response)|validate)\./,
};
/** Every text of these scopes reaches a customer. The others only in part. */
const WHOLE_SCOPES = [
  "user/private/me/password",
  "user/public/login",
  "user/public/reset-password",
  "user/public/reset-password/confirm",
  "user/public/reset-password/request",
  "user/public/signup",
  "user/public/verify-email",
];

function texts(value: NestedValue, path = ""): [string, string][] {
  if (typeof value === "string") {
    return [[path, value]];
  }
  return typeof value === "object"
    ? Object.entries(value).flatMap(([key, child]) =>
        texts(child, path ? `${path}.${key}` : key),
      )
    : [];
}

test("no own German text says du", () => {
  expect([...texts(de), ...texts(austrian)].filter(([, text]) => INFORMAL.test(text))).toEqual([]);
});

test("German replaces every text that English replaces", () => {
  const german = new Set(texts(de).map(([path]) => path));
  expect(
    texts(en)
      .map(([path]) => path)
      .filter((path) => !german.has(path)),
  ).toEqual([]);
});

test.each([...new Set([...Object.keys(de), ...Object.keys(american), ...Object.keys(austrian)])])("the shared texts of %s carry that name", async (scope) => {
  // Without the name on `createScopedTranslation` the own texts never show.
  const source = await Bun.file(
    `${import.meta.dir}/../../../${scope}/i18n/index.ts`,
  ).text();
  expect(source).toContain(`"${scope}",`);
});

test.each(WHOLE_SCOPES)("%s has no du left that a customer sees", async (scope) => {
  const shared: { translations: Record<string, NestedValue> } = await import(
    `../../../${scope}/i18n/de`
  );
  const own = new Map(texts(de));
  expect(
    texts(shared.translations)
      .filter(
        ([path, text]) =>
          INFORMAL.test(text) &&
          !NOT_SHOWN[scope]?.test(path) &&
          !own.has(`${scope}.${path}`),
      )
      .map(([path]) => path),
  ).toEqual([]);
});
