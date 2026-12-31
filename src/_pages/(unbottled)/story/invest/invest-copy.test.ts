import { describe, expect, test } from "bun:test";

import { translations as de } from "./i18n/de";
import { translations as en } from "./i18n/en";
import { translations as es } from "./i18n/es";
import { translations as fr } from "./i18n/fr";
import { translations as hi } from "./i18n/hi";
import { translations as id } from "./i18n/id";
import { translations as it } from "./i18n/it";
import { translations as pl } from "./i18n/pl";
import { translations as pt } from "./i18n/pt";
import { translations as sk } from "./i18n/sk";

interface CopyTree {
  [key: string]: string | CopyTree;
}

/** Every text of a locale by its dotted key. */
function texts(tree: CopyTree, prefix = ""): Map<string, string> {
  return new Map(
    Object.entries(tree).flatMap(([key, value]) =>
      typeof value === "string"
        ? [[`${prefix}${key}`, value] as const]
        : [...texts(value, `${prefix}${key}.`)],
    ),
  );
}

const placeholders = (text: string): string[] =>
  [...text.matchAll(/\{\{(\w+)\}\}/g)].map(([, name]) => name ?? "").toSorted();

const english = texts(en);

/** A brand prefix or one shared word is no leftover; a sentence is. */
const isSentence = (text: string): boolean => text.split(" ").length > 3;

describe("invest page copy", () => {
  test.each(Object.entries({ de, es, fr, hi, id, it, pl, pt, sk }))(
    "%s has every text in its own language",
    (_locale, translations) => {
      const local = texts(translations);
      expect([...local.keys()].toSorted()).toEqual(
        [...english.keys()].toSorted(),
      );
      for (const [key, text] of local) {
        const source = english.get(key) ?? "";
        expect(text.trim(), key).not.toBe("");
        if (isSentence(source)) {
          expect(text, key).not.toBe(source);
        }
        if (key !== "income.title") {
          expect(placeholders(text), key).toEqual(placeholders(source));
        }
      }
    },
  );

  test.each(Object.entries({ en, de, es, fr, hi, id, it, pl, pt, sk }))(
    "%s states no number by hand and uses no long dash",
    (_locale, translations) => {
      for (const [key, text] of texts(translations)) {
        expect(text, key).not.toMatch(/\d|[–—]/u);
      }
    },
  );
});
