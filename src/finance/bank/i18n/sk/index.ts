import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    progress: "Doteraz spárované bankové pohyby",
    total: "Všetky bankové pohyby",
    matched: "Spárované bankové pohyby",
    open: "Nespárované bankové pohyby",
  },
  workList: {
    start: "Skontroluj platby ({{count}})",
    process: "Skontroluj alebo zaúčtuj",
    accepted: "Prijaté: {{count}}",
    overview: "{{open}} na priradenie · {{done}} priradených · {{total}} spolu",
    check: "Skontrolovať",
    none: "Zatiaľ sa nenašla zhoda",
    suggestion: "Navrhované priradenie",
    accept: "Prijať",
    acceptMany: "Prijať návrhy ({{count}})",
    review: "Skontrolovať návrh",
    reviewDetails: "Zobraziť podrobnosti priradenia",
    confirmOne:
      "Skontrolujte pohyb a navrhované priradenie. Ak zápis už existuje, pohyb sa s ním prepojí.",
    confirmSummary:
      "Každý označený pohyb sa prepojí so zobrazeným zápisom. Čo je už zaúčtované, sa nezaúčtuje znova. Zrušte označenie pri tom, čo nesedí. Hneď potom to môžete vrátiť späť.",
    partial:
      "Prijaté: {{count}}. Po zmene ešte treba skontrolovať: {{remaining}}.",
    target: {
      journal_line: "Existujúci záznam: {{target}}",
      invoice: "Úhrada faktúry {{target}}",
      bill: "Úhrada dodávateľskej faktúry {{target}}",
    },
  },
  adjustment: {
    confirmHint:
      "Potvrďte prepojenie položky výpisu a zaúčtovanie zobrazených úprav.",
    autoMatch: "Automaticky spárovať overené platby dodávateľom",
    autoMatched: "Automaticky spárované",
    followup: "Spracovanie bankového pohybu",
    followupHint:
      "Skontrolujte dočasný návrh faktúry alebo zrušte potvrdené párovanie.",
    vendor: "Dodávateľ",
    expenseAccount: "Nákladový účet",
    reversalDate: "Dátum storna (RRRR-MM-DD)",
    reason: "Dôvod zrušenia",
    openDraft: "Otvoriť dodávateľskú faktúru",
    settings: "Pravidlá párovania",
    settingsHint:
      "Určte, kedy bankový pohyb a faktúra patria k tej istej platbe.",
    settingsSaved: "Pravidlá uložené",
    save: "Uložiť nastavenia",
    foreignCurrency: "Mena faktúr",
    absTolerance: "Najväčší rozdiel v sume",
    bpsTolerance: "Najväčší rozdiel v stotinách percenta (100 = 1 %)",
    days: "Dni medzi faktúrou a platbou",
    gainAccount: "Kurzové zisky účtovať na",
    lossAccount: "Kurzové straty účtovať na",
    feeAccount: "Bankové poplatky účtovať na",
    invalidSettings:
      "Skontrolujte dvojicu mien, limity a aktívne účty spoločnosti.",
    description: "Vyrovnávací zápis {{reference}}",
    unavailable:
      "Rozdiel sa nepodarilo zaúčtovať. Skontrolujte dátum, otvorené obdobie a zvolené účty.",
    journal: "Vyrovnávací zápis",
    kind: "Typ párovania",
    fxDifference: "Kurzový zisk alebo strata",
    release: "Zrušiť priradenie",
    releaseHint:
      "Zrušte prepojenie a stornujte vyrovnávací zápis v otvorenom období.",
    releaseSuccess: "Bankové párovanie je zrušené",
    draft: "Vytvoriť k tomu dodávateľskú faktúru",
    draftHint:
      "Ako dočasný doklad použite zaúčtovanú sumu. Pred odpočtom dane pridajte originál faktúry.",
    draftReady: "Návrh dodávateľskej faktúry je pripravený",
    confirmDraft: "Vytvoriť dočasný návrh faktúry",
    sourceMemo: "Doklad z výpisu {{reference}}. Originál faktúry zatiaľ chýba.",
    otherCurrency: "Platby v inej mene",
    otherCurrencyHint:
      "Potrebné len vtedy, ak sú faktúry v inej mene než váš účet.",
  },
  statement: {
    textColumnHint:
      "Vyberte stĺpec s platiteľom alebo účelom platby. Bez neho sa platby nedajú priradiť k faktúram.",
    changeFormat: "Zmeniť formát",
    readAs: "Súbor rozpoznaný. Nesedia dátumy alebo sumy?",
    otherFile: "Vybrať iný súbor",
    dropHint:
      "Presuňte sem výpis: CSV, CAMT.053, MT940 alebo PDF z banky. Formát sa rozpozná sám.",
    projected: "Pripravené na import",
    localPreview:
      "Náhľad súboru zobrazuje dátumy a sumy pred kontrolou súkromia.",
    screenedOut: "Vylúčené kontrolou súkromia",
    screenedOutCount:
      "Kontrola súkromia nepreniesla {{count}} riadkov do bankovej evidencie.",
    format: "Formát výpisu",
    mapping: "Priradenie stĺpcov výpisu",
    preview: "Náhľad importu",
    previewSuccess: "Náhľad importu",
    invalid:
      "Výpis sa vo vybranom formáte nepodarilo prečítať (riadok {{row}}).",
    decimal: "Desatinný oddeľovač",
    dotDecimal: "Desatinná bodka",
    commaDecimal: "Desatinná čiarka",
    unmapped: "Bez stĺpca",
    overlap:
      "Možný súbeh s iným bankovým výpisom. Skontrolujte pôvodné bankové referencie.",
    columns: {
      counterpartyIban: "IBAN protistrany",
      id: "Banková referencia",
      date: "Dátum zaúčtovania",
      valueDate: "Dátum valuty",
      amount: "Zaúčtovaná suma",
      currency: "Mena zaúčtovania",
      nativeAmount: "Pôvodná suma",
      nativeCurrency: "Pôvodná mena",
      feeAmount: "Doložený poplatok",
      feeCurrency: "Mena poplatku",
      description: "Opis",
      counterparty: "Protistrana",
      status: "Stav",
    },
    formats: {
      normalized: "Štandardný CSV",
      c24: "CSV z C24",
      revolut: "CSV z osobného Revolutu",
      revolutBusiness: "CSV z Revolut Business",
      mapped: "Vlastný CSV",
      camt053: "CAMT.053",
      mt940: "MT940",
      pdf: "PDF výpis",
    },
    pdfFile: "Bankový výpis PDF",
    pdfSummary: "Načítaný PDF výpis",
    pdfPages: "Strany",
    pdfAccount: "Účet na výpise",
    pdfRows: "Načítané transakcie",
    pdfReadyHint:
      "PDF je načítané. Pred importom skontrolujte v náhľade načítané strany, zostatky a transakcie.",
  },
  tags: {
    bank: "banka",
    reconciliation: "párovanie transakcií",
  },
  fields: {
    exactAmount: "Presná suma",
    status: "Stav",
    company: "Firma",
    account: "Bankový účet",
    csv: "Bankový výpis",
    line: "Riadok bankového výpisu",
    transactionId: "ID transakcie",
    bookedDate: "Dátum zaúčtovania",
    amount: "Suma",
    currency: "Mena",
    journalLine: "Riadok účtovného zápisu",
    entryNumber: "Účtovný zápis",
    description: "Opis",
    journalDate: "Dátum účtovného zápisu",
    confirm: "Potvrdiť spárovanie",
    confirmDescription: "Kým tu nie je true, nič sa neuloží.",
    imported: "Importované položky",
    skipped: "Vynechané duplicity",
    matchedAt: "Čas spárovania",
    page: "Strana",
    pageSize: "Počet položiek na strane",
    visibleTotal: "Zodpovedajúce transakcie",
    total: "Spolu",
  },
  ui: {
    exactMatch: "Presná zhoda",
    csvFormat: "Oddeľovač stĺpcov",
    commaFormat: "Čiarka",
    semicolonFormat: "Bodkočiarka",
    sameDay: "Rovnaká suma aj dátum",
    upload: "Vybrať súbor výpisu",
    pasteCsv: "Vložiť text výpisu",
    supportedFormat: "Podporované formáty",
    mapping: "Priradiť stĺpce",
    chooseColumn: "Vyberte stĺpec CSV",
    preview: "Náhľad prvých piatich transakcií",
    matchRow: "Priradiť",
    unmatched: "Nespárované",
    matched: "Spárované",
    allLines: "Všetky",
    splitMatched: "Rozdelené",
    selectAccount: "Otvoriť účet",
    csvHelp:
      "Vyberte export z banky alebo priraďte stĺpce CSV. Potrebujete dátum zaúčtovania a sumu so znamienkom.",
    pdfHelp:
      "Import PDF podporuje viacstranové výpisy s textovou vrstvou, ktoré obsahujú počiatočný a konečný zostatok, obdobie, menu a datované transakcie.",
    unsupported:
      "Použite CSV, CAMT.053 XML, text MT940 alebo PDF výpisy s textovou vrstvou. Skenované obrázkové PDF a tabuľky nie sú podporované.",
    chooseBankAccount: "Vyberte bankový účet",
    chooseBankAccountHint:
      "Otvorte účet a pozrite si pohyby, ktoré ešte treba priradiť.",
    chooseScope: "Vyberte firmu a aktívny bankový účet.",
    chooseScopeHint:
      "Vyberte firmu a bankový účet vyššie alebo pripojte banku na import výpisov.",
    chooseScopeHintImport:
      "Tu vidíte pohyby na jednom bankovom účte a párujete ich s vydanými a prijatými faktúrami. Vyberte účet vyššie a nahrajte výpis z banky: CSV, CAMT.053, MT940 alebo PDF.",
    allMatchedTitle: "Všetky položky výpisu sú spárované",
    allMatchedHint:
      "Každá importovaná položka na tomto účte je odsúhlasená. Prepnite na Všetky pre zobrazenie spárovaných položiek.",
    showAllLines: "Zobraziť všetky položky",
    pickLineTitle: "Vyberte bankovú položku na spárovanie",
    pickLineHint:
      "Otvorte bankové pohyby a vyberte položku výpisu na spárovanie.",
    search: "Hľadať",
    searchPlaceholder: "Názov, popis, referencia alebo suma",
    noMatchedLines: "Na tomto výpise nie sú spárované transakcie",
    noSearchResults: "Vyhľadávaniu nezodpovedajú žiadne transakcie",
    downloadPage: "Stiahnuť túto stránku ako CSV",
    clearSearch: "Vymazať vyhľadávanie",
    noAccounts: "V účtovníctve ešte nemáte bankový účet",
    noAccountsHint:
      "Pred importom výpisu nastavte účtovníctvo alebo doň pridajte bankový účet.",
    openAccounting: "Otvoriť účtovníctvo",
    noTransactions: "Zatiaľ žiadne bankové transakcie",
    empty: "Žiadne nespárované položky",
    emptyHint: "Importujte bankový výpis a začnite párovať.",
    review: "Skontrolovať párovanie",
    noCandidates: "Žiadne zodpovedajúce riadky účtovných zápisov",
    noCandidatesHint:
      "Skontrolujte bankový účet, menu a sumu zaúčtovaného zápisu.",
    alreadyMatched: "Tento riadok už je spárovaný.",
    importShort: "Importovať",
    importAction: "Importovať výpis",
    connectionsAction: "Pripojené banky",
    listAction: "Zobraziť riadky bankového výpisu",
    back: "Späť",
    previous: "Späť",
    next: "Ďalej",
    matchAction: "Spárovať zápis",
    confirmHint:
      "Prepojenie zaznamená, kto párovanie potvrdil. Nevytvorí účtovný zápis ani neprevedie peniaze.",
  },
  errors: {
    validation: {
      title: "Skontrolujte zadané údaje",
      description:
        "Vyberte firmu a aktívny bankový účet v mene firmy, na ktorý možno účtovať.",
    },
    network: {
      title: "Chyba siete",
      description: "Skontrolujte pripojenie a skúste to znova.",
    },
    unauthorized: {
      title: "Prihlásenie je povinné",
      description: "Na párovanie bankových transakcií sa prihláste.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Vaša rola vo firme neumožňuje túto akciu.",
    },
    notFound: {
      title: "Riadok bankového výpisu alebo účet nie je k dispozícii",
      description: "Skontrolujte vybranú firmu a bankový účet.",
    },
    server: {
      title: "Operácia s výpisom zlyhala",
      description:
        "Skúste to znova. Pri neúspešnej operácii zostanú záznamy bez zmeny.",
    },
    unknown: {
      title: "Neočakávaná chyba pri práci s výpisom",
      description: "Skúste to znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Formulár obsahuje neuložené zmeny.",
    },
    conflict: {
      title: "Konflikt pri párovaní bankových transakcií",
      description: "Obnovte výpis a skontrolujte vybraný zápis.",
    },
  },
  balances: {
    overview: "Účty a súčty",
    title: "Zostatky z výpisu",
    ledgerComparison: "Porovnanie s hlavnou knihou",
    period: "Obdobie výpisu",
    allImports: "Všetky výpisy",
    verified: "Zostatky výpisu overené",
    unverifiedHint:
      "Tento import nemá overený počiatočný a konečný zostatok. Transakcie môžete aj tak priradiť.",
    bankOpening: "Počiatočný zostatok v banke",
    ledgerOpening: "Počiatočný zostatok v hlavnej knihe",
    openingDifference: "Rozdiel na začiatku",
    bankClosing: "Konečný zostatok v banke",
    ledgerClosing: "Konečný zostatok v hlavnej knihe",
    closingDifference: "Rozdiel na konci",
    openingLedger: "Skontrolovať staršie účtovné zápisy",
    periodLedger: "Skontrolovať zápisy za toto obdobie",
    reviewUnmatched: "Skontrolovať nepriradené položky",
    differenceHint:
      "Od zostatku v banke odpočítavame zostatok v hlavnej knihe. Ak sa líšia už na začiatku, skontrolujte staršie zápisy.",
  },
  check: {
    balanceDetails:
      "Skontrolujte dátumy a meny vo výpise. Na overenie zostatkov treba celé dni účtovania.",
    balanceMismatch:
      "Počiatočný zostatok a zaúčtované pohyby nedávajú konečný zostatok. V pôvodnom výpise skontrolujte chýbajúce alebo duplicitné položky.",
    balanceOverlap:
      "Toto obdobie sa prekrýva s overeným výpisom. Pred ďalším importom porovnajte dátumy, zostatky a transakcie.",
    balanceContinuity:
      "Konečný zostatok nesedí s počiatočným zostatkom nasledujúceho výpisu. Skontrolujte oba výpisy.",
    duplicateStatementLines:
      "Vo výpise sa opakuje identifikátor transakcie. Pred importom skontrolujte zdrojový súbor.",
    pdfFormat: "Nahrajte platný súbor bankového výpisu vo formáte PDF.",
    pdfSize: "Použite PDF výpis s veľkosťou najviac 4 MB a najviac 100 strán.",
    pdfScanned:
      "Nečitateľné alebo skenované PDF: vyžaduje sa vyhľadávateľná textová vrstva.",
    pdfIncompletePages:
      "V PDF výpise chýba jedna alebo viac strán. Nahrajte kompletný viacstranový výpis.",
    pdfUnsupportedLayout:
      "Z tohto rozloženia PDF sa nepodarilo načítať zostatky a transakcie. Skontrolujte počiatočný zostatok, konečný zostatok, dátumy a sumy so znamienkom.",
    encoding: "Uložte súbor ako CSV v kódovaní UTF-8.",
    mappingHeader:
      "Vyberte oddeľovač a uveďte v hlavičke aspoň štyri pomenované stĺpce.",
    mapping: "Každému povinnému poľu priraďte iný stĺpec CSV.",
    columns: "Riadok {{row}} musí obsahovať rovnaké stĺpce ako hlavička.",
    value: "Riadok {{row}}, pole {{field}}: neplatná hodnota.",
    size: "Použite súbor CSV s veľkosťou najviac 256 KB a najviac 1 000 dátovými riadkami.",
    header: "Použite presnú hlavičku CSV: transactionId,date,amount,currency.",
    empty: "Pridajte aspoň jeden riadok transakcie.",
    row: "Na riadku {{row}} skontrolujte ID transakcie, dátum, sumu so znamienkom a menu.",
    duplicate: "Riadok {{row}} opakuje ID transakcie s odlišnými údajmi.",
    storedDuplicate:
      "Toto ID transakcie už používa uložený riadok s odlišnými údajmi.",
    currency: "Vo všetkých riadkoch použite menu firmy.",
    journalTaken: "Vybraný riadok účtovného zápisu už je spárovaný.",
    journalMatch:
      "Vyberte nespárovaný riadok zaúčtovaného zápisu s rovnakým bankovým účtom, sumou a menou.",
    confirmation:
      "Nič sa neuložilo. Pošlite to isté volanie znova s confirm nastaveným na true.",
    splitTotalMismatch:
      "Súčet rozdelených položiek sa musí presne rovnať sume bankového riadku.",
    discountAccount:
      "Účet {{code}} pre prijaté skontá je vypnutý. Zapnite ho v účtovom rozvrhu a riadok spárujte znova.",
    splitMissingRate:
      "Chýba kurz {{from}}/{{to}} k {{date}}. Doplňte ho v kurzoch mien a riadok rozdeľte znova.",
    splitTargetInvalid:
      "Skontrolujte, či vybraná faktúra, doklad alebo účet patrí tejto firme a zodpovedá smeru platby.",
  },
  reconciliation: {
    statusTitle: "Stav párovania",
    accountsTitle: "Stav bankových účtov",
    unmatchedLines: "Nespárované",
    matchedLines: "Spárované",
    statementNet: "Čistý pohyb na výpise",
    ledgerBalance: "Účtovný zostatok",
    difference: "Rozdiel",
  },
  autoMatch: {
    withDiscount: "Odpočítané skonto {{amount}}",
    blocked: {
      discount:
        "Účet {{code}} pre prijaté skontá je vypnutý. Zapnite ho v účtovej osnove a potom potvrďte priradenie.",
      fee: "Účet {{code}} pre bankové poplatky je vypnutý. Zapnite ho v účtovej osnove a potom potvrďte priradenie.",
      gain: "Účet {{code}} pre kurzové zisky je vypnutý. Zapnite ho v účtovej osnove a potom potvrďte priradenie.",
      loss: "Účet {{code}} pre kurzové straty je vypnutý. Zapnite ho v účtovej osnove a potom potvrďte priradenie.",
    },
    undoReason: "Prijatý návrh vrátený späť",
    undoChanged:
      "Jedna z týchto transakcií sa medzitým zmenila. Nič sa nevrátilo späť. Otvorte ju a zrušte priradenie tam.",
    undone: "Vrátené späť: {{count}}. Transakcie sú znova otvorené.",
    undo: "Vrátiť späť",
    title: "Navrhované párovania",
    description:
      "Bankové pohyby, ktoré jasne patria k faktúre alebo k účtovnému zápisu. Skontrolujte zoznam a prijmite všetky naraz.",
    success: "Automatické párovanie dokončené",
    action: "Auto-párovanie",
    dryRun: "Len náhľad",
    previewAction: "Náhľad zhôd",
    applyAction: "Použiť zhody",
    previewBanner: "Náhľad našiel {{count}} jednoznačných zhôd.",
    appliedBanner: "Automaticky spárovaných {{count}} bankových riadkov.",
    skippedHint:
      "{{count}} nejednoznačných riadkov preskočených na ručnú kontrolu.",
    matchedCount: "Spárované",
    invoiceMatches: "Faktúry",
    billMatches: "Dodávateľské faktúry",
    journalMatches: "Účtovné zápisy",
    skippedAmbiguous: "Preskočené nejednoznačné",
    items: "Spárované položky",
    targetType: "Typ",
    targetLabel: "Cieľ",
    basisLabel: "Kritérium",
    emptyTitle: "Nenašli sa žiadne automatické zhody",
    emptyHint:
      "Spárujte otvorené pohyby ručne alebo v pravidlách párovania povoľte viac dní medzi faktúrou a platbou.",
    targets: {
      journal_line: "Účtovný riadok",
      invoice: "Faktúra",
      bill: "Dodávateľská faktúra",
    },
    basis: {
      reference: "Rovnaká referencia",
      iban: "Rovnaké číslo bankového účtu",
      amount_date: "Rovnaká suma, blízky dátum",
      fx_tolerance: "Malý rozdiel v poplatku alebo kurze",
    },
  },
  split: {
    title: "Rozdeliť bankový riadok",
    description:
      "Rozdeľte jeden riadok bankového výpisu na viacero faktúr, dokladov, účtov alebo účtovných riadkov.",
    success: "Bankový riadok rozdelený a spárovaný",
    openAction: "Rozdeliť",
    allocations: "Položky rozdelenia",
    count: "Položky",
    remaining: "Zostáva rozdeliť",
    selectTarget: "Vybrať cieľ",
    addRow: "Pridať riadok",
    removeRow: "Odstrániť",
    confirmAction: "Potvrdiť rozdelenie",
    documentCandidates: "Otvorené faktúry a doklady",
    types: {
      journal_line: "Účtovný riadok",
      invoice: "Odberateľská faktúra",
      bill: "Dodávateľská faktúra",
      account: "Účtovný účet",
    },
  },
  import: {
    title: "Import bankového výpisu",
    description: "Načítajte pohyby jedného účtu zo súboru.",
    success: "Bankový výpis spracovaný",
  },
  list: {
    title: "Bankové transakcie",
    description:
      "Skontrolovať importované riadky bankového výpisu a spárovať ich so zaúčtovanými zápismi.",
    success: "Riadky bankového výpisu načítané",
  },
  candidates: {
    title: "Priradiť bankový pohyb",
    description: "Potvrďte návrh alebo zaúčtujte pohyb inak.",
    success: "Návrhy na spárovanie načítané",
  },
  match: {
    title: "Potvrdiť spárovanie",
    description:
      "Prepojte riadok bankového výpisu s príslušným zaúčtovaným zápisom.",
    success: "Riadok bankového výpisu spárovaný",
  },
  reconcile: {
    linkDocument: "Prepojiť s faktúrou",
    undoBooking: "Zrušiť zaúčtovanie",
    chooseDocument: "Vyber faktúru alebo rozdeľ platbu",
    moreOptions: "Viac",
    others: "Zobraziť ďalšie otvorené doklady ({{count}})",
    progress: "Priradené {{done}} z {{total}}",
    list: "Späť na platby na kontrolu",
    linkedEntry: "Prepojený zápis",
    linked: "Prepojené s {{target}}",
    booked: "Zaznamenané v kategórii „{{target}}“",
    show: "Zobraziť",
    open: "Otvoriť",
    openEntry: "Zobraziť uložený záznam",
    linkedTo: "Prepojené so zápisom {{entry}}",
    undoHint:
      "Platbu bude treba znova skontrolovať. Záznam vytvorený pri uložení sa zruší s dnešným dátumom.",
    undoReason: "Spárované omylom",
    undone: "Platba opäť čaká na kontrolu.",
    linksOnly:
      "Tento zápis už existuje. Potvrdením sa iba prepojí, nič sa nezaúčtuje dvakrát.",
    undoOtherDate: "Zrušiť s iným dátumom",
    nextLine: "Ďalší pohyb",
    allDone: "Všetky pohyby na tomto účte sú priradené.",
    suggested: "Pravdepodobná zhoda",
    noSuggestionHint: "V účtovníctve zatiaľ nič nesedí. Čo to bolo?",
    confirm: "Potvrdiť priradenie",
    skip: "Preskočiť",
    otherwise: "Bez faktúry alebo dokladu",
    backToList: "Späť na pohyby",
    undoing: "Ruší sa priradenie…",
    chooseCategory: "Vyberte účel platby, aby ste ju mohli zaúčtovať.",
    suggestedCategory:
      "Popis platby zodpovedá tejto kategórii. Môžete ju zmeniť.",
    bookTo: "Vyberte, na čo to bolo",
    book: "Zaznamenať platbu",
    private: "Súkromné ({{account}})",
    createDrawing: "Súkromné? Vytvorte na to účet",
    ownerDrawings: "Súkromné výbery",
    privateDescription: "Súkromné použitie",
    enterKey: "Enter",
    keys: "Klávesy: Enter potvrdí, šípky menia zhodu, P zaúčtuje ako súkromné, S rozdelí, N preskočí.",
    reasons: {
      amount: "Rovnaká suma",
      date: "Dátum do 3 dní",
      counterparty: "Zhodná protistrana",
      reference: "Referencia v texte",
    },
  },
};
