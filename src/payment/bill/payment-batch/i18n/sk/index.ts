import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  remind: {
    names: "Komu sa pripomenulo",
    success: "Pripomienka",
    already: "Dnes už bola odoslaná pripomienka.",
    sent: "Pripomienka odoslaná: {{names}}",
    description:
      "Každý, kto môže dávku schváliť, dostane upozornenie v aplikácii, najviac raz za deň.",
    titleShort: "Pripomenúť v aplikácii",
    title: "Pripomenúť schválenie",
  },
  tags: {
    payment: "platba",
    bill: "dodavatelska-faktura",
    ap: "zavazky",
    paymentBatch: "platobny-balik",
    sepa: "sepa",
  },
  disclaimer:
    "Nahrajte súbor do internet bankingu. Pred potvrdením tam skontrolujte IBAN-y a sumy.",
  enums: {
    batchStatus: {
      DRAFT: "Koncept",
      PENDING_APPROVAL: "Čaká na schválenie",
      APPROVED: "Schválený",
      EXPORTED: "Súbor pre banku vytvorený",
      CANCELLED: "Zrušená",
      PAID: "Zaplatená",
    },
    approvalAction: {
      approve: "Schváliť",
      reject: "Vrátiť na opravu",
      cancel: "Zrušiť dávku",
      submit: "Poslať na schválenie",
      update: "Aktualizovať dávku",
      paid: "Označiť ako zaplatenú",
    },
    exportFormat: {
      sepa_pain001: "Bankový súbor na prevody (SEPA XML)",
      csv: "CSV prehľad platieb",
      json: "JSON prehľad platieb",
    },
  },
  errors: {
    validation: {
      title: "Chyba validácie",
      description: "Skontrolujte údaje platobného balíka a skúste znova.",
    },
    unauthorized: {
      title: "Nie ste prihlásený",
      description: "Prihláste sa na správu platobných balíkov.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Na túto akciu s platobným balíkom nemáte oprávnenie.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Platobný balík alebo faktúra sa nenašli.",
    },
    conflict: {
      title: "Konflikt",
      description: "Stav platobného balíka neumožňuje túto akciu.",
    },
    server: {
      title: "Chyba servera",
      description: "Platobný balík sa nepodarilo spracovať. Skúste znova.",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Vyskytla sa neočakávaná chyba.",
    },
    network: {
      title: "Chyba siete",
      description: "Skontrolujte pripojenie a skúste znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Máte neuložené zmeny.",
    },
    emptyItems: "Vyberte aspoň jednu faktúru.",
    nothingToPay:
      "Do {{date}} nie sú naplánované žiadne schválené faktúry v {{currency}}.",
    duplicateBillInRequest:
      "Faktúra {{billId}} je v tomto balíku uvedená viackrát.",
    billNotFound: "Faktúra {{billId}} sa v tejto spoločnosti nenašla.",
    mixedCurrencies:
      "Faktúry v {{first}} a {{other}} uhraďte v samostatných dávkach.",
    missingDebtorIban:
      "Chýba účet, z ktorého sa má platiť. Uložte svoj IBAN vo firme v časti „Platobné nastavenia“.",
    invalidDebtorIban:
      "Váš IBAN {{iban}} nie je platný. Skontrolujte preklepy.",
    invalidDebtorBic: "BIC platiteľa {{bic}} je neplatný.",
    invalidCreditorIban:
      "IBAN dodávateľa {{iban}} pri faktúre {{billNumber}} nie je platný. Skontrolujte preklepy.",
    invalidCreditorBic:
      "BIC príjemcu {{bic}} pre faktúru {{billNumber}} je neplatný.",
    selfApprovalForbidden:
      "Túto dávku ste vytvorili vy, preto ju musí schváliť niekto iný z firmy.",
    staleRevision:
      "Niekto medzitým túto dávku zmenil. Načítajte stránku znova a skontrolujte ju ešte raz.",
    invalidStatusTransition: "V tomto stave to nejde: {{status}}.",
    exportRequiresApproved:
      "Súbor pre banku získate po schválení. Aktuálny stav: {{status}}.",
    sepaRequiresEur:
      "Bankový súbor (SEPA) funguje len pre eurá. Pre {{currency}} zvoľte CSV alebo JSON.",
    invalidExecutionDate: "Vyberte deň, keď má banka odoslať peniaze.",
    solveFirst: "Najprv vyriešte toto. {{bills}}",
    nothingLeft: "Žiadna z týchto faktúr sa už nedá zaplatiť. Zrušte dávku.",
    paidInFuture: "Tento deň ešte nenastal. Vyberte deň, keď banka zaplatila.",
    notBooked:
      "{{bill}} sa nepodarilo označiť ako zaplatenú: {{reason}} Predchádzajúce faktúry sú zapísané. Stlačte znova a pokračujte.",
  },
  list: {
    title: "Platobné dávky",
    titleShort: "Platobné dávky",
    description:
      "Zaplaťte viac faktúr dodávateľov jedným súborom pre banku. Najprv ho schváli druhá osoba. Ak pracujete sami, schválite ho vy.",
    success: {
      title: "Platobné balíky načítané",
      description: "Platobné balíky boli úspešne načítané.",
    },
    fields: {
      billIds: {
        label: "Faktúry",
        description: "Len dávky, ktoré zaplatia niektorú z týchto faktúr",
      },
      companyId: {
        label: "Spoločnosť",
        description: "Filtrovať platobné balíky podľa spoločnosti",
      },
      status: {
        label: "Stav",
        description: "Filtrovať podľa stavu schválenia",
        placeholder: "Všetky stavy",
      },
      currency: {
        label: "Mena",
        description: "Filtrovať podľa 3-písmenového ISO kódu meny",
        placeholder: "Všetky meny",
      },
      page: {
        label: "Strana",
        description: "Číslo strany",
      },
      pageSize: {
        label: "Veľkosť strany",
        description: "Počet balíkov na stranu",
      },
    },
    response: {
      suppliers: "Dodávatelia",
      totalCount: "Celkom balíkov",
      batches: "Platobné balíky",
      batchNumber: "Platobná dávka",
      status: "Stav",
      currency: "Mena",
      controlSum: "Spolu",
      itemCount: "Faktúry",
      requestedExecutionDate: "Úhrada dňa",
      debtorIban: "Z účtu",
      revision: "Revízia",
      createdAt: "Vytvorené",
    },
    widget: {
      prepareBatch: "Nová platobná dávka",
      emptyTitle: "Zatiaľ žiadne platobné dávky",
      emptyMessage:
        "Vyberte schválené faktúry na úhradu a získajte jeden súbor pre banku.",
      itemsCount: "Faktúry: {{count}}",
      executionDate: "Úhrada {{date}}",
    },
    search: {
      label: "Hľadať",
      placeholder: "Dodávateľ, faktúra alebo číslo dávky",
      description:
        "Nájde dávky podľa dodávateľa, čísla faktúry alebo čísla dávky.",
    },
  },
  create: {
    title: "Nová platobná dávka",
    titleShort: "Nová platobná dávka",
    description:
      "Vyberte faktúry, ktoré chcete zaplatiť spolu. Dávku schváli druhá osoba. Ak pracujete sami, schválite ju vy. Potom si stiahnete súbor pre banku.",
    success: {
      title: "Dávka uložená",
      description: "Zatiaľ sa nič nezaplatilo. Dávka ukáže ďalší krok.",
    },
    fields: {
      companyId: {
        label: "Spoločnosť",
        description: "Spoločnosť uhrádzajúca vybrané dodávateľské faktúry",
      },
      requestedExecutionDate: {
        label: "Uhradiť dňa",
        description: "Deň, keď má banka odoslať peniaze.",
        placeholder: "2026-12-10",
      },
      debtorName: {
        label: "Majiteľ účtu",
        description: "Majiteľ účtu (predvolene bankový profil spoločnosti)",
        placeholder: "Z údajov vašej firmy",
      },
      debtorIban: {
        label: "Váš IBAN",
        description: "IBAN účtu, z ktorého peniaze odídu",
        placeholder: "Z údajov vašej firmy",
      },
      debtorBic: {
        label: "Váš BIC",
        description: "Voliteľný SWIFT/BIC kód platobnej banky",
        placeholder: "Z údajov vašej firmy",
      },
      selectedBillIds: {
        description:
          "Len tieto faktúry bez ohľadu na deň úhrady. Prázdne vezme všetko naplánované do zvoleného dňa.",
      },
      billIds: {
        label: "ID schválených faktúr",
        description:
          "Voliteľný zoznam ID schválených faktúr s uloženými bankovými údajmi",
      },
      paymentCurrency: {
        label: "Mena",
        description: "Jedna dávka na menu. Prázdne znamená menu firmy.",
      },
      items: {
        label: "Platobné inštrukcie",
        description:
          "Schválené faktúry s IBANom príjemcu, voliteľným BIC, sumou a poznámkou pre príjemcu",
      },
      idempotencyKey: {
        label: "Kľúč idempotencie",
        description:
          "Voliteľný jedinečný kľúč na bezpečné opakovanie vytvorenia balíka",
        placeholder: "batch-2026-12-run-1",
      },
      saveAsDraft: {
        label: "Uložiť ako návrh",
        description: "Zatiaľ len pre vás, bez žiadosti o schválenie.",
      },
      dryRun: {
        label: "Len skontrolovať, neukladať",
        description: "Ukáže, či sú všetky faktúry a čísla účtov správne.",
      },
      batchId: {
        label: "Zmeniť túto dávku",
        description:
          "Zmení existujúcu dávku namiesto vytvorenia novej. Schválenú dávku treba potom schváliť znova.",
      },
    },
    response: {
      skipped: "Vynechané",
      id: "ID balíka",
      batchNumber: "Číslo balíka",
      status: "Stav",
      currency: "Mena",
      itemCount: "Položky",
      controlSum: "Kontrolný súčet",
      revision: "Revízia",
      dryRun: "Skúšobný beh",
      idempotentReplay: "Vrátený existujúci balík",
    },
    widget: {
      nextPayable:
        "Dnes netreba nič zaplatiť. Ďalšia faktúra je naplánovaná na {{date}}, preto je tento deň už vyplnený.",
      summary: "Faktúry: {{count}} · {{amount}}",
      alsoPayable: "Môžeš zaplatiť aj: {{count}}",
      moreOptions: "Zaplatiť z iného účtu",
      noOpenBills: "Nemáš žiadne otvorené faktúry od dodávateľov.",
      back: "Späť",
      billsSection: "Ktoré faktúry chcete uhradiť?",
      selectCompanyFirst: "Vyberte firmu a zobrazia sa jej schválené faktúry.",
      noDueDate: "Dátum splatnosti nie je zadaný",
      remittanceInfo: "Správa pre prijímateľa",
      submitButton: "Poslať na schválenie",
      dryRunTitle: "Všetko je v poriadku. Zatiaľ sa nič neuložilo.",
      dryRunMessage: "Faktúry: {{count}}, spolu {{total}}.",
      idempotentReplay:
        "Bol vrátený existujúci balík pre tento kľúč idempotencie.",
      viewBatch: "Otvoriť dávku",
      saveDraft: "Uložiť koncept",
      checkOnly: "Iba skontrolovať",
      editTitle: "Zmeniť platobnú dávku",
      solveFirst: "Najprv vyriešiť: {{count}}",
      solveFirstHint: "Keď to vyriešite, tieto faktúry môžu ísť do dávky.",
      inRun: "Už v dávke: {{count}}",
      purpose: "Zmeniť účel platby",
      tickedInRun: "Už v inej dávke, preto nie v tejto: {{count}}",
      tickedUnknown:
        "Označené faktúry, ktoré sa tu nedajú zaplatiť: {{count}}. Sú zaplatené, ešte neschválené alebo patria inej firme.",
      tickedNone: "Z označených faktúr nezostala pre túto dávku žiadna.",
    },
  },
  get: {
    title: "Platobná dávka",
    titleShort: "Platobná dávka",
    description:
      "Ktoré faktúry sa platia spolu, z ktorého účtu a kto to schválil.",
    success: {
      title: "Platobná dávka načítaná",
      description: "Platobná dávka načítaná",
    },
    fields: {
      batchId: {
        label: "Platobná dávka",
        description: "Dávka, o ktorú ide.",
      },
    },
    response: {
      id: "ID balíka",
      batchNumber: "Číslo balíka",
      status: "Stav",
      currency: "Mena",
      debtorName: "Názov platiteľa",
      debtorIban: "IBAN platiteľa",
      debtorBic: "BIC platiteľa",
      requestedExecutionDate: "Dátum vykonania",
      itemCount: "Položky",
      controlSum: "Kontrolný súčet",
      revision: "Revízia",
      exportSha256: "SHA-256 exportu",
    },
    widget: {
      giveAccess: "Dať prístup",
      soleApproverBody:
        "Okrem vás firma nemá iného vlastníka ani správcu. Ak má platby kontrolovať druhá osoba, dajte prístup kolegovi.",
      soleApproverTitle: "Túto dávku schválite sami",
      approvers: "Schváliť môžu: {{names}}.",
      discount: "Skonto",
      discountUntil: "Skonto do",
      discountNote: "Odpočítané skonto {{amount}}, platí do {{date}}",
      balanceComparison:
        "Neuhradené pri príprave: {{before}} · Neuhradené teraz: {{now}}",
      createAgain: "Vytvoriť znova s neuhradenými sumami",
      exportFormatHint: "Formát súboru: {{format}}.",
      back: "Späť",
      submit: "Zobraziť",
      reviewAndApprove: "Skontrolovať a schváliť",
      exportFile: "Získať súbor pre banku",
      selfApprovalNoticeTitle: "Schváliť musí niekto iný",
      selfApprovalNoticeBody:
        "Túto dávku ste vytvorili vy. Skontroluje ju niekto iný, potom dostanete súbor pre banku.",
      metricTotal: "Spolu",
      metricExecutionDate: "Zaplatiť dňa",
      detailsSection: "Platba",
      debtorName: "Majiteľ účtu",
      debtorIban: "Účet na úhradu",
      debtorBic: "BIC",
      preparedBy: "Vytvoril(a)",
      approvedBy: "Schválil(a)",
      approvalNote: "Poznámka",
      exportedBy: "Súbor pre banku vytvoril(a)",
      itemsSection: "Faktúry v tejto dávke",
      supplier: "Dodávateľ",
      billNumber: "Faktúra",
      creditorIban: "Účet dodávateľa",
      creditorBic: "BIC príjemcu",
      remittanceInfo: "Správa pre príjemcu",
      endToEndId: "End-to-End ID",
      amount: "Suma",
      openAtPrep: "Otvorené pri príprave",
      edit: "Upraviť",
      cancel: "Zrušiť dávku",
      problemsTitle: "Najprv vyriešte toto",
      problemsBody: "Kým tu niečo nesedí, touto dávkou neodídu žiadne peniaze.",
      updateHint:
        "Aktualizácia prevezme dnešné účty a otvorené sumy. Zaplatené faktúry z dávky vypadnú.",
      draftTitle: "Toto je koncept",
      draftBody: "O schválenie ešte nikto nebol požiadaný.",
      returnedTitle: "{{name}} vracia dávku na opravu",
      returnedBody: "Upravte, čo treba, a pošlite ju znova.",
      approveTitle: "Táto dávka čaká na vaše schválenie",
      approveBody: "Porovnajte sumy a účty s faktúrami.",
      waitingTitle: "Čaká na schválenie",
      approvedTitle: "Schválená. Teraz získajte súbor pre banku",
      approvedBody:
        "Nahráte ho v internetbankingu. Peniaze odídu až po potvrdení tam.",
      exportedTitle: "Nahrajte súbor do svojej banky",
      exportedBody:
        "Keď banka zaplatí, označte tu dávku ako zaplatenú. Ak namiesto toho spárujete bankové pohyby, zmení sa na „Zaplatená“ sama.",
      paidTitle: "Všetky faktúry v tejto dávke sú zaplatené",
      cancelledTitle: "Táto dávka je zrušená",
      cancelledBody: "Jej faktúry sú voľné pre novú dávku.",
      fileAgain: "Získať súbor znova",
      returnedBy: "Vrátil(a)",
      paidOn: "Zaplatené",
      paidTitleOn: "Od {{date}} sú všetky faktúry v tejto dávke zaplatené",
      draftSoleBody:
        "Schvaľovať tu môžete iba vy, preto urobíte oba kroky: odovzdáte na schválenie, potom skontrolujete a schválite.",
      cancelledSettled:
        "Všetky faktúry v nej boli vyrovnané inak. Už nie je čo platiť.",
    },
  },
  approve: {
    title: "Skontrolovať a schváliť",
    titleShort: "Schváliť",
    description: "Dávku musí schváliť niekto iný ako jej autor.",
    success: {
      title: "Rozhodnutie uložené",
      description: "Rozhodnutie uložené",
    },
    fields: {
      batchId: {
        label: "Platobná dávka",
        description: "Dávka, o ktorú ide.",
      },
      action: {
        label: "Rozhodnutie",
        description:
          "Vrátením sa dávka zmení späť na koncept. Zrušením sa faktúry uvoľnia.",
      },
      expectedRevision: {
        label: "Verzia",
        description:
          "Verzia, ktorú ste videli. Ak dávku medzitým niekto zmenil, nič sa neschváli.",
      },
      note: {
        label: "Poznámka",
        description: "Voliteľné. Zostane uložená pri dávke.",
        placeholder: "Čo ste skontrolovali alebo čo treba zmeniť",
      },
      paidOn: {
        label: "Zaplatené dňa",
        description: "Deň, keď banka poslala peniaze.",
      },
    },
    response: {
      id: "ID balíka",
      batchNumber: "Číslo balíka",
      status: "Stav",
      revision: "Revízia",
      approvedByUserId: "Schválil",
      approvedAt: "Schválené dňa",
      approvalNote: "Poznámka ku kontrole",
    },
    widget: {
      selfApprovalAllowed:
        "Nikto iný vo firme schvaľovať nemôže, preto svoju dávku schválite sami. Ešte raz skontrolujte sumy a účty.",
      cancelledBody: "Nič sa nezaplatilo. Faktúry sú voľné pre novú dávku.",
      cancelled: "Dávka {{batchNumber}} je zrušená",
      cancelReasonExample: "Sumy už nesedia",
      cancelReason: "Dôvod zrušenia",
      cancelFreesBody:
        "Nič sa nezaplatí. Faktúry potom môžete zaradiť do novej dávky.",
      cancelFrees: "Tieto faktúry sa znova uvoľnia",
      keepRun: "Ponechať dávku",
      back: "Späť",
      submitApprove: "Schváliť",
      submitReject: "Vrátiť na opravu",
      submitCancel: "Zrušiť dávku",
      makerCheckerNotice:
        "Pred schválením sa znova overí, či je každá faktúra stále neuhradená a schválená.",
      whoCanApprove: "Kto môže schváliť?",
      selfApprovalBlocked:
        "Túto dávku ste vytvorili vy, preto ju musí schváliť niekto iný z firmy.",
      batchSummary: "{{batchNumber}} · Faktúry: {{count}} · {{total}}",
      viewBatch: "Späť na dávku",
      exportNow: "Získať súbor pre banku",
      paidBody:
        "Každá faktúra v tejto dávke sa zaúčtuje ako zaplatená z vášho účtu.",
      cancelExported:
        "Zrušte ju, len ak ste súbor nikdy nenahrali. Ak ho banka už má, peniaze aj tak odídu.",
    },
  },
  export: {
    title: "Získať súbor pre banku",
    titleShort: "Získať súbor pre banku",
    description: "Získajte súbor, ktorý nahráte do internetbankingu.",
    success: {
      title: "Súbor je pripravený",
      description:
        "Nahrajte súbor do internet bankingu. Pred potvrdením tam skontrolujte IBAN-y a sumy.",
    },
    fields: {
      batchId: {
        label: "Platobná dávka",
        description: "Dávka, o ktorú ide.",
      },
      format: {
        label: "Typ súboru",
        description:
          "Pri platbách v eurách banky prijímajú SEPA XML. CSV a JSON fungujú pre každú menu.",
      },
    },
    response: {
      batchId: "ID balíka",
      batchNumber: "Číslo balíka",
      status: "Stav",
      format: "Formát",
      fileName: "Názov súboru",
      mimeType: "MIME typ",
      currency: "Mena",
      itemCount: "Faktúry",
      controlSum: "Spolu",
      sha256: "SHA-256 odtlačok",
      content: "Obsah súboru",
      disclaimer: "Upozornenie k nahratiu do banky",
      exportedAt: "Exportované dňa",
    },
    widget: {
      back: "Späť",
      generateButton: "Vytvoriť súbor",
      downloadButton: "Stiahnuť {{fileName}}",
      copyButton: "Kopírovať obsah súboru",
      copiedButton: "Skopírované",
      copyFailedButton: "Kopírovanie zlyhalo",
      previewButton: "Zobraziť obsah súboru",
      sha256Label: "Kontrolný súčet súboru",
      fileNameLabel: "Názov súboru",
      formatLabel: "Formát",
      disclaimerTitle: "Zatiaľ nie je nič zaplatené",
      nonEurNotice: "SEPA XML funguje len pre dávky v eurách.",
      viewBatch: "Späť na dávku",
    },
  },
  payDay: {
    over: "{{day}} už uplynul. Banka zaplatí najskôr dnes.",
    moved: "{{day}} už uplynul, preto je tu teraz dnešný dátum.",
    short: "Deň uplynul",
  },
  fileAgain: {
    title: "Tento súbor už bol vytvorený",
    body: "Ak banka už má tento súbor, nenahrávajte ho znova. Zaplatila by dvakrát.",
  },
  inRun: {
    open: "Táto faktúra je v dávke {{batchNumber}}. Ak ju chcete zaplatiť inak, najprv ju z dávky vyberte.",
    atBank:
      "Súbor pre banku z dávky {{batchNumber}} s touto faktúrou je už vytvorený. Zapíšte dávku ako zaplatenú. Ak súbor nikdy nebol nahraný do banky, najprv dávku zrušte.",
    label: "V dávke {{batchNumber}}",
    lowers:
      "Táto faktúra je v dávke {{batchNumber}}. Po zaúčtovaní dávka zaplatí len to, čo ešte zostáva. Ak nezostane nič, faktúra z dávky vypadne.",
    approveAgain:
      "Dávka je už schválená. Keďže sa zmení jej suma, niekto ju musí schváliť znova.",
    creditAtBank:
      "Súbor pre banku z dávky {{batchNumber}} už platí celú túto faktúru. Dobropis to nezmení: zostáva voľný pre inú faktúru tohto dodávateľa alebo na vrátenie peňazí.",
    bank: "Táto faktúra je aj v dávke {{batchNumber}}, ktorú ešte žiadna banka nemá. Výpis ukazuje, že tieto peniaze už odišli. Po uložení dávka zaplatí len to, čo ešte zostáva. Ak nezostane nič, faktúra z dávky vypadne.",
    bankPaid:
      "Dávka {{batchNumber}} platí túto faktúru a jej súbor pre banku je už vytvorený. Tento riadok je táto platba.",
    add: "Vložiť do dávky",
  },
  problems: {
    otherRun: "Už je v dávke {{batchNumber}}.",
    paid: "Už je zaplatená.",
    alreadyPaid: "Podľa dokladu už zaplatená.",
    held: "Pozastavená.",
    notApproved: "Faktúra ešte nie je schválená.",
    noAccount: "Chýba bankový účet.",
    invalidAccount: "IBAN nie je platný.",
    ownAccount: "Toto je váš vlastný účet.",
    sharedAccount: "Rovnaký účet ako {{names}}.",
    newAccount: "Dodávateľ má teraz iný účet.",
    unsavedAccount: "Tento účet nie je uložený pri dodávateľovi.",
    unreviewedAccount: "Účet sa zmenil a nikto to neskontroloval.",
    discountOver:
      "Skonto {{discount}} platilo len do {{until}}. Aktualizujte dávku, aby zaplatila celú sumu.",
    tooMuch: "Platí o {{tooMuch}} viac. Ešte otvorené: {{open}}.",
    bankClosed: "{{day}} banky nepracujú. Peniaze odídu až {{payBy}}.",
    late: "Splatná {{due}}, dávka však platí až {{day}}.",
    overdue: "Bola splatná {{due}}. Peniaze odídu najskôr {{day}}.",
    discountMissed:
      "Skonto {{discount}} platí do {{until}}. Tento deň platby je naň neskoro.",
    discountLost:
      "Skonto {{discount}} platilo do {{until}}. Teraz stojí faktúra plnú sumu.",
    discountUnused:
      "Platí plnú sumu, hoci do {{until}} máte ešte nárok na skonto {{discount}}.",
    partOnly: "Platí {{amount}} z {{open}}. Zvyšok zostáva otvorený.",
    duplicate:
      "Podobá sa na faktúru {{otherBill}}. Porovnajte ich, aby ste nezaplatili dvakrát.",
    sharedConfirmed:
      "Rovnaký účet ako {{names}}. Potvrdenie: {{confirmedBy}}, {{confirmedOn}}.",
    sharedConfirmedUnknown:
      "Rovnaký účet ako {{names}}. Je to potvrdené, ale nezapísalo sa kým.",
    warnings: "Pozrite si",
    lookAt: "Pozrite si: {{count}}",
    lookAtNote: "Dávku môžete aj tak uložiť. Zatiaľ nie je nič uložené.",
    leftOut:
      "Splatné faktúry mimo tejto dávky: {{count}}. Čo im chýba, je vyššie.",
    accepted: "Potvrdil(a) {{name}} dňa {{day}}.",
    acceptedNow: "Zapísané s vaším menom.",
    solve: {
      accept: "Je to v poriadku",
      day: "Zmeniť deň",
      payOn: "Zaplatiť {{day}}",
      edit: "Zmeniť platbu",
      otherBill: "Otvoriť druhú faktúru",
      addAccount: "Doplniť účet",
      account: "Skontrolovať účet",
      audit: "Skontrolovať zmenu",
      bill: "Otvoriť faktúru",
      run: "Otvoriť dávku",
      schedule: "Zmeniť platbu",
      update: "Aktualizovať dávku",
    },
  },
};
