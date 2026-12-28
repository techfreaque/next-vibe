import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "platba",
    bill: "dodavatelska-faktura",
    ap: "zavazky",
    paymentBatch: "platobny-balik",
    sepa: "sepa",
  },
  disclaimer:
    "Platobný súbor bol vygenerovaný na manuálne nahratie do vašej banky. Pred autorizáciou vykonania skontrolujte IBANy a sumy v internetovom bankovníctve.",
  enums: {
    batchStatus: {
      DRAFT: "Koncept",
      PENDING_APPROVAL: "Čaká na schválenie",
      APPROVED: "Schválený",
      EXPORTED: "Exportovaný",
      CANCELLED: "Zrušený",
    },
    approvalAction: {
      approve: "Schváliť balík",
      reject: "Zamietnuť balík",
      cancel: "Zrušiť balík",
    },
    exportFormat: {
      sepa_pain001: "SEPA pain.001.001.03 XML",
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
      "Nevieme, z ktorého účtu platiť. Zadajte svoj IBAN tu alebo ho raz uložte v nastaveniach platieb.",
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
      totalCount: "Celkom balíkov",
      batches: "Platobné balíky",
      batchNumber: "Číslo balíka",
      status: "Stav",
      currency: "Mena",
      controlSum: "Kontrolný súčet",
      itemCount: "Položky",
      requestedExecutionDate: "Dátum vykonania",
      debtorIban: "IBAN platiteľa",
      revision: "Revízia",
      createdAt: "Vytvorené",
    },
    widget: {
      allStatuses: "Všetky",
      prepareBatch: "Nová platobná dávka",
      emptyTitle: "Zatiaľ žiadne platobné dávky",
      emptyMessage:
        "Vyberte schválené faktúry na úhradu a získajte jeden súbor pre banku.",
      itemsCount: "{{count}} faktúr",
      executionDate: "Úhrada {{date}}",
      pageInfo: "Strana {{page}} z {{total}}",
      previous: "Predchádzajúca",
      next: "Ďalšia",
      allCompanies: "Všetky spoločnosti",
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
        description: "IBAN platobného účtu (overený Mod-97)",
        placeholder: "Z údajov vašej firmy",
      },
      debtorBic: {
        label: "Váš BIC",
        description: "Voliteľný SWIFT/BIC kód platobnej banky",
        placeholder: "Z údajov vašej firmy",
      },
      billIds: {
        label: "ID schválených faktúr",
        description:
          "Voliteľný zoznam ID schválených faktúr s uloženými bankovými údajmi",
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
      back: "Späť",
      debtorSection: "Uhradiť z iného účtu",
      billsSection: "Ktoré faktúry chcete uhradiť?",
      selectCompanyFirst: "Vyberte firmu a zobrazia sa jej schválené faktúry.",
      noApprovedBills:
        "Žiadne schválené faktúry. Najprv schváľte dodávateľskú faktúru.",
      selectBill: "Zaradiť",
      creditorIban: "IBAN dodávateľa",
      creditorBic: "BIC dodávateľa",
      remittanceInfo: "Správa pre prijímateľa",
      amount: "Suma platby",
      summaryTitle: "Spolu",
      selectedCount: "Faktúry",
      controlSum: "Na úhradu",
      currencyLabel: "Mena balíka",
      submitButton: "Vytvoriť dávku",
      dryRunTitle: "Všetko je v poriadku",
      dryRunMessage:
        "Faktúry: {{count}}, spolu {{total}}. Zatiaľ sa nič neuložilo. Vytvorte dávku nižšie.",
      idempotentReplay:
        "Bol vrátený existujúci balík pre tento kľúč idempotencie.",
      viewBatch: "Otvoriť dávku",
      prepareAnother: "Pripraviť ďalší balík",
      billTotalLabel: "Celkom faktúra: {{amount}}",
      noGlMutationNotice:
        "Príprava platobného balíka nikdy nemení zostatky dodávateľských faktúr ani zápisy v hlavnej knihe.",
      savedAccount: "Uložené pri dodávateľovi",
    },
  },
  get: {
    title: "Detail platobného balíka",
    titleShort: "Detail balíka",
    description:
      "Skontrolujte platobné inštrukcie, stav schválenia štyrmi očami a históriu exportov.",
    success: {
      title: "Platobný balík načítaný",
      description: "Detail platobného balíka bol načítaný.",
    },
    fields: {
      batchId: {
        label: "Platobný balík",
        description: "Identifikátor platobného balíka",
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
      back: "Späť",
      submit: "Načítať balík",
      reviewAndApprove: "Skontrolovať a schváliť",
      exportFile: "Exportovať platobný súbor",
      selfApprovalNoticeTitle: "Aktívna separácia maker-checker",
      selfApprovalNoticeBody:
        "Tento balík ste pripravili vy. Pred exportom ho musí skontrolovať a schváliť iný správca alebo vlastník spoločnosti.",
      metricTotal: "Kontrolný súčet",
      metricItems: "Príkazy",
      metricExecutionDate: "Dátum vykonania",
      metricRevision: "Revízia",
      detailsSection: "Údaje balíka a auditná stopa",
      company: "Spoločnosť",
      debtorName: "Názov platiteľa",
      debtorIban: "IBAN platiteľa",
      debtorBic: "BIC platiteľa",
      preparedBy: "Pripravil (maker)",
      approvedBy: "Skontroloval (checker)",
      approvedAt: "Skontrolované dňa",
      approvalNote: "Poznámka ku kontrole",
      exportedBy: "Exportoval",
      exportedAt: "Exportované dňa",
      exportSha256: "SHA-256 exportu",
      itemsSection: "Platobné inštrukcie",
      supplier: "Dodávateľ",
      billNumber: "Číslo faktúry",
      creditorIban: "IBAN príjemcu",
      creditorBic: "BIC príjemcu",
      remittanceInfo: "Informácia pre príjemcu",
      endToEndId: "End-to-End ID",
      amount: "Suma",
      openAtPrep: "Otvorené pri príprave",
      notYetApproved: "Čaká na schválenie checkerom",
      notYetExported: "Zatiaľ neexportované",
    },
  },
  approve: {
    title: "Schváliť alebo zamietnuť dávku",
    titleShort: "Schváliť",
    description: "Dávku musí schváliť niekto iný ako jej autor.",
    success: {
      title: "Platobný balík aktualizovaný",
      description: "Rozhodnutie o schválení bolo zaznamenané.",
    },
    fields: {
      batchId: {
        label: "Platobný balík",
        description: "Identifikátor platobného balíka",
      },
      action: {
        label: "Rozhodnutie",
        description: "Schváliť, zamietnuť alebo zrušiť tento platobný balík",
      },
      expectedRevision: {
        label: "Verzia",
        description: "Číslo revízie pre optimistickú kontrolu súbehu",
      },
      note: {
        label: "Poznámka ku kontrole",
        description:
          "Voliteľná auditná poznámka k schváleniu alebo zamietnutiu",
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
      back: "Späť",
      submitApprove: "Schváliť",
      submitReject: "Zamietnuť",
      submitCancel: "Zrušiť dávku",
      makerCheckerNotice:
        "Pred schválením sa znova overí, či je každá faktúra stále neuhradená a schválená.",
      selfApprovalBlocked:
        "Túto dávku ste vytvorili vy, preto ju musí schváliť niekto iný z firmy.",
      batchSummary: "{{batchNumber}} · {{count}} faktúr · {{total}}",
      viewBatch: "Späť na balík",
      exportNow: "Exportovať platobný súbor",
    },
  },
  export: {
    title: "Exportovať platobný súbor",
    titleShort: "Exportovať súbor",
    description: "Získajte súbor, ktorý nahráte do internetbankingu.",
    success: {
      title: "Platobný súbor vygenerovaný",
      description: "Platobný súbor bol vygenerovaný a odtlačok bol uložený.",
    },
    fields: {
      batchId: {
        label: "Platobný balík",
        description: "Identifikátor schváleného platobného balíka",
      },
      format: {
        label: "Formát exportu",
        description:
          "SEPA pain.001.001.03 XML pre EUR balíky alebo CSV/JSON prehľad pre akúkoľvek menu",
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
      itemCount: "Položky",
      controlSum: "Kontrolný súčet",
      sha256: "SHA-256 odtlačok",
      content: "Obsah súboru",
      disclaimer: "Upozornenie k nahratiu do banky",
      exportedAt: "Exportované dňa",
    },
    widget: {
      back: "Späť",
      generateButton: "Vygenerovať platobný súbor",
      downloadButton: "Stiahnuť {{fileName}}",
      copyButton: "Kopírovať obsah súboru",
      copiedButton: "Skopírované",
      copyFailedButton: "Kopírovanie zlyhalo",
      previewButton: "Náhľad vygenerovaného súboru",
      sha256Label: "SHA-256 odtlačok",
      fileNameLabel: "Názov súboru",
      formatLabel: "Formát",
      disclaimerTitle: "Vyžaduje sa manuálne nahratie do banky",
      nonEurNotice:
        "Balíky v inej mene ako EUR sa exportujú ako štruktúrovaný CSV alebo JSON prehľad.",
      viewBatch: "Späť na balík",
    },
  },
};
