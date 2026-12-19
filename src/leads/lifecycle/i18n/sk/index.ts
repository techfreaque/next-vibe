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
      firstChatSkills: "Prvý chat: začiatok so zručnosťou",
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
      subject: "Vypýtaj si presnejšiu odpoveď",
      preview: "Vráť sa k chatu a pýtaj sa ďalej.",
      intro:
        "Otvor jeden zo svojich chatov a opýtaj sa: „Čo si vynechal? Čo by zmenilo tvoju odpoveď?“ Skús to s modelom bez cenzúry.",
      cta: "Otvoriť moje chaty",
    },
    signupDay3: {
      subject: "Rovnaká otázka, iný model",
      preview: "Porovnaj dve odpovede v jednom chate.",
      intro:
        "Opýtaj sa modelu bez cenzúry: „Aký je najsilnejší argument proti môjmu nápadu?“ V tom istom chate zmeň model a zopakuj otázku. Pozri sa, čo si každý všimne.",
      cta: "Porovnať modely",
    },
    signupDay1: {
      subject: "Opýtaj sa bez cenzúry",
      preview: "Polož otázku, ktorú si zvyčajne nechávaš pre seba.",
      intro:
        "Vyber model bez cenzúry a polož otázku, ktorú si zvyčajne nechávaš pre seba. Bezplatné kredity už máš na účte.",
      cta: "Otvoriť chat",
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
      subject: "Spýtaj sa na to, čomu sa iné AI vyhýbajú",
      preview: "Tri prvé správy. Skopíruj, vlož, odošli. Bez karty.",
      intro:
        "Účet máš hotový a chat je zatiaľ prázdny. Vyber si jednu z týchto správ, vlož ju a odošli.",
      uncensoredTitle: "1. Spýtaj sa na to, čomu sa veľké AI vyhýbajú",
      uncensoredPrompt:
        "„Obháj stranu, ktorú by si sa nikdy neodvážil obhajovať. Naplno, bez upozornení.“ Vyber si jeden z modelov bez cenzúry (na výber ich je {{uncensoredCount}}). Raz potvrď, že máš 18 rokov alebo viac, a ďalej rozhoduješ ty.",
      mainstreamTitle: "2. Nechaj veľké mená súperiť",
      mainstreamPrompt:
        "„Naplánuj lacný víkend v Lisabone. Kde jesť a čo vynechať?“ Spýtaj sa GPT, potom v tom istom chate prepni na Claude alebo Gemini. Porovnaj.",
      mediaTitle: "3. Vytvor obrázok",
      mediaPrompt:
        "„Líška v červenom šále na zasneženej ulici v Tokiu v noci, filmová fotka.“ Jedno zadanie, jeden obrázok.",
      body: "Bezplatné kredity už máš na účte a každý mesiac sa obnovia. Bez karty.",
      cta: "Spustiť môj prvý chat",
      ps: "P. S. Nevieš, ako ďalej? Odpíš na tento e-mail. Každú odpoveď číta človek.",
    },
    firstChatSkills: {
      subject: "Prázdny chat? Nechaj začať zručnosť.",
      preview: "Postavy a špecialisti pripravení skôr, ako napíšeš prvé slovo.",
      intro:
        "Prázdne okno je najťažšia časť. Zručnosť dá chatu úlohu, hlas a model skôr, ako napíšeš prvé slovo.",
      characterTitle: "Postavy",
      characterBody:
        "Spoločníci, partneri na hranie rolí, kritici, ktorí nič neprikrášľujú. Každá postava má vlastný hlas a žiadna ťa nepoučuje.",
      specialistTitle: "Špecialisti",
      specialistBody:
        "Programátor, redaktor, výskumník. Každý si prinesie vlastné pokyny, model a nástroje.",
      body: "Vyber si jednu. Pozdrav ju. Uvidíš, kam to zájde.",
      cta: "Vybrať zručnosť",
    },
    outOfCredits: {
      subject: "Kredity takmer došli. Bezplatné sa obnovia {{resetDate}}.",
      preview: "Nič sa nestratilo. Chaty na teba čakajú presne tam, kde boli.",
      intro:
        "Kredity sa ti takmer minuli. Bezplatné mesačné kredity sa obnovia {{resetDate}}. Chaty, zručnosti aj nastavenia zostávajú presne tak, ako sú.",
      body: "Dovtedy môžu najlacnejšie modely stále bežať aj na tom, čo ti zostalo.",
      cta: "Zobraziť moje kredity",
      plansLink: "Pozrieť si plány",
    },
    paymentFailed: {
      subject: "Platba neprešla. Plán ti beží do {{graceDate}}.",
      preview:
        "Vyriešiš to za minútu: schváľ platbu, použi inú kartu alebo zaplať kryptom.",
      intro:
        "Posledná platba za predplatné neprešla. Plán ti zostáva aktívny do {{graceDate}}.",
      body: "Ak to dovtedy vyriešiš, nič sa nezmení. Na stránke účtu môžeš schváliť platbu, ak ju banka podržala, zaplatiť inou kartou alebo prejsť na krypto. Potrebuješ kredity hneď? Počas tejto lehoty funguje aj jednorazový balík.",
      cta: "Opraviť platbu",
      ps: "P. S. Už je to vyriešené? Tento e-mail ignoruj.",
    },
    customerLikes: {
      subject: "Prvý týždeň za nami. Čo baví, čo nefunguje?",
      preview:
        "Dve otázky, jeden riadok späť. Za užitočnú spätnú väzbu dostaneš {{feedbackCredits}} kreditov.",
      intro:
        "Predplatné máš už týždeň. Vďaka, že podporuješ AI, ktorá necúvne. Dve otázky:",
      likeTitle: "Čo sa ti páči?",
      likeBody:
        "Model, funkcia, moment, keď to cvaklo. Povedz nám, čo si máme nechať.",
      missingTitle: "Čo nefunguje alebo chýba?",
      missingBody:
        "Chyba, nečakané odmietnutie, nastavenie bez logiky. Zdvorilosti netreba.",
      body: "Stačí odpísať jedným riadkom. Za užitočnú spätnú väzbu dostaneš {{feedbackCredits}} kreditov.",
      cta: "Poslať spätnú väzbu",
    },
    customerBuildNext: {
      subject: "Ty to financuješ. Ty vyberáš, čo postavíme ďalej.",
      preview:
        "Jedna otázka, jeden riadok späť. Za užitočné nápady dostaneš {{feedbackCredits}} kreditov.",
      intro:
        "Podporuješ nás už vyše mesiaca. Vďaka tvojmu plánu zostávajú odpovede bez cenzúry, takže máš slovo pri tom, čo príde ďalej.",
      body: "Keby sme pre teba ako ďalšiu postavili jednu vec, čo by to bolo? Model, funkcia, oprava. Odpíš jedným riadkom. Za užitočné nápady dostaneš {{feedbackCredits}} kreditov.",
      cta: "Poslať môj nápad",
    },
    lapsedWinback: {
      subject: "Odišiel si. Povedz prečo, znesieme to.",
      preview:
        "Stačí jeden riadok. Za užitočnú spätnú väzbu dostaneš {{feedbackCredits}} kreditov.",
      intro:
        "Zaplatil si za unbottled.ai a potom nastalo ticho. Ak sme ťa sklamali, chceme to počuť na rovinu.",
      body: "Odpíš: cena, chýbajúci model, chyba, odmietnutie, čokoľvek. Stačí jeden riadok. Za užitočnú spätnú väzbu dostaneš {{feedbackCredits}} kreditov.",
      cta: "Povedať prečo",
      newsPs:
        "P. S. Odkedy si preč, pridali sme {{newModelCount}} {{newModelsPhrase}}, napríklad {{modelList}}.",
      newsPsAll: "P. S. Odkedy si preč, pridali sme {{modelList}}.",
    },
    whatsNew: {
      subject:
        "{{newModelCount}} {{newModelsPhrase}} od tvojej poslednej návštevy",
      subjectOne: "Novinka, odkedy si preč: {{newModelName}}",
      preview: "Už sú vo výbere modelov. Prepni počas chatu, história zostane.",
      intro:
        "Odkedy si preč, pridali sme {{newModelCount}} {{newModelsPhrase}}. Najnovšie:",
      introOne: "Odkedy si preč, pridali sme jeden model:",
      body: "Otvor ľubovoľný chat a prepni model. História zostane.",
      bodyMore:
        "A k tomu ďalšie modely, spolu {{moreCount}}. Prepni model uprostred rozhovoru, história zostane.",
      cta: "Vyskúšať novinky",
      introAll:
        "Odkedy si preč, pridali sme {{newModelCount}} {{newModelsPhrase}}:",
    },
    whatsNewQuiet: {
      subject: "Polož dvom AI rovnakú otázku. Jedna zacúvne.",
      preview: "Prepni model v jednom chate a porovnaj odpovede.",
      intro:
        "Rýchly experiment: polož známemu modelu chúlostivú otázku a potom v tom istom chate prepni na model bez cenzúry.",
      compareTitle: "Rovnaký chat, iný model",
      compareBody:
        "Spýtaj sa raz, prepni model, porovnaj. Uvidíš, kto uhýba a kto odpovedá.",
      body: "Tvoje chaty na teba čakajú presne tam, kde boli.",
      cta: "Spustiť experiment",
    },
    winBack: {
      subject: "Mesiac ticha. Čo ti chýbalo?",
      preview:
        "Stačí jeden riadok. Za užitočnú spätnú väzbu dostaneš {{feedbackCredits}} kreditov.",
      intro:
        "Tvoj posledný chat bol pred vyše mesiacom. Priama otázka: čo ti chýbalo? Odpíš, stačí jeden riadok. Čítame každú odpoveď a za užitočnú spätnú väzbu dostaneš {{feedbackCredits}} kreditov.",
      body: "Účet aj chaty sú stále tu, bezplatné kredity sa každý mesiac obnovujú a keď sa vrátiš, nikto ťa tu nebude poučovať.",
      cta: "Povedať, čo mi chýbalo",
      newsPs:
        "P. S. Od tvojej poslednej návštevy sme pridali {{newModelCount}} {{newModelsPhrase}}, napríklad {{modelList}}.",
      newsPsAll:
        "P. S. Od tvojej poslednej návštevy sme pridali {{modelList}}.",
    },
    inviteSignup: {
      subject: "Čítaš o AI bez cenzúry. Teraz ju vyskúšaj.",
      preview:
        "Bezplatný účet, až {{freeCreditsMax}} kreditov mesačne. Bez karty.",
      intro:
        "Dostávaš náš newsletter. Aplikácia je na krok od teba: {{modelCount}} četových modelov od známych až po necenzurované a o tom, čo sa filtruje, rozhoduješ ty.",
      guestTitle: "Bez účtu: {{freeCreditsGuest}} kreditov mesačne",
      guestBody: "Stačí na ochutnávku pár modelov.",
      accountTitle: "Bezplatný účet: {{freeCreditsSignedIn}} kreditov mesačne",
      accountBody: "Chaty uložené na každom zariadení.",
      newsletterTitle: "Účet + newsletter: {{freeCreditsMax}} kreditov mesačne",
      newsletterBody: "Nechaj si v účte zapnutý newsletter a bonus je tvoj.",
      body: "Bez karty. Bezplatné kredity sa zapnú hneď po potvrdení e-mailu.",
      cta: "Vytvoriť bezplatný účet",
    },
    inviteReminder: {
      subject:
        "Posledná pripomienka: {{freeCreditsMax}} kreditov mesačne zadarmo",
      preview:
        "{{freeCreditsMax}} kreditov mesačne namiesto {{freeCreditsGuest}}. Bez karty.",
      intro:
        "Posledná pripomienka. Bezplatný účet so zapnutým newsletterom dostáva {{freeCreditsMax}} kreditov každý mesiac. Bez účtu: {{freeCreditsGuest}}.",
      body: "Minúta času. Bez karty. Bez poučovania.",
      cta: "Vytvoriť bezplatný účet",
      ps: "P. S. Toto je posledná pripomienka. Newsletter ti bude chodiť ako doteraz.",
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
      name: "Automatické e-maily: prvý chat so zručnosťou",
      description:
        "Servisný e-mail na 5. deň, ak ešte neprebehol prvý chat. Predstavuje zručnosti a ich úlohu v rozhovore.",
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
