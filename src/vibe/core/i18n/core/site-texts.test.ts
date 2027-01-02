import { readFileSync } from "node:fs";

import { expect, mock, test } from "bun:test";

import type { SiteTexts } from "../../site/site-texts";

const siteTexts: SiteTexts = {
  en: { "shop/cart": { title: "Your order" } },
  "en-US": { "shop/cart": { empty: "Your cart is empty" } },
  "de-AT": { "shop/cart": { empty: "Noch nichts im Sackerl" } },
  de: () => ({ "shop/cart": { title: "Ihre Bestellung, {{name}}" } }),
};
mock.module("@/generated/site/texts", () => ({ SITE_TEXTS: siteTexts }));
// Loaded after the replacement of the site texts.
const load = () => import("./scoped-translation");

const shared = {
  en: { title: "Cart", empty: "Nothing here" },
  de: { title: "Dein Warenkorb", empty: "Nichts da" },
  pl: { title: "Koszyk", empty: "Pusto" },
  fr: { title: "Panier", empty: "Vide" },
};

test("a site's own text wins, everything else stays shared", async () => {
  const { createScopedTranslation } = await load();
  const { t } = createScopedTranslation(shared, "shop/cart").scopedT("de-DE");
  expect(String(t("title", { name: "Erika" }))).toBe("Ihre Bestellung, Erika");
  expect(String(t("empty"))).toBe("Nichts da");
});

test("a language the site has no texts in shows its English ones", async () => {
  const { createScopedTranslation } = await load();
  const { t } = createScopedTranslation(shared, "shop/cart").scopedT("fr-FR");
  expect(String(t("title"))).toBe("Your order");
  expect(String(t("empty"))).toBe("Vide");
});

test("American texts are for the United States only", async () => {
  const { createScopedTranslation } = await load();
  const cart = createScopedTranslation(shared, "shop/cart");
  const american = cart.scopedT("en-US");
  expect(String(american.t("empty"))).toBe("Your cart is empty");
  expect(String(american.t("title"))).toBe("Your order");
  expect(String(cart.scopedT("en-GB").t("empty"))).toBe("Nothing here");
});

test("Austrian texts come before the German ones of the site", async () => {
  const { createScopedTranslation } = await load();
  const cart = createScopedTranslation(shared, "shop/cart");
  const austrian = cart.scopedT("de-AT");
  expect(String(austrian.t("empty"))).toBe("Noch nichts im Sackerl");
  expect(String(austrian.t("title", { name: "Erika" }))).toBe(
    "Ihre Bestellung, Erika",
  );
  expect(String(cart.scopedT("de-DE").t("empty"))).toBe("Nichts da");
});

test("a scope without a name, or with another one, is never touched", async () => {
  const { createScopedTranslation } = await load();
  for (const scope of [undefined, "shop/other"]) {
    const { t } = createScopedTranslation(shared, scope).scopedT("de-DE");
    expect(String(t("title"))).toBe("Dein Warenkorb");
  }
});

test("the name of a scope is its folder", () => {
  const wrong = [...new Bun.Glob("src/**/i18n/index.ts").scanSync(".")]
    .map((file) => ({
      file,
      scope: /\}\s*,\s*"([^"]+)",?\s*\);/.exec(readFileSync(file, "utf8"))?.[1],
    }))
    .filter(
      ({ file, scope }) =>
        scope !== undefined && file !== `src/${scope}/i18n/index.ts`,
    );
  expect(wrong).toEqual([]);
});
