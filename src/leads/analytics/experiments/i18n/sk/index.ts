import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    experimentPrimary: "Výsledok experimentu podľa variantov",
  },
  tags: {
    leads: "leads",
    analytics: "analytics",
    experiments: "experiments",
  },
  enums: {
    experiment: {
      all: "Všetky experimenty",
      modelStarterV1: "Štartovacie prompty modelov (v1)",
      pricingGuestSignupV1: "Karta hosťa na cenníku (v1)",
      lowCreditPackNudgeV1: "Upozornenie na balík pri nízkom zostatku (v1)",
      guestCreditWallV1: "Pomoc pri limite kreditov hosťa (v1)",
    },
    gateStatus: {
      underpowered: "Malá vzorka",
      instrumentationAlert: "Upozornenie merania",
      winner: "Víťaz",
      retire: "Ukončiť",
      keepRunning: "Pokračovať",
    },
  },
  get: {
    title: "Rastové experimenty",
    titleShort: "Experimenty",
    description:
      "Denné a súhrnné výsledky aktívnych experimentov: ľudské zobrazenia, kliknutia na CTA, dozreté konverzie, test SRM a 95 % intervaly spoľahlivosti.",
    fields: {
      experiment: {
        label: "Experiment",
        description: "Zobraz všetky experimenty alebo vyber jeden.",
      },
      startedAt: {
        label: "Začiatok prehľadu (UTC)",
        description: "Zadaj dátum a čas v UTC vo formáte ISO 8601.",
      },
    },
    response: {
      startedAt: "Začiatok (UTC)",
      queriedAt: "Dotazované (UTC)",
      experiments: "Súhrn experimentov",
      daily: "Denný prehľad UTC",
    },
    errors: {
      unauthorized: {
        title: "Neautorizovaný prístup",
        description: "Prihláste sa ako administrátor.",
      },
      validation: {
        title: "Neplatné parametre",
        description:
          "Zadaj platný dátum a čas vo formáte ISO 8601, napríklad 2026-11-28T01:19:00Z.",
      },
      server: {
        title: "Chyba reportu",
        description: "Nepodarilo sa vypočítať report experimentov.",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Neočakávaná chyba pri načítaní výsledkov.",
      },
      network: {
        title: "Chyba siete",
        description: "Server nie je dostupný.",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Vyžaduje sa prístup administrátora.",
      },
      notFound: {
        title: "Žiadne dáta",
        description: "Pre tento dopyt sa nenašli žiadne dáta.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Použite alebo zahoďte zmeny filtrov.",
      },
      conflict: {
        title: "Konflikt",
        description: "Dáta sa zmenili. Obnovte report.",
      },
    },
    success: {
      title: "Experimenty načítané",
      description: "Metriky experimentov vypočítané.",
    },
  },
  widget: {
    loading: "Načítavam metriky experimentov...",
    dailyTitle: "Denný prehľad (UTC)",
    colExperiment: "Experiment",
    colArm: "Variant",
    colDay: "Deň UTC",
    colCrossovers: "Prechody",
    colModelUse24h: "Použitie modelu 24h",
    colChat24h: "Prvý chat 24h",
    colPackRefunds: "Vrátenia balíkov",
    metric: "Ukazovateľ",
    sampleSize: "Vzorka na vyhodnotenie",
    gate: "Výsledok hodnotenia",
    liftLabel: "Testovacia mínus kontrolná skupina",
    intervalLabel: "95 % interval spoľahlivosti",
    noInterval: "Málo údajov",
    unavailable: "Nedostupné",
    armDetails: "Podrobnosti skupín",
    srmLabel: "Rozdelenie návštev skutočných ľudí (hodnota p)",
    dailySignups: "Pozorované registrácie do 7 dní",
    dailyPackBuyers: "Pozorovaní kupujúci balíkov",
    colRaw: "Všetky zobrazenia",
    colHuman: "Zobrazenia skutočným ľuďom",
    colClicks: "Kliknutia na tlačidlo",
    colMature24h: "Celých 24 hodín sledovania",
    colMature7d: "Celých 7 dní sledovania",
    colSignups7d: "Registrácie (celých 7 dní / pozorované)",
    colPackBuyers: "Kupujúci balíkov (celých 7 dní / pozorovaní)",
    colPaidObs: "Pozorovaní platiaci používatelia",
    colPackNetUsd: "Čisté výnosy z balíkov (USD)",
    empty: "V tomto období neboli zaznamenané žiadne zobrazenia.",
    intervalRange: "{{low}} až {{high}}",
    percentagePoints: "{{value}} p. b.",
    reportWindow: "{{start}} – {{end}} (UTC)",
    arm: {
      control: "Kontrolná",
      treatment: "Testovacia",
    },
    lifecycle: {
      active: "Aktívny",
      ended: "Ukončený",
      pending_approval: "Čaká na schválenie",
    },
    primaryMetric: {
      usedModel24h: "Použitie modelu do 24 hodín",
      signedUp7d: "Registrácia do 7 dní",
      netPackRevenue7dUsd: "Čisté výnosy z balíkov na účastníka za 7 dní (USD)",
    },
  },
};
