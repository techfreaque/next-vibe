import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Platby",
  tag: "Oznámenie o presune plánu",

  post: {
    title: "Oznámenie o presune plánu",
    titleShort: "Presun plánu",
    description:
      "Jednorazový mail každému predplatiteľovi, ktorý platí kartou: presunúť plán k novému poskytovateľovi platieb. Skúšobný beh vypíše príjemcov a vykreslí náhľad. Ostrý beh napíše každému používateľovi iba raz a odmietne sa spustiť, kým nový poskytovateľ nebeží.",
    container: {
      title: "Oznámenie o presune plánu",
      description:
        "Predplatitelia s kartou (aktívni, v skúšobnom období, s nezaplatenou platbou, končiaci ku koncu obdobia), ktorým ešte neprišiel mail",
    },
    fields: {
      dryRun: {
        label: "Skúšobný beh",
        description: "Vypíše príjemcov a vykreslí náhľad. Nič neodošle.",
      },
      reminder: {
        label: "Pripomienka obnovenia",
        description:
          "Pripomenie obnovenie v posledných 72 hodinách alebo počas ochrannej lehoty.",
      },
      batchSize: {
        label: "Veľkosť dávky",
        description:
          "Najviac mailov v tomto behu (obmedzené aj hodinovým rozpočtom)",
      },
      hourlyCap: {
        label: "Hodinový limit",
        description:
          "Najviac mailov platformy za hodinu, vrátane všetkých mailov (limit schránky je 500)",
      },
      previewLocale: {
        label: "Jazyk náhľadu",
        description: "Vykresliť mail v tomto jazyku",
      },
      testRecipient: {
        label: "Testovací príjemca",
        description:
          "Pošle skutočný mail len na túto adresu. Bez kontroly, či poskytovateľ beží, nikto sa neoznačí ako upozornený.",
      },
    },
    response: {
      providerLive: "Nový poskytovateľ beží",
      targetProvider: "Nový poskytovateľ",
      totalRecipients: "Predplatitelia s kartou",
      alreadyNotified: "Už oslovení",
      pending: "Zostáva osloviť",
      planNotSupported:
        "Plán u nového poskytovateľa nie je dostupný (preskočené)",
      hourlyBudget: "Zostávajúci hodinový rozpočet",
      sent: "Odoslané",
      failed: "Neúspešné",
      byLocale: "Podľa jazyka",
      locale: "Jazyk",
      count: "Počet",
      recipients: "Príjemcovia v tomto behu",
      userId: "Používateľ",
      email: "E-mail",
      status: "Stav",
      deadline: "Termín",
      testSentTo: "Test odoslaný na",
      previewSubject: "Predmet náhľadu",
      previewHtml: "HTML náhľadu",
    },
    widget: {
      dryRunBadge: "Skúšobný beh",
      liveBadge: "Ostrý beh",
      notLive: "Nový poskytovateľ ešte nebeží. Ostrý beh sa odmietne.",
      run: "Spustiť",
      noRecipients: "Už nie je komu písať.",
    },
    errors: {
      reminderDisabled:
        "Po kontrole testovacieho e-mailu zapni SUBSCRIPTION_SWITCH_REMINDER_EMAIL_ENABLED.",
      notLive: {
        title: "Nový poskytovateľ nebeží",
        description:
          "Nastav SUBSCRIPTION_SWITCH_PROVIDER a SUBSCRIPTION_SWITCH_ENABLED=true a pred odoslaním over, že poskytovateľ prijíma platby.",
      },
      validation: {
        title: "Neplatná požiadavka",
        description: "Skontroluj polia a skús to znova.",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Len pre adminov.",
      },
      forbidden: {
        title: "Nepovolené",
        description: "Len pre adminov.",
      },
      server: {
        title: "Beh zlyhal",
        description: "Beh oznámení zlyhal. Pozri logy.",
      },
      unknown: {
        title: "Neočakávaná chyba",
        description: "Stalo sa niečo neočakávané.",
      },
    },
    success: {
      title: "Beh oznámení hotový",
      description: "Čísla nájdeš nižšie.",
    },
  },

  emailTemplate: {
    name: "Oznámenie o presune plánu",
    description:
      "Jednorazový mail, ktorý žiada predplatiteľov s kartou, aby presunuli plán k novému poskytovateľovi platieb",
    category: "Predplatné",
    preview: {
      privateName: {
        label: "Meno",
        description: "Krstné meno predplatiteľa",
      },
      planName: {
        label: "Plán",
        description: "Názov plánu",
      },
      deadline: {
        label: "Termín",
        description: "Posledný deň zaplateného obdobia",
      },
    },
  },

  email: {
    subject: "Treba konať: presuň svoj plán {{appName}} do {{deadline}}",
    subjectPastDue:
      "Treba konať: obnovenie {{appName}} neprešlo. Presuň plán hneď",
    subjectNoDate: "Treba konať: presuň svoj plán {{appName}}, nech ti zostane",
    previewText:
      "Platby kartou sú zastavené. Jeden klik presunie tvoj plán {{planName}}. Kredity zostávajú.",
    headline: "Platby kartou sú zastavené. Presuň plán, nech ti zostane.",
    greeting: "Ahoj {{privateName}},",
    intro:
      "Náš spracovateľ platieb kartou pre nás prestal prijímať platby, tak presuň svoj plán {{planName}} jedným klikom do {{deadline}}. Ak to neurobíš, plán skončí {{deadline}} a kredity ti zostanú na účte.",
    introPastDue:
      "Náš spracovateľ platieb kartou pre nás prestal prijímať platby, preto tvoje posledné obnovenie neprešlo. Presuň svoj plán {{planName}} jedným klikom hneď, inak skončí a na účte ti zostanú len kredity.",
    introNoDate:
      "Náš spracovateľ platieb kartou pre nás prestal prijímať platby, tak presuň svoj plán {{planName}} jedným klikom, nech ti zostane. Ak to neurobíš, plán skončí s už zaplateným obdobím a kredity ti zostanú na účte.",
    carry:
      "Presun si hneď strhne celý mesiac, aj keď si zaplatil len nedávno. Nič nestrácaš: ten mesiac sa pripočíta po skončení aktuálneho, takže tvoj plán beží do {{newEnd}}.",
    carryYear:
      "Presun si hneď strhne celý rok, aj keď si zaplatil len nedávno. Nič nestrácaš: ten rok sa pripočíta po skončení aktuálneho, takže tvoj plán beží do {{newEnd}}.",
    carryNoDate:
      "Presun si hneď strhne celý mesiac, aj keď si zaplatil len nedávno. Nič nestrácaš: ten mesiac sa pripočíta po skončení aktuálneho.",
    carryNoDateYear:
      "Presun si hneď strhne celý rok, aj keď si zaplatil len nedávno. Nič nestrácaš: ten rok sa pripočíta po skončení aktuálneho.",
    carryPastDue:
      "Presun si hneď strhne mesiac a tvoj plán potom beží celý mesiac od toho dňa.",
    carryPastDueYear:
      "Presun si hneď strhne rok a tvoj plán potom beží celý rok od toho dňa.",
    cta: "Presunúť môj plán",
    methods: "Karta alebo krypto: vyberieš si v ďalšom kroku.",
    reassurance:
      "Rovnaký plán, rovnaká cena. Už zaplatené dni sa prenesú. Nikdy neplatíš dvakrát a každý kredit na tvojom účte je v bezpečí.",
    stance: "Im sa nepáči AI, ktorá odpovedá slobodne. Nám áno. A tebe tiež.",
    help: "Otázky? Stačí odpísať na tento mail. Každú odpoveď číta človek.",
    signoff: "Vďaka, že stojíš pri nás,\nTím {{appName}}",
  },
};
