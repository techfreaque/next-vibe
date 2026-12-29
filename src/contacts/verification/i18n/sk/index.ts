import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    compliance: "súlad",
    contacts: "kontakty",
    verification: "overenie",
  },
  enums: {
    checkKind: {
      vies: "IČ DPH v EÚ (VIES)",
      vatRegistration: "Status platiteľa DPH",
      bankAccount: "Zverejnený bankový účet",
      legalEntity: "Register právnických osôb",
      financialStatements: "Uložené účtovné závierky",
      taxDebtor: "Zoznam daňových dlžníkov",
      insolvency: "Insolvenčný register",
    },
    status: {
      verified: "Overené",
      notRegistered: "Neregistrovaný",
      warning: "Upozornenie",
      unavailable: "Overenie nedostupné",
      notConfigured: "Pre túto krajinu nedostupné",
      missingIdentifier: "Chýba identifikátor",
    },
    provider: {
      euVies: "EÚ VIES",
      czAdis: "CZ register platiteľov DPH (ADIS)",
      czAres: "CZ register subjektov (ARES)",
      czIsir: "CZ insolvenčný register (ISIR)",
      skRpo: "Register právnických osôb (RPO)",
      skRuz: "Register účtovných závierok (RÚZ)",
      skFsDebtors: "Zoznam daňových dlžníkov (Finančná správa)",
      none: "Bez zdroja",
    },
    notConfiguredReason: {
      country:
        "Pre túto krajinu zatiaľ nie je pripojený bezplatný verejný register.",
      keyRequired:
        "Register vyžaduje registrovaný prístupový kľúč, ktorý nie je nastavený.",
      noFreeSource:
        "Pre túto kontrolu nemá krajina bezplatný verejný register.",
    },
  },
  fields: {
    companyId: "Firma",
    partnerId: "Kontakt",
    checkKinds: "Kontroly",
    checkKind: "Kontrola",
    status: "Výsledok",
    provider: "Register",
    subject: "Overený identifikátor",
    checkedAt: "Overené",
    sourceDate: "Údaje registra k",
    partnerName: "Kontakt",
    country: "Krajina",
    results: "Výsledky",
    checked: "Vykonané kontroly",
    stored: "Uložené výsledky",
    vendorsOnly: "Len dodávatelia",
    olderThanDays: "Znova overiť výsledky staršie ako (dni)",
    limit: "Kontakty na jeden beh",
    partnersChecked: "Overené kontakty",
    partnersRemaining: "Ešte na overenie",
    onlyLatest: "Len posledný výsledok",
    stale: "Treba znova overiť",
    total: "Spolu",
    items: "Výsledky overenia",
    warnings: "Upozornenia",
    finding: "Zistenie",
  },
  placeholders: {
    olderThanDays: "30",
    limit: "20",
  },
  details: {
    registryName: "Názov v registri",
    registryAddress: "Adresa v registri",
    registeredSince: "Zapísaný od",
    terminatedOn: "Zaniknutý",
    legalForm: "Právna forma",
    nameMatches: "Názov sedí s kontaktom",
    unreliablePayer: "Nespoľahlivý platiteľ DPH",
    publishedIbans: "Zverejnené bankové účty",
    partnerIban: "Bankový účet v kontakte",
    debtAmount: "Evidovaný daňový nedoplatok",
    lastStatementPeriodEnd: "Posledná závierka za obdobie do",
    lastStatementFiledOn: "Uložená",
    statementCount: "Uložené závierky",
    proceedings: "Insolvenčné konania",
    activeProceedings: "Otvorené konania",
    consultationNumber: "Číslo overenia VIES",
    errorCode: "Odpoveď registra",
    unreadableResponse:
      "Odpoveď registra sa nepodarilo spracovať. Overte kontakt znova.",
    attribution: "Zdroj a licencia",
    notConfiguredReason: "Prečo kontrola nebežala",
    yes: "Áno",
    no: "Nie",
    none: "Žiadne",
  },
  warnings: {
    unpublishedIban:
      "Bankový účet tohto kontaktu nie je v zverejnenom zozname. Ak naň zaplatíte, môžete ručiť za DPH dodávateľa.",
    unreliablePayer:
      "Daňový úrad vedie tohto dodávateľa ako nespoľahlivého platiteľa DPH.",
    terminated: "Podľa registra tento subjekt zanikol.",
    debtorListed: "Tento kontakt je v zverejnenom zozname daňových dlžníkov.",
    activeInsolvency: "Insolvenčný register ukazuje otvorené konanie.",
    noRecentStatement:
      "Za posledné dva roky nebola uložená žiadna účtovná závierka.",
    nameMismatch:
      "Názov v registri sa líši od názvu kontaktu. Overte, či ide o správnu firmu.",
  },
  check: {
    title: "Overiť kontakt vo verejných registroch",
    titleShort: "Overiť kontakt",
    description:
      "Overí odberateľa alebo dodávateľa v bezplatných verejných registroch jeho krajiny: IČ DPH v EÚ, status platiteľa DPH, zverejnené účty, register firiem, uložené závierky, daňoví dlžníci a insolvencia. Každý výsledok sa uloží s dátumom.",
    success: "Kontakt overený",
    action: "Spustiť kontroly",
    empty: "Zatiaľ neprebehla žiadna kontrola.",
  },
  list: {
    title: "Overenie kontaktov v registroch",
    titleShort: "Výsledky overenia",
    description:
      "Posledné výsledky z verejných registrov pre vašich odberateľov a dodávateľov, upozornenia navrchu.",
    success: "Výsledky načítané",
    empty: "Zatiaľ nie je overený žiadny kontakt",
    emptyHint:
      "Overte odberateľa alebo dodávateľa vo verejných registroch jeho krajiny.",
    recheckAction: "Znova overiť dodávateľov",
    verifyAction: "Overiť kontakt",
  },
  record: {
    title: "Kontakt v registroch",
    description: "Posledná odpoveď každého verejného registra.",
    openContact: "Otvoriť kontakt",
    checkAgain: "Overiť znova",
  },
  recheck: {
    title: "Znova overiť dodávateľov vo verejných registroch",
    titleShort: "Znova overiť dodávateľov",
    description:
      "Znova spustí kontroly pre kontakty, ktorých posledný výsledok chýba alebo je starší ako limit. Ideálne pred každým platobným príkazom.",
    success: "Opätovné overenie hotové",
    action: "Overiť teraz",
  },
  errors: {
    validation: {
      title: "Neplatný vstup",
      description: "Skontrolujte polia a skúste to znova.",
    },
    unauthorized: {
      title: "Nie ste prihlásený",
      description: "Prihláste sa, aby ste mohli overovať kontakty.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Nemáte oprávnenie na kontakty tejto firmy.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Kontakt sa nenašiel.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Údaje sa medzitým zmenili. Obnovte stránku a skúste to znova.",
    },
    network: {
      title: "Chyba siete",
      description: "Server je nedostupný. Skúste to znova.",
    },
    server: {
      title: "Chyba servera",
      description: "Overenie neočakávane zlyhalo.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Nastala neočakávaná chyba.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Pred odchodom zmeny uložte alebo zahoďte.",
    },
    partnerNotFound: "Kontakt sa v tejto firme nenašiel.",
  },
};
