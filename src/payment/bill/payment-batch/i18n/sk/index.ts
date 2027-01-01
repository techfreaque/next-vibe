import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  remind: {
    names: "Komu sa pripomenulo",
    success: "Pripomienka",
    already: "Dnes už bola odoslaná pripomienka.",
    sent: "Pripomienka odoslaná: {{names}}",
    description:
      "Každý, kto môže dávku schváliť, dostane upozornenie v aplikácii, najviac raz za deň.",
    titleShort: "Pripomenúť",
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
      EXPORTED: "Exportovaný",
      CANCELLED: "Zrušený",
    },
    approvalAction: {
      approve: "Schváliť",
      reject: "Zamietnuť",
      cancel: "Zrušiť dávku",
    },
    exportFormat: {
      sepa_pain001: "Bankový súbor na prevody (SEPA XML)",
      csv: "CSV prehľad platieb",
      json: "JSON prehľad platieb",
    },
  },
  errors: {
    supplierIbanReviewRequired:
      "Účet na úhradu faktúry {{billNumber}} sa zmenil. Pred uvoľnením platby overte IBAN dodávateľa v audítorských kontrolách.",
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
    billNotApproved:
      "Faktúra {{billNumber}} má stav {{status}} a pred zaradením do platobného balíka musí byť v stave APPROVED.",
    mixedCurrencies:
      "Faktúry v {{first}} a {{other}} uhraďte v samostatných dávkach.",
    billZeroOpenAmount: "Faktúra {{billNumber}} je už celá uhradená.",
    amountExceedsOpen:
      "Požadovaná suma {{requested}} pre faktúru {{billNumber}} prekračuje jej otvorený zostatok {{open}}.",
    billInActiveBatch: "Faktúra {{billNumber}} je už v dávke {{batchNumber}}.",
    missingDebtorIban:
      "Chýba účet, z ktorého sa má platiť. Uložte svoj IBAN vo firme v časti „Platobné nastavenia“.",
    invalidDebtorIban:
      "Váš IBAN {{iban}} nie je platný. Skontrolujte preklepy.",
    invalidDebtorBic: "BIC platiteľa {{bic}} je neplatný.",
    missingCreditorIban: "Zadajte IBAN dodávateľa pre faktúru {{billNumber}}.",
    invalidCreditorIban:
      "IBAN dodávateľa {{iban}} pri faktúre {{billNumber}} nie je platný. Skontrolujte preklepy.",
    invalidCreditorBic:
      "BIC príjemcu {{bic}} pre faktúru {{billNumber}} je neplatný.",
    selfApprovalForbidden:
      "Túto dávku ste vytvorili vy, preto ju musí schváliť niekto iný z firmy.",
    staleRevision:
      "Niekto medzitým dávku zmenil (verzia {{expected}}, teraz {{current}}). Načítajte stránku znova.",
    invalidStatusTransition:
      "Akcia {{action}} nie je povolená pri stave balíka {{status}}.",
    billChangedSincePrep:
      "Faktúra {{billNumber}} už nie je spôsobilá na úhradu (stav {{status}}, otvorený zostatok {{open}}, suma v balíku {{amount}}).",
    exportRequiresApproved:
      "Platobný balík musí byť pred exportom schválený (aktuálny stav: {{status}}).",
    sepaRequiresEur:
      "Bankový súbor (SEPA) funguje len pre eurá. Pre {{currency}} zvoľte CSV alebo JSON.",
    invalidExecutionDate: "Vyberte deň, keď má banka odoslať peniaze.",
  },
  list: {
    title: "Platobné dávky",
    titleShort: "Platobné dávky",
    description:
      "Zaplaťte viac dodávateľských faktúr jedným bankovým súborom. Najprv ho schváli druhá osoba.",
    success: {
      title: "Platobné balíky načítané",
      description: "Platobné balíky boli úspešne načítané.",
    },
    fields: {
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
  },
  create: {
    title: "Nová platobná dávka",
    titleShort: "Nová platobná dávka",
    description:
      "Vyberte faktúry na spoločnú úhradu. Dávku schváli druhá osoba a potom získate súbor pre banku.",
    success: {
      title: "Dávka uložená",
      description: "Zatiaľ sa nič neuhradilo. Teraz dávku schváli druhá osoba.",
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
      accountsMissing:
        "Pri týchto faktúrach ešte chýba bankový účet. Označ jednu a zadaj IBAN.",
      payNext: "Zaplatiť radšej ďalšiu {{date}}",
      plannedLater: "Naplánované na neskôr: {{count}}",
      enterAccount:
        "{{supplier}} nemá uložený bankový účet. Zadaj IBAN sem pre túto platbu alebo ho ulož pri dodávateľovi.",
      bankDetails: "Bankové údaje a správa pre príjemcu",
      moreOptions: "Iný účet, koncept alebo iba kontrola",
      noOpenBills: "Nemáš žiadne otvorené faktúry od dodávateľov.",
      back: "Späť",
      billsSection: "Ktoré faktúry chcete uhradiť?",
      selectCompanyFirst: "Vyberte firmu a zobrazia sa jej schválené faktúry.",
      noDueDate: "Dátum splatnosti nie je zadaný",
      assignedRun: "Už v dávke platieb {{batchNumber}}",
      creditorIban: "IBAN dodávateľa",
      creditorBic: "BIC dodávateľa",
      remittanceInfo: "Správa pre prijímateľa",
      submitButton: "Vytvoriť dávku",
      dryRunTitle: "Všetko je v poriadku",
      dryRunMessage:
        "Faktúry: {{count}}, spolu {{total}}. Zatiaľ sa nič neuložilo. Vytvorte dávku nižšie.",
      idempotentReplay:
        "Bol vrátený existujúci balík pre tento kľúč idempotencie.",
      viewBatch: "Otvoriť dávku",
      savedAccount: "Uložené pri dodávateľovi",
      missingAccount: "Chýba, zadaj ho sem",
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
      currentOpenAmount: "Aktuálna neuhradená suma",
      balanceComparison:
        "Neuhradené pri príprave: {{before}} · Neuhradené teraz: {{now}}",
      balanceWarning: "Táto dávka platí priveľa",
      balanceDifference:
        "{{bills}}: v dávke je {{saved}}, no uhradiť zostáva len {{open}}. To je o {{difference}} viac. Zruš dávku a vytvor ju znova s neuhradenými sumami.",
      createAgain: "Vytvoriť znova s neuhradenými sumami",
      exportFormatHint: "Formát súboru: {{format}}.",
      sepaExportExplanation:
        "Importuj tento súbor do internet bankingu a zadaj viac prevodov naraz.",
      exportAfterApproval: "Súbor môžeš exportovať po schválení.",
      back: "Späť",
      submit: "Zobraziť",
      reviewAndApprove: "Skontrolovať a schváliť",
      exportFile: "Získať súbor pre banku",
      selfApprovalNoticeTitle: "Schváliť musí niekto iný",
      selfApprovalNoticeBody:
        "Túto dávku ste vytvorili vy. Skontroluje ju niekto iný, potom dostanete súbor pre banku.",
      metricTotal: "Spolu",
      metricExecutionDate: "Zaplatiť dňa",
      metricRevision: "Verzia",
      detailsSection: "Platba",
      debtorName: "Majiteľ účtu",
      debtorIban: "Účet na úhradu",
      debtorBic: "BIC",
      preparedBy: "Vytvoril(a)",
      approvedBy: "Schválil(a)",
      approvalNote: "Poznámka",
      exportedBy: "Súbor pre banku vytvoril(a)",
      exportSha256: "Kontrolný súčet súboru",
      itemsSection: "Faktúry v tejto dávke",
      supplier: "Dodávateľ",
      billNumber: "Faktúra",
      creditorIban: "Účet dodávateľa",
      creditorBic: "BIC príjemcu",
      remittanceInfo: "Správa pre príjemcu",
      endToEndId: "End-to-End ID",
      amount: "Suma",
      openAtPrep: "Otvorené pri príprave",
    },
  },
  approve: {
    title: "Schváliť alebo zamietnuť dávku",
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
          "Po zamietnutí alebo zrušení sa faktúry uvoľnia pre inú dávku.",
      },
      expectedRevision: {
        label: "Verzia",
        description:
          "Verzia, ktorú ste videli. Ak dávku medzitým niekto zmenil, nič sa neschváli.",
      },
      note: {
        label: "Poznámka",
        description: "Voliteľné. Zostane uložená pri dávke.",
        placeholder: "Overené IBANy dodávateľov a sumy faktúr",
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
      submitReject: "Zamietnuť",
      submitCancel: "Zrušiť dávku",
      makerCheckerNotice:
        "Pred schválením sa znova overí, či je každá faktúra stále neuhradená a schválená.",
      whoCanApprove: "Kto môže schváliť?",
      selfApprovalBlocked:
        "Túto dávku ste vytvorili vy, preto ju musí schváliť niekto iný z firmy.",
      batchSummary: "{{batchNumber}} · Faktúry: {{count}} · {{total}}",
      viewBatch: "Späť na dávku",
      exportNow: "Získať súbor pre banku",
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
};
