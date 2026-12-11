import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "platba",
    bill: "dodávateľská faktúra",
  },
  billId: {
    label: "Faktúra",
    description: "Faktúra, ktorú uhradíte z preddavku u dodávateľa",
  },
  amount: {
    label: "Suma na zúčtovanie",
    description:
      "Nechajte prázdne a zúčtuje sa toľko, koľko dovolí faktúra aj preddavok.",
    placeholder: "0,00",
  },
  appliedAt: {
    label: "Dátum",
    description: "Dátum zaúčtovania",
  },
  response: {
    currency: "Mena",
    openAmount: "Zostáva uhradiť",
    availableAdvance: "Zostatok preddavku u dodávateľa",
    hasSupplier: "Dodávateľ priradený",
    appliedAmount: "Zúčtované",
  },
  get: {
    title: "Preddavok dodávateľovi",
    titleShort: "Preddavok",
    description:
      "Neuhradená suma faktúry a preddavok, ktorý od vás dodávateľ ešte má.",
    success: {
      title: "Preddavok načítaný",
      description: "Preddavok dodávateľovi načítaný",
    },
  },
  post: {
    title: "Zúčtovať preddavok dodávateľovi",
    titleShort: "Zúčtovať preddavok",
    description:
      "Uhraďte túto faktúru z peňazí, ktoré ste dodávateľovi zaplatili vopred alebo preplatili pri skoršej faktúre.",
    success: {
      title: "Preddavok zúčtovaný",
      description: "Faktúra bola uhradená z preddavku u dodávateľa",
    },
  },
  errors: {
    requestKeyConflict: "Tento kľúč už patrí inej požiadavke.",
    validation: {
      title: "Skontrolujte údaje",
      description: "Niektoré polia sú neplatné",
    },
    network: {
      title: "Chyba siete",
      description: "Skontrolujte pripojenie",
    },
    unauthorized: {
      title: "Nie ste prihlásený",
      description: "Prihláste sa a spravujte faktúry",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Na úhradu faktúr potrebujete rolu účtovníka",
    },
    notFound: {
      title: "Faktúra sa nenašla",
      description: "Táto faktúra neexistuje",
    },
    server: {
      title: "Chyba servera",
      description: "Preddavok sa nepodarilo zúčtovať",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Nastala neočakávaná chyba",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Máte neuložené zmeny",
    },
    conflict: {
      title: "Faktúru nemožno uhradiť",
      description:
        "Preddavok sa dá zúčtovať len so schválenou faktúrou s otvorenou sumou",
    },
    amountPrecision:
      "Zadajte kladnú sumu s najviac dvoma desatinnými miestami.",
    notOpen:
      "Preddavok sa dá zúčtovať len so schválenou faktúrou s otvorenou sumou.",
    noSupplier: "Faktúra neuvádza dodávateľa. Najprv ho doplňte.",
    noAdvance: "Tento dodávateľ od vás nemá v tejto mene žiadny preddavok.",
    moreThanOpen: "Suma prevyšuje otvorenú sumu faktúry.",
    moreThanAdvance: "Suma prevyšuje preddavok, ktorý dodávateľ ešte má.",
    advanceAccount:
      "Firma nemá aktívny účet poskytnutých preddavkov. Pridajte účet typu Poskytnuté preddavky dodávateľom.",
    approvalPosting:
      "Faktúra potrebuje zaúčtovaný záväzok, než zúčtujete preddavok.",
    posting: "Skontrolujte dátum, otvorené účtovné obdobie a účty.",
  },
  widget: {
    loading: "Načítava sa faktúra…",
    back: "Späť",
    details: "Zúčtovať preddavok",
    submit: "Zúčtovať preddavok",
    applied: "Zúčtované {{amount}}. Zostáva {{open}}.",
    settled: "Faktúra uhradená z preddavku.",
    open: "Otvorené: {{amount}}",
    available: "Zostatok preddavku: {{amount}}",
    noAdvanceTitle: "Žiadny preddavok na zúčtovanie",
    noAdvanceMessage:
      "Ak dodávateľovi zaplatíte viac než faktúru, zaznamenajte platbu s voľbou ponechať prebytok ako preddavok.",
    apply: "Zúčtovať preddavok",
    viewBill: "Zobraziť faktúru",
    retry: "Skúsiť znova",
  },
  enums: {
    billStatus: {
      DRAFT: "Koncept",
      RECEIVED: "Prijatá",
      APPROVED: "Schválená",
      PAID: "Uhradená",
      DISPUTED: "Sporná",
      VOIDED: "Stornovaná",
    },
  },
  requestKey: {
    label: "Kľúč požiadavky",
    description:
      "Rovnakým kľúčom požiadavku zopakujete bez dvojitého zaúčtovania. Na ďalšiu použite nový kľúč.",
  },
};
