import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "Dlhodobý majetok",
    taxPlan: "Daňové odpisy",
  },
  method: {
    STRAIGHT_LINE: "Rovnomerné odpisy",
    ACCELERATED: "Zrýchlené odpisy (§ 28 ZDP)",
  },
  group: {
    GROUP_0: "Odpisová skupina 0 (2 roky)",
    GROUP_1: "Odpisová skupina 1 (4 roky)",
    GROUP_2: "Odpisová skupina 2 (6 rokov)",
    GROUP_3: "Odpisová skupina 3 (8 rokov)",
    GROUP_4: "Odpisová skupina 4 (12 rokov)",
    GROUP_5: "Odpisová skupina 5 (20 rokov)",
    GROUP_6: "Odpisová skupina 6 (40 rokov)",
    CUSTOM: "Vlastná doba odpisovania",
  },
  country: {
    SK: "Slovensko (Zákon 595/2003 Z. z.)",
    DE: "Nemecko (EStG / AfA)",
    AT: "Rakúsko (EStG)",
    XX: "Všeobecné rovnomerné",
  },
  bookSource: {
    POSTED: "Zaúčtované účtovné odpisy",
    BOOK_PLAN: "Účtovný odpisový plán",
    NONE: "Bez účtovných odpisov",
  },
  adjustment: {
    ADD_BACK: "Pripísanie k základu dane",
    DEDUCTION: "Odpočítanie od základu dane",
    NEUTRAL: "Bez rozdielu",
  },
  status: {
    DRAFT_NEEDS_ACCOUNTANT_REVIEW: "Návrh - vyžaduje schválenie účtovníkom",
    ACTIVE: "Aktívny",
    INTERRUPTED: "Prerušený",
    UNCONFIGURED: "Nenastavený",
  },
  fields: {
    companyId: "Spoločnosť",
    assetId: "Dlhodobý majetok",
    fiscalYear: "Zdaňovacie obdobie",
    countryProfile: "Daňový profil krajiny",
    taxGroup: "Daňová odpisová skupina",
    usefulLifeYears: "Doba odpisovania (roky)",
    taxMethod: "Metóda daňového odpisovania",
    taxCostBasisCents: "Vstupná cena (centy)",
    taxStartYear: "Rok začiatku odpisovania",
    taxStartMonth: "Mesiac zaradenia (1–12)",
    interruptedYears: "Prerušené roky odpisovania",
    notes: "Poznámky",
    verificationStatus: "Stav overenia",
    disclaimer: "Zákonné upozornenie",
    reconciliationSummary: "Súhrn porovnania",
    assets: "Majetok",
    schedule: "Daňový odpisový plán",
    taxCostBasis: "Vstupná cena",
  },
  placeholders: {
    interruptedYears: "Roky oddelené čiarkou (napr. 2027, 2028)",
    notes: "Dôkaz zaradenia do odpisovej skupiny alebo poznámka účtovníka",
  },
  list: {
    title: "Daňové odpisy a porovnanie účtovných vs. daňových odpisov",
    titleShort: "Daňové odpisy",
    description:
      "Daňové odpisové plány podľa krajiny, prerušenie odpisovania a ročná úprava základu dane.",
    success: "Daňové odpisové plány načítané",
    back: "Späť",
    configureAction: "Nastaviť daňový profil",
    lifecycleAction: "Účtovanie životného cyklu",
    disclaimerTitle: "Vyžaduje sa schválenie účtovníkom",
    reconciliationTitle: "Ročné porovnanie účtovných a daňových odpisov",
    scheduleTitle: "Ročný daňový odpisový plán",
    selectAssetPrompt:
      "Vyberte riadok majetku na zobrazenie ročného daňového odpisového plánu.",
    emptyTitle: "V spoločnosti nie je evidovaný dlhodobý majetok",
    emptyDescription:
      "Najprv zaevidujte dlhodobý majetok a následne nastavte jeho daňové profily.",
    noProfileYet: "Pre tento majetok zatiaľ nie je nastavený daňový profil.",
    metrics: {
      totalBook: "Ročné účtovné odpisy",
      totalTax: "Ročné daňové odpisy",
      netDelta: "Rozdiel účtovné − daňové",
      configured: "Majetok s daňovým plánom",
      allAssets: "Majetok spolu: {{count}}",
    },
    columns: {
      asset: "Majetok",
      profile: "Skupina a metóda",
      bookCharge: "Účtovný odpis",
      taxCharge: "Daňový odpis",
      delta: "Rozdiel Ú − D",
      adjustment: "Dopad na základ dane",
      actions: "Akcie",
    },
    scheduleColumns: {
      year: "Rok",
      activeYear: "Aktívny rok",
      openingValue: "Počiatočná ZC",
      improvement: "Techn. zhodnotenie",
      taxCharge: "Daňový odpis",
      accumulated: "Oprávky spolu",
      closingValue: "Konečná ZC",
      status: "Stav",
    },
  },
  configure: {
    title: "Nastaviť daňový odpisový profil majetku",
    titleShort: "Daňový profil",
    description:
      "Nastavte zákonnú odpisovú skupinu, metódu, vstupnú cenu, zaradenie a prípadné prerušenie odpisovania.",
    success: "Daňový profil uložený",
    submitAction: "Uložiť daňový profil",
    viewListAction: "Zobraziť porovnanie",
    previewTitle: "Deterministický náhľad plánu",
    savedTitle: "Uložený daňový profil",
    interruptedYearsHelp:
      "Roky prerušenia oddelené čiarkou (prvý rok zaradenia nemožno prerušiť).",
  },
  errors: {
    validation: {
      title: "Neplatný daňový profil",
      description:
        "Skontrolujte profil krajiny, odpisovú skupinu, metódu, začiatok a prerušené roky.",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Prihláste sa na zobrazenie alebo úpravu daňových odpisov.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description:
        "Na nastavenie daňových profilov majetku potrebujete rolu účtovníka.",
    },
    notFound: {
      title: "Majetok sa nenašiel",
      description: "Vybraný dlhodobý majetok v tejto spoločnosti neexistuje.",
    },
    conflict: {
      title: "Konflikt nastavenia",
      description:
        "Daňový profil nebolo možné aktualizovať z dôvodu konfliktu.",
    },
    server: {
      title: "Chyba daňového plánu",
      description: "Nepodarilo sa vypočítať alebo uložiť daňový odpisový plán.",
    },
    network: {
      title: "Chyba siete",
      description: "Nepodarilo sa spojiť so serverom. Skúste to znova.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Nastala neočakávaná chyba.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Máte neuložené zmeny v daňovom profile.",
    },
    invalidCostBasis: "Zadajte sumu vyššiu ako 0.",
    invalidStartYear: "Rok začiatku odpisovania musí byť medzi 1900 a 2999.",
    invalidStartMonth: "Mesiac zaradenia musí byť medzi 1 a 12.",
    invalidUsefulLife:
      "Doba odpisovania musí byť celé číslo od 1 do 100 rokov.",
    statutoryLifeMismatch:
      "Doba odpisovania musí zodpovedať zákonnej slovenskej odpisovej skupine.",
    acceleratedNotEligible:
      "Zrýchlené daňové odpisovanie je povolené len pre slovenské odpisové skupiny 2 a 3 (zákon 595/2003 § 28).",
    interruptionYearOneForbidden:
      "Daňové odpisovanie nemožno prerušiť v prvom roku zaradenia majetku do užívania.",
    interruptionBeforeStart:
      "Prerušené roky nesmú predchádzať roku začiatku daňového odpisovania.",
    invalidInterruptedYear: "Prerušené roky musia byť platné kalendárne roky.",
  },
};
