import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  churnMail: {
    canceled: "zrušené",
    scheduled: "skončí na konci obdobia",
    protectiveIntro:
      "Ochrana pred kartovým podvodom ukončila toto predplatné. Vylúčte ho zo štatistiky odchodov a vynechajte e-maily so žiadosťou o spätnú väzbu alebo návrat.",
    disputedIntro:
      "Vydavateľ karty nahlásil alebo spochybnil platbu. Suma bola vrátená a plán skončil. Vynechajte e-maily so žiadosťou o spätnú väzbu alebo návrat. Toto upozornenie nahrádza staršie upozornenie bez uvedeného dôvodu.",
    plan: "Plán",
    provider: "Poskytovateľ",
    status: "Stav",
    accessEnds: "Koniec prístupu",
    subscribed: "Začiatok predplatného",
    gross: "Zaplatené v hrubom",
    refunded: "Vrátená suma",
    net: "Čistý príjem",
    trigger: "Spúšťač",
    reason: "Dôvod",
    feedback: "Spätná väzba",
    comment: "Komentár",
    source: "Kanál nahlásenia",
    case: "ID prípadu",
    refund: "Vrátenie platby po spore s vydavateľom karty",
    user: "ID používateľa",
    subscription: "ID predplatného",
    unknown: "bez uvedeného dôvodu",
    days: "Počet dní: {{count}}",
    active: "do skončenia prístupu",
    protective: "ochranné vrátenie platby pri kartovom podvode",
    actorAdmin: "správcom",
    actorCard: "automaticky pre zablokovanú kartu",
    actorRule:
      "automaticky podľa pravidla pre balík kreditov v novom, nepoužitom pláne",
  },
  // Import checkout translations
  checkout: {
    // Main checkout titles and descriptions
    title: "Vytvoriť platbu za predplatné",
    description: "Vytvorí platobnú reláciu v Stripe na nákup predplatného",
    category: "Predplatné",

    // Tags
    tags: {
      subscription: "predplatné",
      checkout: "platba",
      stripe: "stripe",
    },

    // Form configuration
    form: {
      title: "Nastavenie platby",
      description: "Nastav parametre platobnej relácie",
      fields: {
        planId: {
          label: "Plán predplatného",
          description: "Vyber plán predplatného",
          placeholder: "Vyber plán",
        },
        billingInterval: {
          label: "Fakturačný interval",
          description: "Vyber frekvenciu fakturácie",
          placeholder: "Vyber fakturačný interval",
        },
        provider: {
          label: "Poskytovateľ platby",
          description: "Vyber spôsob platby",
          placeholder: "Vyber poskytovateľa platby",
        },
        metadata: {
          label: "Metadáta",
          description: "Doplňujúce metadáta platobnej relácie",
          placeholder: "Zadaj metadáta ako JSON",
        },
      },
    },

    // Response fields
    response: {
      success: "Platobná relácia sa úspešne vytvorila",
      sessionId: "ID relácie Stripe",
      checkoutUrl: "Adresa URL platby",
      message: "Stavová správa",
    },

    // Error types
    errors: {
      validation: {
        title: "Chyba overenia údajov",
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
        description: "Nemáš oprávnenie na prístup",
      },
      notFound: {
        title: "Nenašlo sa",
        description: "Zdroj sa nenašiel",
      },
      serverError: {
        title: "Chyba servera",
        description: "Vyskytla sa interná chyba servera",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Vyskytla sa neznáma chyba",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máš neuložené zmeny",
      },
      conflict: {
        title: "Konflikt",
        description: "Nastal konflikt údajov",
      },
    },

    // Success types
    success: {
      title: "Úspech",
      description: "Platobná relácia sa úspešne vytvorila",
    },

    // POST endpoint specific translations
    post: {
      title: "Vytvoriť platobnú reláciu",
      description: "Vytvorí novú platobnú reláciu pre predplatné",
      form: {
        title: "Nastavenie platobnej relácie",
        description: "Nastav parametre platobnej relácie",
      },
      response: {
        title: "Výsledok platby",
        description: "Výsledné údaje platobnej relácie",
      },
      errors: {
        alreadySubscribed: {
          title: "Predplatné už existuje",
          description: "Už máš aktívne predplatné",
        },
        validation: {
          title: "Chyba overenia údajov",
          description: "Neplatné parametre platby",
          reason: {
            enterpriseCustomPricing:
              "Plán ENTERPRISE vyžaduje individuálnu cenu",
          },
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
          description: "Nemáš oprávnenie na prístup",
        },
        notFound: {
          title: "Nenašlo sa",
          description: "Platobná relácia sa nenašla",
        },
        server: {
          title: "Chyba servera",
          description: "Vyskytla sa interná chyba servera",
        },
        unknown: {
          title: "Neznáma chyba",
          description: "Vyskytla sa neznáma chyba",
        },
        unsavedChanges: {
          title: "Neuložené zmeny",
          description: "Máš neuložené zmeny",
        },
        conflict: {
          title: "Konflikt",
          description: "Nastal konflikt údajov",
        },
      },
      success: {
        title: "Úspech",
        description: "Platobná relácia sa úspešne vytvorila",
      },
    },

    // General error message
    error: "Pri platbe nastala chyba",

    // Subscription plan labels
    plans: {
      starter: {
        title: "Starter",
      },
    },

    // Billing interval labels
    billing: {
      monthly: "Mesačne",
      yearly: "Ročne",
    },
  },

  // Main subscription domain
  category: "Fakturácia",

  // Tags
  tags: {
    subscription: "predplatné",
    billing: "fakturácia",
    get: "získať",
    create: "vytvoriť",
    update: "upraviť",
    cancel: "zrušiť",
  },

  // Subscription plans
  plans: {
    starter: {
      title: "Plán Starter",
    },
    professional: {
      title: "Plán Professional",
    },
    premium: {
      title: "Plán Premium",
    },
    enterprise: {
      title: "Plán Enterprise",
    },
  },

  // Billing intervals
  billing: {
    monthly: "Mesačne",
    yearly: "Ročne",
  },

  // GET endpoint
  get: {
    title: "Načítať predplatné",
    titleShort: "Moje predplatné",
    description: "Načíta podrobnosti aktuálneho predplatného",
    form: {
      title: "Podrobnosti predplatného",
      description: "Pozri si údaje o aktuálnom predplatnom",
    },
  },

  // POST endpoint
  post: {
    title: "Vytvoriť predplatné",
    titleShort: "Vytvoriť reláciu",
    description: "Vytvorí nové predplatné",
    form: {
      title: "Vytvorenie predplatného",
      description: "Vytvorí nové predplatné s vybraným plánom",
    },
    errors: {
      validation: {
        title: "Neplatný vstup",
        description: "Skontroluj údaje predplatného a skús znova",
      },
      network: {
        title: "Chyba pripojenia",
        description:
          "Pripojenie sa nepodarilo. Skontroluj internet a skús znova",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Ak chceš vytvoriť predplatné, prihlás sa",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Nemáš oprávnenie vytvoriť predplatné",
      },
      notFound: {
        title: "Plán sa nenašiel",
        description: "Vybraný plán predplatného sa nenašiel",
      },
      server: {
        title: "Niečo sa pokazilo",
        description: "Predplatné sa nepodarilo vytvoriť. Skús znova",
      },
      unknown: {
        title: "Neočakávaná chyba",
        description: "Vyskytla sa neočakávaná chyba. Skús znova",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máš neuložené zmeny",
      },
      conflict: {
        title: "Predplatné už existuje",
        description: "Už máš aktívne predplatné",
      },
    },
    success: {
      title: "Predplatné vytvorené",
      description: "Tvoje predplatné je aktívne",
    },
  },

  // PUT endpoint
  put: {
    title: "Upraviť predplatné",
    titleShort: "Upraviť predplatné",
    description: "Upraví existujúce predplatné",
    form: {
      title: "Úprava predplatného",
      description: "Zmeň plán alebo fakturačný interval predplatného",
    },
    errors: {
      validation: {
        title: "Neplatná zmena",
        description: "Skontroluj zmeny a skús znova",
      },
      network: {
        title: "Chyba pripojenia",
        description: "Zmeny sa nepodarilo uložiť. Skús znova",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Ak chceš upraviť predplatné, prihlás sa",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Nemáš oprávnenie upraviť toto predplatné",
      },
      notFound: {
        title: "Predplatné sa nenašlo",
        description: "Predplatné na úpravu sa nenašlo",
      },
      server: {
        title: "Úprava zlyhala",
        description: "Zmeny sa nepodarilo uložiť. Skús znova",
      },
      unknown: {
        title: "Neočakávaná chyba",
        description: "Vyskytla sa neočakávaná chyba. Skús znova",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máš neuložené zmeny",
      },
      conflict: {
        title: "Konflikt pri úprave",
        description:
          "Predplatné sa medzičasom zmenilo. Obnov údaje a skús znova",
      },
    },
    submit: {
      label: "Upraviť predplatné",
      loading: "Upravuje sa…",
    },
    success: {
      title: "Predplatné upravené",
      description: "Tvoje predplatné sa úspešne upravilo",
    },
  },

  // DELETE endpoint
  delete: {
    title: "Zrušiť predplatné",
    titleShort: "Zrušiť predplatné",
    description: "Zruš predplatné",
    warning: "Po zrušení sa prístup skončí na konci fakturačného obdobia.",
    form: {
      title: "Zrušenie predplatného",
      description: "Zruš predplatné s voliteľnými nastaveniami",
    },
    errors: {
      validation: {
        title: "Neplatná požiadavka",
        description: "Skontroluj údaje zrušenia a skús znova",
      },
      network: {
        title: "Chyba pripojenia",
        description: "Zrušenie sa nepodarilo spracovať. Skús znova",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Ak chceš zrušiť predplatné, prihlás sa",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Nemáš oprávnenie zrušiť toto predplatné",
      },
      notFound: {
        title: "Predplatné sa nenašlo",
        description: "Predplatné na zrušenie sa nenašlo",
      },
      server: {
        title: "Zrušenie zlyhalo",
        description: "Predplatné sa nepodarilo zrušiť. Skús znova",
      },
      unknown: {
        title: "Neočakávaná chyba",
        description: "Vyskytla sa neočakávaná chyba. Skús znova",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máš neuložené zmeny",
      },
      conflict: {
        title: "Konflikt pri zrušení",
        description:
          "Stav predplatného sa medzičasom zmenil. Obnov údaje a skús znova",
      },
    },
    submit: {
      label: "Zrušiť predplatné",
      loading: "Ruší sa…",
    },
    success: {
      title: "Predplatné zrušené",
      description: "Tvoje predplatné sa úspešne zrušilo",
    },
  },

  // Form fields
  form: {
    fields: {
      planId: {
        label: "Plán predplatného",
        description: "Vyber svoj plán",
        placeholder: "Vyber plán",
      },
      billingInterval: {
        label: "Fakturačný interval",
        description: "Vyber frekvenciu fakturácie",
        placeholder: "Vyber fakturačný interval",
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
        description: "Vyber poskytovateľa platby",
      },
      catalogProductId: {
        label: "Produkt katalógu",
        description: "Prepojenie na produkt v katalógu pre toto predplatné",
      },
      cancelAtPeriodEnd: {
        label: "Zrušiť na konci obdobia",
        description: "Zruší predplatné na konci aktuálneho obdobia",
      },
      reason: {
        label: "Prečo rušíš predplatné?",
        description: "Nepovinné. Vyber, čo sedí najviac.",
        placeholder: "Vyber dôvod",
      },
      comment: {
        label: "Čo máme opraviť?",
        description: "Nepovinné. Ide priamo k tímu.",
        placeholder: "Čo by ťa udržalo?",
      },
    },
  },

  // Response fields
  response: {
    checkoutUrl: "Adresa URL platby",
    sessionId: "ID relácie",
    hasSubscription: "Má predplatné",
    id: "ID predplatného",
    userId: "ID používateľa",
    status: "Stav predplatného",
    planId: "ID plánu",
    billingInterval: "Fakturačný interval",
    currentPeriodStart: "Začiatok aktuálneho obdobia",
    currentPeriodEnd: "Koniec aktuálneho obdobia",
    renewalCharge: "Ďalšia platba",
    accountCurrency: "Mena účtu",
    cancelAtPeriodEnd: "Zrušiť na konci obdobia",
    cancelAt: "Plánované zrušenie",
    canceledAt: "Zrušené",
    endedAt: "Dátum skončenia",
    gracePeriodEndsAt: "Koniec ochrannej lehoty",
    retryPaymentUrl: "Odkaz na opakovanie platby",
    cardCountry: "Krajina karty",
    recentCardAuthFailure: "Nedávno neúspešné overenie karty",
    oneTime: "Zaplatené jednorazovo",
    canPayAgain: "Dá sa zaplatiť znova",
    canKeep: "Zrušenie sa dá vziať späť",
    upiAvailable: "UPI k dispozícii",
    checkoutProviders: "Dostupné spôsoby platby",
    nowPaymentsAcceptsCards: "Krypto platba prijíma karty",
    cardPaymentsBlocked: "Platby kartou zablokované",
    cryptoMinUsd: "Minimum pre krypto (USD)",
    unpaidCheckout: "Nedokončený checkout",
    trialStart: "Začiatok skúšobného obdobia",
    trialEnd: "Koniec skúšobného obdobia",
    success: "Operácia bola úspešná",
    message: "Stavová správa",
    subscriptionId: "ID predplatného",
    stripeCustomerId: "ID zákazníka v Stripe",
    updatedFields: "Upravené polia",
    endsAt: "Dátum skončenia",
    createdAt: "Vytvorené",
    updatedAt: "Aktualizované",
    provider: "Poskytovateľ platby",
    providerSubscriptionId: "ID predplatného u poskytovateľa",
  },

  // Error types
  errors: {
    tierChange: {
      pastDue:
        "Posledné obnovenie ešte nie je zaplatené. Najprv obnov plán, potom ho zmeň.",
      notActive: "Tvoj plán nie je aktívny. Aktivuj si nový plán.",
      oneTime:
        "Tento plán je zaplatený jednorazovo. Nový si vyber, keď skončí.",
      cryptoNotSupported:
        "Plán platený kryptomenou sa dá zmeniť až po skončení aktuálneho obdobia. Potom si vyber nový plán.",
      paymentRequired:
        "Banka vyžaduje potvrdenie platby za prechod na vyšší plán. Otvor faktúru a dokonči ho: {{url}}",
      failed: "Zmena plánu zlyhala: {{error}}",
      upgraded:
        "Prechod na {{plan}} je hotový. Na toto obdobie sme pripísali ďalšie kredity: {{credits}}.",
      changed: "Plán sa zmenil na {{plan}}.",
      downgraded:
        "Na {{plan}} prejdeš pri najbližšom obnovení. Dovtedy ti zostanú súčasné kredity.",
      unchanged: "Tento plán už používaš.",
      yearlyAtRenewal:
        "Ročný plán zmeníš pri obnovení, takže neprídeš o žiadny zaplatený mesiac. Nový plán si vyber na konci roka alebo napíš podpore, ak ho chceš zmeniť skôr.",
      cardUnavailable:
        "Platba kartou je teraz nedostupná. Skús to neskôr alebo napíš podpore a plán ti zmeníme.",
      checkoutOpened: "Otvárame platbu za nový plán...",
    },
    validation: {
      title: "Chyba overenia údajov",
      description: "Neplatné parametre predplatného",
    },
    network: {
      title: "Chyba siete",
      description: "Sieťové pripojenie zlyhalo",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Vyžaduje sa prihlásenie",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Nemáš oprávnenie na prístup",
    },
    notFound: {
      title: "Nenašlo sa",
      description: "Predplatné sa nenašlo",
    },
    not_found: "Predplatné sa nenašlo",
    not_found_description: "Požadované predplatné sa nenašlo",
    server: {
      title: "Chyba servera",
      description: "Vyskytla sa interná chyba servera",
    },
    serverError: {
      title: "Chyba servera",
      description: "Vyskytla sa interná chyba servera",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Vyskytla sa neznáma chyba",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Máš neuložené zmeny",
    },
    use_checkout_flow: "Predplatné si kúp cez platobnú stránku",
    use_checkout_flow_description:
      "Predplatné sa dá vytvoriť iba nákupom cez platobnú stránku.",
    conflict: {
      title: "Konflikt",
      description: "Nastal konflikt údajov",
    },
    sync_failed: "Predplatné sa nepodarilo synchronizovať s databázou",
    database_error: "Chyba databázy: {{error}}",
    create_crashed: "Vytvorenie predplatného zlyhalo",
    cancel_failed: "Predplatné sa nepodarilo zrušiť: {{error}}",
    user_not_found: "Používateľ sa nenašiel",
    stripe_customer_creation_failed:
      "Zákazníka v Stripe sa nepodarilo vytvoriť",
    not_implemented_on_native:
      "Operácia {{method}} nie je dostupná v natívnej aplikácii. Použi webovú verziu.",
    no_provider_id: "ID poskytovateľa platby sa nenašlo",
  },

  sync: {
    failed: "Predplatné sa nepodarilo synchronizovať: {{error}}",
    stripe_error: "Chyba synchronizácie so Stripe: {{error}}",
    success: "Predplatné sa úspešne synchronizovalo",
  },

  // Cancel operation
  cancel: {
    success: "Predplatné sa úspešne zrušilo",
  },

  // Success types
  success: {
    title: "Úspech",
    description: "Operácia sa úspešne dokončila",
  },

  // Status translations
  status: {
    incomplete: "Nedokončené",
    incomplete_expired: "Nedokončené, platnosť uplynula",
    trialing: "V skúšobnom období",
    active: "Aktívne",
    pastDue: "Po splatnosti",
    canceled: "Zrušené",
    unpaid: "Nezaplatené",
    paused: "Pozastavené",
  },

  // Email translations
  payOnce: {
    picked: "{{plan}}. Kredity na {{days}} dní: {{credits}}.",
    credits: "{{credits}} kreditov na {{days}} dní",
    note: "Cez UPI zaplatíš raz za {{days}} dní a plán sa sám neobnoví. Pri platbe kartou sa obnovuje každý mesiac.",
    status: "Zaplatené jednorazovo, platí do {{date}}. Samo sa neobnoví.",
    payAgain: "Zaplatiť ďalších {{days}} dní",
    payAgainHint:
      "Nových {{days}} dní sa začne {{date}}, takže o nič neprídeš.",
    nothingToCancel:
      "Tento plán je zaplatený jednorazovo a skončí sám. Netreba nič rušiť.",
  },
  email: {
    success: {
      headline: "Predplatné je aktívne. Bez cenzúry, bez poučovania.",
      subject: "Tvoje predplatné {{appName}} je aktívne",
      previewText:
        "{{privateName}}, predplatné je aktívne. Mesačné kredity: {{subscriptionCredits}}. Počet četových modelov: {{modelCount}}. Prístup bez obmedzení.",
      activeBadge: "Aktívne",
      greeting: "Ahoj, {{privateName}},",
      intro:
        "Tvoje predplatné {{appName}} je aktívne. Odteraz máš k dispozícii všetkých {{modelCount}} četových modelov.",
      models: {
        title: "{{modelCount}} četových modelov v troch kategóriách",
        sample: "Výber z dostupných modelov:",
        mainstream: "Bežné",
        mainstreamHint: "AI modely známych poskytovateľov.",
        open: "S otvoreným zdrojovým kódom",
        openHint: "AI modely s verejne dostupnými váhami.",
        uncensored: "Bez cenzúry",
        uncensoredHint: "AI modely s menej obmedzeniami obsahu.",
      },
      included: {
        title: "Tvoje predplatné obsahuje:",
        credits:
          "Mesačné kredity: {{subscriptionCredits}} (obnovujú sa automaticky)",
        creditsOnce: "Kredity hneď k dispozícii: {{subscriptionCredits}}",
        ends: "Zaplatené jednorazovo, platí do {{date}}. Samo sa neobnoví",
        nolimits: "Žiadne denné limity. Kredity používaj, kedy chceš",
        uncensored:
          "Prístup k necenzurovaným AI modelom pre kontroverzné otázky, kritické diskusie a tabuizované témy",
        cancel: "Zrušiť môžeš kedykoľvek v nastaveniach účtu",
      },
      cta: "Začať chat",
      packs: {
        title: "Ďalšie kredity, kedykoľvek k dispozícii",
        description:
          "Ak potrebuješ ďalšie kredity, môžeš kedykoľvek kúpiť {{packCredits}} kreditov za {{packPrice}}. Pripočítajú sa k mesačnému zostatku a nevypršia.",
      },
      manageOnce: "Svoj plán nájdeš kedykoľvek v",
      manage: "Predplatné môžeš kedykoľvek spravovať alebo zrušiť v",
      manageLink: "nastaveniach účtu",
      signoff: "Príjemné rozhovory,\nTím {{appName}}",
    },
  },

  // Email template metadata (for preview registry)
  emailTemplates: {
    success: {
      name: "Potvrdenie predplatného e-mailom",
      description: "Potvrdzovací e-mail, ktorý príde po aktivácii predplatného",
      category: "predplatné",
      preview: {
        privateName: {
          label: "Meno používateľa",
          description: "Zobrazované meno používateľa",
        },
        userId: {
          label: "ID používateľa",
          description: "Jedinečný identifikátor používateľa",
        },
        leadId: {
          label: "ID kontaktu",
          description: "Identifikátor prepojeného kontaktu",
        },
        planName: {
          label: "Názov plánu",
          description: "Názov plánu predplatného",
        },
      },
    },
  },

  // Widget-specific keys (cancel confirmation dialog, etc.)
  widget: {
    renewal: {
      label: "Automatické obnovenie",
      turnOff: "Vypnúť automatické obnovenie",
      title: "Vypnúť automatické obnovenie?",
      description:
        "Prístup vám zostane do konca aktuálneho fakturačného obdobia. Predplatné sa už neobnoví.",
      keep: "Ponechať automatické obnovenie zapnuté",
    },
    back: "Späť",
    confirm: {
      title: "Zrušiť predplatné?",
      description:
        "Prístup sa skončí na konci fakturačného obdobia. Túto zmenu nemožno vrátiť.",
      cancel: "Ponechať predplatné",
      proceed: "Áno, zrušiť",
    },
  },

  // Widget display keys
  title: "Tvoje predplatné",
  description: "Spravuj predplatné a fakturáciu",
  notAvailable: "Nedostupné",
  canceledOn: "Dátum zrušenia",
  endedOn: "Dátum skončenia",
  billingInterval: "Fakturačný interval",
  currentPeriodStart: "Začiatok aktuálneho obdobia",
  endsOn: "Dátum skončenia",
  nextBillingDate: "Dátum ďalšej platby",
  cancellation: {
    title: "Zrušenie predplatného je naplánované",
    description:
      "Predplatné sa zruší {{date}}. Dovtedy budeš mať naďalej prístup.",
    keep: {
      button: "Nechať si {{plan}}",
      note: "Ak si ho necháte, dnes neplatíte nič. Potom sa obnoví {{date}}.",
      notePrice:
        "Ak si ho necháte, dnes neplatíte nič a {{date}} zaplatíte {{price}}.",
      failed:
        "Nepodarilo sa to. {{plan}} sa stále končí v uvedený deň. Skúste to znova.",
    },
  },
  canceled: {
    title: "Predplatné sa skončilo",
    description:
      "Tvoje predplatné sa skončilo. Obnov ho a získaš prístup ku všetkým funkciám.",
  },
  pastDue: {
    renewalPaused: "Predplatné platené kartou sa neobnovilo",
    title: "Posledná platba neprešla",
    description:
      "Predplatné máš aktívne do {{date}}. Dovtedy si môžeš dokúpiť balík kreditov.",
    reason:
      "Banka platbu často podrží, kým ju neschváliš (3D Secure alebo OTP kód).",
    indiaMandate:
      "Tvoja karta je z Indie: indické banky povoľujú opakované platby kartou len so schváleným e-mandátom a sumy nad 15 000 ₹ zakaždým vyžadujú OTP kód. Pred každým obnovením sleduj SMS alebo upozornenie v aplikácii banky.",
    retry: "Schváliť alebo zopakovať platbu",
    buyPack: "Dobiť balíkom kreditov",
    payCrypto: "Zaplatiť kryptom",
  },
  checkoutTip: {
    title: "Karta pýta kód?",
    body: "Potvrď OTP kód alebo overenie 3D Secure v aplikácii banky či cez SMS a nechaj kartu s platbou otvorenú, kým sa nepotvrdí.",
    india:
      "Indické karty: medzinárodné online platby sú často predvolene vypnuté. Zapni ich v aplikácii banky (nastavenia karty) a skús to znova.",
    other: "Stále to nejde? Skús inú kartu alebo zaplať kryptom.",
  },
  planUnknown: {
    title: "Váš plán sa teraz nedá načítať",
    body: "Vo vašom pláne sa nič nezmenilo. Nakupovať môžete hneď, ako sa načíta.",
    retry: "Skúsiť znova",
  },
  noSubscription: {
    title: "Žiadny aktívny plán",
    description:
      "Plán pridáva každý mesiac kredity na všetky modely. Kredity, ktoré už máte, zostávajú do vypršania.",
    cta: "Zobraziť plány",
  },
  manage: {
    nowpayments: {
      info: "Ak chceš spravovať predplatné cez NowPayments, kontaktuj podporu.",
      button: "Spravovať predplatné",
    },
    stripe: {
      button: "Spravovať predplatné",
    },
    whop: {
      button: "Spôsob platby a faktúry",
    },
    portal: {
      error: "Zákaznícky portál sa nepodarilo otvoriť. Skús znova.",
    },
  },

  // Enum translations
  enums: {
    plan: {
      subscription: "Starter",
      plus: "Plus",
      pro: "Pro",
      ultra: "Ultra",
    },
    status: {
      incomplete: "Nedokončené",
      incompleteExpired: "Nedokončené, platnosť uplynula",
      trialing: "V skúšobnom období",
      active: "Aktívne",
      pastDue: "Po splatnosti",
      canceled: "Zrušené",
      unpaid: "Nezaplatené",
      paused: "Pozastavené",
      canceling: "Naplánované zrušenie",
    },
    billing: {
      monthly: "Mesačne",
      yearly: "Ročne",
    },
    cancellation: {
      tooExpensive: "Príliš drahé",
      missingFeatures: "Chýbajúce funkcie",
      switchingService: "Prechod na inú službu",
      unused: "Málo ho používam",
      customerService: "Zákaznícka podpora",
      tooComplex: "Príliš zložité",
      lowQuality: "Nedostatočná kvalita",
      technicalIssues: "Technické problémy",
      badExperience: "Zlá skúsenosť",
      other: "Iné",
    },
    cancellationTrigger: {
      customerRequest: "Žiadosť zákazníka",
      paymentFailed: "Platba zlyhala",
      paymentDisputed: "Platba napadnutá",
      retentionPolicy: "Automatické zrušenie",
      issuerAlertRefund:
        "Vrátené po upozornení na spor od banky vydavateľa karty",
      protectiveRefund: "Ochranné vrátenie platby (ochrana pred podvodmi)",
    },
    cancellationSource: {
      provider: "Platobná brána",
      inApp: "V aplikácii",
      admin: "Admin",
      system: "Systém",
    },
    paymentProvider: {
      nowpayments: "NowPayments",
      stripe: "Stripe",
      whop: "Whop",
    },
  },

  // Buy / pricing page translations
  quickCheckout: {
    pack: {
      title: "Kredity: {{credits}}",
      note: "Jednorazové dobitie bez obmedzenia platnosti.",
      aria: "Kúpiť kredity ({{credits}}) za {{price}} jednorazovo",
    },
    plan: {
      title: "Mesačné kredity: {{credits}}",
      note: "{{plan}}. Môžeš ho kedykoľvek zrušiť.",
      perMonth: "/ mes.",
      aria: "Aktivovať {{plan}} za {{price}}. Mesačné kredity: {{credits}}.",
    },
    upgrade: {
      title: "Prejsť na vyšší plán {{plan}}",
      note: "Mesačné kredity: {{credits}}",
      aria: "Prejsť na {{plan}} za {{price}}. Mesačné kredity: {{credits}}.",
      confirm:
        "Rozdiel za zvyšok obdobia zaplatíš teraz. Kredity navyše dostaneš ihneď.",
      confirmButton: "Prejsť na vyšší plán",
      confirmCheckout:
        "Otvorí sa platba kartou za nový plán. Začína dnes so všetkými kreditmi a tie, ktoré máš, ostávajú.",
      cancel: "Zrušiť",
      working: "Prebieha prechod na vyšší plán…",
    },
    opening: "Otvára sa platobná stránka…",
    secure: "Karta alebo krypto.",
    secureCard: "Platba kartou, hotovo za pár sekúnd.",
    allPlans: "Všetky plány a platba kryptomenami",
    moreOptions: "Kryptomeny a ďalšie možnosti",
    error: "Platobná stránka sa neotvorila. Skús znova.",
  },
  tiers: {
    timing: {
      cancelBeforeInterval:
        "Ak chceš zmeniť frekvenciu platieb, najprv zruš naplánovanú zmenu v aktuálnom programe.",
      nextAfterCheckout:
        "Ak zaplatíš dnes, ďalšie obnovenie za {{price}} je predbežne naplánované na {{date}}. Konečné podmienky uvidíš pri platbe.",
      replacesSchedule: "Prechod na platbu zruší už naplánovanú zmenu.",
      checking: "Overujeme cenu pri obnovení…",
      laterUpgrade: "Prejsť na vyšší plán {{date}}",
      heading: "Kedy chcete zmeniť plán?",
      downgradeHeading:
        "Nový plán začne platiť po skončení aktuálneho fakturačného obdobia.",
      now: "Prejsť na vyšší plán hneď",
      nowBody:
        "Dnes zaplatíte {{price}}. Nové fakturačné obdobie sa začne dnes s {{credits}} kreditmi. Nevyužité dni aktuálneho plánu prepadnú. Doterajším kreditom zostáva pôvodná platnosť.",
      later: "Zmeniť plán {{date}}",
      laterBody:
        "Dnes neplatíte nič. Dňa {{date}} zaplatíte {{price}} a získate {{credits}} kreditov. Dovtedy vám zostáva aktuálny plán aj kredity.",
      planned: "Prechod na {{plan}} dňa {{date}} · {{price}}",
      nowInstead: "Prejsť na vyšší plán už teraz",
      cancel: "Zrušiť zmenu",
      canceled: "Naplánovaná zmena bola zrušená.",
      unavailable: "Zmena pri obnovení momentálne nie je dostupná.",
      notPossible:
        "Toto predplatné sa nevie zmeniť samo. Zruš ho: bude ti platiť do posledného zaplateného dňa. Potom si tu vyber nové. Dovtedy nič neplatíš.",
      cancelFailed:
        "Teraz sa to nepodarilo. Zmena je stále naplánovaná. Skús to o chvíľu znova.",
      keepCurrent: "Ponechať aktuálny plán",
    },
    examples: {
      heading: "Na čo stačia mesačné kredity ({{credits}})",
      subheading: "Počet správ za mesiac pri niekoľkých obľúbených modeloch.",
      perMessage: "Cena správy v kreditoch: približne {{credits}}",
      messages: "Približný počet správ: {{amount}}",
      note: "Zmerané na skutočných chatoch našich predplatiteľov. Dlhé chaty stoja viac, krátke otázky menej.",
    },
    faq: {
      heading: "Otázky pred nákupom",
      credit: {
        question: "Koľko stojí jeden kredit?",
        answer:
          "Jeden kredit stojí {{unitPrice}}. Úsporné modely spotrebujú na správu menej než kredit, najvýkonnejšie viac. Príklady vyššie používajú skutočné ceny modelov.",
      },
      unused: {
        question: "Čo sa stane s nevyužitými kreditmi?",
        answer:
          "Kredity z plánu platia počas fakturačného mesiaca a obnovia sa pri ďalšej platbe. Platnosť balíkov kreditov sa nekončí.",
      },
      cancel: {
        question: "Môžem predplatné zrušiť?",
        answer:
          "Áno, kedykoľvek priamo tu. Plán aj kredity ti zostanú do konca zaplateného obdobia.",
      },
      free: {
        question: "Čo zostáva zadarmo?",
        answer:
          "Bez účtu môžeš mesačne použiť až {{freeCreditsGuest}} bezplatných kreditov. S overeným účtom až {{freeCreditsSignedIn}} bezplatných kreditov mesačne, s bonusom za odber noviniek až {{freeCreditsMax}}.",
      },
      api: {
        question: "Odomkne mi plán prístup k API?",
        answer:
          "Áno. Každý plán alebo balík kreditov odomkne kľúče API pre klientov kompatibilných s OpenAI a Anthropic. Bezplatné kredity prístup neodomykajú.",
      },
      pay: {
        question: "Ako môžem zaplatiť?",
        answer: "Kartou cez Whop, prípadne kryptomenou cez NOWPayments.",
      },
      more: "Ďalšie odpovede v centre pomoci",
    },
    heading: "Vyber si plán",
    subheading:
      "Každý mesiac nové kredity na všetky modely ({{modelCount}}). Predplatné môžeš kedykoľvek zrušiť.",
    changeHeading: "Zmeniť plán",
    changeSubheading: "Tvoj plán: {{plan}}. Mesačné kredity: {{credits}}.",
    recommended: "Odporúčané",
    current: "Tvoj plán",
    perMonth: "/ mesiac",
    perYear: "/ rok",
    creditsPerMonth: "kredity / mesiac",
    picked: "{{plan}}. Mesačné kredity: {{credits}}.",
    pickedNote:
      "Všetky modely ({{modelCount}}). Kredity sa obnovujú každý mesiac. Predplatné môžeš kedykoľvek zrušiť.",
    cta: {
      start: "Získať {{plan}}",
      upgrade: "Prejsť na vyšší plán {{plan}}",
      downgrade: "Prejsť na {{plan}} pri obnovení",
      intervalYearly: "Prejsť na ročný plán {{plan}}",
      intervalMonthly: "Prejsť na mesačný plán {{plan}}",
      current: "Tvoj aktuálny plán",
    },
    signInHint: "Vytvor si bezplatný účet a aktivuj si plán.",
    cryptoHint:
      "Platíš kryptomenou? Plus, Pro a Ultra môžeš platiť mesačne aj ročne. Starter iba ročne.",
    confirm: {
      upgradeTitle: "Prejsť na vyšší plán {{plan}}?",
      upgradeBody:
        "Rozdiel za zvyšok obdobia zaplatíš teraz a kredity navyše dostaneš ihneď. Od najbližšieho obnovenia zaplatíš {{price}} mesačne. Mesačné kredity: {{credits}}.",
      upgradeButton: "Zaplatiť a prejsť na vyšší plán",
      downgradeAt: "Zmeniť program {{date}}",
      downgradeAtBody:
        "Do {{date}} ti zostane súčasný program aj kredity. Dnes ti nič nenaúčtujeme. Od tohto dátumu zaplatíš {{price}} {{period}} a mesačne dostaneš {{credits}} namiesto {{previousCredits}} kreditov. Prístup k funkciám ti zostane.",
      downgradeTitle: "Prejsť na {{plan}}?",
      downgradeBody:
        "Nový plán začne pri najbližšom obnovení {{date}}. Dovtedy si ponecháš aktuálny plán aj kredity. Potom zaplatíš {{price}} mesačne. Mesačné kredity: {{credits}}.",
      downgradeButton: "Prejsť pri obnovení",
      intervalTitle: "Zmeniť fakturáciu?",
      intervalBody:
        "Dnes začne nové fakturačné obdobie a Stripe vyrovná pomerný rozdiel. Nový plán: {{plan}}, cena {{price}}{{period}}. Mesačné kredity: {{credits}}.",
      intervalButton: "Zmeniť fakturáciu",
      checkoutNowBody:
        "Kartou zaplatíš {{price}} {{period}}. Program {{plan}} začne platiť dnes a zahŕňa {{credits}} kreditov mesačne. Platnosť doterajších kreditov sa nemení a pôvodný program sa už neobnoví.",
      checkoutLaterBody:
        "Dnes kartou zaplatíš {{price}} {{period}}. Program {{plan}} začne platiť {{date}}, po skončení zaplateného obdobia. Dovtedy ti zostane súčasný program aj kredity.",
      checkoutButton: "Pokračovať na platbu",
      cancel: "Teraz nie",
      working: "Plán sa mení…",
    },
    packsLocked: {
      title: "Balíky kreditov za {{price}}. Počet kreditov: {{credits}}.",
      body: "Balíky dopĺňajú kredity aktívneho plánu. Aktivuj plán a dokupuj balíky, keď ti kredity dochádzajú. Ich platnosť sa nekončí.",
    },
    topUp: {
      heading: "Dobiť kredity",
      subheading:
        "Dochádzajú ti kredity pred obnovením? Balíky doplnia kredity z plánu a ich platnosť sa nekončí.",
    },
  },
  buy: {
    provider: {
      stripe: "Karta, PayPal a digitálne peňaženky",
      stripeDescription: "Karta, PayPal, Apple Pay a Google Pay cez Stripe",
      nowpayments: "Kryptomeny (NowPayments)",
      nowpaymentsDescription:
        "Zaplať bitcoinom, etherom alebo inou kryptomenou",
      cryptoAmountTooLow:
        "Táto suma je pod minimom pre kryptomeny. Vyber si ročnú platbu alebo väčší plán.",
    },
    login: "Prihlásiť sa",
    signup: "Zaregistrovať sa zadarmo",
  },

  // Page metadata
  meta: {
    subscription: {
      title: "Predplatné",
      description: "Spravuj predplatné a fakturáciu",
    },
    buyCredits: {
      title: "Kúpiť kredity",
      description: "Dokúp si kredity na účet",
    },
    history: {
      title: "História fakturácie",
      description: "Zobraz históriu fakturácie a transakcií",
    },
    overview: {
      title: "Prehľad predplatného",
      description: "Zobraz stav a podrobnosti predplatného",
    },
  },
};
