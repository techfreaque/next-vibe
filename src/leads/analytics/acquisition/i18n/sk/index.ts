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
    visitorToSignup: "Návštevy na registráciu",
    automatedSignups: "Automatické registrácie",
    automatedSignupsHint:
      "Zahrnuté v registráciách. Veľa účtov za hodinu z rovnakého zastaraného prehliadača, bez akejkoľvek aktivity na stránke",
    bridgeWithoutAutomated: "Porovnanie nezahŕňa automatické registrácie.",
    visitorToSignupHint:
      "Registrácie bez automatických, delené ľudskými návštevami",
    visitorToSignupNoVisits: "V tomto období neboli zaznamenané návštevy",
    botsExcludedChip: "Vylúčených {{count}} návštev botov",
    coverageUnknownChip:
      "{{percent}} neznámy zdroj ({{unknown}} z {{total}} registrácií)",
    coverageFullChip: "100% priradené",
    coverageNoSignupsChip: "Zatiaľ žiadne registrácie v tomto období",
    completeDaysCaption: "{{days}} celých dní, zarovnané podľa dňa v týždni",
    todayPaceLabel: "Dnes zatiaľ ({{day}} do {{time}} UTC)",
    todayPaceHeadline: "{{signups}} registrácií, {{payers}} prvých platcov",
    todayPaceDetail:
      "Včera v rovnakom čase: {{signups}} registrácií, {{payers}} prvých platcov",
    todayPaceOpen: "Zobraziť dnes",
    answerZero:
      "Žiadne registrácie ani prvé platby v tomto období (predchádzajúce obdobie bolo tiež 0).",
    answerZeroNoPrior: "Žiadne registrácie ani prvé platby v tomto období.",
    answerFromZero:
      "{{signups}} registrácií (nárast z 0) a {{payers}} prvých platcov v tomto období.",
    answerUp:
      "{{signups}} registrácií (+{{change}} oproti {{prior}}) a {{payers}} prvých platcov (oproti {{priorPayers}}).",
    answerDown:
      "{{signups}} registrácií (-{{change}} oproti {{prior}}) a {{payers}} prvých platcov (oproti {{priorPayers}}).",
    answerSteady:
      "{{signups}} registrácií (bez zmeny oproti {{prior}}) a {{payers}} prvých platcov (oproti {{priorPayers}}).",
    answerCurrent:
      "{{signups}} registrácií a {{payers}} prvých platcov v tomto období.",
    whyTitle: "Prečo sa to zmenilo",
    whySubtitle:
      "Presné rozdelenie zmeny registrácií na objem návštevnosti a konverzný pomer, plus príspevok zdrojov.",
    bridgeTitle: "Most návštevnosť vs konverzia",
    bridgePrior: "Predchádzajúce obdobie",
    bridgeTraffic: "Vplyv objemu návštevnosti",
    bridgeTrafficDetail: "{{visitDelta}} návštev pri pôvodnej miere {{rate}}",
    bridgeConversion: "Vplyv konverzného pomeru",
    bridgeConversionDetail:
      "Miera sa zmenila na {{rate}} pri {{visits}} návštevách",
    bridgeCurrent: "Aktuálne obdobie",
    bridgeFormula:
      "{{prior}} {{traffic}} {{conversion}} = {{current}} registrácií",
    bridgeUnavailableCoverage:
      "Sledovanie návštev začína {{date}}, rozdelenie je dostupné až po pokrytí oboch období.",
    bridgeUnavailableZero:
      "Ľudské návštevy sú 0 aspoň v jednom období, rozdelenie nemožno vypočítať.",
    bridgeUnavailableNoPrior:
      "Vyberte obdobie s predchádzajúcim porovnaním na výpočet mosta.",
    contributionTitle: "Príspevok zdrojov",
    contributionSubtitle:
      "Zmena registrácií podľa zdroja, zoradená podľa vplyvu",
    contributionEmpty: "Žiadne zmeny registrácií podľa zdrojov v tomto období.",
    contributionRate: "{{rate}} konv.",
    signalsTitle: "Čo urobiť",
    signalsSubtitle: "Splnených {{matched}} z {{checked}} pravidiel",
    signalsEmptyTitle:
      "Žiadne akčné signály (skontrolovaných {{checked}} pravidiel)",
    signalsEmptyDetail:
      "Pravidlá sledujú zdroje tvorcov a kampaní s 30+ registráciami a 0 platcami, nárasty o 50%+ (30+ registrácií), poklesy o 10%+ (20+ registrácií), pokrytie pod 70% a nové zdroje s 10+ registráciami.",
    signalCreatorTitle: "{{source}}: {{signups}} registrácií, 0 prvých platcov",
    signalCreatorDetail:
      "{{visits}} ľudských návštev a {{signups}} registrácií bez prvej platby.",
    signalCreatorRule:
      "Pravidlo: Zdroj tvorcu alebo kampane s 30+ registráciami a 0 platcami",
    signalSurgeTitle: "{{source}} vzrástol o {{percent}}",
    signalSurgeDetail:
      "{{signups}} registrácií oproti {{prior}} predtým ({{payers}} prvých platcov).",
    signalSurgeRule: "Pravidlo: Nárast zdroja o 50%+ pri 30+ registráciách",
    signalDropTitle: "{{source}} klesol o {{percent}}",
    signalDropDetail:
      "{{signups}} registrácií oproti {{prior}} predtým ({{payers}} prvých platcov).",
    signalDropRule: "Pravidlo: Pokles zdroja o 10%+ pri 20+ registráciách",
    signalCoverageTitle: "{{percent}} registrácií nemá známy zdroj",
    signalCoverageDetail:
      "{{unknown}} z {{total}} registrácií prišlo bez priradeného externého zdroja.",
    signalCoverageRule: "Pravidlo: Pokrytie známych zdrojov pod 70%",
    signalNewTitle: "Nový zdroj: {{source}} ({{signups}} registrácií)",
    signalNewDetail:
      "{{signups}} registrácií (0 v predchádzajúcom období) a {{payers}} prvých platcov.",
    signalNewRule: "Pravidlo: Nový zdroj s 10+ registráciami",
    signalOpenSignups: "Zobraziť {{count}} registrácií",
    signalOpenPayers: "Zobraziť {{count}} platcov",
    moreBreakdowns: "Ďalšie členenia",
    peakDayChip: "Špička: {{date}} ({{count}})",
  },
};
