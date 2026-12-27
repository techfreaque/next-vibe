import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/sk";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  get: {
    title: "Prijaté platby",
    titleShort: "Prijaté platby",
    description:
      "Pozrite si prijaté a vrátené platby aj čistú sumu za deň alebo mesiac. Skontrolujte opakované príjmy ku koncu obdobia.",
    tags: {
      revenue: "príjmy",
      mrr: "MRR",
    },
    fields: {
      kind: {
        label: "Druh",
        description:
          "Kreditné balíčky, nové predplatné, obnovenie, alebo všetky",
      },
      provider: {
        label: "Spracovateľ platieb",
        description: "Iba platby prostredníctvom tohto spracovateľa",
      },
      currency: {
        label: "Mena",
        description: "Iba platby v tejto mene (USD, EUR, PLN)",
      },
      plan: {
        label: "Plán",
        description: "Iba platby a predplatné na tento plán",
      },
      includeInternal: {
        label: "Zahrnúť účty správcov",
        description: "Počet platieb podľa admin účtov príliš",
      },
    },
    response: {
      window: "Obdobie",
      appliedFilters: "Použité filtre",
      kpis: "Kľúčové údaje",
      revenueByKind: "Tržby podľa typu platby",
      revenueByProcessor: "Tržby podľa spracovateľa",
      subscriptionFlow: "Nové vs churted predplatné",
      byPlan: "Podľa plánu alebo produktu",
      byCurrency: "Podľa meny",
      byProcessor: "Spracovateľ",
      recentPayments: "Nedávne platby",
      fxRates: "Sadzby FX do USD",
    },
    errors: {
      validation: {
        title: "Neplatné filtre",
        description: "Skontrolujte obdobie a filtre a skúste znova.",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Prihláste sa ako administrátor vidieť príjmy.",
      },
      forbidden: {
        title: "Iba administrátori",
        description: "Iba administrátori môžu vidieť príjmy.",
      },
      notFound: {
        title: "Nič sa nenašlo",
        description: "Žiadna platba nezodpovedá tejto požiadavke.",
      },
      server: {
        title: "Prehľad sa nepodarilo vytvoriť",
        description: "Správa o príjmoch nemohla byť postavená.",
      },
      unknown: {
        title: "Neočakávaná chyba",
        description: "Niečo sa pokazilo pri načítavaní správy.",
      },
      network: {
        title: "Chyba pripojenia",
        description: "Nepodarilo sa pripojiť k serveru.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Najprv použite alebo zahoďte zmeny filtrov.",
      },
      conflict: {
        title: "Konflikt údajov",
        description: "Údaje sa počas načítavania zmenili. Obnovte prehľad.",
      },
    },
    success: {
      title: "Prehľad je pripravený",
      description: "Tržby načítané",
    },
  },
  widget: {
    costs: {
      title: "Príjmy podľa poskytovateľa platieb",
      subtitle:
        "Pozri si prijaté platby, vrátené sumy, spätné zúčtovania, poplatky a zostávajúcu sumu.",
      totalFees: "Platobné poplatky",
      disputeFeeAmount: "Poplatky za spory a upozornenia {{amount}}",
      processingFees: "Transakčné poplatky",
      processingFeesHint: "Poplatky z každého predaja: {{rate}} z hrubej sumy",
      disputeCosts: "Náklady na spory",
      disputeCostsHint:
        "Poplatky za upozornenia a spory, vrátenia po upozornení a prehraté chargebacky: {{rate}} z hrubej sumy",
      disputeFees: "Poplatky za spory a upozornenia",
      alertRefunds: "Vrátenia po upozornení na spor",
      chargebacks: "Prehraté chargebacky",
      otherRefunds: "Vrátenia zákazníkom a ostatné vrátenia",
      afterFees: "Zostáva po poplatkoch",
      afterFeesHint:
        "Hrubá suma mínus vrátenia, poplatky brány a prehraté chargebacky",
      footer:
        "Poplatky a odpisy zo sporov vychádzajú z overených záznamov. Ponechané poplatky sú zahrnuté v poplatkoch za spracovanie.",
      movement: "Pohyb",
      currentPeriod: "Toto obdobie",
      priorPeriod: "Predchádzajúce obdobie",
      protectiveRefunds: "Preventívne vrátenia pri podvode",
      refundFees: "Poplatky za vrátenie",
      eventCount: "Počet {{count}}",
      unavailable: "Nedostupné",
      retainedFees: "Zadržané pôvodné poplatky: {{amount}}",
      deletedCustomer: "Odstránený zákaznícky účet",
    },
    answer: "Čisté inkaso za toto obdobie dosiahlo {{amount}}.",
    loadingReport: "Načítava sa prehľad tržieb…",
    operatingTitle: "Koľko sme vybrali?",
    currencyBasis: "Sumy sú približné v USD",
    today: "Dnes",
    todayInProgress: "Dnešný deň ešte prebieha.",
    collectionsTrend: "Vývoj prijatých a vrátených platieb",
    collectionsTrendHint:
      "Platby, vrátené sumy a čisté príjmy podľa dátumu zaúčtovania.",
    showMetrics: "Viac ukazovateľov",
    hideMetrics: "Menej ukazovateľov",
    emptyHint: "Zmeňte dátumy alebo zrušte filter a rozšírte výber.",
    filterDisclosure: "Filtre",
    extra: {
      grossHint: "Predplatné {{subs}} · balíky {{packs}} · cca. USD",
      newSubsHint:
        "Predplatné začaté v období · Počet prvých platieb: {{count}}",
      churn30Hint: "Ukončené v období · 30-dňová miera ukončenia {{rate}}",
      notLoaded: "Prehľad sa nepodarilo načítať. Obnovte ho a skúste znova.",
      firstPayments: "Prvé platby predplatného",
      openAll: "Otvoriť všetky platby",
      churnChart: "30-dňová miera ukončenia predplatného",
      churnNote:
        "Zo všetkých ľudí s plateným predplatným počas týchto 30 dní. Preventívne refundácie a spory sa nezapočítavajú.",
      kindPack: "Balík kreditov",
      kindNew: "Prvá platba predplatného",
      kindRenewal: "Obnova",
      paid: "Zaplatené",
      subscriptionNote:
        "Údaje o predplatnom nezohľadňujú filtre typu platby a meny.",
      netHint:
        "Hrubý príjem po odpočítaní vrátených súm, evidovaných poplatkov a prehratých spätných zúčtovaní.",
      mrrHint:
        "Zaplatené predplatné ku koncu obdobia bez vrátených platieb. Ročné platby sa rozpočítajú na 12 mesiacov.",
      mrrChart: "MRR v priebehu času",
      mrrNote:
        "Opakované tržby z predplatného aktívneho v jednotlivých časových bodoch.",
      churnRate: "{{rate}} z predplatného aktívneho na začiatku obdobia",
      seriesMrr: "MRR",
      seriesActive: "Aktívne predplatné",
      packUnknown: "Balík kreditov bez údaja o veľkosti",
      filterIgnored: "Bez vplyvu filtra typu platby alebo meny",
      processorAll: "Všetci spracovatelia platieb",
      currencyAll: "Všetky meny",
    },
    group: {
      money: "Financie",
      customers: "Zákazníci a predplatné",
      volume: "Objem platieb",
    },
    kpi: {
      grossRevenueUsd: "Prijaté platby pred vrátením",
      netRevenueUsd: "Prijaté platby po vrátení",
      refundsUsd: "Vrátené platby",
      mrrUsd: "MRR",
      payingCustomers: "Platiaci zákazníci",
      activeSubscriptions: "Aktívne predplatné",
      newSubscriptions: "Nové predplatné",
      churnedSubscriptions: "Ukončené",
      renewals: "Obnovenia",
      packPurchases: "Nákupy balíkov",
      disputes: "Spory o platby",
      failedPayments: "Zlyhané platby",
    },
    hint: {
      grossRevenueUsd: "Prijaté platby pred odpočítaním vrátených súm",
      netRevenueUsd: "Hrubé tržby po odpočítaní platieb vrátených v období",
      refundsUsd: "Úspešne vrátené platby s dátumom vo vybranom období",
      mrrUsd: "Aktívne predplatné na konci obdobia, ročne / 12",
      payingCustomers: "Účty s aspoň jednou prijatou platbou",
      activeSubscriptions: "Aktívne na konci obdobia",
      newSubscriptions: "Predplatné sa začalo v období",
      churnedSubscriptions: "Predplatné, ktoré sa skončili v období",
      renewals: "Prijaté platby za obnovenie predplatného",
      packPurchases: "Prijaté platby za balíky kreditov",
      disputes: "Spory o platby začaté v období",
      failedPayments: "Platby, ktoré v danom období zlyhali",
    },
    chart: {
      kind: "Tržby podľa typu platby",
      processor: "Tržby podľa spracovateľa",
      flow: "Predplatné: nové a ukončené",
    },
    series: {
      pack: "Balíky kreditov",
      newSubscription: "Nové predplatné",
      renewal: "Obnovenia",
      new: "Nové",
      churned: "Ukončené",
    },
    breakdown: {
      byPlan: "Podľa plánu alebo produktu",
      byCurrency: "Podľa meny",
      byProcessor: "Spracovateľ",
      recent: "Nedávne platby",
      recentHint:
        "Kliknutím na platbu ju zobrazíte medzi transakciami spracovateľa platieb.",
      drillHint: "Kliknutím na riadok nastavíte filter prehľadu.",
      plan: "Plán alebo produkt",
      currency: "Mena",
      processor: "Spracovateľ platieb",
      payment: "Platba",
    },
    column: {
      revenueUsd: "Tržby",
      amount: "Pôvodná suma",
      payments: "Platby",
      customers: "Zákazníci",
      failed: "Neúspešné",
      refundsUsd: "Vrátené platby",
      usd: "USD",
    },
    label: {
      creditPack: "Balík {{credits}} kreditov",
      creditPackLarge: "Balík 2 500 kreditov",
      pack: "Balík kreditov",
      newSubscription: "Nové predplatné, nezaznamenaný plán",
      renewal: "Obnova, nezaznamenaný plán",
      rate: "1 {{currency}} = {{rate}} USD",
    },
    fxNote:
      "Sumy Whop sa prepočítavajú uloženým kurzom ECB k dátumu pohybu. Pri každej mene je uvedený vážený priemer za vybrané obdobie.",
    subscriptionNote:
      "Na údaje o predplatnom sa vzťahujú iba filtre podľa spracovateľa platieb a plánu.",
    filter: {
      kind: "Druh",
      provider: "Spracovateľ platieb",
      currency: "Mena",
      plan: "Plán",
      internal: "Vrátane správcov",
    },
    empty: "V tomto období nie sú prijaté ani vrátené platby",
    includeInternal: "Zahrnúť správcov",
    answerZeroBoth:
      "V tomto období neboli prijaté žiadne platby (predchádzajúce obdobie bolo tiež {{prior}}).",
    answerZeroNoPrior: "V tomto období neboli prijaté žiadne platby.",
    answerZeroFromPrior:
      "V tomto období neboli prijaté žiadne platby, pokles z {{prior}} v predchádzajúcom období.",
    answerFromZero:
      "Vybrali sme {{current}} netto v tomto období (nárast z {{prior}} predtým).",
    answerUp:
      "Vybrali sme {{current}} netto, o {{change}} viac než {{prior}} v predchádzajúcom období.",
    answerDown:
      "Vybrali sme {{current}} netto, o {{change}} menej než {{prior}} v predchádzajúcom období.",
    answerSteady:
      "Vybrali sme {{current}} netto, bez zmeny oproti {{prior}} v predchádzajúcom období.",
    preset7d: "Posledných 7 dní",
    preset30d: "Posledných 30 dní",
    presetThisMonth: "Tento mesiac",
    preset90d: "90 dní",
    exportCsv: "Exportovať CSV",
    copyCsv: "Kopírovať CSV",
    copiedCsv: "CSV skopírované",
    copyFailed: "CSV sa nepodarilo skopírovať",
    widenTo90Days: "Rozšíriť na 90 dní",
    resetFilters: "Resetovať filtre",
    todayPaceLabel: "Dnes zatiaľ ({{day}} do {{time}} UTC)",
    todayPaceHeadline: "{{net}} netto z {{count}} platieb",
    todayPaceDetail:
      "Hrubý príjem {{gross}}, vrátené {{refunds}} (z toho preventívne {{protective}})",
    todayPaceOpen: "Zobraziť dnes",
    recurring: {
      refundCohort:
        "Vrátenie platby zákazníkovi pri {{count}} z {{base}} platieb",
      refundCohortRule: "Zobrazí sa od {{rate}} platieb z daného obdobia.",
      refundCohortRate:
        "Zákaznícke refundácie sa týkali {{rate}} platieb z tohto obdobia.",
      opening: "Aktívne na začiatku",
      new: "Nové platené predplatné",
      reactivated: "Opäť začali platiť",
      expansion: "Vyššia mesačná cena",
      contraction: "Nižšia mesačná cena",
      left: "Ostatné ukončené predplatné",
      paymentFailed: "Platba zlyhala",
      protective: "Preventívne vrátené platby a spory",
      moved: "Zmena poskytovateľa platieb",
      closing: "Aktívne na konci",
      scheduled: "Už zrušené",
      transferIn: "Presun do tohto výberu",
      transferOut: "Presun mimo tohto výberu",
      staying: "Bez naplánovaného ukončenia",
      endsBy: "Posledné sa skončí do {{date}}",
      basis:
        "Mesačné príjmy z predplatného v približných USD. Vychádzajú zo zaplatenej ceny po zľavách a pred poplatkami. Ročné platby sa rozpočítajú na dvanásť mesiacov. Samostatne evidované dane a balíky kreditov sa nezapočítavajú.",
      customerNoReason: "Zákazník zrušil bez uvedenia dôvodu",
      refunded: "Platba vrátená",
      expired: "Zaplatené obdobie vypršalo",
      details: "Predplatné v tomto riadku · {{count}}",
      churnObserved:
        "Odišli za posledných 30 dní: {{rate}} ({{count}} z {{base}})",
      churnScheduled:
        "Odišli alebo už zrušili: {{rate}} ({{count}} z {{base}})",
      smallSample: "Málo zákazníkov",
      cohorts: "Stále platia po 30 dňoch podľa týždňa začiatku",
      cohortPending: "Zatiaľ nevieme (začalo {{base}})",
      cohortRetained: "Zostalo {{count}} z {{base}}",
      renewals: "Najbližšie prvé obnovenia",
      renewalCounts:
        "Najbližších {{days}} dní: {{count}} plánovaných, {{scheduled}} už zrušených",
      sampleSizes: "Počet ľudí za každým bodom",
      sample: "{{rate}} · {{base}} ľudí",
    },
    whyMrrTitle: "Prečo sa zmenili mesačné príjmy z predplatného",
    whyMrrSubtitle: "Nové, ukončené a stále aktívne platené predplatné",
    mrrOpening: "Počiatočný MRR",
    mrrNew: "Nové predplatné ({{count}})",
    mrrExpansion: "Rozšírenie ({{count}})",
    mrrContraction: "Zníženie ({{count}})",
    mrrChurned: "Zrušené ({{count}})",
    mrrClosing: "Konečný MRR",
    mrrNoMovement: "Žiadny pohyb MRR predplatného v tomto období.",
    cancellationsTitle: "Prečo sa predplatné skončilo",
    cancellationsEmpty: "Žiadne zrušenia predplatného v tomto období.",
    cancellationCount: "{{count}} zrušených",
    cancellationUnspecified: "Bez uvedeného dôvodu",
    needsYouTitle: "Vyžaduje pozornosť",
    needsYouSubtitle: "{{count}} položiek na kontrolu",
    needsYouEmptyTitle: "V tomto období nič nevyžaduje pozornosť",
    needsYouEmptyDetail:
      "Skontrolované spory, neúspešné obnovenia v ochrannej lehote, vrátenia nad 5% a zrušenia.",
    attentionDisputesTitle: "{{count}} otvorených sporov",
    attentionDisputesDetail:
      "Spory otvorené v tomto období vyžadujú kontrolu podkladov.",
    attentionDisputesRule: "Pravidlo: Akýkoľvek spor otvorený v období",
    attentionDisputesAction: "Otvoriť platby",
    attentionFailedTitle: "{{failed}} neúspešných platieb",
    attentionFailedWithGraceTitle:
      "{{failed}} neúspešných platieb, {{grace}} v ochrannej lehote",
    attentionFailedDetail:
      "Neúspešné platby alebo obnovenia v ochrannej lehote môžu stratiť prístup.",
    attentionFailedRule:
      "Pravidlo: Neúspešné platby alebo obnovenia v ochrannej lehote",
    attentionFailedAction: "Skontrolovať neúspešné",
    attentionRefundsTitle: "Vrátenia dosiahli {{amount}}",
    attentionRefundsDetail:
      "Miera vrátení je {{rate}} z hrubých príjmov v období.",
    attentionRefundsRule: "Pravidlo: Miera vrátení aspoň 5% z brutto",
    attentionRefundsAction: "Zobraziť vrátenia",
    attentionChurnTitle: "Ukončených {{count}} predplatných",
    attentionChurnDetail: "Skontrolujte ukončené predplatné a dôvody zrušenia.",
    attentionChurnRule: "Pravidlo: Predplatné ukončené v období",
    attentionChurnAction: "Zobraziť zrušené",
    planAll: "Všetky plány",
    customDates: "Vlastné dátumy",
  },
  enums: {
    kind: {
      all: "Všetky",
      pack: "Balíky",
      newSubscription: "Prvé platby",
      renewal: "Obnovenia",
    },
    paymentProvider: {
      stripe: "Stripe",
      nowpayments: "NOWPayments",
      whop: "Whop",
    },
    paymentStatus: {
      pending: "Čaká na spracovanie",
      processing: "Spracúva sa",
      succeeded: "Úspešná",
      failed: "Neúspešné",
      canceled: "Zrušená",
      refunded: "Vrátená",
      expired: "Vypršané",
    },
    plan: {
      subscription: "Starter",
      plus: "Plus",
      pro: "Pro",
      ultra: "Ultra",
    },
  },
};
