// oxlint-disable boilerplate/i18n-pattern -- replaces texts of other scopes, is none itself
import type { OwnScopeTexts } from "next-vibe/core/site/site-texts";

import type { SharedScopes } from "../../scopes";

const FOR_THE_ADVISER = "Alles für die Steuerberatung";
const WAGES = "Die Löhne rechnet Ihre Lohnverrechnung aus, Sie lesen sie ein.";

/** German is the German of Germany here. This is what an Austrian would say differently. */
export const translations = {
  "_pages/(vibewerk)": {
    tools: {
      keys: { entries: { first: { key: "Gemeindeamt, Seiteneingang" } } },
    },
    duties: {
      items: {
        people: {
          RATES: {
            text: `${WAGES} Taggeld und Kilometergeld kennt {{name}}.`,
          },
          NO_RATES: {
            text: `${WAGES} Auf Reisen zählt, was Sie wirklich bezahlt haben.`,
          },
        },
      },
    },
  },
  "_pages/(vibewerk)/apps": {
    notes: {
      handover: {
        text: "Die Steuerberatung wartet auf die Buchhaltung.",
        done: "Die Datei für die Steuerberatung ist fertig.",
      },
    },
    items: {
      accounting: { things: { third: { title: FOR_THE_ADVISER } } },
      hr: {
        things: {
          third: {
            text: "Die Abrechnung kommt als Datei von der Lohnverrechnung. Brutto, netto und offener Betrag stehen Monat für Monat da.",
          },
        },
      },
      payroll: {
        answer:
          "Die Abrechnung der Lohnverrechnung, und was davon noch offen ist.",
        things: {
          first: {
            text: "Sie laden die Datei der Lohnverrechnung hoch, statt sie abzutippen. Ausrechnen muss die Löhne weiterhin sie.",
          },
        },
      },
    },
  },
  "_pages/(vibewerk)/industries": {
    duties: "Steuerberatung und Umzug",
    items: {
      townHall: {
        name: "Gemeindeamt",
        more: "Mehr fürs Gemeindeamt",
        pageTitle: "{{name}} fürs Gemeindeamt",
        text: "Beschlüsse, Verträge, Schlüssel: Im Gemeindeamt weiß das immer genau einer. Und der hat gerade Urlaub.",
      },
    },
  },
  "_pages/(vibewerk)/_components/samples": {
    companies: {
      townHall: {
        tasks: { check: "Feuerlöscher im Gemeindeamt prüfen" },
        contracts: { care: "Proberaum im Gemeindeamt" },
      },
    },
  },
} satisfies OwnScopeTexts<SharedScopes>;
