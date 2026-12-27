import { expect, it } from "bun:test";

import { translations as de } from "./i18n/de";
import { translations as en } from "./i18n/en";
import { translations as es } from "./i18n/es";
import { translations as fr } from "./i18n/fr";
import { translations as hi } from "./i18n/hi";
import { translations as id } from "./i18n/id";
import { translations as it_ } from "./i18n/it";
import { translations as pl } from "./i18n/pl";
import { translations as pt } from "./i18n/pt";
import { translations as sk } from "./i18n/sk";

// Prod TRx-qvdv 2026-12-24: customers' models read the admin-only machine
// tool in this description and called it twice, each time refused.
it("does not name the admin-only machine tool or its folder to everyone", () => {
  for (const locale of [de, en, es, fr, hi, id, it_, pl, pt, sk]) {
    expect(locale.get.description).not.toMatch(/cortex-exec|\/ssh/);
  }
});
