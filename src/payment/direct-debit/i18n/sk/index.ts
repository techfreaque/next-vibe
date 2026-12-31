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
      submitted: "Čaká sa na peniaze",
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
    addMandate: "Pridať mandát",
    notAvailableTitle: "Inkaso nie je dostupné",
    setupTitle: "Chýba nastavenie",
    setupMessage:
      "Banka prijme inkasný súbor len s vaším identifikátorom veriteľa a bankovým účtom.",
    rules:
      "Zákazníka upozornite {{notice}} dní vopred. Predstih pre banku v pracovných dňoch: {{lead}}. Mandát prepadne po {{months}} mesiacoch bez použitia.",
    markReturned: "Označiť ako vrátené",
    enterCreditorId: "Zadať identifikátor veriteľa",
    enterIban: "Pridať bankový účet",
    empty: "Zatiaľ žiadne inkasné súbory",
    emptyHint:
      "Zákazník podpíše mandát a vy ho sem zadáte. Potom jeden súbor stiahne všetky jeho splatné faktúry.",
    readyFor: "Na inkaso {{date}}",
    nothingReady: "Momentálne nič",
    setupOthers:
      "Chýba identifikátor veriteľa alebo bankový účet. Zadať ich môže vlastník alebo správca firmy.",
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
    loaded: "Mandát načítaný",
    recordDescription:
      "Jeden mandát s bankovými údajmi, stavom a všetkým, čo sa naň inkasovalo.",
    change: "Zmeniť",
    changeTitle: "Zmeniť mandát",
    signAgain: "Pridať nový mandát",
    lapsedTitle: "Tento mandát prepadol",
    lapsedHint:
      "Príliš dlho sa naň nič neinkasovalo. Požiadajte zákazníka o podpis nového.",
    revokedOn: "Zrušený {{date}}",
    nothingCollected: "Zatiaľ sa nič neinkasovalo",
    nothingCollectedHint:
      "Splatné faktúry zákazníka pôjdu do ďalšieho inkasného súboru.",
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
    download: "Stiahnuť súbor",
    copy: "Kopírovať XML",
    copied: "Skopírované",
    copyFailed: "Kopírovanie zlyhalo",
    created: "Inkaso {{number}} vytvorené",
    previewTitle: "Náhľad: súbor ešte nevznikol",
    summary: "Faktúry: {{count}} · {{total}}",
    errors: {
      tooEarly:
        "Banka potrebuje súbor skôr. Najskorší možný dátum inkasa je {{date}}.",
      noCreditorId: "Najprv zadajte identifikátor veriteľa SEPA.",
      noCompanyIban:
        "IBAN alebo BIC firmy v nastaveniach platieb chýba alebo je nesprávny.",
      nothingToCollect: "Dňa {{date}} nie je čo inkasovať.",
      notFound: "Tento inkasný súbor neexistuje.",
    },
    create: "Vytvoriť inkasný súbor",
    uploadHint:
      "Stiahnite ho a nahrajte do internetbankingu. Dovtedy sa žiadne peniaze nepohnú.",
    nothing: "V tento deň sa nedá inkasovať žiadna faktúra",
    nothingHint:
      "Zákazník potrebuje aktívny mandát a faktúra musí byť splatná do dňa inkasa.",
    leftOut: "Vynechané: {{count}}",
    intro:
      "Vyberte deň a faktúry. Súbor ide do banky, ktorá stiahne peniaze z účtov zákazníkov.",
    loaded: "Inkasný súbor načítaný",
    recordDescription:
      "Jeden inkasný súbor s faktúrami. Stiahnite ho pre banku a zaznamenajte vrátené platby.",
    uploadTitle: "Tento súbor patrí vašej banke",
    moneyReceived: "Peniaze prišli",
  },
  returned: {
    title: "Vrátené inkaso",
    titleShort: "Vrátenie",
    description: "Banka vrátila inkaso. Vyberte dôvod z bankového výpisu.",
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
    question: "Čo uvádza banka?",
    endsMandate: "Tento dôvod mandát ukončí. Zákazník musí podpísať nový.",
    pickTitle: "Ktorá faktúra sa vrátila?",
    pickHint:
      "Otvorte inkasný súbor a pri faktúre kliknite na „Označiť ako vrátené“.",
    stillPaid:
      "Faktúra je stále vedená ako uhradená. Zrušte pri nej platbu, potom ju možno inkasovať znova.",
    reasons: {
      am04: "Na účte nie je dosť peňazí",
      md06: "Zákazník žiadal peniaze späť",
      ms02: "Zákazník inkaso odmietol",
      ac04: "Účet je zrušený",
      md01: "Bez platného mandátu",
      ac01: "Nesprávny IBAN",
      ac06: "Účet je zablokovaný",
      ac13: "Súkromný účet, pre B2B nepovolený",
      md07: "Majiteľ účtu zomrel",
      ms03: "Banka dôvod neuvádza",
      sl01: "Banka zákazníka blokuje vaše inkasá",
    },
  },
  fields: {
    companyId: "Firma",
    collectionDate: "Dátum inkasa",
    collectionDateHint:
      "Deň stiahnutia peňazí (RRRR-MM-DD). Prázdne znamená najskorší možný deň.",
    datePlaceholder: "2026-12-31",
    rules: "Pravidlá",
    creditorId: "Identifikátor veriteľa",
    creditorIdHint:
      "Kód krajiny, kontrolné číslice, obchodný kód a národný identifikátor.",
    creditorIdPlaceholder: "DE98ZZZ09999999999",
    creditorIban: "Inkasuje sa na",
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
    reasonCodeHint: "Štyri znaky z výpisu, ak je tam iný dôvod.",
    reasonCodePlaceholder: "AM04",
    status: "Stav",
    invoiceNumber: "Faktúra",
    dueDate: "Splatnosť",
    amount: "Suma",
    mandateRevoked: "Mandát zrušený",
    lastCollection: "Posledné inkaso",
    sequence: "Typ inkasa",
    createdAt: "Vytvorené dňa",
    currency: "Mena",
    returnedCount: "Vrátené",
    revokedOn: "Zrušené dňa",
    withReturns: "S vrátenými platbami",
    withReturnsHint: "Len súbory, z ktorých banka niečo vrátila.",
    collectionIdHint: "Inkasný súbor, v ktorom je faktúra.",
    invoicePaid: "Faktúra uhradená",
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
    noCountry:
      "Táto firma ešte nemá zadanú krajinu. Doplňte ju v údajoch firmy: inkaso funguje v každej krajine SEPA.",
  },
  mandates: {
    title: "Mandáty",
    description:
      "Zákazníci, ktorí vám dovolili inkasovať z účtu, a či ich súhlas ešte platí.",
    success: "Mandáty načítané",
    empty: "Zatiaľ žiadne mandáty",
    emptyHint:
      "Dajte zákazníkovi podpísať formulár mandátu a potom sem zadajte dátum a IBAN.",
  },
};
