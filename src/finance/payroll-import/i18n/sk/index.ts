import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  statement: {
    exampleFileName: "priklad-miezd.csv",
    nameColumn: "Meno (nepovinné)",
    personColumn: "Osobné číslo alebo meno",
    columnRequired: "Vyber stĺpec s týmto údajom.",
    zeroColumns:
      "Chýbajú tieto sumy: {{columns}}. Nastav ich na nulu, iba ak v tomto výkaze naozaj nevznikli.",
    acceptZeroColumns: "Použiť stĺpce a nulové sumy",
    paidRange: "Zadaj sumu od nuly do {{amount}}.",
    people: "Náklady na jednotlivých ľudí",
    employerCost: "Náklad pre tvoju firmu",
    staffPayment: "Na výplatu zamestnancom",
    viewStatement: "Zobraziť mzdový výkaz",
    savedSummary:
      "Mzdy za {{month}} sú uložené. Majú {{employees}} riadkov. Pozri si náklady na každého človeka a sumy, ktoré ešte treba zaplatiť.",
    otherDetails: "Ďalšie údaje",
    unreadableFile: "Súbor sa nepodarilo prečítať. Vyber ho znova.",
    viewBank: "Otvoriť všetky pohyby na účte",
    setupAccounts: "Vyber, kam v účtovníctve zapísať mzdy",
    postedNext:
      "Mzdy sú v účtovníctve. V banke si over, ktoré platby už odišli.",
    reversedNext:
      "Zápis v účtovníctve bol zrušený. Skontroluj prevody, ktoré si už poslal.",
  },
  payments: {
    open: "Zostáva zaplatiť",
    paid: "Zaplatené",
    mark: "Označiť ako zaplatené",
    options: "Možnosti platby",
    partial: "Už zaplatená suma",
    record: "Zaznamenať platbu",
    linkBank: "Vyhľadať prevod",
    recordLinked: "Zaznamenať prepojenú platbu",
    bankLinked: "Prevod prepojený",
    undo: "Zrušiť záznam platby",
    saved: "Platba zaznamenaná",
    undone: "Záznam platby odstránený",
    conflict:
      "Suma presahuje zostatok alebo je prevod už prepojený. Skontroluj výkaz a skús to znova.",
    collective: "Hromadné výplaty miezd",
    collectiveNote:
      "Hromadné výplaty znižujú celkový zostatok. Pri každej osobe sú uvedené jej priradené platby.",
    otherRecipients: "Ďalší príjemcovia",
    recognised: "Osoby rozpoznané v súbore",
    payout: "Čistá výplata",
    totalCost: "Celkové náklady tvojej firmy",
    more: "Viac",
    paymentId: "Identifikátor platby",
    recipient: "Príjemca",
    amountCents: "Suma v centoch",
    help: "Vykonané platby zaznamenaj v mesačnom výkaze.",
    missingColumns: "V súbore chýbajú stĺpce: {{columns}}. Vyber úplný súbor.",
    reviewColumns: "Skontrolovať chýbajúce sumy",
  },
  tags: {
    finance: "financie",
    payroll: "mzdy",
    import: "import",
    reconciliation: "odsúhlasenie",
  },
  disclaimer:
    "Pred zaúčtovaním nechajte sumy a účty skontrolovať mzdovú účtovníčku.",
  enums: {
    batchStatus: {
      DRAFT: "Nesedí",
      RECONCILED: "Pripravené na zaúčtovanie",
      POSTED: "Zaúčtované",
      REVERSED: "Zaúčtovanie zrušené",
    },
    importFormat: {
      CSV_STANDARD: "Súbor (CSV)",
      JSON_V1: "Súbor (JSON)",
      MANUAL_SUMMARY: "Napísať ručne",
    },
    postAction: {
      POST: "Zaúčtovať mzdy",
      REVERSE: "Zrušiť zaúčtovanie",
    },
    legKey: {
      GROSS_WAGE_EXPENSE: "Mzdové náklady v hrubom",
      EMPLOYER_SOCIAL_EXPENSE: "Sociálne poistenie zamestnávateľa",
      EMPLOYER_HEALTH_EXPENSE: "Zdravotné poistenie zamestnávateľa",
      NET_WAGES_PAYABLE: "Záväzky voči zamestnancom (čisté mzdy)",
      INCOME_TAX_PAYABLE: "Záväzok z preddavkov na daň zo mzdy",
      SOCIAL_FUND_PAYABLE: "Záväzky voči Sociálnej poisťovni",
      HEALTH_FUND_PAYABLE: "Záväzky voči zdravotnej poisťovni",
      OTHER_DEDUCTIONS_PAYABLE: "Záväzky z ostatných zrážok",
    },
  },
  errors: {
    validation: {
      title: "Neplatné údaje",
      description: "Skontrolujte údaje importu miezd a skúste to znova.",
    },
    unauthorized: {
      title: "Nie ste prihlásený",
      description: "Prihláste sa, aby ste mohli spravovať import miezd.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Nemáte oprávnenie na import miezd tejto firmy.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Mzdová dávka sa nenašla.",
    },
    conflict: {
      title: "Konflikt",
      description: "Mzdovú dávku nemožno v aktuálnom stave spracovať.",
    },
    network: {
      title: "Chyba siete",
      description: "Server nie je dostupný. Skúste to znova.",
    },
    server: {
      title: "Chyba servera",
      description: "Pri spracovaní mzdovej dávky nastala neočakávaná chyba.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Nastala neočakávaná chyba.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Pred odchodom zmeny uložte alebo zahoďte.",
    },
    invalidDate: "Vyberte platný dátum.",
    invalidReversalDate: "Vyberte deň výplaty alebo neskorší.",
    idempotencyConflict:
      "Tento kľúč idempotencie už bol použitý pre inú mzdovú dávku.",
    duplicatePayload: "Tieto mzdy už existujú ako {{batchNumber}}.",
    mappingAccountInvalid:
      "Každý mzdový účet musí byť aktívny účtovateľný účet tejto firmy.",
    mappingAccountTypeMismatch:
      "Účet {{account}} má nesprávny typ pre túto mzdovú položku (nákladové účty pre mzdové náklady, účty záväzkov pre odvody).",
    mappingMissing: "Najprv vyberte mzdové účty.",
    mappingOtherDeductionsMissing:
      "Dávka obsahuje ostatné zrážky, preto musí byť priradený účet záväzkov z ostatných zrážok.",
    alreadyPosted: "Tieto mzdy sú už zaúčtované.",
    alreadyReversed: "Táto mzdová dávka je už stornovaná.",
    notPosted: "Stornovať možno iba zaúčtované mzdové dávky.",
    unbalancedBatch:
      "Sumy nesedia: čistá mzda je hrubá mínus daň, poistenie a iné zrážky.",
    periodClosed: "Mesiac tohto dátumu je v účtovníctve uzavretý.",
    exchangeRateMissing:
      "Pre deň výplaty nie je k dispozícii kurz z {{from}} na {{to}}.",
    postingFailed:
      "Vyrovnaný mzdový účtovný doklad sa nepodarilo vytvoriť ani zaúčtovať.",
    reversalFailed: "Mzdový účtovný doklad sa nepodarilo stornovať.",
    bankMatchedEntry:
      "Mzdový doklad je spárovaný s položkou bankového výpisu a nemožno ho stornovať.",
    parse: {
      emptyPayload: "Vyberte súbor alebo vložte jeho obsah.",
      invalidHeader:
        "Ku každému mzdovému poľu priraďte príslušný stĺpec. Nákladové stredisko môže zostať prázdne.",
      invalidJson:
        "Údaje JSON sú poškodené alebo nezodpovedajú mzdovému formátu JSON v1.",
      invalidRowColumnCount:
        "Riadok {{line}} má iný počet stĺpcov ako hlavička.",
      invalidEmployeeRef: "Riadok {{line}}: zadajte meno alebo číslo osoby.",
      invalidAmount:
        "Riadok {{line}} má chýbajúcu, zápornú alebo neplatnú sumu (najviac 2 desatinné miesta).",
      noLines: "Zadajte aspoň jednu osobu.",
      tooManyLines: "Mzdová dávka môže mať najviac 5000 riadkov zamestnancov.",
      totalTooLarge: "Súčet dávky prekračuje podporovanú maximálnu sumu.",
    },
  },
  list: {
    title: "Mzdy",
    titleShort: "Mzdy",
    description: "Načítajte mesačné mzdy a zaúčtujte ich jedným zápisom.",
    success: {
      title: "Mzdové dávky načítané",
      description: "Mzdové dávky a priradenie účtov boli načítané.",
    },
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma, ktorej mzdové dávky chcete zobraziť.",
      },
      status: {
        label: "Stav",
        description: "Filtrovať mzdové dávky podľa stavu.",
        placeholder: "Všetky stavy",
      },
      page: {
        label: "Strana",
        description: "Číslo strany zoznamu dávok.",
      },
      pageSize: {
        label: "Počet na stranu",
        description: "Počet dávok na stranu.",
      },
    },
    response: {
      totalCount: "Dávok spolu",
      selectedCompanyId: "ID vybranej firmy",
      selectedCompanyName: "Firma",
      selectedCompanyCurrency: "Mena firmy",
      profileStatus: "Stav profilu krajiny",
      profileId: "Profil krajiny",
      mappingConfigured: "Priradenie účtov nastavené",
      disclaimer: "Upozornenie",
      legKey: "Riadok dokladu",
      accountCode: "Číslo účtu",
      accountName: "Názov účtu",
      suggestedAccountCode: "Navrhovaný účet",
      batchNumber: "Číslo dávky",
      payrollPeriod: "Mzdové obdobie",
      payDate: "Deň výplaty",
      sourceFormat: "Formát zdroja",
      sourceFileName: "Zdrojový súbor",
      sourceSha256: "SHA-256 zdroja",
      currency: "Mena",
      employeeCount: "Zamestnanci",
      totalGross: "Hrubé",
      totalEmployerSocial: "Sociálne poistenie zamestnávateľa",
      totalEmployerHealth: "Zdravotné poistenie zamestnávateľa",
      totalEmployeeSocial: "Sociálne poistenie zamestnanca",
      totalEmployeeHealth: "Zdravotné poistenie zamestnanca",
      totalIncomeTax: "Zrazený preddavok na daň",
      totalOtherDeductions: "Ostatné zrážky",
      totalNetPayable: "Čisté",
      isBalanced: "Vyrovnaná",
      discrepancy: "Rozdiel",
      status: "Stav",
      notes: "Poznámky",
      createdAt: "Importované",
      postedAt: "Zaúčtované",
      reversedAt: "Stornované",
      employeeRef: "Identifikátor zamestnanca",
      side: "Strana",
      amount: "Suma",
    },
    widget: {
      configureAccounts: "Mzdové účty",
      importPayroll: "Načítať mzdy",
      disclaimerTitle: "Dajte skontrolovať",
      profileNotConfiguredTitle: "Pre túto krajinu nie sú navrhnuté účty",
      profileNotConfiguredMessage:
        "Účty vyberte sami. Všetko ostatné funguje rovnako.",
      profileDraftTitle: "Navrhnuté účty ešte nie sú skontrolované",
      profileDraftMessage:
        "Pred zaúčtovaním ich nechajte potvrdiť mzdovej účtovníčke.",
      mappingHeading: "Mzdové účty",
      mappingSubtitle: "Použijú sa pri každom zaúčtovaní miezd.",
      mappingEmptyTitle: "Vyberte raz mzdové účty",
      mappingEmptyMessage: "Potom zaúčtujete každé mzdy jedným kliknutím.",
      suggestedLabel: "Návrh: {{code}}",
      notMapped: "Nevybraté",
      emptyTitle: "Zatiaľ žiadne mzdy",
      emptyMessage:
        "Nahrajte súbor z mzdového programu alebo prepíšte výplatné pásky.",
      balancedYes: "Vyrovnaná",
      balancedNo: "Nevyrovnaná",
      details: "Detaily",
      postAction: "Skontrolovať a zaúčtovať",
      reverseAction: "Zrušiť zaúčtovanie",
      discrepancyHeading: "Sumy nesedia",
      discrepancyMessage:
        "Rozdiel {{amount}}. Opravte súbor a načítajte ho znova.",
      previewHeading: "Toto sa zaúčtuje",
      sideDebit: "Má dať",
      sideCredit: "Dal",
      chooseAccounts: "Vybrať účty",
    },
  },
  mapping: {
    title: "Mzdové účty",
    titleShort: "Mzdové účty",
    description: "Raz určte, na ktorý účet pôjde každá časť miezd.",
    success: {
      title: "Účty uložené",
      description: "Priradenie mzdových účtov bolo uložené.",
    },
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma, pre ktorú priradenie platí.",
      },
      expenseAccount: {
        description: "Nákladový účet tejto firmy.",
      },
      liabilityAccount: {
        description: "Účet záväzkov tejto firmy.",
      },
      otherDeductionsAccount: {
        description:
          "Voliteľný účet záväzkov, potrebný len vtedy, keď dávky obsahujú ostatné zrážky.",
      },
    },
    response: {
      saved: "Uložené",
      mappingId: "ID priradenia",
      updatedAt: "Aktualizované",
    },
    widget: {
      back: "Späť",
      submit: "Uložiť",
      savedMessage: "Odteraz sa všetky mzdy účtujú na tieto účty.",
      backToList: "Všetky mzdy",
      hint: "Podiel zamestnanca aj firmy ide na ten istý účet.",
    },
  },
  import: {
    manual: {
      person: "Osoba (meno alebo číslo)",
      costCentre: "Stredisko (voliteľné)",
      gross: "Hrubá mzda",
      incomeTax: "Daň z príjmu",
      employeeSocial: "Sociálne, zamestnanec",
      employeeHealth: "Zdravotné, zamestnanec",
      otherDeductions: "Iné zrážky",
      netPayable: "Čistá mzda na výplatu",
      employerSocial: "Sociálne, firma",
      employerHealth: "Zdravotné, firma",
      add: "Pridať osobu",
      remove: "Odstrániť osobu {{number}}",
    },
    title: "Načítať mzdy",
    titleShort: "Načítať mzdy",
    description:
      "Nahrajte súbor z mzdového programu alebo prepíšte sumy z výplatných pások. Zatiaľ sa nič neúčtuje.",
    success: {
      title: "Mzdová dávka importovaná",
      description:
        "Mzdová dávka bola načítaná, opatrená kontrolným súčtom a uložená.",
    },
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma, ku ktorej mzdy patria.",
      },
      sourceFormat: {
        label: "Ako to zadáte?",
        description: "Nahrajte alebo vložte súbor, alebo sumy napíšte ručne.",
      },
      payrollPeriod: {
        label: "Mzdový mesiac",
        description: "Mesiac, za ktorý sa mzda vypláca.",
        placeholder: "2026-01",
      },
      payDate: {
        label: "Deň výplaty",
        description:
          "Skontroluj navrhnutý dátum. Uveď deň, kedy si mzdu vyplatil alebo ju plánuješ vyplatiť.",
        placeholder: "2026-02-10",
      },
      currency: {
        label: "Mena",
        description: "Len ak to nie je mena firmy.",
        placeholder: "EUR",
      },
      sourceFileName: {
        label: "Názov súboru",
        description: "Aby ste súbor neskôr našli.",
        placeholder: "mzdy-2026-01.csv",
      },
      rawPayload: {
        label: "Alebo vložte obsah sem",
        description: "Presne tak, ako ho vytvoril mzdový program.",
        placeholder: "Vložte obsah súboru",
      },
      manualLines: {
        label: "Ručné súhrnné riadky (JSON)",
        description:
          "Zoznam riadkov zamestnancov, všetky sumy v celých centoch.",
      },
      notes: {
        label: "Poznámky",
        description: "Voliteľné interné poznámky k dávke.",
        placeholder: "Bežné mesačné mzdy",
      },
      idempotencyKey: {
        label: "Kľúč idempotencie",
        description:
          "Voliteľný kľúč: opakované volanie vráti tú istú dávku namiesto druhého importu.",
        placeholder: "import-2026-01-v1",
      },
    },
    response: {
      id: "ID dávky",
      idempotentReplay: "Opakované volanie",
    },
    widget: {
      back: "Späť",
      submit: "Skontrolovať a uložiť",
      reconciledTitle: "Uložené. Sumy sedia.",
      draftTitle: "Uložené, ale sumy nesedia",
      resultSummary:
        "{{batchNumber}} · {{status}} · zamestnanci: {{employees}} · hrubé {{gross}} · čisté {{net}}",
      reviewAndPost: "Skontrolovať a zaúčtovať",
      backToList: "Všetky mzdy",
      insertSample: "Vložiť príklad",
      csvHeaderHint:
        "Použite názvy stĺpcov z mzdového programu. Nerozpoznané stĺpce môžete priradiť nižšie.",
      mapColumns: "Priradiť stĺpce miezd",
      noColumn: "Nie je vybraný žiadny stĺpec",
      sourceColumn: "Stĺpec {{index}}: {{header}}",
      useColumns: "Použiť tieto stĺpce",
      downloadSample: "Stiahnuť vzorový súbor CSV",
      liveBalanced: "Sumy sedia",
      liveUnbalanced: "Sumy nesedia",
      liveSummary:
        "zamestnanci: {{employees}} · hrubé {{gross}} · čisté {{net}} · rozdiel {{discrepancy}}",
      liveInvalid: "Zatiaľ neúplné alebo nečitateľné",
      liveInvalidMessage: "Skontrolujte riadok {{line}}.",
      chooseFile: "Vybrať súbor",
      otherFile: "Vybrať iný súbor",
      dropHint:
        "Vyber tabuľku (.csv) alebo dátový súbor (.json či .txt) od svojej účtovnej kancelárie.",
    },
  },
  post: {
    title: "Zaúčtovať mzdy",
    titleShort: "Zaúčtovať mzdy",
    description: "Jeden zápis za celé mzdy. Dá sa zrušiť.",
    success: {
      title: "Hotovo",
      description: "Mzdový doklad bol zaúčtovaný alebo stornovaný.",
    },
    fields: {
      batchId: {
        label: "Mzdová dávka",
        description: "Mzdová dávka na zaúčtovanie alebo storno.",
      },
      action: {
        label: "Čo chcete urobiť?",
        description: "Zaúčtovať dávku do hlavnej knihy alebo ju stornovať.",
      },
      idempotencyKey: {
        label: "Kľúč idempotencie",
        description:
          "Opakovanie s rovnakým kľúčom vráti pôvodný výsledok bez dvojitého zaúčtovania.",
        placeholder: "post-pay-2026-01-001",
      },
      reversalDate: {
        label: "Zrušiť k dátumu",
        description: "Prázdne znamená deň výplaty.",
        placeholder: "2026-02-10",
      },
      reversalReason: {
        label: "Prečo?",
        description: "Zostane pri zápise.",
        placeholder: "Chybné spracovanie miezd",
      },
    },
    response: {
      id: "ID dávky",
      journalEntryId: "ID účtovného dokladu",
      reversalJournalEntryId: "ID storno dokladu",
    },
    widget: {
      back: "Späť",
      submitPost: "Zaúčtovať teraz",
      submitReverse: "Zrušiť zaúčtovanie",
      postedSummary: "{{batchNumber}} · {{status}} · hrubé {{gross}}",
      viewList: "Všetky mzdy",
      journalHeading: "V účtovníctve",
      glNotice: "Mesiac dňa výplaty musí byť ešte otvorený.",
    },
  },
};
