import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  guardianConsent:
    "Ak máte menej ako 18 rokov, na nákup alebo predplatné potrebujete súhlas rodiča alebo iného zákonného zástupcu.",
  // Main checkout titles and descriptions
  title: "Začať platbu za predplatné",
  titleShort: "Platba",
  description: "Vytvoriť platobnú reláciu Stripe pre predplatné",
  category: "Predplatné",

  // Tags
  tags: {
    subscription: "predplatné",
    checkout: "platba",
    stripe: "stripe",
  },

  // Form configuration
  form: {
    title: "Nastavenia platby",
    description: "Nastaviť parametre platobnej relácie",
    fields: {
      planId: {
        label: "Plán predplatného",
        description: "Vyber plán predplatného",
        placeholder: "Vyber plán",
      },
      billingInterval: {
        label: "Interval fakturácie",
        description: "Vyber, ako často chceš platiť",
        placeholder: "Vyber interval fakturácie",
      },
      payOnce: {
        label: "Zaplatiť raz za 30 dní",
        description:
          "UPI, iba v Indii. Jedna platba pokryje 30 dní mesačného plánu a nikdy sa neobnoví.",
      },
      prefillPaymentEmail: {
        label: "Vyplniť môj e-mail na platobnej stránke",
        description:
          "Len pre krypto a platbu kartou cez NOWPayments. Tvoj potvrdený e-mail pošleme spoločnosti ChangeNOW, ktorá túto platobnú stránku prevádzkuje, takže ho netreba prepisovať. Po vypnutí zostane pole prázdne.",
      },
      provider: {
        label: "Poskytovateľ platby",
        description: "Vyber si spôsob platby",
        placeholder: "Vyber poskytovateľa platby",
      },
      metadata: {
        label: "Metadáta",
        description: "Doplňujúce metadáta platobnej relácie",
        placeholder: "Zadajte metadáta vo formáte JSON",
      },
    },
  },

  // Response fields
  response: {
    success: "Platobná relácia bola vytvorená",
    sessionId: "ID relácie Stripe",
    checkoutUrl: "Adresa URL platby",
    message: "Stavová správa",
  },

  // Error types
  errors: {
    validation: {
      title: "Neplatné údaje",
      description: "Neplatné parametre požiadavky",
    },
    network: {
      title: "Chyba siete",
      description: "Chyba sieťového pripojenia",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Vyžaduje sa prihlásenie",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Prístup zakázaný",
    },
    notFound: {
      title: "Nenašlo sa",
      description: "Požadovaný zdroj sa nenašiel",
    },
    serverError: {
      title: "Chyba servera",
      description: "Vyskytla sa interná chyba servera",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Nastala neznáma chyba",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Máte neuložené zmeny",
    },
    conflict: {
      title: "Konflikt",
      description: "Nastal konflikt údajov",
    },
  },

  // Success types
  success: {
    title: "Úspech",
    description: "Platobná relácia bola vytvorená",
  },

  // POST endpoint specific translations
  post: {
    title: "Vytvoriť platobnú reláciu",
    description: "Vytvoriť novú platobnú reláciu pre predplatné",
    form: {
      title: "Nastavenia platobnej relácie",
      description: "Nastaviť parametre platobnej relácie",
    },
    response: {
      title: "Výsledok vytvorenia platobnej relácie",
      description: "Údaje výsledku vytvorenia platobnej relácie",
    },
    errors: {
      planUnknown:
        "Nepodarilo sa nám prečítať váš aktuálny plán, preto sme platbu neotvorili. Nič sme nestrhli. Skúste to o chvíľu znova.",
      alreadySubscribed: {
        detail: "Už máš aktívne predplatné (používateľ {{userId}}).",
        title: "Už máš predplatné",
        description: "Už máš aktívne predplatné.",
      },
      validation: {
        title: "Neplatné údaje",
        description: "Neplatné parametre platby",
        reason: {
          yearlyNotAvailable:
            "Ročná fakturácia je dostupná iba pre plán {{plan}}. Vyber mesačnú fakturáciu.",
        },
      },
      network: {
        title: "Chyba siete",
        description: "Chyba sieťového pripojenia",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Požadované overenie",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Prístup zakázaný",
      },
      notFound: {
        detail: "Účet používateľa {{userId}} sa nenašiel.",
        title: "Nenašlo sa",
        description: "Platobná relácia sa nenašla",
      },
      server: {
        detail: "Platbu sa nepodarilo spustiť: {{error}}",
        title: "Chyba servera",
        description: "Nastala chyba interného servera",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neznáma chyba",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
      conflict: {
        title: "Konflikt",
        description: "Nastal konflikt údajov",
      },
    },
    success: {
      title: "Úspech",
      description: "Platobná relácia bola vytvorená",
    },
  },

  // General error message
  error: "Pri platbe nastala chyba",
  errorDetail: "Platba zlyhala: {{error}}",

  // Subscription plan labels
  plans: {
    starter: {
      title: "Starter",
    },
    plus: {
      title: "Plus",
    },
    pro: {
      title: "Pro",
    },
    ultra: {
      title: "Ultra",
    },
  },

  enums: {
    paymentProvider: {
      stripe: "Stripe",
      nowpayments: "NowPayments",
      whop: "Whop",
    },
  },

  // Billing interval labels
  billing: {
    monthly: "Mesačne",
    yearly: "Ročne",
  },
  partialCrypto: {
    shortfall: "Chýba {{shortfall}} {{currency}}.",
    proportional: "Pridelených {{credits}} z {{fullCredits}} kreditov.",
    scheduled:
      "{{credits}} z {{fullCredits}} kreditov bude pripísaných na začiatku zaplateného obdobia.",
    active:
      "Váš plán bol aktivovaný na bežné fakturačné obdobie. Ďalšie obnovenie bude za plnú cenu.",
    remainderHelp: "Kontaktujte podporu a doplaťte zvyšok",
    credited: "Do zostatku sme pripísali {{credits}} kreditov.",
    title: "Neúplná platba kryptomenou",
    checkTitle: "Skontrolujte platbu kryptomenou",
    reference: "Referenčné číslo NOWPayments {{paymentId}}.",
    amounts: "Prijaté {{received}} z {{expected}} {{currency}}.",
    body: "Za tieto platby zatiaľ neboli pripísané kredity. Pred odoslaním ďalších prostriedkov kontaktujte podporu.",
    checkBody:
      "Aktualizácia platby môže chvíľu trvať. Obnovte túto stránku a skontrolujte stav alebo pred odoslaním ďalších prostriedkov kontaktujte podporu.",
    support: "Kontaktovať podporu",
    sendExact:
      "Pri platbe kryptomenou sa uistite, že NOWPayments dostane celú sumu zobrazenú pri platbe. Ak peňaženka alebo burza odpočítava poplatok za výber, pripočítajte ho k odosielanej sume.",
  },
  availability: {
    purchaseDeclined:
      "Tento nákup sa nedá zaplatiť kartou. Ak potrebuješ pomoc, kontaktuj podporu cez svoj účet.",
    purchaseDeclinedCrypto:
      "Tento nákup sa nedá zaplatiť kartou. Ak sa pri platbe ponúkne možnosť zaplatiť kryptomenou, môžeš ju využiť. Podporu môžeš kontaktovať cez svoj účet.",
    purchaseDeclinedForNow:
      "Platba kartou teraz nie je možná. Nič sa nestrhlo. Skús to kartou znova o {{minutes}} minút.",
    upiLabel: "UPI",
    upiDescription:
      "Zaplatíš raz za {{days}} dní. Samo sa to neobnoví. Platíš v rupiách podľa kurzu Whop.",
    upiUnavailable:
      "UPI funguje iba v Indii a pri mesačných plánoch. Vyber si iný spôsob platby.",
    cardRenewsDescription:
      "Visa, Mastercard a ďalšie. Obnovuje sa každý mesiac, kým ju nezrušíš.",
    whopCardLabel: "Karta",
    whopCardDescription: "Visa, Mastercard a ďalšie. Bezpečná platba cez Whop.",
    cardPaused:
      "Platby kartou sú zatiaľ pozastavené. Kryptomenou zaplatíš hneď.",
    cardPausedError:
      "Platby kartou sú zatiaľ pozastavené. Vyber si kryptomenu a dokonči nákup.",
    cardBlocked:
      "Platby kartou sú na tomto účte vypnuté na ochranu pred podvodmi s ukradnutými kartami. Stále môžeš zaplatiť kryptomenou.",
    cardBlockedNoCrypto:
      "Platby kartou sú na tomto účte vypnuté na ochranu pred podvodmi s ukradnutými kartami.",
    cardBlockedAppeal: "Odvolať sa proti tomuto rozhodnutiu",
    prefillEmail:
      "Vyplniť môj e-mail na platobnej stránke (dostane ho ChangeNOW)",
    continueToPayment: "Prejsť na platbu",
    nowpaymentsCardLabel: "Karta alebo kryptomeny (NOWPayments)",
    nowpaymentsCardDescription:
      "Visa, Mastercard, Apple Pay, Google Pay alebo bitcoin, ether a ďalšie",
    cryptoAmountBelowMinimum:
      "Táto suma je pod minimom pre kryptomeny. Pridaj balík alebo vyber väčší plán.",
    providerFailedError:
      "Platba kartou teraz neodpovedá. Skús to o minútu znova alebo zaplať kryptom.",
    cryptoFailedError:
      "Platba kryptom teraz neodpovedá. Skús to o minútu znova.",
  },
  processing: {
    bankAlreadyPending:
      "Platba za tento nákup inkasom už prebieha. Pred ďalším pokusom počkajte na jej dokončenie.",
    failed: "Platba neprešla. Môžete zvoliť iný spôsob platby.",
    title: "Platba sa spracúva",
    bank: "Inkaso zvyčajne trvá 2 až 5 pracovných dní. Niektorým bankám to trvá dlhšie.",
    delayed:
      "Poskytovateľ ešte spracúva platbu. Môže to trvať niekoľko pracovných dní.",
    plan: "Predplatné sa aktivuje automaticky po potvrdení platby.",
    credits: "Kredity sa pripíšu automaticky po potvrdení platby.",
    switchCard: "Zaplatiť kartou teraz",
    switchHelp: "Ak prejdú obe platby, jednu vám vrátime.",
    switchError:
      "Platbu kartou sa nepodarilo otvoriť. Skúste to znova alebo počkajte na potvrdenie platby.",
  },
  retry: {
    pendingItem: "{{item}}: ešte nezaplatené",
    failedItem: "{{item}}: platba neprešla",
    failedTitle: "Platba neprešla",
    pendingTitle: "Checkout nie je dokončený",
    nothingCharged: "Nič sa nestiahlo.",
    confirmingTitle: "Potvrdzujeme tvoju platbu",
    confirmingBody: "Trvá to len pár sekúnd.",
    confirmingSlow:
      "Potvrdenie ešte prebieha. Hneď ako bude hotové, pošleme ti e-mail.",
    idCheck: "Požiadať o overenie totožnosti",
    pendingBody: "Pokračuj tam, kde si skončil, alebo zaplať inak.",
    reason: {
      funds: "Podľa banky nie je na karte dosť peňazí.",
      bankDeclined: "Tvoja banka platbu zamietla.",
      notAllowed:
        "Tvoja karta blokuje tento druh nákupu. Online alebo zahraničné platby bývajú vypnuté v aplikácii banky.",
      security:
        "Banka platbu zastavila z bezpečnostných dôvodov. Potvrď ju v aplikácii banky alebo použi inú kartu.",
      cardDetails:
        "Údaje karty neprešli. Skontroluj číslo, dátum platnosti a CVC.",
      other: "Platba bola zamietnutá.",
      verificationFailed: "Overenie platby v tvojej banke sa nedokončilo.",
      verificationExpired: "Čas na overenie platby v tvojej banke vypršal.",
      reviewVoided: "Naša bezpečnostná kontrola túto platbu zastavila.",
    },
    resumeCheckout: "Späť k platbe",
    resumeCheckoutHint:
      "Tvoj výber zostane uložený. Dostupné spôsoby platby uvidíš pri platbe.",
    retryCard: "Skúsiť znova kartou",
    retryCardHint: "Iná karta funguje na tej istej stránke.",
    payCrypto: "Zaplatiť kryptom",
    payCryptoHint:
      "Bitcoin, USDT, Ethereum a viac ako 100 mincí. Bez banky medzi tým.",
    packMethods:
      "Karta stále nejde? Na tej istej platobnej stránke zaplatíte aj cez Apple Pay, Google Pay a v niektorých krajinách inkasom SEPA.",
    planMethods:
      "Plány sa obnovujú každé obdobie, preto potrebujú kartu alebo krypto.",
    seePlans: "Pozrieť plány",
    seePacks: "Kúpiť kredity",
    dismiss: "Teraz nie",
    opening: "Otvára sa checkout",
  },
};
