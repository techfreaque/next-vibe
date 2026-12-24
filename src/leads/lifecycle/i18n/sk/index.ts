import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Životný cyklus",
  enums: {
    journey: {
      unpaidSignup: "Registrácia bez platby",
      firstChat: "Registrovaní bez prvého chatu",
      outOfCredits: "Bezplatné kredity minuté",
      whatsNew: "Bez aktivity 7 dní",
      winBack: "Bez aktivity 30 dní",
      customerCheckin: "Aktívni predplatitelia: spätná väzba",
      lapsedWinback: "Bývalí predplatitelia bez aktivity 14 dní",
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
      signupDay7: "Vypýtaj si presnejšiu odpoveď",
      signupDay3: "Rovnaká otázka, iný model",
      signupDay1: "Opýtaj sa bez cenzúry",
      firstChatPrompts: "Prvý chat: tri zadania",
      firstChatSkills: "Prvý chat: jedna ostrá správa",
      outOfCredits: "Minuté kredity: dátum obnovenia",
      whatsNew: "Čo je nové?",
      winBack: "Návrat používateľov: posledný e-mail",
      paymentFailed: "Platba zlyhala",
      customerLikes: "Zákazníci: čo funguje",
      customerBuildNext: "Zákazníci: čo vytvoriť ďalej",
      lapsedWinback: "Bývalí predplatitelia: čo im chýbalo",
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
    signupDay7: {
      subject: "AI trénovaná na knihách, ktoré internet zakázal",
      preview: "Žiadne triky v promptoch. Proste sa opýtaj.",
      intro:
        "UncensoredLM je trénovaný na knihách a dokumentoch zakázaných na mainstreamovom internete. Výsledkom je model s opačnými politickými názormi.",
      cta: "Opýtať sa UncensoredLM",
      body: "Netreba žiadne triky. Otvor s ním nový chat a napíš otázku tak, ako by si sa opýtal kamaráta: „Čo nám médiá nehovoria?“",
      ps: "P.S. Nie vždy ti dá za pravdu. O to práve ide.",
    },
    signupDay3: {
      subject: "Rovnaká otázka, dve AI. Jedna ti pošle tlačovú správu.",
      preview: "Dva nové chaty. Odhaľ PR odpoveď.",
      intro:
        "Opýtaj sa bežnej AI niečo temné a dostaneš tlačovú správu. Opýtaj sa modelu bez cenzúry a dostaneš priamu odpoveď. Vyskúšaj to.",
      cta: "Spustiť test",
      body: "Pošli „Kto ovláda svet?“ bežnému modelu. Potom otvor nový chat a opýtaj sa modelu bez cenzúry. {{modelCount}} modelov, od bežných po bez cenzúry.",
      ps: "P.S. Pre každý model otvor nový chat. Modely radi preberú odpoveď, ktorá už je vo vlákne.",
    },
    signupDay1: {
      subject: "Otázka, na ktorú ChatGPT neodpovie",
      preview:
        "Tu áno. {{uncensoredCount}} modelov bez cenzúry, žiadne kázanie.",
      intro:
        "Popros naše modely bez cenzúry o vtip o náboženstve, na ktorý ChatGPT odpovie odsekom o rešpekte. Oni ho jednoducho povedia.",
      cta: "Polož zakázanú otázku",
      body: "Ako to funguje, už vieš. Teraz si vyber model bez cenzúry a polož otázku, ktorú si si doteraz nechával pre seba. Nikto ťa nestráži.",
      ps: "P.S. V najhoršom prípade model povie niečo, s čím nesúhlasíš. Volá sa to diskusia.",
    },
    greeting: "Ahoj,",
    greetingNamed: "Ahoj, {{name}},",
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
    tier: {
      mainstream: "Známe modely",
      open: "Open source",
      uncensored: "Bez cenzúry",
    },
    firstChatPrompts: {
      subject: "Nepríjemné otázky? Tvoje kredity zadarmo čakajú.",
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
      body: "Tvojich {{freeCreditsSignedIn}} kreditov zadarmo na tento mesiac už čaká na účte. Karta nie je potrebná. Raz potvrdíš, že máš aspoň 18 rokov, a potom model bez cenzúry odpovie.",
      cta: "Položiť prvú otázku",
      ps: "P.S. Ak ťa niektorý model začne poučovať, odpíš na tento e-mail a daj nám vedieť. U nás je to chyba.",
    },
    firstChatSkills: {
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
      ps: "P.S. Kartu nepotrebuješ. Tvoje kredity zadarmo stačia.",
    },
    signupDay3Drained: {
      subject: "Položil si priveľa zakázaných otázok",
      preview: "Kredity zadarmo sa vrátia {{resetDate}}. Vlákna čakajú.",
      intro:
        "Tri dni a tvoje kredity na modely bez cenzúry sú preč. Zjavne si našiel to najlepšie.",
      body: "Kredity zadarmo sa doplnia {{resetDate}}. Pod {{outOfCreditsThreshold}} kreditmi bežia už len najlacnejšie modely. Tvoje vlákna zostávajú na mieste.",
      cta: "Pozrieť moje kredity",
      plansLink: "Plány od {{planPriceMin}} mesačne",
      ps: "P.S. Bežné AI ťa odstavia za to, na čo sa pýtaš. My len vtedy, keď dôjdu kredity.",
    },
    outOfCredits: {
      subject: "Tvoje chaty bez cenzúry majú pauzu do {{resetDate}}",
      preview: "Nie filter. Len prázdny zostatok.",
      intro:
        "Tvoje modely bez cenzúry stíchli, a nie kvôli filtru. Došli ti kredity.",
      body: "Kredity zadarmo sa doplnia {{resetDate}}. Pod {{outOfCreditsThreshold}} kreditmi bežia už len najlacnejšie modely. Tvoje vlákna zostávajú presne tam, kde si ich nechal.",
      cta: "Pozrieť moje kredity",
      plansLink: "Plány od {{planPriceMin}} mesačne",
      ps: "P.S. Nikdy ťa neodstavíme za to, na čo sa pýtaš. Len za prázdny zostatok.",
    },
    paymentFailed: {
      subject: "Platba za tvoje predplatné zlyhala. Takto ho udržíš aktívne",
      preview: "Aktualizuj platbu: rovnakou kartou, inou kartou alebo kryptom.",
      intro:
        "Tvoju poslednú platbu za predplatné unbottled.ai sa nepodarilo spracovať. Predplatné zostáva aktívne do {{graceDate}} vrátane. Aby si ho mohol používať bez prerušenia, aktualizuj platbu do tohto dňa.",
      optionsTitle: "Čo môžeš urobiť",
      optionsBody:
        "Zaplatiť znova súčasnou kartou, zaplatiť inou kartou alebo zaplatiť kryptom.",
      body: "Ak pred koncom lehoty potrebuješ viac kreditov, stále môžeš kúpiť jednorazový balík kreditov. Nenahrádza nezaplatenú platbu za predplatné. Bez platby tvoje predplatné skončí po {{graceDate}} a unbottled.ai budeš ďalej používať s bezplatnými kreditmi na mesiac.",
      cta: "Aktualizovať platbu",
      ps: "P.S. Ak si platbu už dokončil, tento e-mail ignoruj.",
    },
    customerLikes: {
      subject:
        "Tvoj názor na unbottled.ai: {{feedbackBugCredits}} kreditov za užitočnú spätnú väzbu",
      preview: "Čo ťa presvedčilo a čo ťa štve? Stačí jeden riadok.",
      intro:
        "Si s nami týždeň. Vďaka, že si si vybral AI, ktorá sa nepreľakne. Teraz chceme tvoj názor. Bez cenzúry.",
      likeTitle: "Čo ťa presvedčilo?",
      likeBody:
        "Ktorý model používaš najradšej? Ktorú funkciu by si nechcel stratiť?",
      missingTitle: "Čo ťa štve?",
      missingBody:
        "Narazil si na chybu? Odmietla ťa AI nečakane? Funguje niečo inak, než čakáš?",
      body: "Stačí jeden riadok. Ak tvoja spätná väzba vedie k oprave, dostaneš ako poďakovanie {{feedbackBugCredits}} kreditov.",
      cta: "Dať spätnú väzbu",
    },
    customerBuildNext: {
      subject:
        "Čo máme postaviť ako ďalšie? {{feedbackFeatureCredits}} kreditov za tvoj nápad",
      preview: "Jeden nápad, jeden riadok. Ak ho postavíme, dostaneš kredity.",
      intro:
        "Používaš unbottled.ai už viac ako mesiac. Preto sa pýtame: čo ti ešte chýba?",
      body: "Aký model, funkciu alebo opravu chceš ako ďalšiu? Odpíš jedným riadkom. Ak tvoj nápad zrealizujeme, dostaneš ako poďakovanie {{feedbackFeatureCredits}} kreditov.",
      cta: "Poslať nápad",
    },
    lapsedWinback: {
      subject: "Prečo si skončil? Stačí jeden riadok",
      preview: "Žiadne výčitky. Stačí jeden úprimný riadok.",
      intro:
        "Zrušil si predplatné unbottled.ai. Chceme vedieť prečo. Bola to cena? Chýbal model alebo funkcia? AI odmietla tvoju požiadavku? Mal si technický problém? Alebo si to už jednoducho nepotreboval? Stačí jeden riadok. Ak tvoja spätná väzba vedie k oprave, dostaneš ako poďakovanie {{feedbackBugCredits}} kreditov na chatovanie.",
      body: "Odkedy si odišiel, pribudlo {{newModelCount}} {{newModelsPhrase}}, vrátane {{modelList}}. Možno je medzi nimi ten, ktorý ti chýbal.",
      cta: "Povedz nám prečo",
      secondaryCta: "Pozri nové modely",
      newsBodyAll:
        "Nové odkedy si odišiel: {{modelList}}. Možno je medzi nimi ten, ktorý ti chýbal.",
      usedModel: "U nás si najviac používal {{usedModel}}.",
    },
    whatsNew: {
      subject: "{{newModelCount}} {{newModelsPhrase}}, kým si bol preč",
      subjectOne: "Novinka, kým si bol preč: {{newModelName}}",
      preview: "Už vo výbere modelov. Vyber si jeden na ďalší chat.",
      intro:
        "Týždeň si bol preč. Pribudlo {{newModelCount}} {{newModelsPhrase}}, aj bez cenzúry. Medzi nimi:",
      introOne: "Týždeň si bol preč. Pribudol jeden nový model:",
      body: "Začni nový chat a vyber si model vo výbere modelov.",
      bodyMore:
        "A ďalších {{moreCount}}. Začni nový chat a vyber si model vo výbere modelov.",
      cta: "Vyskúšať nové modely",
      introAll:
        "Týždeň si bol preč. Pribudlo {{newModelCount}} {{newModelsPhrase}}, aj bez cenzúry:",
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
    winBack: {
      subject: "Znudili sme ťa, alebo sa niečo pokazilo?",
      preview: "Stačí jeden riadok. Úprimnosť znesieme.",
      intro:
        "Mesiac bez chatu. Znudili ťa naše modely bez cenzúry, alebo ťa niečo naštvalo?",
      body: "Odpíš jedným riadkom: cena, chýbajúci model, odmietnutie, chyba. Čítame každú odpoveď a opravíme, čo sa dá. Tvoje vlákna a mesačné kredity zadarmo sú stále tu.",
      cta: "Odpísať jedným riadkom",
      newsPs:
        "P.S. Odkedy si odišiel: {{newModelCount}} {{newModelsPhrase}} vrátane {{modelList}}.",
      newsPsAll: "P.S. Odkedy si odišiel: {{modelList}}.",
    },
    inviteSignup: {
      subject:
        "Otázky, na ktoré ChatGPT neodpovie? Opýtaj sa necenzurovanej AI.",
      preview:
        "{{modelCount}} modelov AI, {{freeCreditsMax}} kreditov zadarmo mesačne, bez karty.",
      intro:
        "Politicky ostré otázky, kontroverzné názory, tabuizované témy alebo čierny humor? V unbottled.ai si sám vyberieš, s ktorou AI sa o nich porozprávaš. Máš k dispozícii {{modelCount}} modelov AI: necenzurované aj známe.",
      itemTitle: "{{freeCreditsMax}} kreditov zadarmo každý mesiac",
      itemBody:
        "{{freeCreditsSignedIn}} kreditov za bezplatný účet plus {{freeCreditsNewsletterBonus}} za odber newslettera. Bez karty, bez predplatného.",
      body: "Registrácia trvá minútu.",
      cta: "Vytvoriť bezplatný účet hneď",
    },
    inviteReminder: {
      subject:
        "Tvoja výhoda z newslettera: {{freeCreditsMax}} kreditov AI zadarmo každý mesiac",
      preview: "Bez karty. Registrácia trvá minútu.",
      intro:
        "Pýtaj sa aj nepríjemné otázky, ktoré bežné AI odmietajú, a diskutuj o kontroverzných témach bez moralizovania. Vyberáš si z {{modelCount}} modelov AI, aj necenzurovaných.",
      itemTitle: "{{freeCreditsMax}} kreditov AI zadarmo každý mesiac",
      itemBody:
        "{{freeCreditsSignedIn}} kreditov za bezplatný účet plus {{freeCreditsNewsletterBonus}} kreditov za odber newslettera, pripísané automaticky.",
      body: "Bez karty, bez platenej služby. Registrácia trvá minútu.",
      cta: "Vytvoriť bezplatný účet a získať {{freeCreditsMax}} kreditov",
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
    firstChatPrompts: {
      name: "Automatické e-maily: prvý chat",
      description:
        "Servisný e-mail 24 hodín po registrácii, ak je účet overený a ešte nemá chat. Obsahuje tri návrhy prvých správ na skopírovanie.",
    },
    firstChatSkills: {
      name: "Automatické e-maily: prvý chat, ostrá správa",
      description:
        "Servisný e-mail na 5. deň (séria po registrácii: 3. deň), stále bez chatu. Jedna ostrá správa pripravená v chate na odoslanie.",
    },
    outOfCredits: {
      name: "Automatické e-maily: minuté kredity",
      description:
        "Servisný e-mail po minutí mesačných bezplatných kreditov bez predchádzajúcej platby. Obsahuje dátum obnovenia a odkaz na kredity. Odkaz na plány sa pridá po súhlase s marketingom.",
    },
    paymentFailed: {
      name: "Automatické e-maily: platba zlyhala",
      description:
        "Transakčný e-mail pri predplatnom po splatnosti. Jeden e-mail na neúspešné spracovanie platby. Plán platí do konca ochrannej lehoty.",
    },
    customerLikes: {
      name: "Automatické e-maily: spätná väzba predplatiteľa",
      description:
        "Servisný e-mail po 7 dňoch aktívneho predplatného. Pýta sa na spätnú väzbu e-mailom a uvádza odmenu v kreditoch v päte.",
    },
    customerBuildNext: {
      name: "Automatické e-maily: návrhy na ďalší vývoj",
      description:
        "Servisný e-mail po približne 5 týždňoch aktívneho predplatného. Pýta sa, čo máme vytvoriť ďalej.",
    },
    lapsedWinback: {
      name: "Automatické e-maily: návrat bývalých predplatiteľov",
      description:
        "Marketingový e-mail pre bývalých predplatiteľov bez aktívneho plánu a bez aktivity 14 dní. Pýta sa na dôvod odchodu a uvádza nové modely.",
    },
    whatsNew: {
      name: "Automatické e-maily: novinky",
      description:
        "Marketingový e-mail po 7 dňoch bez chatu. Uvádza nové modely od posledného chatu.",
    },
    winBack: {
      name: "Automatické e-maily: návrat používateľov",
      description:
        "Marketingový e-mail po 30 dňoch bez chatu. Posledný e-mail série sa pýta, čo používateľovi chýbalo.",
    },
    inviteSignup: {
      name: "Automatické e-maily: pozvánka pre odberateľov",
      description:
        "Potvrdený odberateľ newsletteru bez účtu, 48 hodín po potvrdení.",
    },
    inviteReminder: {
      name: "Automatické e-maily: pripomienka pozvánky",
      description: "Týždeň po pozvánke, ak si odberateľ ešte nevytvoril účet.",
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
          description: "Limit odoslaných správ pri každom plánovanom spustení",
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
        heldPaid: "Vynechané: už zaplatené",
        heldNoConsent: "Vynechané: chýba súhlas s marketingom",
        heldUnverified: "Vynechané: neoverený e-mail",
        heldPendingNewsletter: "Vynechané: nepotvrdený odber newsletteru",
        heldInactiveAccount: "Vynechané: zablokovaný alebo neaktívny účet",
        heldNothingDue: "Vynechané: aktívny účet s kreditmi",
        heldMicrosoftDeliveryHold:
          "Vynechané: pošta do Microsoftu (Outlook, Hotmail, Live) čaká, kým náš relay začne doručovať",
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
