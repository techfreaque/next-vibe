import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    scheme: {
      core: "CORE (spotrebitelia aj firmy)",
      b2b: "B2B (len firmy)",
    },
    mandateStatus: {
      active: "Aktívny",
      revoked: "Zrušený",
      expired: "Prepadnutý",
    },
    sequence: {
      first: "Prvé inkaso",
      recurring: "Opakované",
    },
    itemStatus: {
      submitted: "Odoslané do banky",
      returned: "Vrátené",
    },
    mandateAction: {
      save: "Uložiť mandát",
      revoke: "Zrušiť mandát",
    },
    skip: {
      noMandate: "Bez aktívneho mandátu",
      mandateExpired: "Mandát prepadol: 36 mesiacov nepoužitý",
      notEur: "Nie je v eurách",
      preNotification:
        "Faktúra je príliš nová: zákazníka treba vopred upozorniť",
      alreadySubmitted: "Už je v inkase",
      nothingOpen: "Nič nie je otvorené",
    },
  },
  tags: {
    directDebit: "inkaso",
    sepa: "SEPA",
  },
  overview: {
    title: "SEPA inkaso",
    titleShort: "Inkaso",
    description:
      "Inkasujte otvorené faktúry od zákazníkov, ktorí podpísali mandát SEPA inkaso. Tu vytvoríte inkasný súbor a nahráte ho do banky. Platba sa zaúčtuje po spárovaní riadku z výpisu.",
    success: "Inkaso načítané",
    show: "Zobraziť",
    createCollection: "Vytvoriť inkasný súbor",
    addMandate: "Pridať mandát",
    settings: "Identifikátor veriteľa",
    notAvailableTitle: "Inkaso nie je dostupné",
    setupTitle: "Chýba nastavenie",
    setupMessage:
      "Pred vytvorením inkasného súboru zadajte identifikátor veriteľa SEPA a bankový účet firmy (IBAN v nastaveniach platieb).",
    rules:
      "Zákazníka upozorniť {{notice}} dní vopred, súbor do banky {{lead}} pracovný deň vopred, mandát prepadne po {{months}} mesiacoch bez použitia.",
    change: "Zmeniť",
    revoke: "Zrušiť",
    markReturned: "Označiť ako vrátené",
    nextTitle: "Faktúry na inkaso {{date}}: {{count}}, {{total}}",
    noMandates: "Zatiaľ žiadne mandáty",
    openFile: "Otvoriť súbor",
    enterCreditorId: "Zadať ID veriteľa",
    enterIban: "Pridať bankový účet",
  },
  mandate: {
    title: "Mandát SEPA inkaso",
    titleShort: "Mandát",
    description:
      "Podpísaný súhlas zákazníka s inkasom z jeho účtu. Podpísaný formulár si odložte: banka si ho môže vyžiadať.",
    success: "Mandát uložený",
    submit: "Uložiť mandát",
    revokeTitle: "Zrušiť mandát",
    revokeDescription:
      "Na tento mandát sa už nebude inkasovať. Otvorené faktúry zostanú otvorené.",
    revokeSubmit: "Zrušiť",
    errors: {
      notFound: "Tento mandát neexistuje.",
      pickMandate: "Vyberte mandát, ktorý chcete zrušiť.",
      notActive: "Tento mandát už nie je aktívny.",
      pickCustomer: "Vyberte zákazníka, ktorý mandát podpísal.",
      customerNotFound: "Tento zákazník vo firme neexistuje.",
      badIban:
        "IBAN chýba alebo je nesprávny. Zadajte ho tu alebo v kontakte zákazníka.",
      badBic: "BIC nie je platný. Ak ho nepoznáte, nechajte pole prázdne.",
      signedInFuture: "Dátum podpisu nemôže byť v budúcnosti.",
      referenceTaken:
        "Referencia mandátu {{reference}} sa už používa. Každý mandát potrebuje vlastnú.",
      alreadyActive:
        "Tento zákazník už má aktívny mandát v tejto schéme. Zmeňte ho alebo ho zrušte.",
    },
    more: "Referencia, majiteľ účtu a poznámka",
  },
  settings: {
    title: "Identifikátor veriteľa SEPA",
    titleShort: "Identifikátor veriteľa",
    description:
      "Váš identifikátor veriteľa od národnej banky alebo príslušného úradu. Je v každom inkasnom súbore.",
    success: "Uložené",
    submit: "Uložiť",
    ibanFrom: "Inkaso ide na {{iban}} z nastavení platieb.",
    noIban:
      "Firma zatiaľ nemá IBAN. Pridajte ho v nastaveniach platieb, potom môžete vytvárať inkasné súbory.",
    errors: {
      badCreditorId:
        "Tento identifikátor veriteľa nie je platný. Začína kódom krajiny a dvoma kontrolnými číslicami, napríklad DE98ZZZ09999999999.",
    },
  },
  collection: {
    title: "Inkasný súbor",
    titleShort: "Inkaso",
    description:
      "Zoberie všetky otvorené faktúry zákazníkov s aktívnym mandátom, splatné do dátumu inkasa. Najprv skontrolujte náhľad, potom ho vypnite a vytvorte súbor.",
    success: "Hotovo",
    submit: "Vypočítať",
    download: "Stiahnuť {{fileName}}",
    copy: "Kopírovať XML",
    copied: "Skopírované",
    copyFailed: "Kopírovanie zlyhalo",
    created: "Inkaso {{number}} vytvorené",
    previewTitle: "Náhľad: súbor ešte nevznikol",
    summary: "Faktúry: {{count}}, {{total}}",
    errors: {
      tooEarly:
        "Banka potrebuje súbor skôr. Najskorší možný dátum inkasa je {{date}}.",
      noCreditorId: "Najprv zadajte identifikátor veriteľa SEPA.",
      noCompanyIban:
        "IBAN alebo BIC firmy v nastaveniach platieb chýba alebo je nesprávny.",
      nothingToCollect: "Dňa {{date}} nie je čo inkasovať.",
      notFound: "Tento súbor inkasa vo firme neexistuje.",
    },
    create: "Vytvoriť súbor inkasa",
    uploadHint:
      "Faktúry: {{count}}, {{total}}. Stiahnite súbor a nahrajte ho do internetbankingu.",
    nothing: "V tento deň nemožno inkasovať žiadnu faktúru",
    nothingHint:
      "Zákazník potrebuje aktívny mandát a faktúra musí byť splatná do dňa inkasa.",
    leftOut: "Vynechané: {{count}}",
    intro:
      "Vyberte deň a faktúry. Súbor ide do banky, ktorá stiahne peniaze z účtov zákazníkov.",
  },
  returned: {
    title: "Vrátené inkaso",
    titleShort: "Vrátenie",
    description:
      "Banka vrátila inkaso. Zadajte kód dôvodu z bankového výpisu: faktúra bude znova otvorená a zrušený účet alebo chýbajúci mandát mandát ukončí.",
    success: "Vrátenie zaznamenané",
    submit: "Zaznamenať vrátenie",
    done: "Vrátenie pre {{invoice}} zaznamenané",
    mandateRevoked:
      "Mandát bol zrušený: požiadajte zákazníka o nové bankové údaje.",
    invoiceOpenAgain: "Faktúra môže ísť do ďalšieho inkasa.",
    revokeReason: "Vrátené bankou ({{code}})",
    errors: {
      notFound: "Tento riadok inkasa neexistuje.",
      alreadyReturned: "Toto inkaso je už označené ako vrátené.",
    },
  },
  fields: {
    companyId: "Firma",
    collectionDate: "Dátum inkasa",
    collectionDateHint:
      "Deň stiahnutia peňazí (RRRR-MM-DD). Prázdne znamená najskorší možný deň.",
    datePlaceholder: "2026-12-31",
    profile: "Pravidlá",
    rules: "Pravidlá",
    creditorId: "Identifikátor veriteľa",
    creditorIdHint:
      "Kód krajiny, kontrolné číslice, obchodný kód a národný identifikátor.",
    creditorIdPlaceholder: "DE98ZZZ09999999999",
    creditorIban: "Inkasuje sa na",
    mandates: "Mandáty",
    candidates: "Faktúry k tomuto dátumu",
    collections: "Inkasné súbory",
    items: "Inkasované faktúry",
    action: "Akcia",
    mandateId: "Mandát",
    mandateIdHint: "Prázdne vytvorí nový mandát.",
    partnerId: "Zákazník",
    partnerIdHint: "Kontakt, ktorý mandát podpísal.",
    scheme: "Schéma",
    schemeHint:
      "CORE funguje pre všetkých. B2B len pre firmy, bez nároku na vrátenie.",
    reference: "Referencia mandátu",
    referenceHint: "Je na podpísanom formulári. Prázdne vytvorí novú.",
    signedOn: "Podpísané dňa",
    signedOnHint:
      "Dátum na podpísanom formulári (RRRR-MM-DD). Prázdne znamená dnes.",
    iban: "IBAN",
    ibanHint: "Prázdne vezme IBAN z kontaktu zákazníka.",
    bic: "BIC",
    debtorName: "Majiteľ účtu",
    debtorNameHint: "Prázdne vezme meno zákazníka.",
    revokeReason: "Dôvod",
    note: "Poznámka",
    mandate: "Mandát",
    excludeInvoices: "Vynechať",
    excludeInvoicesHint: "Čísla faktúr na vynechanie, oddelené čiarkami.",
    preview: "Len náhľad",
    previewHint: "Ukáže faktúry bez vytvorenia súboru.",
    collectionNumber: "Inkaso",
    total: "Spolu",
    itemCount: "Faktúry",
    included: "V súbore",
    skipped: "Vynechané",
    fileName: "Súbor",
    sha256: "SHA-256",
    content: "XML",
    itemId: "Riadok inkasa",
    itemIdHint: "Inkasovaná faktúra, ktorú banka vrátila.",
    reasonCode: "Kód dôvodu",
    reasonCodeHint:
      "Štyri znaky z bankového výpisu, napríklad AM04 (nedostatok prostriedkov) alebo MD01 (bez mandátu).",
    reasonCodePlaceholder: "AM04",
    status: "Stav",
    invoiceNumber: "Faktúra",
    invoiceDate: "Dátum faktúry",
    dueDate: "Splatnosť",
    amount: "Suma",
    mandateRevoked: "Mandát zrušený",
    lastCollection: "Posledné inkaso",
    sequence: "Typ inkasa",
    existingCollectionId: "Skoršie inkaso",
    existingCollectionIdHint:
      "Vráti uložený súbor tohto inkasa namiesto vytvorenia nového.",
  },
  errors: {
    validation: {
      title: "Skontrolujte údaje",
      description: "Niektoré polia chýbajú alebo sú neplatné.",
    },
    network: {
      title: "Chyba siete",
      description: "Server je nedostupný. Skúste to znova.",
    },
    unauthorized: {
      title: "Treba sa prihlásiť",
      description: "Pokračujte po prihlásení.",
    },
    forbidden: {
      title: "Bez prístupu",
      description:
        "Na inkaso potrebujete v tejto firme rolu účtovníka, administrátora alebo vlastníka.",
    },
    notFound: {
      title: "Nenašlo sa",
      description: "Táto firma neexistuje.",
    },
    server: {
      title: "Niečo sa pokazilo",
      description: "Nič sa neuložilo. Skúste to znova.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Stalo sa niečo neočakávané. Skúste to znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Máte zmeny, ktoré ešte nie sú uložené.",
    },
    conflict: {
      title: "Teraz to nejde",
      description:
        "Záznam sa zmenil. Načítajte stránku znova a skúste to ešte raz.",
    },
    notAvailable:
      "SEPA inkaso nie je dostupné pre firmy z krajiny {{country}}. Vyžaduje firmu v krajine SEPA a faktúry v eurách.",
  },
};
