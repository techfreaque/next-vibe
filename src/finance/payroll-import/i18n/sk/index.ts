import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    finance: "financie",
    payroll: "mzdy",
    import: "import",
    reconciliation: "odsúhlasenie",
  },
  disclaimer:
    "Návrh na kontrolu: pred zaúčtovaním nechajte mzdového účtovníka skontrolovať mzdové sumy a priradenie účtov.",
  enums: {
    batchStatus: {
      DRAFT: "Návrh",
      RECONCILED: "Odsúhlasená",
      POSTED: "Zaúčtovaná",
      REVERSED: "Stornovaná",
    },
    importFormat: {
      CSV_STANDARD: "Štandardné CSV",
      JSON_V1: "JSON v1",
      MANUAL_SUMMARY: "Ručné súhrnné riadky",
    },
    postAction: {
      POST: "Zaúčtovať mzdy do hlavnej knihy",
      REVERSE: "Stornovať zaúčtované mzdy",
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
    invalidDate: "Dátum musí byť platný dátum vo formáte RRRR-MM-DD.",
    invalidReversalDate:
      "Dátum storna musí byť platný dátum (RRRR-MM-DD) v deň výplaty alebo neskôr.",
    idempotencyConflict:
      "Tento kľúč idempotencie už bol použitý pre inú mzdovú dávku.",
    duplicatePayload:
      "Presne tieto mzdové údaje už boli importované ako dávka {{batchNumber}}.",
    mappingAccountInvalid:
      "Každý mzdový účet musí byť aktívny účtovateľný účet tejto firmy.",
    mappingAccountTypeMismatch:
      "Účet {{account}} má nesprávny typ pre túto mzdovú položku (nákladové účty pre mzdové náklady, účty záväzkov pre odvody).",
    mappingMissing:
      "Pred zaúčtovaním nastavte priradenie mzdových účtov pre túto firmu.",
    mappingOtherDeductionsMissing:
      "Dávka obsahuje ostatné zrážky, preto musí byť priradený účet záväzkov z ostatných zrážok.",
    alreadyPosted: "Táto mzdová dávka je už zaúčtovaná.",
    alreadyReversed: "Táto mzdová dávka je už stornovaná.",
    notPosted: "Stornovať možno iba zaúčtované mzdové dávky.",
    unbalancedBatch:
      "Mzdová dávka nie je vyrovnaná. Každý riadok aj súčet dávky musia spĺňať: hrubá mzda = čistá mzda + daň + odvody zamestnanca + ostatné zrážky.",
    periodClosed:
      "Pre dátum zaúčtovania alebo storna neexistuje otvorené účtovné obdobie.",
    exchangeRateMissing:
      "Pre deň výplaty nie je k dispozícii kurz z {{from}} na {{to}}.",
    postingFailed:
      "Vyrovnaný mzdový účtovný doklad sa nepodarilo vytvoriť ani zaúčtovať.",
    reversalFailed: "Mzdový účtovný doklad sa nepodarilo stornovať.",
    bankMatchedEntry:
      "Mzdový doklad je spárovaný s položkou bankového výpisu a nemožno ho stornovať.",
    parse: {
      emptyPayload: "Mzdové údaje sú prázdne.",
      invalidHeader:
        "Hlavička CSV musí byť: employeeRef,costCentreCode,gross,employerSocial,employerHealth,employeeSocial,employeeHealth,incomeTax,otherDeductions,netPayable",
      invalidJson:
        "Údaje JSON sú poškodené alebo nezodpovedajú mzdovému formátu JSON v1.",
      invalidRowColumnCount: "Riadok {{line}} nemá presne 10 stĺpcov.",
      invalidEmployeeRef:
        "Riadok {{line}} má prázdny alebo príliš dlhý identifikátor zamestnanca.",
      invalidAmount:
        "Riadok {{line}} má chýbajúcu, zápornú alebo neplatnú sumu (najviac 2 desatinné miesta).",
      noLines: "Mzdové údaje neobsahujú žiadne riadky zamestnancov.",
      tooManyLines: "Mzdová dávka môže mať najviac 5000 riadkov zamestnancov.",
      totalTooLarge: "Súčet dávky prekračuje podporovanú maximálnu sumu.",
    },
  },
  list: {
    title: "Import miezd z externého programu",
    titleShort: "Import miezd",
    description:
      "Importujte mzdové doklady z mzdového programu, odsúhlaste ich na cent a zaúčtujte jedným vyrovnaným dokladom do hlavnej knihy.",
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
      totalGross: "Hrubé mzdy",
      totalEmployerSocial: "Sociálne poistenie zamestnávateľa",
      totalEmployerHealth: "Zdravotné poistenie zamestnávateľa",
      totalEmployeeSocial: "Sociálne poistenie zamestnanca",
      totalEmployeeHealth: "Zdravotné poistenie zamestnanca",
      totalIncomeTax: "Zrazený preddavok na daň",
      totalOtherDeductions: "Ostatné zrážky",
      totalNetPayable: "Čisté mzdy na výplatu",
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
      configureAccounts: "Nastaviť účty",
      importPayroll: "Importovať mzdy",
      allStatuses: "Všetky",
      disclaimerTitle: "Potrebná kontrola účtovníkom",
      profileNotConfiguredTitle: "Pre túto krajinu nie je nastavené",
      profileNotConfiguredMessage:
        "Pre krajinu tejto firmy zatiaľ neexistuje mzdový profil. Mzdy môžete importovať, odsúhlasiť a zaúčtovať na účty, ktoré si priradíte sami. Návrhy účtov sa zobrazia po nastavení krajiny.",
      profileDraftTitle: "Profil krajiny je návrh, potrebná kontrola",
      profileDraftMessage:
        "Navrhované účty pre túto krajinu sú návrh. Pred zaúčtovaním nechajte mzdového účtovníka potvrdiť priradenie odvodov.",
      mappingHeading: "Priradenie mzdových účtov",
      mappingSubtitle: "Účty hlavnej knihy pre každý riadok mzdového dokladu.",
      mappingEmptyTitle: "Účty zatiaľ nie sú priradené",
      mappingEmptyMessage:
        "Pred zaúčtovaním dávky priraďte mzdové položky k účtom.",
      suggestedLabel: "Návrh: {{code}}",
      notMapped: "Nepriradené",
      batchesHeading: "Mzdové dávky",
      emptyTitle: "Zatiaľ žiadne mzdové dávky",
      emptyMessage:
        "Importujte CSV, JSON alebo súhrnné riadky z mzdového programu.",
      employeesCount: "Zamestnanci: {{count}}",
      payDateLabel: "Výplata {{date}}",
      balancedYes: "Vyrovnaná",
      balancedNo: "Nevyrovnaná",
      details: "Detaily",
      hideDetails: "Skryť detaily",
      postAction: "Skontrolovať a zaúčtovať",
      reverseAction: "Stornovať",
      discrepancyHeading: "Dávka nie je vyrovnaná",
      discrepancyMessage:
        "Rozdiel {{amount}}. Opravte zdrojové údaje a importujte znova. Nevyrovnanú dávku nemožno zaúčtovať.",
      previewHeading: "Náhľad účtovného dokladu",
      sideDebit: "Má dať",
      sideCredit: "Dal",
      pageInfo: "Strana {{page}} z {{total}}",
      previous: "Späť",
      next: "Ďalej",
    },
  },
  mapping: {
    title: "Priradenie mzdových účtov",
    titleShort: "Mzdové účty",
    description:
      "Vyberte účty hlavnej knihy, na ktoré sa zaúčtuje mzdová dávka.",
    success: {
      title: "Priradenie uložené",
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
      submit: "Uložiť priradenie",
      savedMessage: "Mzdové dávky tejto firmy sa zaúčtujú na uložené účty.",
      backToList: "Späť na mzdové dávky",
      hint: "Odvody zamestnanca aj zamestnávateľa idú na rovnaké účty záväzkov voči Sociálnej a zdravotnej poisťovni.",
    },
  },
  import: {
    title: "Import mzdového dokladu",
    titleShort: "Importovať mzdy",
    description:
      "Vložte alebo nahrajte mzdový doklad. Sumy sa prevedú presne na centy a každý riadok aj súčet dávky sa overia mzdovým vzorcom.",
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
        label: "Formát",
        description: "Formát mzdových údajov.",
      },
      payrollPeriod: {
        label: "Mzdové obdobie",
        description: "Mesiac miezd vo formáte RRRR-MM.",
        placeholder: "2026-01",
      },
      payDate: {
        label: "Deň výplaty",
        description: "Dátum zaúčtovania dokladu vo formáte RRRR-MM-DD.",
        placeholder: "2026-02-10",
      },
      currency: {
        label: "Mena",
        description: "Trojpísmenový kód meny ISO. Predvolene mena firmy.",
        placeholder: "EUR",
      },
      sourceFileName: {
        label: "Názov zdrojového súboru",
        description: "Voliteľný názov exportovaného mzdového súboru.",
        placeholder: "mzdy-2026-01.csv",
      },
      rawPayload: {
        label: "Mzdové údaje",
        description:
          "Text CSV alebo JSON presne tak, ako ho exportoval mzdový program.",
        placeholder: "employeeRef,costCentreCode,gross,...",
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
      submit: "Importovať dávku",
      reconciledTitle: "Dávka odsúhlasená",
      draftTitle: "Uložené ako návrh, zistený rozdiel",
      resultSummary:
        "{{batchNumber}} · {{status}} · zamestnanci: {{employees}} · hrubé {{gross}} · čisté {{net}}",
      reviewAndPost: "Skontrolovať a zaúčtovať",
      backToList: "Späť na mzdové dávky",
      insertSample: "Vložiť testovací príklad",
      csvHeaderHint:
        "Hlavička: employeeRef,costCentreCode,gross,employerSocial,employerHealth,employeeSocial,employeeHealth,incomeTax,otherDeductions,netPayable",
      liveBalanced: "Údaje sú vyrovnané",
      liveUnbalanced: "Údaje nie sú vyrovnané",
      liveSummary:
        "zamestnanci: {{employees}} · hrubé {{gross}} · čisté {{net}} · rozdiel {{discrepancy}}",
      liveInvalid: "Údaje sa nedajú načítať",
      liveInvalidMessage: "Skontrolujte údaje okolo riadku {{line}}.",
    },
  },
  post: {
    title: "Zaúčtovanie miezd",
    titleShort: "Zaúčtovať mzdy",
    description:
      "Zaúčtujte odsúhlasenú mzdovú dávku jedným vyrovnaným dokladom do hlavnej knihy alebo stornujte zaúčtovanú dávku.",
    success: {
      title: "Mzdový doklad aktualizovaný",
      description: "Mzdový doklad bol zaúčtovaný alebo stornovaný.",
    },
    fields: {
      batchId: {
        label: "Mzdová dávka",
        description: "Mzdová dávka na zaúčtovanie alebo storno.",
      },
      action: {
        label: "Akcia",
        description: "Zaúčtovať dávku do hlavnej knihy alebo ju stornovať.",
      },
      idempotencyKey: {
        label: "Kľúč idempotencie",
        description:
          "Opakovanie s rovnakým kľúčom vráti pôvodný výsledok bez dvojitého zaúčtovania.",
        placeholder: "post-pay-2026-01-001",
      },
      reversalDate: {
        label: "Dátum storna",
        description:
          "Predvolene deň výplaty. Musí byť v ten deň alebo neskôr a v otvorenom období.",
        placeholder: "2026-02-10",
      },
      reversalReason: {
        label: "Dôvod storna",
        description: "Voliteľná poznámka k stornu.",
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
      submitPost: "Zaúčtovať do hlavnej knihy",
      submitReverse: "Stornovať doklad",
      postedSummary: "{{batchNumber}} · {{status}} · hrubé {{gross}}",
      viewList: "Späť na mzdové dávky",
      journalHeading: "Riadky účtovného dokladu",
      glNotice:
        "Na zaúčtovanie potrebujete otvorené obdobie pre deň výplaty, uložené priradenie účtov a dávku vyrovnanú na cent.",
    },
  },
};
