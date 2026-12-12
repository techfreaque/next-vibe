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
    emptyItems:
      "Vyberte aspoň jednu schválenú faktúru na prípravu platobného balíka.",
    duplicateBillInRequest:
      "Faktúra {{billId}} je v tomto balíku uvedená viackrát.",
    billNotFound: "Faktúra {{billId}} sa v tejto spoločnosti nenašla.",
    billNotApproved:
      "Faktúra {{billNumber}} má stav {{status}} a pred zaradením do platobného balíka musí byť v stave APPROVED.",
    mixedCurrencies:
      "Všetky faktúry v platobnom balíku musia mať rovnakú menu (nájdené {{first}} a {{other}}).",
    billZeroOpenAmount:
      "Faktúra {{billNumber}} nemá žiadny neuhradený zostatok.",
    amountExceedsOpen:
      "Požadovaná suma {{requested}} pre faktúru {{billNumber}} prekračuje jej otvorený zostatok {{open}}.",
    billInActiveBatch:
      "Faktúra {{billNumber}} je už zaradená v aktívnom platobnom balíku {{batchNumber}}.",
    missingDebtorIban:
      "Zadajte IBAN platiteľa alebo najprv nastavte bankové údaje spoločnosti.",
    invalidDebtorIban:
      "IBAN platiteľa {{iban}} je neplatný (zlyhala kontrola ISO 13616 Mod-97).",
    invalidDebtorBic: "BIC platiteľa {{bic}} je neplatný.",
    missingCreditorIban: "Zadajte IBAN príjemcu pre faktúru {{billNumber}}.",
    invalidCreditorIban:
      "IBAN príjemcu {{iban}} pre faktúru {{billNumber}} je neplatný (zlyhala kontrola ISO 13616 Mod-97).",
    invalidCreditorBic:
      "BIC príjemcu {{bic}} pre faktúru {{billNumber}} je neplatný.",
    selfApprovalForbidden:
      "Porušenie princípu štyroch očí: používateľ, ktorý balík pripravil, ho nemôže schváliť ani zamietnuť. Musí ho skontrolovať iný správca spoločnosti.",
    staleRevision:
      "Tento platobný balík bol medzitým zmenený inou požiadavkou (očakávaná revízia {{expected}}, aktuálna revízia {{current}}). Obnovte dáta a skúste znova.",
    invalidStatusTransition:
      "Akcia {{action}} nie je povolená pri stave balíka {{status}}.",
    billChangedSincePrep:
      "Faktúra {{billNumber}} už nie je spôsobilá na úhradu (stav {{status}}, otvorený zostatok {{open}}, suma v balíku {{amount}}).",
    exportRequiresApproved:
      "Platobný balík musí byť pred exportom schválený (aktuálny stav: {{status}}).",
    sepaRequiresEur:
      "Export SEPA pain.001.001.03 vyžaduje menu EUR (mena balíka je {{currency}}). Použite export CSV alebo JSON.",
    invalidExecutionDate:
      "Zadajte platný dátum splatnosti/vykonania (RRRR-MM-DD).",
  },
  list: {
    title: "Platobné balíky",
    titleShort: "Platobné balíky",
    description:
      "Pripravujte, schvaľujte a exportujte hromadné platobné príkazy dodávateľom pred nahratím do banky.",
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
        placeholder: "EUR",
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
      prepareBatch: "Pripraviť platobný balík",
      emptyTitle: "Zatiaľ žiadne platobné balíky",
      emptyMessage:
        "Pripravte platobný balík zo schválených dodávateľských faktúr pre schválenie princípom štyroch očí a export bankového súboru.",
      itemsCount: "{{count}} faktúr",
      executionDate: "Vykonanie {{date}}",
      pageInfo: "Strana {{page}} z {{total}}",
      previous: "Predchádzajúca",
      next: "Ďalšia",
      allCompanies: "Všetky spoločnosti",
    },
  },
  create: {
    title: "Pripraviť platobný balík",
    titleShort: "Pripraviť balík",
    description:
      "Zoskupte schválené dodávateľské faktúry v jednej mene do platobného balíka na schválenie princípom štyroch očí.",
    success: {
      title: "Platobný balík pripravený",
      description:
        "Balík bol pripravený na kontrolu. Zostatky záväzkov ani účtovné zápisy sa nezmenili.",
    },
    fields: {
      companyId: {
        label: "Spoločnosť",
        description: "Spoločnosť uhrádzajúca vybrané dodávateľské faktúry",
      },
      requestedExecutionDate: {
        label: "Požadovaný dátum vykonania",
        description: "Cieľový dátum vykonania v banke (RRRR-MM-DD)",
        placeholder: "2026-12-10",
      },
      debtorName: {
        label: "Názov platiteľa",
        description: "Majiteľ účtu (predvolene bankový profil spoločnosti)",
        placeholder: "Acme s.r.o.",
      },
      debtorIban: {
        label: "IBAN platiteľa",
        description: "IBAN platobného účtu (overený Mod-97)",
        placeholder: "SK3112000000198742637541",
      },
      debtorBic: {
        label: "BIC platiteľa",
        description: "Voliteľný SWIFT/BIC kód platobnej banky",
        placeholder: "GIBASKBX",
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
        label: "Uložiť ako koncept",
        description: "Uložiť v stave KONCEPT namiesto odoslania na schválenie",
      },
      dryRun: {
        label: "Skúšobný náhľad",
        description: "Overiť všetky faktúry a IBANy bez uloženia balíka",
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
      debtorSection: "Účet platiteľa a dátum",
      billsSection: "Vybrať schválené dodávateľské faktúry",
      selectCompanyFirst:
        "Najprv vyberte spoločnosť na načítanie schválených dodávateľských faktúr.",
      noApprovedBills:
        "Pre túto spoločnosť sa nenašli žiadne schválené dodávateľské faktúry.",
      selectBill: "Zaradiť",
      creditorIban: "IBAN príjemcu",
      creditorBic: "BIC príjemcu (voliteľný)",
      remittanceInfo: "Informácia pre príjemcu",
      amount: "Suma platby",
      summaryTitle: "Súhrn balíka",
      selectedCount: "Vybrané faktúry",
      controlSum: "Kontrolný súčet",
      currencyLabel: "Mena balíka",
      submitButton: "Pripraviť balík na schválenie",
      dryRunTitle: "Skúšobná validácia úspešná",
      dryRunMessage:
        "Overených {{count}} faktúr v celkovej sume {{total}}. Žiadny balík nebol uložený.",
      idempotentReplay:
        "Bol vrátený existujúci balík pre tento kľúč idempotencie.",
      viewBatch: "Otvoriť platobný balík",
      prepareAnother: "Pripraviť ďalší balík",
      billTotalLabel: "Celkom faktúra: {{amount}}",
      noGlMutationNotice:
        "Príprava platobného balíka nikdy nemení zostatky dodávateľských faktúr ani zápisy v hlavnej knihe.",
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
    title: "Kontrola platobného balíka",
    titleShort: "Schváliť balík",
    description:
      "Schválenie štyrmi očami pre pripravený platobný balík. Vyžaduje iného správcu spoločnosti ako autora.",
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
        label: "Očakávaná revízia",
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
      submitApprove: "Schváliť platobný balík",
      submitReject: "Zamietnuť platobný balík",
      submitCancel: "Zrušiť platobný balík",
      makerCheckerNotice:
        "Schválenie znova overí, že každá faktúra je stále schválená s dostatočným otvoreným zostatkom, a zapíše vaše ID ako checkera.",
      selfApprovalBlocked:
        "Tento balík ste pripravili vy. Pravidlá štyroch očí zakazujú vlastné schválenie; požiadajte o kontrolu iného správcu spoločnosti.",
      batchSummary: "{{batchNumber}} · {{count}} faktúr · {{total}}",
      viewBatch: "Späť na balík",
      exportNow: "Exportovať platobný súbor",
    },
  },
  export: {
    title: "Exportovať platobný súbor",
    titleShort: "Exportovať súbor",
    description:
      "Vygenerujte ISO 20022 SEPA pain.001.001.03 XML (EUR) alebo štruktúrovaný CSV/JSON prehľad pre schválený balík.",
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
