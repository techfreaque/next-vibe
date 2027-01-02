import { describe, expect, it } from "bun:test";

import { readSiteApps } from "./_components/site-apps.server";
import { buildVibewerkLlms } from "./llms";
import { formatPrice, prices } from "./offer";

describe("llms.txt of this site", () => {
  it.each(["en-US", "de-DE", "pl-PL", "fr-FR", "it-IT", "es-ES", "sk-SK", "pt-BR", "hi-IN", "id-ID"] as const)(
    "names every app and the prices of the offer (%s)",
    async (locale) => {
      const text = await buildVibewerkLlms(locale, true);
      for (const { name } of await readSiteApps(locale)) {
        expect(text).toContain(`[${name}]`);
      }
      for (const amount of [
        prices.setup,
        prices.ourServerMonthly,
        prices.yourServerMonthly,
      ]) {
        expect(text).toContain(formatPrice(locale, amount));
      }
      expect(text).not.toContain("{{");
      expect(text).not.toContain("Stripe");
    },
  );
});
