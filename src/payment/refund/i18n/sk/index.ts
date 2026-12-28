import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  opsMail: {
    refunded: "Vrátenie sumy {{amount}} je potvrdené.",
    disputed: "K platbe kartou vo výške {{amount}} bol zaznamenaný spor.",
    action: "Čo urobiť",
    disputeNext: "Skontrolujte spor a lehotu na odpoveď.",
    noticeNext: "Overte, či zákazník dostal oznámenie.",
    done: "Vrátenie je zaevidované. Ďalšie kroky nie sú potrebné.",
    trigger: "Spúšťač",
    provider: "Poskytovateľ",
    amount: "Suma",
    fees: "Ponechané pôvodné poplatky za spracovanie",
    disputeFees: "Poplatky za upozornenie vydavateľa karty a spor",
    providerReason: "Dôvod uvedený poskytovateľom",
    risk: "Riziko",
    signals: "Signály",
    hold: "Dôvod rozhodnutia o pozastavení",
    customerMail: "E-mail zákazníkovi",
    reference: "Referencia",
    payment: "Platba",
    case: "Prípad",
    dossier: "Spis",
    unavailable: "nedostupné",
    none: "žiadne záznamy",
    issuerDispute: "spor od vydavateľa karty",
    manual: "ochranné vrátenie platby správcom",
    blockedCard:
      "automatické vrátenie platby po zhode s účtom so zablokovanou kartou",
    riskRule: "automatické vrátenie platby podľa pravidla pre riziká",
    issuerAlert: "automatické vrátenie platby po upozornení vydavateľa karty",
    automatic: "automatické vrátenie platby poskytovateľom",
    admin: "vrátenie platby správcom",
    duplicate: "automatické vrátenie duplicitnej platby po zmene karty",
    standard: "vrátenie platby poskytovateľom",
    flagged:
      "Automatické vrátenie platby: vydavateľ karty alebo zákazník v centre riešenia sporov nahlásil {{payment}}",
    thisPayment: "túto platbu",
    otherPayment: "platbu {{id}} toho istého zákazníka",
    sent: "odoslaný",
    pending: "čaká sa",
    unconfirmed: "nepotvrdený",
    providerUnknown: "doručenie poskytovateľom neznáme",
    notSent: "neodoslaný",
  },
  title: "Skontrolovať vrátenie platby cez Stripe",
  titleShort: "Vrátenie platby",
  description:
    "Vyhľadajte platbu, vyberte čiastočné vrátenie alebo zvyšnú sumu a pred potvrdením skontrolujte údaje.",
  category: "Vrátenie platieb",

  tags: {
    refund: "vrátenie platby",
    transaction: "transakcia",
  },

  success: {
    created: "Platba bola úspešne vrátená.",
  },

  reason: {
    requestedByCustomer: "Na žiadosť zákazníka",
  },

  form: {
    title: "Formulár na vrátenie platby",
    description: "Zadajte údaje o vrátení platby.",
    fields: {
      transactionId: {
        label: "ID transakcie",
        description: "ID transakcie, za ktorú sa má vrátiť platba",
        placeholder: "Zadajte ID transakcie",
      },
      amount: {
        label: "Suma na vrátenie",
        description: "Nepovinná čiastočná náhrada v mene transakcie",
        placeholder: "Zadajte sumu",
      },
      reason: {
        label: "Dôvod vrátenia platby",
        description: "Dôvod náhrady",
        placeholder: "Zadajte dôvod",
      },
      confirmationId: {
        label: "ID potvrdenia",
        description:
          "Ak odpoveď neprišla, zopakuj žiadosť s rovnakým ID: peniaze sa vrátia iba raz.",
      },
      metadata: {
        label: "Metadáta",
        description: "Doplňujúce metadáta o vrátení platby",
        placeholder: "Zadajte metadáta vo formáte JSON",
      },
    },
  },

  widget: {
    transactionDetails: "Uložená transakcia",
    customerEmail: "Zákaznícka pošta",
    customerId: "ID zákazníka",
    originalAmount: "Pôvodný náboj",
    chooseTransaction: "Vyhľadať platbu",
    enterTransaction:
      "Otvor platbu v zozname transakcií a skontroluj účtovanú sumu a výšku refundácie.",
    transactionDate: "Dátum zaúčtovania",
    lookupLoading: "Načítavam uloženú transakciu",
    transactionMissing: "Transakcia nebola nájdená",
    lookupFailed: "Nepodarilo sa načítať transakciu",
    retryLookup: "Vyhľadávanie",
    amountExceedsCharge: "Zadajte sumu až do pôvodného poplatku.",
    confirmRemaining: "Stripe vráti zvyšok v {{currency}}.",
    confirmAmount: "Čiastočná náhrada: {{amount}} ({{currency}}).",
    title: "Preskúmanie vrátenia Stripe",
    amountHelp:
      "Zadajte sumu čiastočného vrátenia. Ak chcete vrátiť celý zvyšok, vyberte „Skontrolovať zvyšnú sumu“.",
    review: "Skontrolovať čiastočné vrátenie",
    reviewRemaining: "Skontrolovať zvyšnú sumu",
    reasonRequired: "Uveďte dôvod vrátenia platby.",
    validPartialAmount:
      "Zadajte kladnú sumu s najviac dvoma desatinnými miestami.",
    confirmTitle: "Potvrdiť vrátenie platby cez Stripe",
    confirmDescription:
      "Stripe vráti platbu pre {{email}}. Touto akciou sa vrátia peniaze.",
    confirm: "Vydané náhrady",
    cancel: "Zrušiť",
  },

  post: {
    title: "Vrátiť platbu",
    description: "Spracovať vrátenie platby",
    response: {
      success: "Platba bola úspešne vrátená.",
      message: "Stavová správa",
      refund: {
        title: "Podrobnosti o vrátení platby",
        description: "Údaje o spracovanom vrátení platby",
        id: "ID vrátenia platby",
        userId: "ID používateľa",
        transactionId: "ID transakcie",
        stripeRefundId: "ID vrátenia platby v Stripe",
        amount: "Suma na vrátenie",
        currency: "Mena",
        status: "Stav vrátenia platby",
        reason: "Dôvod vrátenia platby",
        createdAt: "Čas vytvorenia",
        updatedAt: "Čas aktualizácie",
      },
    },
    errors: {
      validation: {
        title: "Neplatné údaje",
        description: "Neplatné parametre vrátenia platby",
        ineligible: "Táto transakcia nie je oprávnená na vrátenie Stripe.",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Požadované overenie",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Prístup zamietnutý",
      },
      notFound: {
        detail: "Nenájdená žiadna transakcia s id {{transactionId}}",
        title: "Nenašlo sa",
        description: "Transakcia nebola nájdená",
      },
      server: {
        detail: "Platbu sa nepodarilo vrátiť: {{error}}",
        noPaymentIntent:
          "Táto transakcia nemá žiadne prepojené platby Stripe, takže to nemôže byť vrátené",
        title: "Chyba servera",
        description: "Nastala chyba interného servera",
      },
      network: {
        title: "Chyba siete",
        description: "Chyba sieťového pripojenia",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neočakávaná chyba",
      },
      conflict: {
        title: "Konflikt",
        description: "Konflikt pri vrátení platby",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
    },
    success: {
      title: "Úspech",
      description: "Platba bola úspešne vrátená.",
    },
  },
};
