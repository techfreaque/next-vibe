import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "účtovníctvo",
    anomalyDetection: "odhaľovanie odchýlok",
    audit: "kontrola",
  },
  rules: {
    UNUSUAL_JOURNAL_ENTRY: "Nezvyčajný účtovný zápis",
    SUPPLIER_IBAN_CHANGE: "Zmena bankového účtu dodávateľa",
    UNPUBLISHED_SUPPLIER_IBAN: "Nezverejnený účet dodávateľa",
    SUSPICIOUS_SUPPLIER_PAYMENT: "Podozrivá platba dodávateľovi",
    UNRECORDED_LIABILITY: "Možný nezaúčtovaný záväzok",
    MARGIN_DETERIORATION: "Pokles marže",
    FINANCIAL_WEAKNESS: "Finančná slabosť",
    RATIO_ANOMALY: "Skok ukazovateľa",
    CONTRACT_PRICE_MISMATCH: "Cena sa líši od zmluvy",
  },
  severity: {
    HIGH: "Vysoká",
    MEDIUM: "Stredná",
    LOW: "Nízka",
  },
  status: {
    OPEN: "Otvorené",
    INVESTIGATING: "Preveruje sa",
    RESOLVED_VALID: "Skontrolované, v poriadku",
    CONFIRMED_ISSUE: "Potvrdený problém",
  },
  subKind: {
    WEEKEND_POSTING: "Zaúčtované cez víkend",
    ROUND_AMOUNT: "Veľká okrúhla suma",
    STATISTICAL_OUTLIER: "Ďaleko nad bežnou sumou",
    UNUSUAL_ACCOUNT_SIDE: "Nezvyčajná strana MD alebo D",
    IBAN_CHANGED: "Nový bankový účet",
    IBAN_NOT_PUBLISHED: "Účet nie je v zverejnenom zozname",
    SPLIT_BELOW_THRESHOLD: "Rozdelené pod limit schválenia",
    RAPID_DUPLICATE_AMOUNT: "Rovnaká suma dvakrát",
    POST_CUTOFF_BILL: "Faktúra zaevidovaná po konci obdobia",
    POST_CUTOFF_BANK_OUTFLOW: "Platba po konci obdobia",
    GROSS_MARGIN_DROP: "Pokles hrubej marže",
    OPERATING_MARGIN_DROP: "Pokles prevádzkovej marže",
    NET_MARGIN_DROP: "Pokles čistej marže",
    LOW_QUICK_RATIO_L2: "Pohotová likvidita pod 1",
    NEGATIVE_EQUITY: "Záporné vlastné imanie",
    HIGH_DEBT_RATIO: "Vysoká zadlženosť",
    PERIOD_RATIO_SPIKE: "Prudká zmena ukazovateľa",
    CONTRACT_PRICE_ABOVE: "Fakturované nad zmluvnú cenu",
    CONTRACT_PRICE_BELOW: "Fakturované pod zmluvnú cenu",
    CONTRACT_ITEM_MISSING: "Položka nie je v zmluve",
  },
  metric: {
    GROSS_MARGIN: "Hrubá marža",
    OPERATING_MARGIN: "Prevádzková marža",
    NET_MARGIN: "Čistá marža",
    QUICK_RATIO_L2: "Pohotová likvidita (L2)",
    TOTAL_EQUITY: "Vlastné imanie",
    DEBT_RATIO: "Celková zadlženosť",
    CASH_RATIO: "Okamžitá likvidita",
    CURRENT_RATIO: "Bežná likvidita",
    EQUITY_RATIO: "Podiel vlastného imania",
    ASSET_TURNOVER: "Obrat aktív",
  },
  weekday: {
    SUNDAY: "Nedeľa",
    MONDAY: "Pondelok",
    TUESDAY: "Utorok",
    WEDNESDAY: "Streda",
    THURSDAY: "Štvrtok",
    FRIDAY: "Piatok",
    SATURDAY: "Sobota",
  },
  side: {
    DEBIT: "Má dať",
    CREDIT: "Dal",
  },
  findings: {
    UNUSUAL_JOURNAL_ENTRY: {
      title: "Nezvyčajný účtovný zápis",
      summary:
        "Zápis {{entryNumber}} z {{entryDate}} na {{amount}} neprešiel kontrolami: {{kindCount}}.",
    },
    SUPPLIER_IBAN_CHANGE: {
      title: "Dodávateľ zmenil bankový účet",
      summary:
        "Faktúra {{billNumber}} od {{supplierName}} uvádza účet {{newIban}}, skoršie faktúry uvádzali {{previousIban}}. Pred platbou si zmenu overte u dodávateľa telefonicky.",
    },
    UNPUBLISHED_SUPPLIER_IBAN: {
      title: "Faktúra uvádza nezverejnený účet",
      summary:
        "Faktúra {{billNumber}} od {{supplierName}} uvádza účet {{newIban}}, ktorý nie je v zverejnenom zozname účtov dodávateľa (overené {{verifiedOn}}). Plaťte len na zverejnený účet, inak môžete ručiť za jeho DPH.",
    },
    SUSPICIOUS_SUPPLIER_PAYMENT: {
      title: "Podozrivá platba dodávateľovi",
      summarySplit:
        "Faktúry od {{supplierName}} ({{billCount}}) za {{windowDays}} dní dávajú spolu {{combinedAmount}}. Každá zvlášť je pod limitom schválenia {{threshold}}.",
      summaryDuplicate:
        "{{supplierName}} fakturoval {{amount}} dvakrát v priebehu {{windowDays}} dní ({{billNumber}}).",
    },
    UNRECORDED_LIABILITY: {
      title: "Možný nezaúčtovaný záväzok",
      summaryBill:
        "Faktúra {{billNumber}} od {{supplierName}} je z {{issueDate}}, ale zaevidovaná bola až {{recordedDate}}, po konci obdobia {{periodTo}}.",
      summaryBank:
        "Platba {{amount}} pre {{counterparty}} z {{recordedDate}} môže patriť do obdobia do {{periodTo}} a chýba k nej faktúra aj časové rozlíšenie.",
    },
    MARGIN_DETERIORATION: {
      title: "Marža klesla",
      summary:
        "{{metric}} klesla z {{prior}} na {{current}} ({{deltaBps}} bázických bodov).",
    },
    FINANCIAL_WEAKNESS: {
      title: "Finančná slabosť",
      summaryQuickRatio:
        "Pohotová likvidita je {{current}}, pod {{threshold}}: krátkodobý majetok nepokryje krátkodobé dlhy.",
      summaryNegativeEquity:
        "Vlastné imanie je záporné ({{current}}): záväzky prevyšujú majetok.",
      summaryDebtRatio: "Zadlženosť je {{current}}, nad {{threshold}}.",
    },
    RATIO_ANOMALY: {
      title: "Prudká zmena ukazovateľa",
      summary:
        "{{metric}} sa oproti predchádzajúcemu obdobiu zmenil z {{prior}} na {{current}} ({{deltaPercent}}).",
    },
    CONTRACT_PRICE_MISMATCH: {
      title: "Cena sa líši od zmluvy",
      summary:
        "{{documentNumber}} pre {{counterparty}} účtuje {{lineDescription}} za {{billedPrice}}, zmluva {{contractNumber}} určuje {{agreedPrice}}. Dopad {{amount}}.",
      summaryNotInContract:
        "{{documentNumber}} pre {{counterparty}} účtuje {{lineDescription}} za {{billedPrice}}, hoci zmluva {{contractNumber}} túto položku nepokrýva.",
    },
  },
  evidence: {
    agreedPrice: "Zmluvná cena",
    billedPrice: "Fakturovaná cena",
    contractNumber: "Zmluva",
    documentNumber: "Doklad",
    lineDescription: "Položka",
    quantity: "Množstvo",
    account: "Účet",
    amount: "Suma",
    billNumber: "Faktúra",
    billNumbers: "Faktúry",
    changeBps: "Zmena (bázické body)",
    changePercent: "Zmena",
    combinedAmount: "Suma spolu",
    counterparty: "Protistrana",
    current: "Teraz",
    dayOfWeek: "Deň v týždni",
    entryDate: "Dátum zápisu",
    entryNumber: "Zápis",
    historicalCount: "Skoršie zápisy",
    issueDate: "Dátum faktúry",
    mean: "Priemer",
    median: "Medián",
    metric: "Ukazovateľ",
    newIban: "Nový bankový účet",
    verifiedOn: "Register overený",
    previousBill: "Skoršia faktúra",
    previousIban: "Skorší bankový účet",
    prior: "Predtým",
    recordedDate: "Zaevidované",
    side: "Strana",
    stddev: "Smerodajná odchýlka",
    supplier: "Dodávateľ",
    supplierTaxId: "DIČ dodávateľa",
    threshold: "Limit",
    windowDays: "Okno (dni)",
    zScore: "Z-skóre",
  },
  fields: {
    approvalThreshold: "Limit schválenia",
    companyId: "Firma",
    currency: "Mena",
    existingFindings: "Už známe",
    finding: "Zistenie",
    findingId: "Zistenie",
    findings: "Zistenia",
    newFindings: "Nové zistenia",
    periodFrom: "Od",
    periodTo: "Do",
    previousStatus: "Predchádzajúci stav",
    profileConfigured: "Profil krajiny nastavený",
    profileId: "Profil krajiny",
    resolutionNote: "Poznámka",
    ruleCode: "Kontrola",
    scannedRules: "Vykonané kontroly",
    severity: "Závažnosť",
    skippedRules: "Vynechané kontroly",
    status: "Stav",
    summary: "Prehľad",
    targetStatus: "Nový stav",
    total: "Spolu",
  },
  placeholders: {
    approvalThreshold: "5000",
    periodFrom: "2026-01-01",
    periodTo: "2026-12-31",
    resolutionNote: "Čo ste preverili a čo ste zistili",
  },
  list: {
    title: "Kontroly účtovníctva",
    titleShort: "Kontroly",
    description:
      "Prehľadá účtovníctvo: víkendové zápisy, zmenené účty dodávateľov, rozdelené faktúry, oneskorené záväzky a klesajúce marže. Každé zistenie odkazuje na svoje doklady.",
    success: "Zistenia načítané",
    pickCompany: "Vyberte firmu, aby ste videli jej zistenia z kontrol.",
    scanAction: "Spustiť kontrolu",
    reviewAction: "Posúdiť",
    back: "Späť",
    allRules: "Všetky kontroly",
    allSeverities: "Každá závažnosť",
    allStatuses: "Každý stav",
    openHigh: "Otvorené, vysoké",
    openMedium: "Otvorené, stredné",
    openLow: "Otvorené, nízke",
    investigating: "Preveruje sa",
    resolvedValid: "Skontrolované, v poriadku",
    confirmedIssues: "Potvrdené problémy",
    empty: "Žiadne zistenia. Spustite kontrolu za zvolené obdobie.",
    truncatedNotice:
      "Zobrazené {{shown}} z {{total}} zistení. Zúžte filtre a uvidíte zvyšok.",
    draftTitle: "Limity v návrhu",
    draftNotice:
      "Limity za týmito kontrolami sú návrh pre vašu krajinu. Nechajte si ich potvrdiť účtovníkom skôr, než sa spoľahnete na čistý výsledok.",
    ibanOnly: "Zmeny bankových účtov dodávateľov môžete naďalej kontrolovať.",
    notConfiguredTitle: "Nenastavené",
    notConfiguredCountry:
      "Pre krajinu tejto firmy zatiaľ kontroly nie sú nastavené.",
    notConfiguredCurrency:
      "Pre menu tejto firmy zatiaľ kontroly nie sú nastavené.",
    periodLabel: "Obdobie",
    detectedLabel: "Zistené",
    reviewedAtLabel: "Posúdené",
    resolutionNoteLabel: "Poznámka k posúdeniu",
    affectedAccountsTitle: "Účty za zmenou",
    deltaLabel: "Zmena",
  },
  scan: {
    title: "Spustiť kontrolu",
    titleShort: "Kontrola",
    description:
      "Vykoná všetky kontroly za obdobie. Už posúdené zistenie sa nikdy znova neotvorí ani nevznikne druhýkrát.",
    success: "Kontrola dokončená",
  },
  resolve: {
    title: "Posúdiť zistenie z kontroly",
    titleShort: "Posúdiť zistenie",
    description:
      "Určte výsledok zistenia a pridajte poznámku. Každá zmena si pamätá, kto ju urobil a kedy.",
    success: "Zistenie aktualizované",
  },
  errors: {
    validation: {
      title: "Neplatné údaje",
      description: "Skontrolujte polia a skúste to znova.",
    },
    unauthorized: {
      title: "Nie ste prihlásený",
      description: "Prihláste sa, aby ste videli kontroly.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Nemáte oprávnenie na kontroly tejto firmy.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Zistenie z kontroly sa nenašlo.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Zistenie sa medzitým zmenilo. Obnovte stránku a skúste to znova.",
    },
    network: {
      title: "Chyba siete",
      description: "Server nie je dostupný. Skúste to znova.",
    },
    server: {
      title: "Chyba servera",
      description: "Kontroly neočakávane zlyhali.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Nastala neočakávaná chyba.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Pred odchodom zmeny uložte alebo zahoďte.",
    },
    findingNotFound: "Zistenie sa pre túto firmu nenašlo.",
    invalidPeriod:
      "Dátum začiatku musí byť rovnaký ako dátum konca alebo skorší.",
    periodTooLong: "Kontrola pokrýva najviac 10 rokov.",
    noChange: "Zistenie už má tento stav.",
    noteRequired: "Napíšte, čo ste preverili.",
    notConfiguredCountry:
      "Pre krajinu tejto firmy zatiaľ kontroly nie sú nastavené.",
    notConfiguredCurrency:
      "Pre menu tejto firmy zatiaľ kontroly nie sú nastavené.",
  },
};
