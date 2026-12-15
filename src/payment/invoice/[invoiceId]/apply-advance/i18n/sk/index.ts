import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "platba", invoice: "faktúra" },
  invoiceId: {
    label: "Faktúra",
    description: "Faktúra, ktorá sa uhradí z preddavku odberateľa",
  },
  amount: {
    label: "Suma na započítanie",
    description:
      "Nechajte prázdne a započíta sa toľko, koľko dovolí faktúra aj preddavok.",
    placeholder: "0,00",
  },
  appliedAt: { label: "Dátum", description: "Dátum zaúčtovania zápočtu" },
  response: {
    currency: "Mena",
    openAmount: "Zostáva uhradiť",
    availableAdvance: "Zostávajúci preddavok odberateľa",
    hasCustomer: "Odberateľ priradený",
    appliedAmount: "Započítané",
  },
  get: {
    title: "Preddavok odberateľa",
    titleShort: "Preddavok",
    description:
      "Otvorená suma tejto faktúry a preddavok, ktorý má odberateľ ešte k dispozícii.",
    success: {
      title: "Preddavok načítaný",
      description: "Preddavok odberateľa načítaný",
    },
  },
  post: {
    title: "Započítať preddavok odberateľa",
    titleShort: "Započítať preddavok",
    description:
      "Uhraďte faktúru z peňazí, ktoré odberateľ zaplatil vopred alebo preplatil pri predchádzajúcej faktúre.",
    success: {
      title: "Preddavok započítaný",
      description: "Faktúra bola uhradená z preddavku odberateľa",
    },
  },
  errors: {
    requestKeyConflict: "Tento kľúč už patrí inej požiadavke.",
    validation: {
      title: "Skontrolujte údaje",
      description: "Niektoré polia sú neplatné",
    },
    network: { title: "Chyba siete", description: "Skontrolujte pripojenie" },
    unauthorized: {
      title: "Nie ste prihlásený",
      description: "Prihláste sa na správu faktúr",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Na túto faktúru potrebujete oprávnenie",
    },
    notFound: {
      title: "Faktúra sa nenašla",
      description: "Táto faktúra neexistuje",
    },
    server: {
      title: "Chyba servera",
      description: "Preddavok sa nepodarilo započítať",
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
        "Preddavok sa dá započítať len s otvorenou faktúrou, ktorá má neuhradenú sumu",
    },
    amountPrecision:
      "Zadajte kladnú sumu s najviac dvomi desatinnými miestami.",
    ledgerRequired:
      "Preddavky fungujú len pri faktúrach, ktoré patria do účtovníctva firmy.",
    notOpen:
      "Preddavok sa dá započítať len s otvorenou faktúrou, ktorá má neuhradenú sumu.",
    noCustomer: "Faktúra neuvádza odberateľa. Najprv priraďte kontakt.",
    noAdvance: "Tento odberateľ už nemá v tejto mene žiadny preddavok.",
    moreThanOpen: "Suma presahuje otvorenú sumu faktúry.",
    moreThanAdvance: "Suma presahuje zostávajúci preddavok odberateľa.",
    advanceAccount:
      "Táto firma nemá aktívny účet prijatých preddavkov. Pridajte účet typu Prijaté preddavky.",
    issuancePosting:
      "Faktúra musí mať zaúčtovanú pohľadávku skôr, ako započítate preddavok.",
    posting: "Skontrolujte dátum, otvorené účtovné obdobie a účty.",
  },
  widget: {
    loading: "Načítava sa faktúra…",
    back: "Späť",
    details: "Započítať preddavok",
    submit: "Započítať preddavok",
    applied: "Započítané {{amount}}. Zostáva {{open}}.",
    settled: "Faktúra uhradená z preddavku.",
    open: "Otvorené: {{amount}}",
    available: "Zostávajúci preddavok: {{amount}}",
    noAdvanceTitle: "Žiadny preddavok na započítanie",
    noAdvanceMessage:
      "Keď odberateľ zaplatí viac, ako je faktúra, zaznamenajte úhradu s voľbou ponechať preplatok ako preddavok odberateľa.",
    apply: "Započítať preddavok",
    viewInvoice: "Otvoriť faktúru",
    retry: "Skúsiť znova",
  },
  enums: {
    invoiceStatus: {
      draft: "Koncept",
      open: "Otvorená",
      paid: "Uhradená",
      void: "Stornovaná",
      uncollectible: "Nevymožiteľná",
    },
  },
  requestKey: {
    label: "Kľúč požiadavky",
    description:
      "Rovnakým kľúčom požiadavku zopakujete bez dvojitého zaúčtovania. Na ďalšiu použite nový kľúč.",
  },
};
