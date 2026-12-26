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
    subject: "Dôležité k tvojmu plánu {{planName}}: zmeň poskytovateľa platieb",
    subjectPastDue:
      "Dôležité k tvojmu plánu {{planName}}: predĺženie zlyhalo, zmeň poskytovateľa platieb",
    subjectNoDate:
      "Dôležité k tvojmu plánu {{planName}}: zmeň poskytovateľa platieb",
    previewText:
      "Tvoj plán {{planName}} ostane, ak zmeníš poskytovateľa platieb. Kredity ti zostanú na účte.",
    previewTextPastDue:
      "Zaplať cez nového poskytovateľa a plán {{planName}} ti hneď zase pobeží.",
    headline: "Zmeň poskytovateľa platieb a nechaj si plán",
    greeting: "Ahoj {{privateName}},",
    intro:
      "Náš poskytovateľ platieb kartou už nespracúva platby pre {{appName}}. Aby si si plán {{planName}} nechal, prejdi k novému poskytovateľovi do {{deadline}}. Dovtedy beží už zaplatené obdobie normálne. Bez zmeny plán skončí {{deadline}}. Kredity ti zostanú na účte.",
    introPastDue:
      "Náš poskytovateľ platieb kartou už nespracúva platby pre {{appName}}, preto zlyhalo tvoje posledné predĺženie. Zmeň poskytovateľa teraz, aby si si plán {{planName}} nechal. Inak skončí.",
    introNoDate:
      "Náš poskytovateľ platieb kartou už nespracúva platby pre {{appName}}. Prejdi k novému poskytovateľovi, aby si si plán {{planName}} nechal. Bez zmeny skončí so zaplateným obdobím. Kredity ti zostanú na účte.",
    carry:
      "Pri zmene sa pridá ďalší mesiac plánu za {{amount}}, strhnutý po potvrdení platby. Pripočíta sa po už zaplatenom období, takže tvoj plán beží do {{newEnd}}. Za rovnaké obdobie nikdy neplatíš dvakrát.",
    carryYear:
      "Pri zmene sa pridá ďalší rok plánu za {{amount}}, strhnutý po potvrdení platby. Pripočíta sa po už zaplatenom období, takže tvoj plán beží do {{newEnd}}. Za rovnaké obdobie nikdy neplatíš dvakrát.",
    carryNoDate:
      "Pri zmene sa pridá ďalší mesiac plánu za {{amount}}, strhnutý po potvrdení platby. Pripočíta sa po už zaplatenom období. Za rovnaké obdobie nikdy neplatíš dvakrát.",
    carryNoDateYear:
      "Pri zmene sa pridá ďalší rok plánu za {{amount}}, strhnutý po potvrdení platby. Pripočíta sa po už zaplatenom období. Za rovnaké obdobie nikdy neplatíš dvakrát.",
    carryPastDue:
      "Pri zmene sa strhne {{amount}} za mesiac a tvoj plán beží celý mesiac od tohto dňa.",
    carryPastDueYear:
      "Pri zmene sa strhne {{amount}} za rok a tvoj plán beží celý rok od tohto dňa.",
    cta: "Zmeniť poskytovateľa a nechať si plán",
    methods: "Môžeš si vybrať kartu alebo krypto.",
    reassurance:
      "Rovnaký plán, rovnaká cena. Dni, ktoré si už zaplatil, sa prenesú celé. Kredity ti zostanú na účte.",
    reassurancePastDue:
      "Rovnaký plán, rovnaká cena. Kredity na nový mesiac dostaneš hneď po potvrdení platby.",
    help: "Otázky? Jednoducho odpíš na tento e-mail. Náš tím podpory ti osobne pomôže.",
    signoff:
      "Ospravedlňujeme sa za zvýšenú námahu a ďakujeme za pochopenie.\nTím {{appName}}",
  },
};
