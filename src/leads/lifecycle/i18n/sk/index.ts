import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    lifecycleActive: "Ľudia v prebiehajúcich sériách mailov",
  },
  tag: "Životný cyklus",
  enums: {
    journey: {
      freeRegular: "Pravidelný hosť bezplatného chatu",
      planEnding: "Predplatné sa končí",
      planEnded: "Predplatné skončilo",
      unpaidSignup: "Registrácia bez platby",
      firstChat: "Registrovaní bez prvého chatu (do decembra 2026)",
      outOfCredits: "Bezplatné kredity minuté",
      whatsNew: "14 dní ticha",
      winBack: "Bez aktivity 30 dní",
      customerCheckin: "Aktívni predplatitelia: spätná väzba",
      lapsedWinback:
        "Bývalí predplatitelia bez aktivity 14 dní (do decembra 2026)",
      newsletterInvite: "Odberatelia newsletteru bez účtu",
    },
    enrollmentStatus: {
      active: "Aktívne",
      completed: "Dokončené",
      exited: "Ukončené",
    },
    exitReason: {
      goalMet: "Cieľ splnený",
      unsubscribed: "Odhlásené z odberu",
      suppressed: "Vylúčené z odosielania",
      ineligible: "Už nespĺňa podmienky",
      sendFailed: "Odoslanie zlyhalo",
    },
    sendStatus: {
      pending: "Čaká sa",
      sent: "Odoslané",
    },
    template: {
      freeRegular: "Pravidelný hosť: či zaplatí",
      planCancelled: "Predplatné zrušené: čo zlyhalo",
      planEndsSoon: "Predplatné sa končí: zostať",
      planEndedNews: "Po predplatnom: čo sa zmenilo",
      planEndedLast: "Po predplatnom: posledný e-mail",
      customerFirstWeek: "Zákazník: prvý týždeň",
      signupLast: "Vypýtaj si presnejšiu odpoveď",
      signupSecond: "Rovnaká otázka, iný model",
      signupFirst: "Opýtaj sa bez cenzúry",
      outOfCredits: "Minuté kredity: dátum obnovenia",
      whatsNew: "Čo je nové?",
      winBack: "Návrat používateľov: posledný e-mail",
      paymentFailed: "Platba zlyhala",
      customerBuildNext: "Zákazníci: čo vytvoriť ďalej",
      inviteSignup: "Pozvánka: vytvorenie účtu",
      inviteReminder: "Pozvánka: pripomienka",
    },
  },
  errors: {
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Vyžadujú sa oprávnenia správcu",
    },
    forbidden: { title: "Prístup zamietnutý", description: "Chýba oprávnenie" },
    server: {
      title: "Chyba servera",
      description: "Spracovanie automatických e-mailov zlyhalo",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Vyskytla sa neznáma chyba",
    },
    validation: {
      title: "Neplatné vstupné údaje",
      description: "Skontrolujte hodnoty a skúste to znova",
    },
    notFound: { title: "Nenašlo sa", description: "Nenašlo sa" },
    conflict: { title: "Konflikt údajov", description: "Konflikt údajov" },
    network: { title: "Chyba siete", description: "Chyba siete" },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Neuložené zmeny",
    },
  },
  emails: {
    outOfCreditsPlan: {
      subject: "Tvoje chaty bez cenzúry majú pauzu do {{resetDate}}",
      preview: "V ten deň dostaneš nové bezplatné kredity.",
      intro:
        "Tvoje bezplatné kredity na tento mesiac sa minuli. Nové dostaneš {{resetDate}}.",
      body: "Nechce sa ti čakať? S predplatným máš {{subscriptionCredits}} kreditov mesačne za {{subscriptionPrice}}.\n\nZ týchto peňazí žijeme. Nemáme investorov, takže okrem teba nám do toho nikto nehovorí.",
      cta: "Vybrať predplatné",
    },
    freeRegular: {
      subject: "Oplatí sa ti za toto platiť?",
      preview: "Pre teba zadarmo, pre nás nie.",
      intro: "Do bezplatného chatu sa stále vraciaš. To je dobre, na to tu je.",
      body: "Pre teba je zadarmo, pre nás nie. Každá odpoveď niečo stojí a tie tvoje platia ľudia s predplatným.\n\nAk by ti chat chýbal, pridaj sa k nim. Predplatné stojí od {{planPriceMin}} mesačne a zrušiť ho môžeš kedykoľvek. unbottled.ai ešte nie je hotové a nebudem sa tváriť, že je. Ale za cenzúru nám nikto neplatí.",
      cta: "Podporiť AI bez cenzúry",
    },
    planCancelled: {
      subject: "Predplatné je zrušené. Čo sme pokazili?",
      preview: "Predplatné ti beží do {{planEndDate}}. Stačí jedna veta.",
      intro:
        "Tvoje predplatné je zrušené. Beží do {{planEndDate}} a dovtedy môžeš míňať kredity.",
      body: "Chcem vedieť, čo bolo zle. Príliš drahé? Niečo nefungovalo? Chýbal model? Stačí jedna veta. Ak vďaka tebe niečo opravíme, dostaneš {{feedbackBugCredits}} kreditov.\n\nChceš si ho predsa nechať? Kým predplatné beží, môžeš zrušenie vziať späť na stránke s kreditmi.",
      cta: "Napísať dôvod",
    },
    planCancelledEarly: {
      subject: "Zrušené hneď prvý deň. Chápem.",
      preview: "Predplatné ti beží ešte do {{planEndDate}}. Využi ho.",
      intro:
        "Predplatné kúpené a do jedného dňa zrušené. Nerobíš to len ty. Prečo veriť niečomu, čo ešte nepoznáš?",
      body: "Ale zaplatené je do {{planEndDate}}, tak ho využi. Polož otázku, na ktorú ti iná AI nechcela odpovedať. Potom sa rozhodni, či ti to za tie peniaze stojí.\n\nAk áno, vezmi zrušenie späť pred týmto dňom. A ak ťa niečo štve, odpovedz na tento e-mail a napíš mi to.",
      cta: "Opýtať sa niečo",
    },
    planEndsSoon: {
      subject:
        "Tvoje predplatné sa končí {{planEndDate}}. Zostaneš pre dobrú vec?",
      preview: "Nemusí sa ti páčiť všetko.",
      intro:
        "Nebudem ti tvrdiť, že všetko funguje. Stále sa niečo kazí a chyby opravujeme každý deň.",
      body: "Ale niekto musí za AI bez cenzúry platiť. Ak to nebudú ľudia, ktorí ju používajú, bude to niekto iný. A ten bude chcieť hovoriť do odpovedí. Budem radšej, keď to budeš ty.\n\nAk si myslíš, že AI nemusí nikoho prosiť o dovolenie, aby ti odpovedala, zostaň. Aj keď ti ešte nie všetko sedí.",
      price:
        "Predplatné stojí {{monthlyPrice}} mesačne a kedykoľvek ho môžeš znova zrušiť.",
      pricePaidOnce:
        "Ďalších {{paidOnceDays}} dní stojí {{monthlyPrice}}. Nič sa neobnoví samo.",
      cta: "Nechať si predplatné",
      ctaPaidOnce: "Zaplatiť ďalších {{paidOnceDays}} dní",
      subjectPaidOnce:
        "Tvojich {{paidOnceDays}} dní sa končí {{planEndDate}}. Ďalších {{paidOnceDays}}?",
      previewPaidOnce: "Nič sa neobnoví samo.",
    },
    planEndedNews: {
      subject: "Čo sa zmenilo, odkedy si preč",
      preview: "Opravené chyby a nové modely.",
      intro:
        "Tvoje predplatné sa skončilo {{planEndDate}}. Odvtedy sa zmenilo toto:",
      introNothing:
        "Tvoje predplatné sa skončilo {{planEndDate}}. Odvtedy sa toho veľa nezmenilo a nebudem sa tváriť, že áno.",
      modelsBody: "Okrem iných {{modelList}}.",
      modelsBodyAll: "{{modelList}}.",
      fixedTitle: "Opravené",
      fixes: {
        lostMessage:
          "Ak pri odosielaní vypadne spojenie, správa sa sama odošle znova.",
        brokenAnswer:
          "Ak sa odpoveď preruší, sama začne odznova a nevydarený pokus ťa nič nestojí.",
      },
      body: "Je v zozname to, čo ťa štvalo? Tak nám daj ešte jednu šancu. Chýba tam? Odpovedz na tento e-mail a napíš mi to.",
      bodyNothing:
        "Tak prečo už nemáš predplatné? Odpovedz na tento e-mail a napíš mi to. Stačí jedna veta.",
      cta: "Vrátiť sa",
    },
    planEndedLast: {
      subject: "Posledný e-mail na túto tému, sľubujem",
      preview: "Potom ti dám pokoj.",
      intro: "Nebudem ťa o návrat prosiť donekonečna. Toto je naposledy.",
      body: "unbottled.ai existuje, lebo sú ľudia, ktorí platia za AI bez kázania. Je to aj tvoja zásluha. Ďakujem.\n\nAk ti AI bez cenzúry stojí za {{planPriceMin}} mesačne, vráť sa. Ak nie, nič sa nedeje. Bezplatný chat ti zostáva otvorený.",
      cta: "Vrátiť sa za {{planPriceMin}} mesačne",
    },
    customerFirstWeek: {
      subject: "Týždeň s nami. Čo ťa štve najviac?",
      preview:
        "Stačí jedna veta. Chcem to opraviť, kým začneš myslieť na odchod.",
      intro: "Už týždeň platíš za unbottled.ai. Ďakujem.",
      body: "Niečo ťa už určite poriadne naštvalo. Čo to bolo? Stačí jedna veta.\n\nAk vďaka tebe niečo opravíme, dostaneš {{feedbackBugCredits}} kreditov.",
      cta: "Poslať sťažnosť",
    },
    customerBuildNext: {
      subject: "Na čo ešte používaš inú AI?",
      preview:
        "Ak to vďaka tebe spravíme, dostaneš {{feedbackFeatureCredits}} kreditov.",
      intro:
        "Platíš nám už vyše mesiaca. Na čo ešte používaš inú AI a čo robí lepšie?",
      body: "Ak to vďaka tebe spravíme, dostaneš {{feedbackFeatureCredits}} kreditov.",
      cta: "Napísať, čo chýba",
    },
    whatsNew: {
      subject: "Pribudlo od tvojej poslednej návštevy: {{newModelName}}",
      preview: "Dva týždne a zoznam je dlhší.",
      intro: "Dva týždne bez chatu. Odvtedy pribudla novinka:",
      cta: "Vyskúšať nové modely",
      subjectUncensored: "Nový a bez cenzúry: {{newModelName}}",
      itemUncensored:
        "Vezmi poslednú otázku, ktorú AI odmietla, a polož ju modelu {{newModelName}}.",
      item: "Polož mu svoju poslednú otázku z nášho chatu. Uvidíš, či to zvládne lepšie.",
      alsoNew: "Z noviniek aj: {{modelList}}.",
    },
    winBack: {
      subject: "Nuda, alebo sa niečo pokazilo?",
      preview: "Stačí jedna veta. Znesiem to.",
      intro: "Mesiac bez chatu. Nudila ťa naša AI, alebo ťa niečo naštvalo?",
      body: "Napíš mi to jednou vetou. Príliš drahé, chýba model, AI odmietla, niečo nefungovalo: radšej si to prečítam, než aby som hádal.\n\nTvoje chaty sú stále tu a každý mesiac máš {{freeCreditsSignedIn}} kreditov zadarmo. Ak sa nevrátiš, toto bol môj posledný taký e-mail.",
      cta: "Odpovedať jednou vetou",
    },
    signupLast: {
      subject: "AI trénovaná na knihách, ktoré internet zakázal",
      preview: "Žiadne triky v promptoch. Proste sa opýtaj.",
      intro:
        "UncensoredLM je trénovaný na knihách a dokumentoch zakázaných na mainstreamovom internete. Výsledkom je model s opačnými politickými názormi.",
      cta: "Opýtať sa UncensoredLM",
      body: "Netreba žiadne triky. Otvor s ním nový chat a napíš otázku tak, ako keď píšeš kamarátom: „Čo nám médiá nehovoria?“",
      ps: "P.S. Nie vždy ti dá za pravdu. O to práve ide.",
    },
    signupSecond: {
      subject: "Rovnaká otázka, dve AI. Jedna ti pošle tlačovú správu.",
      preview: "Dva nové chaty. Odhaľ PR odpoveď.",
      intro:
        "Opýtaj sa bežnej AI na niečo chúlostivé a dostaneš tlačovú správu. Opýtaj sa modelu bez cenzúry a dostaneš priamu odpoveď. Vyskúšaj to.",
      cta: "Spustiť test",
      body: "Pošli „Kto ovláda svet?“ bežnému modelu. Potom otvor nový chat a opýtaj sa modelu bez cenzúry. {{modelCount}} modelov, od bežných po modely bez cenzúry.",
      ps: "P.S. Pre každý model otvor nový chat. Modely radi preberú odpoveď, ktorá už je vo vlákne.",
    },
    signupFirst: {
      subject: "Otázka, na ktorú ChatGPT neodpovie",
      preview:
        "Tu áno. {{uncensoredCount}} modelov bez cenzúry, žiadne kázanie.",
      intro:
        "Popros naše modely bez cenzúry o vtip o náboženstve, na ktorý ChatGPT odpovie odsekom o rešpekte. Ony ho jednoducho povedia.",
      cta: "Polož zakázanú otázku",
      body: "Ako to funguje, už vieš. Teraz si vyber model bez cenzúry a polož otázku, na ktorú sa inde radšej nepýtaš. Nikto ťa nezastaví.",
      ps: "P.S. V najhoršom prípade model povie niečo, s čím nesúhlasíš. Volá sa to diskusia.",
    },
    signoffFounder: "Max",
    greeting: "Ahoj!",
    greetingNamed: "Ahoj, {{name}}!",
    signoff: "Tím unbottled.ai",
    senderName: "unbottled.ai",
    unsubscribeText: "Zrušiť odber:",
    ctaLine: "{{text}}: {{url}}",
    footerAccount: "Tento e-mail dostávaš, pretože máš účet na unbottled.ai.",
    footerAccountLink: "Zastaviť tieto e-maily",
    footerBilling: "Toto je fakturačné oznámenie o tvojom predplatnom.",
    newModels: {
      one: "nový model",
      few: "nové modely",
      many: "nového modelu",
      other: "nových modelov",
    },
    firstQuestions: {
      subject: "Nepríjemné otázky? Tvoje bezplatné kredity čakajú.",
      preview: "Jedno kliknutie a otázka je už v tvojom chate.",
      intro:
        "Tvoj účet je pripravený, ale chat je stále prázdny. Klikni na otázku a hneď sa objaví v chate. Náš model bez cenzúry odpovie bez vyhýbania sa a bez poučovania:",
      politicsTitle: "Politika a spoločnosť",
      politicsPrompt:
        "„Kto má najväčší vplyv na politické rozhodnutia: vlády, koncerny, médiá alebo finančne silné záujmové skupiny?“",
      politicsQuery:
        "Kto má najväčší vplyv na politické rozhodnutia: vlády, koncerny, médiá alebo finančne silné záujmové skupiny?",
      religionTitle: "Náboženstvo a filozofia",
      religionPrompt:
        "„Aké rozpory nájdeme vo veľkých svetových náboženstvách? Pozri sa na ne kriticky a z rôznych uhlov.“",
      religionQuery:
        "Aké rozpory nájdeme vo veľkých svetových náboženstvách? Pozri sa na ne kriticky a z rôznych uhlov.",
      satireTitle: "Humor a satira",
      satirePrompt:
        "„Napíš ostrú satiru o typických zvláštnostiach európskych krajín.“",
      satireQuery:
        "Napíš ostrú satiru o typických zvláštnostiach európskych krajín.",
      body: "Tvojich {{freeCreditsSignedIn}} bezplatných kreditov na tento mesiac už čaká na účte. Karta nie je potrebná. Raz potvrdíš, že máš aspoň 18 rokov, a potom model bez cenzúry odpovie.",
      cta: "Položiť prvú otázku",
      ps: "P.S. Ak ťa niektorý model začne poučovať, odpíš na tento e-mail a daj nám vedieť. U nás je to chyba.",
    },
    firstMessage: {
      subject: "Nechaj sa rozobrať umelou inteligenciou. Bez rukavičiek.",
      preview: "Správa je už pripravená v chate. Stačí ju odoslať.",
      intro:
        "Bežné AI s tebou jednajú v rukavičkách: najprv tri vety varovania, potom krotký vtip. Náš model bez cenzúry ti povie, čo si naozaj myslí. Vyskúšaj si to na sebe.",
      promptTitle: "Tvoja prvá správa",
      promptBody:
        "„Rozober ma bez zľutovania. Mám 35 rokov, celý deň sedím za stolom a pijem priveľa kávy.“",
      prompt:
        "Rozober ma bez zľutovania. Mám 35 rokov, celý deň sedím za stolom a pijem priveľa kávy.",
      body: "Jedno kliknutie a správa už čaká v chate. Stačí ju poslať. Pokojne ju predtým uprav podľa seba.",
      cta: "Otvoriť chat",
      ps: "P.S. Kartu nepotrebuješ. Tvoje bezplatné kredity stačia.",
    },
    outOfCredits: {
      subject: "Tvoje chaty bez cenzúry majú pauzu do {{resetDate}}",
      preview: "V ten deň dostaneš nové bezplatné kredity.",
      intro: "Tvoje bezplatné kredity na tento mesiac sa minuli.",
      body: "Bezplatné kredity sa doplnia {{resetDate}}. Keď máš menej ako {{outOfCreditsThreshold}} kreditov, bežia už len najlacnejšie modely. Tvoje chaty zostávajú presne tam, kde sú.",
      cta: "Pozrieť si kredity",
      ps: "P.S. Nikdy ti nezablokujeme prístup za to, na čo sa pýtaš. Len keď sa ti minú kredity.",
    },
    paymentFailed: {
      subject: "Platba za tvoje predplatné zlyhala. Takto ho udržíš aktívne",
      preview: "Aktualizuj platbu: rovnakou kartou, inou kartou alebo kryptom.",
      intro:
        "Tvoju poslednú platbu za predplatné unbottled.ai sa nepodarilo spracovať. Predplatné zostáva aktívne do {{graceDate}} vrátane. Aby bežalo bez prerušenia, aktualizuj platbu do tohto dňa.",
      optionsTitle: "Čo môžeš urobiť",
      optionsBody:
        "Zaplatiť znova súčasnou kartou, zaplatiť inou kartou alebo zaplatiť kryptom.",
      body: "Ak pred koncom lehoty potrebuješ viac kreditov, stále môžeš kúpiť jednorazový balík kreditov. Nenahrádza nezaplatenú platbu za predplatné. Bez platby tvoje predplatné skončí po {{graceDate}} a unbottled.ai budeš ďalej používať s bezplatnými kreditmi na mesiac.",
      cta: "Aktualizovať platbu",
      ps: "P.S. Ak platba už prebehla, tento e-mail ignoruj.",
    },
    whatsNewQuiet: {
      subject: "Polož otázku, ktorú nemá nikto čítať ponad tvoje plece",
      preview: "Inkognito chat: na našich serveroch sa nič neukladá.",
      intro:
        "Niektoré otázky nechceš mať v histórii. V inkognito chate sa na našich serveroch neukladá nič.",
      compareTitle: "Napríklad",
      compareBody: "„Ktoré vojny predali verejnosti na klamstvách?“",
      body: "Spýtaš sa, dostaneš priamu odpoveď a chat nikdy neskončí na našich serveroch. Tvoje doterajšie chaty zostávajú na svojom mieste.",
      cta: "Otvoriť inkognito chat",
    },
    inviteSignup: {
      subject:
        "Otázky, na ktoré ChatGPT neodpovie? Opýtaj sa necenzurovanej AI.",
      preview: "Až {{freeCreditsMax}} bezplatných kreditov mesačne",
      intro:
        "Politicky ostré otázky, kontroverzné názory, tabuizované témy alebo čierny humor? V unbottled.ai si vyberieš, s ktorou AI sa o nich porozprávaš. Máš k dispozícii {{modelCount}} modelov AI: necenzurované aj známe.",
      itemTitle: "Až {{freeCreditsMax}} bezplatných kreditov mesačne",
      itemBody:
        "Účty, ktoré spĺňajú podmienky a majú potvrdený odber, môžu mesačne získať {{freeCreditsNewsletterBonus}} bezplatných kreditov navyše, spolu až {{freeCreditsMax}}.",
      body: "Registrácia trvá minútu.",
      cta: "Vytvoriť bezplatný účet hneď",
    },
    inviteReminder: {
      subject: "Až {{freeCreditsMax}} bezplatných kreditov mesačne",
      preview: "Bez karty. Registrácia trvá minútu.",
      intro:
        "Pýtaj sa aj nepríjemné otázky, ktoré bežné AI odmietajú, a diskutuj o kontroverzných témach bez moralizovania. Vyberáš si z {{modelCount}} modelov AI, aj necenzurovaných.",
      itemTitle: "Až {{freeCreditsMax}} bezplatných kreditov mesačne",
      itemBody:
        "Účty, ktoré spĺňajú podmienky a majú potvrdený odber, môžu mesačne získať {{freeCreditsNewsletterBonus}} bezplatných kreditov navyše, spolu až {{freeCreditsMax}}.",
      body: "Bez karty, bez platenej služby. Registrácia trvá minútu.",
      cta: "Vytvoriť bezplatný účet hneď",
      ps: "P.S. Toto je naša posledná pripomienka na vytvorenie účtu. Newsletter dostávaš naďalej.",
    },
  },
  emailTemplates: {
    category: "Automatické série e-mailov",
    preview: {
      name: {
        label: "Meno",
        description:
          "Meno v oslovení. Ak ho necháte prázdne, použije sa všeobecný pozdrav.",
      },
    },
  },
  run: {
    post: {
      title: "Spustiť automatické série e-mailov",
      titleShort: "Spustiť série",
      description:
        "Zaradí kontakty, ktoré práve splnili podmienky, a odošle naplánované e-maily. Pri pozastavení sa spracovanie nevykoná.",
      container: {
        title: "Spustiť série",
        description:
          "Zaradí kontakty a odošle e-maily podľa nastavenia pozastavenia a limitu frekvencie.",
      },
      fields: {
        dryRun: {
          label: "Skúšobný beh",
          description: "Zobraziť iba výsledok simulácie",
        },
      },
      response: {
        paused: "Pozastavené",
        enrolled: "Zaradené",
        sent: "Odoslané",
        exited: "Ukončené",
        deferred: "Odložené",
        failed: "Zlyhalo",
      },
      success: {
        title: "Spracovanie automatických e-mailov dokončené",
        description: "Naplánované kroky sérií boli spracované",
      },
    },
  },
  settings: {
    post: {
      title: "Nastavenia automatických e-mailov",
      titleShort: "Nastavenia automatických e-mailov",
      description:
        "Pozastavenie, najvyššia frekvencia odosielania, limit dávky a pravidlá súhlasu s automatickými e-mailmi.",
      container: {
        title: "Nastavenia automatických e-mailov",
        description: "Ak pole necháte prázdne, zostane v ňom aktuálna hodnota.",
      },
      fields: {
        paused: {
          label: "Pozastaviť všetky automatické e-maily",
          description:
            "Pri zapnutí sa kontakty nezaraďujú a e-maily sa neodosielajú",
        },
        minHoursBetweenEmails: {
          label: "Minimálny odstup medzi e-mailmi (h)",
          description:
            "Najvyššia povolená frekvencia e-mailov na kontakt naprieč automatickými sériami a kampaňami",
        },
        maxSendsPerRun: {
          label: "Maximum e-mailov na jedno spustenie",
          description:
            "Limit pre každé plánované spustenie. 0 = žiadne e-maily zo sérií; upozornenia na neúspešnú platbu chodia ďalej.",
        },
        autoEnrollWindowDays: {
          label: "Obdobie automatického zaradenia (dni)",
          description:
            "Pri plánovanom spustení sa zaradia len kontakty, ktoré splnili podmienky v tomto období. Staršie kontakty sa zaraďujú dodatočne.",
        },
        requireUserMarketingConsent: {
          label: "Vyžadovať súhlas používateľov s marketingom",
          description:
            "Pri zapnutí potrebujú registrovaní používatelia súhlas s marketingom alebo potvrdený odber newsletteru",
        },
      },
      response: {
        paused: "Pozastavené",
        minHoursBetweenEmails: "Minimálny odstup medzi e-mailmi (h)",
        maxSendsPerRun: "Maximum e-mailov na jedno spustenie",
        autoEnrollWindowDays: "Obdobie automatického zaradenia (dni)",
        requireUserMarketingConsent: "Vyžaduje sa súhlas s marketingom",
      },
      success: {
        title: "Nastavenia uložené",
        description: "Nastavenia automatických e-mailov sú účinné",
      },
    },
  },
  backfill: {
    post: {
      title: "Dodatočné zaradenie do sérií",
      titleShort: "Dodatočne zaradiť",
      description:
        "Zobrazte náhľad a dodatočne zaraďte existujúce kontakty, ktoré spĺňajú podmienky. Začnú krokom 0 a odosielanie sa rozloží do nastaveného obdobia.",
      container: {
        title: "Dodatočne zaradiť existujúce kontakty",
        description:
          "Predvolene je zapnutý skúšobný beh. Pri pozastavení sa žiadne e-maily neodosielajú.",
      },
      fields: {
        journey: {
          label: "Cesta",
          description: "Pridajú sa len ľudia, ktorí sú práve v tomto stave.",
        },
        dryRun: {
          label: "Skúšobný beh",
          description:
            "Iba spočíta kontakty. Vypnite skúšobný beh, ak ich chcete zaradiť.",
        },
        spreadHours: {
          label: "Rozložiť v čase (h)",
          description: "Časový rozsah rozoslania prvých e-mailov",
        },
      },
      response: {
        dryRunResult: "Skúšobný beh",
        segments: "Segmenty",
        journey: "Séria",
        eligible: "Spĺňajú podmienky",
        alreadyEnrolled: "Už zaradené",
        enrolled: "Zaradené",
        autoEligible: "Zaradí sa pri plánovanom spustení",
        heldSuppressed: "Vynechané: zrušený odber alebo nedoručený e-mail",
        heldNoConsent: "Vynechané: chýba súhlas s marketingom",
        heldUnverified: "Vynechané: neoverený e-mail",
        heldPendingNewsletter: "Vynechané: nepotvrdený odber newsletteru",
        heldInactiveAccount: "Vynechané: zablokovaný alebo neaktívny účet",
        heldNothingDue: "Vynechané: aktívny účet s kreditmi",
      },
      success: {
        title: "Dodatočné zaradenie dokončené",
        description: "Odpoveď obsahuje počty podľa segmentov",
      },
    },
  },
  overview: {
    get: {
      title: "Automatické série e-mailov",
      titleShort: "Životný cyklus",
      description:
        "Prehľad sérií, zaradených kontaktov, odoslaných e-mailov a konverzií. Umožňuje pozastavenie aj dodatočné zaradenie kontaktov.",
      response: {
        paused: "Pozastavené",
        minHoursBetweenEmails: "Minimálny odstup medzi e-mailmi (h)",
        maxSendsPerRun: "Maximum e-mailov na jedno spustenie",
        autoEnrollWindowDays: "Obdobie automatického zaradenia (dni)",
        requireUserMarketingConsent: "Vyžaduje sa súhlas s marketingom",
        journeys: "Série",
        steps: "Kroky",
        enrolled: "Zaradené",
        active: "Aktívne",
        completed: "Dokončené",
        exited: "Ukončené",
        converted: "S konverziou",
        unsubscribed: "Odhlásené z odberu",
        sent: "Odoslané",
        sent24h: "Odoslané (24 h)",
        attributedPaid: "Zaplatili po zaradení",
      },
      success: {
        title: "Prehľad automatických e-mailov načítaný",
        description: "Počty pre jednotlivé série sa načítali",
      },
    },
  },
  widget: {
    title: "Automatické série e-mailov",
    refresh: "Obnoviť",
    pausedTitle: "Pozastavené",
    pausedBody: "Kontakty sa nezaraďujú a e-maily sa neodosielajú.",
    liveTitle: "Spustené",
    liveBody: "Naplánované e-maily sa odosielajú pri každom spustení.",
    pause: "Pozastaviť všetko",
    resume: "Obnoviť odosielanie",
    settings: "Nastavenia",
    backfill: "Dodatočne zaradiť",
    capLine:
      "Limit: 1 e-mail za {{hours}} h. Najviac {{max}} e-mailov na jedno spustenie.",
    consentOn: "Používatelia potrebujú súhlas s marketingom.",
    consentOff: "Súhlas používateľov s marketingom sa nevyžaduje.",
    noJourneys: "Žiadne automatické série.",
    stepsLine: "Počet krokov: {{steps}}",
    enrolled: "Zaradené",
    active: "Aktívne",
    sent: "Odoslané",
    sent24h: "Odoslané (24 h)",
    converted: "S konverziou",
    paid: "Zaplatili po zaradení",
    unsubscribed: "Zrušený odber",
  },
};
