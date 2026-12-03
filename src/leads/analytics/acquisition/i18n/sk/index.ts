import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/sk";

import { translations as leadAnalyticsTranslations } from "@/leads/analytics/i18n/sk";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  ...leadAnalyticsTranslations,
  tags: {
    leads: "kontakty",
    analytics: "analytika",
  },
  get: {
    title: "Odkiaľ prichádzajú zákazníci",
    titleShort: "Zdroje zákazníkov",
    description:
      "Zistite, ako vás návštevníci našli a ktoré zdroje priviedli nových platiacich zákazníkov.",
    response: {
      window: "Obdobie",
      kpis: "Hlavné ukazovatele",
      trend: "Trend",
      breakdown: "Rozdelenie",
      agents: "Klienti",
      browserLanguagesLast30Days: "Jazyky prehliadača (posledných 30 dní)",
      coverage: "Pokrytie sledovania",
    },
    errors: {
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Prihláste sa ako správca.",
      },
      validation: {
        title: "Neplatné filtre",
        description: "Skontrolujte obdobie a hodnoty filtrov.",
      },
      server: {
        title: "Prehľad sa nepodarilo načítať",
        description: "Načítajte prehľad zdrojov zákazníkov znova.",
      },
      unknown: { title: "Neznáma chyba", description: "Niečo sa pokazilo." },
      network: {
        title: "Chyba siete",
        description: "Server nie je dostupný.",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Iba pre správcov.",
      },
      notFound: {
        title: "Nenašlo sa",
        description: "Prehľad neobsahuje údaje.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Použite alebo zrušte zmeny filtrov.",
      },
      conflict: {
        title: "Konflikt",
        description: "Údaje sa zmenili. Načítajte ich znova.",
      },
    },
    success: {
      title: "Prehľad je pripravený",
      description: "Prehľad akvizície sa načítal.",
    },
  },
  widget: {
    firstPayments: "Prvé platby",
    retry: "Skúsiť znova",
    noActivity: "V tomto období nebola žiadna aktivita",
    clearFilters: "Zrušiť filtre",
    showLast90Days: "Zobraziť posledných 90 dní",

    revenue: "Tržby",
    humanVisits: "Návštevy ľudí",
    botVisits: "Návštevy robotov",
    botVisitsHint: "Návštevy robotov: {{count}}",
    unknownLeadsHint:
      "Ďalšie návštevy bez identifikátora klienta (neznáme): {{count}}",
    botsTitle: "Kontakty robotov",
    botsSubtitle:
      "Indexovacie roboty, náhľady a skripty. Kliknutím na stĺpec zobrazíte príslušné kontakty.",
    loading: "Načítava sa prehľad akvizície…",
    pageSubtitle:
      "V tabuľke uvidíte, odkiaľ prišli zákazníci, ktorí vo vybranom období zaplatili prvýkrát.",
    coverage:
      "Návštevy sledujeme od {{date}}. Staršie kontakty započítavame, ich návštevy však nemáme zaznamenané.",
    botShareHint: "{{percent}} nových kontaktov",
    leadsTitle: "Kontakty od ľudí",
    leadsSubtitle:
      "Nové kontakty od ľudí. Kliknutím na stĺpec zobrazíte príslušné kontakty.",
    visitsTitle: "Zaznamenané návštevy",
    visitsSubtitle:
      "Zaznamenané príchody ľudí a kontaktov označených ako roboty.",
    conversionsTitle: "Registrácie a platiaci",
    conversionsSubtitle: "Podľa dňa, v ktorom nastal daný krok.",
    breakdownTitle: "Zdroje zákazníkov a prvé platby",
    breakdownSubtitle:
      "Zdroje sú zoradené podľa počtu záujemcov. Prvé platby počítajú zákazníkov, ktorí v tomto období zaplatili prvýkrát.",
    agentsTitle: "Kto prichádza",
    agentsSubtitle: "Skupina podľa identifikátora klienta.",
    browserLanguagesTitle: "Jazyky prehliadača (posledných 30 dní)",
    browserLanguagesSubtitle:
      "Hlavný jazyk prehliadača pri kontaktoch mimo robotov, nezávisle od jazyka v URL.",
    filtersTitle: "Segment",
    filtersSubtitle: "Filter zúži všetky ukazovatele na tejto stránke.",
    apply: "Použiť",
    empty: "V tomto období nie sú žiadne kontakty.",
    emptyHint: "Vyberte iné obdobie alebo zrušte filter.",
  },
};
