import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  bounceSync: {
    action:
      "Pred opätovným odoslaním skontroluj oznámenia o odmietnutí. Ak je sieť odosielateľa zablokovaná, najprv vyrieš blokovanie.",
    openInbox: "Otvoriť prijatú poštu platformy",
    alertSubject: "{{provider}} odmieta naše e-maily",
    alertBody:
      "{{provider}} odmietol správy pre {{count}} rôznych príjemcov v tejto skupine. Dôvod SMTP: {{reason}}.",
    alertBlocklisted:
      "{{code}} (IP adresa alebo sieť odosielateľa je na zozname blokovaných)",
    alertPolicy: "{{code}} (pravidlá poskytovateľa príjemcu)",
    title: "Synchronizovať chyby doručenia pri registrácii",
    description:
      "Skontrolovať systémovú schránku a vyhľadať nedoručené potvrdzovacie e-maily k registráciám.",
    marked: "Registrácie boli aktualizované",
    result: "Aktualizované registrácie: {{count}}",
    productionOnly:
      "Synchronizácia nedoručených registračných e-mailov sa spúšťa len v produkcii.",
    mailboxUnavailable:
      "Nepodarilo sa skontrolovať nedoručené registračné e-maily v systémovej schránke.",
  },
  events: {
    started: "Registrácia sa začala",
    emailSent: "Potvrdzovací e-mail odoslaný",
    sendFailed: "Potvrdzovací e-mail sa nepodarilo odoslať",
    bounced: "Potvrdzovací e-mail sa vrátil ako nedoručený",
    expired: "Platnosť potvrdenia vypršala",
    confirmed: "E-mail potvrdený",
    reminderSent: "Pripomienka odoslaná",
  },
  reminder: {
    subject: "Potvrď svoj účet a získaj svoje mesačné bezplatné kredity",
    hint: "Už si sa zaregistroval na {{appName}}. Chýba len potvrdenie e-mailovej adresy. Bezplatný účet ti dáva {{credits}} kreditov zadarmo každý mesiac, bez karty a bez predplatného.",
    button: "Aktivovať bezplatný účet",
    ignore:
      "Nežiadal si o registráciu? Tento e-mail môžeš ignorovať. Bez tvojho potvrdenia sa žiadny účet neaktivuje.",
    validity:
      "Kód aj odkaz platia {{hours}} hodín. Údaje z prvého e-mailu už nefungujú.",
  },
  confirmation: {
    linkSent:
      "Poslali sme nový potvrdzovací e-mail. Otvor ho a prihlás sa cez odkaz.",
    bouncedTitle: "Potvrdzovací e-mail sa nepodarilo doručiť",
    changeAddress: "Zmeniť e-mailovú adresu",
    description: "Dokonči registráciu kódom alebo odkazom z e-mailu.",
    title: "Skontroluj si schránku",
    sent: "Zadaj kód, ktorý sme poslali na {{email}}. Platí 30 minút.",
    code: "Šesťmiestny kód",
    confirm: "Potvrdiť a prihlásiť sa",
    change: "Nesprávna adresa? Zmeň ju",
    resend: "Poslať kód znova",
    countdown: "Poslať znova o {{seconds}} s",
    microsoftDelay:
      "Outlook a Hotmail teraz doručujú naše e-maily s oneskorením. Kód môže prísť neskôr. Pozri do priečinka Spam alebo použi inú adresu. Nový kód zruší predošlý.",
    save: "Poslať na túto adresu",
    cancel: "Zrušiť",
    email: "E-mailová adresa",
    hint: "Na dokončenie registrácie potvrď svoju e-mailovú adresu. Zadaj kód nižšie na stránke registrácie alebo použi tlačidlo.",
    codeLabel: "Tvoj potvrdzovací kód:",
    validity: "Kód aj odkaz platia {{minutes}} minút.",
    ignore: "Nežiadal si o registráciu? Tento e-mail môžeš ignorovať.",
    greeting: "Ahoj {{name}},",
    greetingPlain: "Ahoj,",
    bounce:
      "Potvrdzovací e-mail sa nepodarilo doručiť na {{email}}. Skontroluj adresu alebo použi inú.",
    bouncePolicy:
      "Tvoj poskytovateľ e-mailu našu správu odmietol. Skús inú adresu.",
    bounceMailboxMissing:
      "Podľa poskytovateľa adresa {{email}} neexistuje. Skontroluj, či v nej nie je preklep, alebo použi inú adresu.",
    bounceMailboxFull:
      "Schránka {{email}} je plná. Ak chceš dostať nový kód, použi inú adresu.",
    invalid:
      "Kód alebo odkaz je neplatný alebo mu vypršala platnosť. Vyžiadaj si nový kód.",
    heldTitle: "Tvoje údaje sú uložené",
    held: "Práve sa naraz registruje veľa ľudí, preto ti kód zatiaľ nemôžeme poslať. Vyžiadaš si ho tu asi o {{minutes}} min a nič nemusíš vypĺňať znova.",
    heldReady: "Kód ti už môžeme poslať na {{email}}.",
    sendCode: "Poslať kód",
    cooldown: "Príliš veľa požiadaviek. Počkaj, kým si vyžiadaš ďalší kód.",
    mailServiceFull:
      "Na adresy v {{domain}} teraz nemôžeme poslať ďalšie kódy. Zadaj adresu z Gmailu alebo Outlooku, alebo to skús znova o hodinu.",
    domain: "Táto doména neprijíma e-maily. Skontroluj adresu.",
    sendFailed:
      "E-mail sa nepodarilo odoslať na {{email}}. Skontroluj adresu alebo skús odoslanie zopakovať.",
    doneDeferred: "Si prihlásený. E-mailovú adresu môžeš overiť neskôr.",
    done: "E-mail je potvrdený. Prihlásenie prebehlo úspešne.",
    newsletter:
      "Potvrdením sa zároveň prihlásiš na odber noviniek, o ktorý si požiadal.",
    link: "Potvrdiť môj e-mail",
    pendingId: "Identifikátor registrácie",
    token: "Token potvrdzovacieho odkazu",
    callback: "Cesta po potvrdení",
    suggestion: "Máš na mysli {{email}}?",
    expired: "Platnosť registrácie vypršala. Začni znova a dostaneš nový kód.",
    retry: "Začať registráciu odznova",
    subject: "{{code}} je tvoj kód pre {{appName}}",
    wrongCode:
      "Nesprávny kód. Použi kód z najnovšieho e-mailu a skús to znova.",
    staleLink:
      "Tento odkaz je zo staršieho e-mailu. Otvor najnovší alebo zadaj jeho kód.",
    alreadyConfirmed: "Tento e-mail je už potvrdený. Prihlás sa a pokračuj.",
    login: "Prihlásiť sa",
  },
  category: "Používatelia",

  _components: {
    passwordStrength: {
      label: "Sila hesla",
      weak: "Slabé",
      fair: "Prijateľné",
      good: "Dobré",
      strong: "Silné",
      requirement: {
        minLength: {
          icon: "✗",
          text: "Minimálne 8 znakov",
        },
        uppercase: {
          icon: "✗",
          text: "Najmenej jedno veľké písmeno",
        },
        lowercase: {
          icon: "✗",
          text: "Najmenej jedno malé písmeno",
        },
        number: {
          icon: "✗",
          text: "Aspoň jedna číslica",
        },
        special: {
          icon: "!",
          text: "Špeciálny znak (nepovinný, zvyšuje silu hesla)",
        },
      },
    },
    post: {
      title: "_components",
      description: "Koncový bod _components",
      form: {
        title: "Nastavenie _components",
        description: "Nastavte parametre _components",
      },
      response: {
        title: "Odpoveď",
        description: "Údaje odpovede _components",
      },
      errors: {
        unauthorized: {
          title: "Vyžaduje sa prihlásenie",
          description: "Vyžaduje sa prihlásenie",
        },
        validation: {
          title: "Chyba overenia",
          description: "Neplatné parametre požiadavky",
        },
        server: {
          title: "Chyba servera",
          description: "Vyskytla sa interná chyba servera",
        },
        unknown: {
          title: "Neznáma chyba",
          description: "Vyskytla sa neznáma chyba",
        },
        network: {
          title: "Chyba siete",
          description: "Vyskytla sa chyba siete",
        },
        forbidden: {
          title: "Prístup zamietnutý",
          description: "Prístup zamietnutý",
        },
        notFound: {
          title: "Nenájdené",
          description: "Zdroj sa nenašiel",
        },
        conflict: {
          title: "Konflikt údajov",
          description: "Vyskytol sa konflikt údajov",
        },
      },
      success: {
        title: "Úspech",
        description: "Operácia prebehla úspešne",
      },
    },
  },
  title: "Registrácia používateľa",
  titleShort: "Zaregistrovať sa",
  description: "Koncový bod na registráciu používateľa",
  tag: "Overenie",
  form: {
    title: "Vytvoriť si účet",
    description: "Všetky modely. Tvoje pravidlá. Začni zadarmo.",
    privacy:
      "E-mail slúži iba na prihlásenie. Telefón ani kartu nepotrebuješ. Sledovacie nástroje tretích strán nepoužívame.",
  },
  actions: {
    submit: "Poslať potvrdzovací kód",
    submitting: "Odosiela sa kód…",
  },
  fields: {
    privateName: {
      label: "Súkromné meno",
      description: "Takto ťa oslovuje AI. Toto meno neuvidí nikto iný.",
      placeholder: "napr. Alex",
      validation: {
        required: "Súkromné meno je povinné",
        minLength: "Meno musí mať aspoň 2 znaky",
        maxLength: "Meno musí mať menej ako 100 znakov",
      },
    },
    publicName: {
      label: "Verejné meno",
      description: "Zobrazuje sa v zdieľaných četoch a na fórach.",
      placeholder: "napr. alex_builds",
      validation: {
        required: "Zadaj zobrazované meno",
        minLength: "Zobrazované meno musí mať aspoň 2 znaky",
        maxLength: "Zobrazované meno musí mať menej ako 100 znakov",
      },
    },
    email: {
      label: "E-mail",
      description: "Slúži iba na prihlásenie. S nikým ho nezdieľame.",
      placeholder: "you@example.com",
      help: "Tento e-mail bude slúžiť na prihlásenie aj ako hlavný kontakt",
      validation: {
        required: "Zadaj e-mailovú adresu",
        invalid: "Zadaj platnú e-mailovú adresu",
      },
    },
    password: {
      label: "Heslo",
      description:
        "Zadaj aspoň 8 znakov vrátane veľkého a malého písmena a číslice. Heslo si bezpečne ulož. Po zavedení koncového šifrovania obnova hesla vymaže históriu.",
      placeholder: "Vytvoriť heslo",
      validation: {
        required: "Zadaj heslo",
        minLength: "Heslo musí mať aspoň 8 znakov",
        complexity: "Heslo musí obsahovať veľké a malé písmeno a číslicu",
      },
    },
    confirmPassword: {
      label: "Potvrdiť heslo",
      validation: {
        required: "Znova zadaj svoje heslo",
        minLength: "Heslo musí mať aspoň 8 znakov",
        mismatch: "Heslá sa nezhodujú",
      },
    },
    subscribeToNewsletter: {
      label: "Prihlás sa na odber a zisti, či môžeš získať bonus",
      description:
        "Odberatelia, ktorí spĺňajú podmienky, môžu mesačne získať {{credits}} kreditov navyše. Potvrď e-mail a dokonči prihlásenie na odber.",
      checkboxLabel: "Prihlás sa na odber a zisti, či môžeš získať bonus",
      hint: "Nové modely a novinky z aplikácie každých pár týždňov. Odber môžeš kedykoľvek zrušiť.",
      tooltip:
        "Odberatelia, ktorí spĺňajú podmienky, môžu mesačne získať {{credits}} kreditov navyše. Potvrď e-mail a dokonči prihlásenie na odber.",
    },
    acceptTerms: {
      label:
        "Súhlasím s podmienkami používania a potvrdzujem, že mám aspoň 13 rokov.",
      description:
        "Súhlasím s podmienkami používania a potvrdzujem, že mám aspoň 13 rokov.",
      termsLink: "podmienky používania",
      conditionsLink: "zásady ochrany osobných údajov",
      descriptionPrefix: "Prečítajte si",
      descriptionAnd: "a",
      descriptionSuffix: ".",
      validation: {
        required:
          "Ak chcete pokračovať, vyjadrite súhlas s podmienkami používania a potvrďte, že máte aspoň 13 rokov.",
      },
    },
    referralCode: {
      label: "Kód odporúčania (nepovinné)",
      description:
        "Máš kód od priateľa? Keď si aktivuješ predplatné, dostane províziu.",
      placeholder: "Zadaj kód",
      labelPrefilled: "Kód odporúčania",
      subscriptionBonus: "Bonus k prvému predplatnému: +{{credits}} kred.",
      descriptionPrefilled:
        "Tvoj priateľ dostane odmenu, keď si vytvoríš účet.",
      validation: {
        invalid:
          "Kód odporúčania neexistuje alebo už nie je aktívny. Oprav ho alebo vymaž obsah poľa.",
      },
    },
    supportedSkillId: {
      label: "Podporiť autora",
      description:
        "Registráciou podporíš autora tejto zručnosti. Z tvojich predplatných dostane bonus +{{skillBonus}}.",
      selectorTitle: "Podporiť autora",
      selectorDescription:
        "V obľúbených máš zručnosti od nezávislých autorov. Vyber jedného, ktorého podporíš bonusom vo výške +{{skillBonus}} z tvojich predplatných. Výber môžeš kedykoľvek zmeniť.",
      selectorNone: "Nikoho (preskočiť)",
    },
    localFavorites: {
      label: "Obľúbené v tomto zariadení",
    },
  },

  footer: {
    alreadyHaveAccount: "Už máš účet? Prihlás sa",
  },
  errors: {
    title: "Chyba registrácie",
    validation: {
      title: "Chyba overenia",
      description: "Skontrolujte zadané údaje a skúste to znova",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Vyžaduje sa prihlásenie",
    },
    server: {
      title: "Chyba servera",
      description: "Vyskytla sa interná chyba servera",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Vyskytla sa neočakávaná chyba",
    },
    conflict: {
      title: "Konflikt účtu",
      description: "Účet s týmto e-mailom už existuje",
      detail: "Účet s týmto e-mailom už existuje. Prihlás sa.",
    },
    disposableEmail: {
      title: "Vyžaduje sa trvalá e-mailová adresa",
      detail:
        "Pri registrácii použi trvalú e-mailovú adresu. Jednorazové schránky nepodporujeme.",
    },
    userNotFound: "K adrese {{email}} sa nenašiel žiadny účet",
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Prístup zamietnutý",
    },
    network: {
      title: "Chyba siete",
      description: "Vyskytla sa chyba siete",
    },
    notFound: {
      title: "Nenájdené",
      description: "Zdroj sa nenašiel",
    },
    unsaved: {
      title: "Neuložené zmeny",
      description: "Máš neuložené zmeny",
    },
    autoLoginFailed:
      "Účet je vytvorený, no prihlásenie sa nepodarilo. Prihlás sa novým heslom.",
    internal: {
      title: "Registrácia s adresou {{email}} zlyhala: {{error}}",
      description: "Nastala vnútorná chyba",
    },
  },
  emailCheck: {
    title: "Kontrola dostupnosti e-mailu",
    description: "Skontrolujte, či je k dispozícii e-mail pre registráciu",
    tag: "Kontrola e-mailu",
    fields: {
      email: {
        label: "E-mailová adresa",
        description: "E-mail na kontrolu",
        placeholder: "Zadajte e-mailovú adresu",
        validation: {
          invalid: "Neplatný formát e-mailovej adresy",
        },
      },
    },
    response: {
      title: "Výsledok kontroly e-mailu",
      description: "Výsledok kontroly dostupnosti e-mailu",
      available: "Voľná e-mailová adresa",
      message: "Správa o dostupnosti adresy",
    },
    errors: {
      validation: {
        title: "Neplatný e-mail",
        description: "Zadaj platnú e-mailovú adresu",
      },
      internal: {
        title: "Adresu {{email}} sa nepodarilo skontrolovať: {{error}}",
        description: "Chyba pri kontrole dostupnosti e-mailovej adresy",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Vyskytla sa neočakávaná chyba",
      },
      conflict: {
        title: "E-mail už patrí k účtu",
        description: "Tento e-mail je už registrovaný",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Nemáte oprávnenie overiť túto e-mailovú adresu",
      },
      network: {
        title: "Chyba siete",
        description: "Nastala chyba siete pri kontrole e-mailu",
      },
      notFound: {
        title: "Služba sa nenašla",
        description: "Služba kontroly e-mailu nie je k dispozícii",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Na kontrolu e-mailovej adresy sa musíte prihlásiť",
      },
      unsaved: {
        title: "Neuložené zmeny",
        description: "Máš neuložené zmeny",
      },
    },
    success: {
      title: "Kontrola e-mailu dokončená",
      description: "Dostupnosť e-mailovej adresy bola overená",
    },
  },
  post: {
    title: "Registrácia",
    description: "Koncový bod registrácie",
    form: {
      title: "Nastavenie registrácie",
      description: "Nastavte parametre registrácie",
    },
    response: {
      title: "Odpoveď",
      description: "Údaje odpovede registrácie",
      success: "Registrácia prebehla úspešne",
      message: "Správa o stave",
      userId: "ID používateľa",
      nextSteps: "Ďalšie kroky",
    },
    errors: {
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Vyžaduje sa prihlásenie",
      },
      validation: {
        title: "Chyba overenia",
        description: "Neplatné parametre požiadavky",
      },
      server: {
        title: "Chyba servera",
        description: "Vyskytla sa interná chyba servera",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Vyskytla sa neznáma chyba",
      },
      network: {
        title: "Chyba siete",
        description: "Vyskytla sa chyba siete",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Prístup zamietnutý",
      },
      notFound: {
        title: "Nenájdené",
        description: "Zdroj sa nenašiel",
      },
      conflict: {
        title: "Konflikt údajov",
        description: "Vyskytol sa konflikt údajov",
      },
      unsaved: {
        title: "Neuložené zmeny",
        description: "Máš neuložené zmeny",
      },
    },
    success: {
      title: "Úspech",
      description: "Operácia prebehla úspešne",
      processing: "Signup úspešne spracovanie",
    },
  },
  response: {
    title: "Odpoveď",
    description: "Údaje odpovede registrácie",
    success: "Registrácia prebehla úspešne",
    message: "Správa o stave",
    user: {
      id: "ID používateľa",
      email: "E-mailová adresa",
      firstName: "Krstné meno",
      lastName: "Priezvisko",
      privateName: "Súkromné meno",
      publicName: "Verejné meno",
      imageUrl: "URL profilového obrázka",
      verificationRequired: "Vyžaduje sa overenie",
    },
    verificationInfo: {
      title: "Overenie e-mailom",
      description: "Podrobnosti o procese overovania e-mailu",
      emailSent: "E-mail odoslaný",
      expiresAt: "Platnosť overenia do",
      checkSpamFolder: "Skontrolovať priečinok Spam",
    },
    nextSteps: "Ďalšie kroky",
  },
  success: {
    title: "Skontroluj si schránku",
    description: "Zadaj kód z e-mailu.",
  },
  email: {
    subject:
      "Tvoj bezplatný účet na {{appName}} je aktívny. Pýtaj sa AI, ktorá nevyhýba témam.",
    previewText:
      "Ahoj {{privateName}}, tvoj účet je pripravený. Modely bez cenzúry, open source aj Claude, GPT, Gemini a DeepSeek ({{modelCount}} spolu). Zadarmo, bez karty.",
    headline: "Tvoj bezplatný účet je aktívny. Bez kázní.",
    greeting: "Ahoj {{privateName}},",
    intro:
      "Nepríjemné otázky, kontroverzné názory, tabuizované témy, o ktorých sa verejne nehovorí: na {{appName}} rozhoduješ ty, o čom sa bude rozprávať. Vyber si medzi modelmi bez cenzúry, open source a Claude, GPT, Gemini a DeepSeek v jednom účte.",
    models: {
      title: "{{modelCount}} AI modelov v troch kategóriách",
      selection: "Výber z dostupných modelov:",
      uncensoredDesc:
        "Modely, ktoré odpovedajú na citlivé otázky a nevyhýbajú sa im.",
      openDesc: "Modely s verejne dostupnými váhami.",
      mainstreamDesc: "Modely známych poskytovateľov.",
      mainstream: "Známe modely",
      open: "Otvorený kód",
      uncensored: "Bez cenzúry",
    },
    free: {
      title: "Čo ti dáva bezplatný účet:",
      credits:
        "S overeným účtom až {{freeCreditsSignedIn}} bezplatných kreditov mesačne, s bonusom za odber noviniek až {{freeCreditsMax}}.",
      allModels: "Prístup ku všetkým modelom AI ({{modelCount}})",
      uncensored:
        "AI modely bez cenzúry pre kritické diskusie, kontroverzné otázky a tabuizované témy",
      chatModes: "Štyri režimy chatu: súkromný, inkognito, zdieľaný a verejný",
      noCard: "Na bezplatné používanie netreba kreditnú kartu",
    },
    newsletter: {
      joinedWithBonus:
        "Odoberáš novinky a každý mesiac za ne dostaneš {{newsletterBonus}} kreditov navyše, kým odber trvá.",
      joined: "Odber noviniek zvolený pri registrácii je aktívny.",
      leave: "Odhlásiť sa",
    },
    verify: {
      note: "Otvor odkaz z e-mailu a skontroluj si dostupné kredity.",
      cta: "Potvrdiť e-mail",
    },
    ctaButton: "Začať četovať",
    upgrade: {
      title: "Viac kreditov na tvoje používanie AI",
      desc: "Predplatné začína na {{subscriptionPrice}} mesačne za {{subscriptionCredits}} kreditov. Ako predplatiteľ si môžeš dokúpiť balíky kreditov, ktoré nikdy nevypršia.",
      cta: "Zobraziť predplatné",
    },
    signoff: "Príjemné rozhovory,\nTím {{appName}}",
    psTitle: "Tvoje rozhovory v režime inkognito",
    ps: "V režime inkognito zostávajú tvoje rozhovory iba na tvojom zariadení. Neukladáme ich na našich serveroch (vygenerované médiá z technických dôvodov ukladáme dočasne). Na odpoveď sa tvoje správy aj tak dostanú k vybranému AI modelu a jeho poskytovateľovi.",
  },
  emailTemplates: {
    welcome: {
      name: "Uvítací e-mail po registrácii",
      description: "Uvítací e-mail odoslaný po úspešnej registrácii",
      category: "Overenie",
      preview: {
        privateName: {
          label: "Súkromné meno",
          description: "Súkromné meno používateľa",
        },
        userId: {
          label: "ID používateľa",
          description: "Jedinečný identifikátor používateľa",
        },
        leadId: {
          label: "ID potenciálneho zákazníka",
          description: "ID kontaktu priradeného k používateľovi",
        },
      },
    },
  },
};
