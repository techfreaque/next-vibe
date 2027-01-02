import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "{{name}}: jeden program pre celú firmu. Čo chýba, dorobí AI.",
    description:
      "{{count}} aplikácií na faktúry, nákup, sklad, projekty a zamestnancov. Chýba vám ďalšia? Opíšte ju jednou vetou a AI ju postaví. Jedna cena za celý tím.",
    category: "Program pre firmy a úrady",
  },
  nav: {
    label: "Hlavné menu",
    apps: "Aplikácie",
    industries: "Odvetvia",
    prices: "Cenník",
    contact: "Poslať dopyt",
    /** The same on a phone, where the whole menu shares one line: 9 letters at most. */
    contactShort: "Dopyt",
    home: "Domovská stránka",
    toContent: "Preskočiť na obsah",
    account: "Účet",
  },
  hero: {
    title: "Z práce domov\ns čistým stolom.",
    text: "Vibewerk je jeden program pre celú firmu: faktúry, hodiny, sklad, ľudia. Smelo, vezmite si zo stola lístok.",
    action: "Vyžiadať ponuku",
    price: "Jedna cena za celý tím, nie za osobu",
  },
  /** An evening at the sample company. Each note opens the real app. */
  desk: {
    left: "Lístky na stole: {{count}}.",
    lastOne: "Zostal posledný lístok.",
    clear: "Stôl je prázdny.",
    evening: "Môžete ísť domov.",
    again: "Rozložiť lístky znova",
    back: "Vrátiť lístok",
    /** The button that ends a finished job, and the note with it. */
    away: "Odložiť lístok",
    yours: "A čo leží u vás?",
    write: "Napíšte to sem.",
    send: "Chcem na to ponuku",
    /** What lies on the desk of each company, the easiest first. */
    companies: {
      /** The evening on the start page. It is the trade company too. */
      start: {
        sample: "Večer vo firme Elektro Vŕbik, 12 ľudí. Ukážkové údaje.",
        notes: {
          reminder: {
            text: "Ambulancia MUDr. Sýkorku stále nezaplatila.",
            done: "Upomienka odoslaná.",
          },
          payment: {
            text: "Penzión Limbová Šiška zaplatil. Len ktorú faktúru?",
            done: "Platba priradená k faktúre.",
          },
          cable: {
            text: "Kábel dochádza.",
            done: "Objednávka je pripravená. Ráno ju už len odošlete.",
          },
          leave: {
            text: "Lenka chce dovolenku.",
            done: "Lenka už má odpoveď.",
          },
        },
      },
      trade: {
        sample: "Večer vo firme Elektro Vŕbik, 12 ľudí. Ukážkové údaje.",
        notes: {
          signOff: {
            text: "Hotel Medený Džbán prevzal svetlá na chodbe.",
            done: "Prevzatie odškrtnuté.",
          },
          extra: {
            text: "Pani Jabloňová chce ešte jednu nabíjačku na auto.",
            done: "Ponuka na prácu navyše odoslaná.",
          },
          hours: {
            text: "15 hodín nie je na žiadnej faktúre.",
            done: "Návrh faktúry je pripravený.",
          },
          quoteToInvoice: {
            text: "Nabíjačky v Auto Lindava fungujú. Faktúra chýba.",
            done: "Faktúra odoslaná.",
          },
        },
      },
      townHall: {
        sample: "Večer na obecnom úrade Jaseňový Dol, 12 ľudí. Ukážkové údaje.",
        notes: {
          quoteToInvoice: {
            text: "Dychovka mala zábavu. Faktúru ešte nikto nevystavil.",
            done: "Faktúra odoslaná.",
          },
          payment: {
            text: "Penzión Limbová Šiška poslal peniaze. Len za čo?",
            done: "Platba priradená k faktúre.",
          },
          cable: {
            text: "Posypová soľ dochádza.",
            done: "Objednávka je pripravená. Ráno ju už len odošlete.",
          },
          key: {
            text: "Dychovka má stále kľúč od sály.",
            done: "Kľúč opäť visí na svojom háčiku.",
          },
        },
      },
      office: {
        sample:
          "Večer v Projektovej kancelárii Sokolík, 12 ľudí. Ukážkové údaje.",
        notes: {
          reminder: {
            text: "Ambulancia MUDr. Sýkorku stále nezaplatila.",
            done: "Upomienka odoslaná.",
          },
          quoteToInvoice: {
            text: "Zameranie je hotové. Faktúra ešte chýba.",
            done: "Faktúra odoslaná.",
          },
          cable: {
            text: "Kancelársky papier dochádza.",
            done: "Objednávka je pripravená. Ráno ju už len odošlete.",
          },
          cancel: {
            text: "Vypovedať telefón teraz, alebo platiť ďalší rok.",
            done: "Výpoveď zaznamenaná. List treba ešte poslať.",
          },
        },
      },
      security: {
        sample: "Večer vo firme Vĺčok IT bezpečnosť, 12 ľudí. Ukážkové údaje.",
        notes: {
          quoteToInvoice: {
            text: "Test v Auto Lindava je hotový. Faktúra chýba.",
            done: "Faktúra odoslaná.",
          },
          payment: {
            text: "Penzión Limbová Šiška zaplatil. Len ktorú faktúru?",
            done: "Platba priradená k faktúre.",
          },
          cable: {
            text: "Sieťový kábel dochádza.",
            done: "Objednávka je pripravená. Ráno ju už len odošlete.",
          },
          finding: {
            text: "Staré administrátorské účty ešte nie sú zablokované.",
            done: "Upomienka pre Emila Kalinu odoslaná.",
          },
        },
      },
    },
  },
  wall: {
    title: "{{count}} aplikácií je hotových.\nĎalšia bude vaša.",
    text: "Všetky sú v cene. Čo nepotrebujete, vypnete.",
    yours: { name: "Vaša aplikácia", question: "Čo vám ešte chýba?" },
  },
  day: {
    letter: "Takto znie upomienka:",
    approve: "Dobre, odoslať",
    decline: "Nie, neposielať",
  },
  jobs: {
    names: {
      money: "Peniaze",
      customers: "Zákazníci",
      stock: "Sklad a nákup",
      people: "Ľudia",
      projects: "Projekty a kancelária",
    },
    all: "Všetkých {{count}} aplikácií",
  },
  sample: {
    note: "Ukážkové údaje",
    scheduleQuestion: "Čo robíš každý deň bez toho, aby sa niekto pýtal?",
    scheduleAnswer:
      "Každé ráno o 7:00 prejdem vaše otvorené úlohy. Dnešná ranná kontrola prebehla v poriadku.",
    schedule: "Ranný prehľad otvorených úloh",
    contractQuestion: "Dokedy môžeme vypovedať telefón?",
    contractAnswer: "Do {{date}}. Potom sa zmluva predĺži.",
    invoiceQuestion: "Ktoré faktúry sú ešte neuhradené?",
    invoiceAnswer:
      "Po splatnosti je jedna: {{invoice}}, {{customer}}, {{amount}}. Ostatné majú ešte čas.",
  },
  yours: {
    get: "AI postaví",
  },
  talk: {
    message: "{{customer}} ešte nezaplatil. Pošli priateľskú upomienku.",
    confirmed: "Upomienka pre {{customer}} je odoslaná, aj s faktúrou.",
    again: "Skúsiť znova",
    reminder:
      "Dobrý deň,\n\nnaša faktúra {{invoice}} na sumu {{amount}} bola splatná {{due}}. Predpokladáme, že vám len unikla. Prosíme o úhradu do {{until}}.\n\nS pozdravom\n{{company}}",
    denied: "Dobre, nič neposielam.",
    finding: {
      message: "Pripomeň administrátorské účty. Komu: {{name}}.",
      letter:
        "Dobrý deň,\n\nzo správy z auditu je ešte otvorená jedna vec: {{task}}. Termín je {{due}}. Stihnete to dovtedy?",
      confirmed: "Upomienka odoslaná: {{name}}.",
    },
  },
  tools: {
    tag: "Príklad",
    save: "Uložiť",
    note: "Vyskúšajte si to. Po obnovení stránky váš zápis zmizne.",
    added: "Uložené. Zápis je už v zozname.",
    pickDay: "Vyberte deň",
    saved: "Uložené.",
    failed: "Nepodarilo sa.",
    keys: {
      list: "Vydané kľúče",
      until: "vrátiť do {{date}}",
      paid: "záloha {{amount}}",
      entries: {
        first: { key: "Obecný úrad, bočný vchod" },
        second: { key: "Klubovňa", holder: "Dychovka" },
      },
      title: "Vydať kľúč",
      key: "Kľúč",
      holder: "Kto ho má",
      back: "Vrátiť do",
      deposit: "Záloha",
      sample: { key: "Telocvičňa", holder: "Športový klub" },
    },
    siteReport: {
      list: "Hlásenia z tohto týždňa",
      worked: "hodiny: {{hours}}",
      missing: "ešte chýba: {{what}}",
      entries: {
        first: {
          site: "Penzión Limbová Šiška",
          material: "6 zásuviek",
          open: "dva rámiky",
        },
        second: {
          site: "Auto Lindava",
          material: "8 LED svietidiel",
          open: "prevzatie",
        },
      },
      title: "Denné hlásenie",
      site: "Stavba",
      hours: "Hodiny",
      material: "Zabudovaný materiál",
      open: "Čo ešte chýba",
      sample: {
        site: "Rodina Jabloňová",
        material: "12 m kábla",
        open: "krytka",
      },
    },
    calls: {
      list: "Komu zavolať späť",
      returns: "späť volá {{name}}",
      until: "do {{date}}",
      entries: {
        first: { about: "Otázka k faktúre" },
        second: { about: "Chce presunúť stretnutie" },
      },
      title: "Zapísať hovor",
      caller: "Kto volal",
      about: "Čo chcel",
      who: "Kto zavolá späť",
      due: "Zavolať do",
      sample: { about: "Chce cenovú ponuku" },
    },
    snags: {
      list: "Nedorobky pred odovzdaním",
      until: "do {{date}}",
      entries: {
        first: { room: "Kuchyňa", what: "Rámik na vypínači" },
        second: { room: "Pivnica", what: "Popisy v rozvádzači" },
      },
      title: "Zapísať nedorobok",
      room: "Miestnosť",
      what: "Čo chýba",
      who: "Kto to spraví",
      due: "Hotové do",
      sample: { room: "Chodba na poschodí", what: "Hlásič dymu" },
    },
    weakness: {
      list: "Otvorené zraniteľnosti",
      until: "odstrániť do {{date}}",
      entries: {
        first: {
          system: "Adresárová služba",
          what: "Staré administrátorské účty",
        },
        second: { system: "Webový server", what: "Certifikát čoskoro vyprší" },
      },
      title: "Zapísať zraniteľnosť",
      system: "Systém",
      severity: "Závažnosť",
      what: "Popis",
      due: "Odstrániť do",
      levels: { high: "Vysoká", medium: "Stredná", low: "Nízka" },
      sample: { system: "Poštový server", what: "Otvorený port" },
    },
  },
  /** For the one who runs the servers. */
  technology: {
    metaTitle: "Technika, na ktorej beží {{name}}",
    title: "Pre vášho informatika.",
    text: "Čo kde beží, čo odchádza z firmy a ako od nás môžete odísť.",
    source: "Zdrojový kód na GitHube",
    drawing: {
      server: "Váš server",
      stays: {
        database: "Databáza: každý zápis a každý zákazník",
        files: "Všetky súbory a doklady",
        access: "Prihlásenia, práva a schválenia",
      },
      asks: "Len keď používate AI",
      provider: "Poskytovateľ AI",
      gets: "Aby odpovedal, dostane:",
      leaves: {
        question: "Vašu otázku",
        read: "To, čo si AI pozrie vo vašich aplikáciách",
      },
    },
    items: {
      server: {
        title: "Server",
        text: "Každá firma dostane vlastný server s vlastnou databázou. Program tam beží v Dockeri s PostgreSQL. Server zabezpečíme v Nemecku, alebo použijete svoj.",
      },
      models: {
        title: "Čo ide do AI",
        text: "Modely bežia u svojich poskytovateľov. Poskytovateľ vidí otázku a to, čo si AI kvôli odpovedi pozrie. Ktoré modely sú povolené, určujete vy.",
      },
      rights: {
        title: "Práva",
        text: "Vy rozhodujete, kto čo smie. AI nikdy nesmie viac než človek, ktorý sa jej pýta.",
      },
      ask: {
        title: "Schvaľovanie",
        text: "Pri každej akcii zvlášť určíte, či sa AI musí najprv opýtať.",
      },
      budgets: {
        title: "Limity výdavkov",
        text: "Limit na deň, týždeň alebo mesiac: jeden pre všetkých, alebo zvlášť pre každého.",
      },
      export: {
        title: "Iné programy",
        text: "Čo sa dá urobiť v programe, vie cez API urobiť aj iný softvér. Váš e-shop môže napríklad zadávať objednávky. Prepojenie postavíme v rámci hodín na zavedenie.",
      },
      exit: {
        title: "Odchod",
        text: "Dostanete databázu a všetky súbory. Zdrojový kód je otvorený (jadro pod GPL-3.0, zvyšok pod MIT) a volá sa next-vibe. S tým oboma môžete systém prevádzkovať bez nás.",
      },
      contract: {
        title: "Spracúvanie údajov",
        text: "Skôr než od vás dostaneme akékoľvek údaje, uzavrieme s vami zmluvu o ich spracúvaní.",
      },
    },
  },
  duties: {
    title: "{{country}}: čo funguje a čo ešte nie.",
    general: "Dane, e-faktúra\na prechod k nám.",
    states: { full: "Funguje", partly: "Čiastočne" },
    /** Under the title: which country the answers are for. */
    country: {
      own: "Takto je to dnes. Krajina: {{country}}.",
      general:
        "Daňové pravidlá vašej krajiny ešte nemáme zabudované. Toto funguje už dnes.",
      other:
        "{{country}}: daňové pravidlá tejto krajiny ešte nemáme. Nižšie je stav pre: {{shown}}.",
      open: "Vyberte hore svoju krajinu a uvidíte, čo tam funguje.",
      list: "Zatiaľ zabudované pre: {{countries}}.",
    },
    items: {
      eInvoice: {
        DE: {
          title: "E-faktúra",
          text: "Program vystavuje a načíta ZUGFeRD aj XRechnung. Chýba už len doručovanie cez Peppol.",
        },
        AT: {
          title: "E-faktúra",
          text: "Program vytvára a načíta súbory ZUGFeRD a Peppol. Ďalej ich zatiaľ posielate sami.",
        },
        SK: {
          title: "eFaktúra",
          text: "Na Slovensku je povinná od {{from}}. {{name}} súbor vystaví aj prečíta. Doručiť ho musí certifikovaný doručovateľ.",
        },
        XX: {
          title: "E-faktúra",
          text: "Program vytvára a načíta súbory Factur-X a Peppol. Ak má vaša krajina vlastnú platformu, faktúru tam nahlásite sami.",
        },
        PL: {
          title: "E-faktúra",
          text: "Program vytvára a načíta súbory Factur-X a Peppol. Do KSeF {{name}} zatiaľ nič neposiela.",
        },
        IT: {
          title: "E-faktúra",
          text: "Program vytvára a načíta súbory Factur-X a Peppol. Do SdI {{name}} zatiaľ nič neposiela.",
        },
        GLOBAL: {
          title: "E-faktúra",
          text: "Program vytvára a načíta súbory Factur-X a Peppol. Ďalej ich zatiaľ posielate sami.",
        },
      },
      books: {
        DE_HGB: {
          title: "DATEV",
          text: "Váš účtovník dostane zápisy a doklady vo formáte DATEV, pre SKR03 alebo SKR04. Jeho uzávierkové zápisy načítate späť zo súboru.",
        },
        AT_UGB: {
          title: "Účtovníctvo",
          text: "Účtový rozvrh, súvaha a výkaz ziskov a strát sa riadia rakúskym UGB. Daňový poradca dostane zápisy ako súbor CSV, nie vo formáte BMD.",
        },
        SK_MUJ: {
          title: "Účtovníctvo",
          text: "Slovenská účtová osnova a ročná závierka pre malé firmy sú zabudované. Prvú závierku si prejdite s účtovníkom.",
        },
        IFRS: {
          title: "Účtovníctvo",
          text: "Začnete so všeobecnou účtovou osnovou a upravíte si ju. Úradná osnova vašej krajiny tu ešte nie je.",
        },
        GLOBAL: {
          title: "Účtovníctvo",
          text: "Začnete so všeobecnou účtovou osnovou a upravíte si ju. Národné osnovy sú zabudované pre: {{countries}}.",
        },
      },
      vat: {
        DE_USTVA: {
          title: "ELSTER",
          text: "{{name}} vypočíta nemecké priznanie k DPH a pripraví súbor pre Mein ELSTER. Tam ho odošlete sami.",
        },
        AT_UVA: {
          title: "Priznanie k DPH (UVA)",
          text: "{{name}} vypočíta každý riadok formulára U30. Čísla prepíšete do FinanzOnline sami.",
        },
        SK_DPH: {
          title: "Priznanie k DPH",
          text: "{{name}} vypočíta priznanie k DPH riadok po riadku. Kontrolný výkaz dostanete ako súbor. Oboje podávate sami.",
        },
        GENERIC: {
          title: "Priznanie k DPH",
          text: "Zadáte svoje sadzby a {{name}} spočíta daň. Čísla do priznania prepíšete sami.",
        },
      },
      audit: {
        GDPDU: {
          title: "GoBD",
          text: "Vystavenú faktúru už nikto nezmení. Na daňovú kontrolu vyexportujete celý rok. Certifikát o audite nemáme.",
        },
        NONE: {
          title: "Daňová kontrola",
          text: "Vystavenú faktúru už nikto nezmení. Na kontrolu odovzdáte zápisy ako súbor CSV, nie vo formáte vášho daňového úradu.",
        },
      },
      people: {
        RATES: {
          title: "Mzdy a pracovné cesty",
          text: "Mzdy spočíta vaša mzdová účtovníčka a vy ich načítate. {{name}} pozná stravné a náhradu za kilometer vo vašej krajine.",
        },
        NO_RATES: {
          title: "Mzdy a pracovné cesty",
          text: "Mzdy spočíta vaša mzdová účtovníčka a vy ich načítate. Na cestách zadávate, čo ste naozaj zaplatili.",
        },
      },
      move: {
        DE: {
          title: "Prenos údajov",
          text: "Zákazníkov, dodávateľov a tovar prenesiete z lexoffice, sevdesk alebo Excelu. Pred uložením vidíte každý riadok.",
        },
        AT: {
          title: "Prenos údajov",
          text: "Zákazníkov, dodávateľov a tovar prenesiete zo sevdesk alebo Excelu. Pred uložením vidíte každý riadok.",
        },
        SK: {
          title: "Prenos údajov",
          text: "Zákazníkov a tovar prenesiete z Excelu, dodávateľské faktúry z POHODY. Pred uložením vidíte každý riadok.",
        },
        XX: {
          title: "Prenos údajov",
          text: "Zákazníkov, dodávateľov a tovar prenesiete zo zoznamu v Exceli alebo CSV. Pred uložením vidíte každý riadok.",
        },
      },
    },
    /** Goes on behind the text about wages and travel. */
    holidays: {
      KNOWN: "Štátne sviatky sú už v programe.",
      NONE: "Štátne sviatky si zadáte sami.",
    },
  },
  wish: {
    /** What people ask for. Each part in brackets becomes a field, in this order. */
    examples: {
      siteReport: {
        sentence:
          "Chcem, aby naši ľudia každý večer zapísali, [kde boli], [ako dlho] a [čo namontovali].",
        question: "Majú zapísať aj to, čo ešte treba dorobiť?",
      },
      snags: {
        sentence:
          "Pred odovzdaním chcem mať všetky nedorobky v jednom zozname: [v ktorej miestnosti], [čo chýba] a [kto to spraví].",
        question: "Má mať každý aj termín?",
      },
      keys: {
        sentence:
          "Chcem vedieť, [ktorý kľúč] je vonku, [kto ho má] a [kedy ho vráti].",
        question: "Mám sledovať aj zálohu?",
      },
      calls: {
        sentence:
          "Pri každom hovore chcem vedieť, [kto volal], [čo chcel] a [kto zavolá späť].",
        question: "Mám pridať aj dátum, dokedy zavolať?",
      },
      weakness: {
        sentence:
          "Pri každej zraniteľnosti chcem vedieť, [o aký systém ide], [aká je vážna] a [čo presne je zle].",
        question: "Mám ku každej dať termín?",
      },
    },
    title: "Jedna veta.\nĎalšia aplikácia.",
    text: "Napíšte, čo vám chýba. AI to postaví a vy to vyskúšate.",
    asks: "AI sa pýta",
    yes: "Áno",
    no: "Nie",
    added: "Doplnené.",
    left: "Dobre, bez toho.",
    sample: "Hotový príklad",
    own: "Napíšte vlastnú vetu",
    how: "V zavedení máte na to hodiny našej práce: {{hours}}. Potom stojí hodina {{price}}, a to len vtedy, keď si ju objednáte.",
  },
  job: {
    title: "Stačí to napísať raz.",
    text: "Auto Lindava prijme ponuku. Z ponuky je zákazka, zo zákazky faktúra. Keď prídu peniaze, nahráte súbor z banky a program vie, za čo platba je.",
    label: "Jedna zákazka od ponuky po peniaze",
    steps: {
      quote: "Ponuka",
      order: "Zákazka",
      invoice: "Faktúra",
      bank: "Peniaze",
    },
    /** Where the sale stands, above each of the four screens. */
    state: {
      accepted: "Prijatá",
      toInvoice: "Dodané, bez faktúry",
      invoiced: "Dodané a vyfakturované",
      noInvoice: "Ešte ju nikto nevystavil",
      sent: "{{number}} je odoslaná",
      noMoney: "Najprv faktúra",
      arrived: "Peniaze prišli. Priradiť?",
      matched: "Uhradené a priradené",
    },
    open: "Vystaviť faktúru sám",
    openBank: "Priradiť platbu sám",
    see: "Pozrieť faktúru",
    sent: "Faktúra odoslaná.",
    next: "Pozrieť na stránke",
  },
  cost: {
    amount: "mesačne.\nZa všetkých spolu.",
    text: "K tomu jednorazovo {{setup}} za zavedenie. AI platíte podľa spotreby: tím, kde je ľudí {{people}}, minie napríklad {{low}} až {{high}} mesačne, nikdy viac než váš limit. Ceny sú bez DPH. Zrušiť môžete kedykoľvek, ku koncu mesiaca.",
    ai: "K tomu AI podľa spotreby, nikdy nad váš limit. Tím, kde je ľudí {{people}}, minie napríklad {{low}} až {{high}} mesačne.",
    term: "Zrušíte kedykoľvek, ku koncu mesiaca",
    exit: {
      server: {
        title: "Vlastný server",
        text: "Vaša firma dostane vlastný server a vlastnú databázu. Údaje sú vaše.",
      },
      word: {
        title: "Posledné slovo máte vy",
        text: "Vy určíte, na čo sa AI musí najprv opýtať. A nikomu neukáže to, čo vidieť nesmie.",
      },
      source: {
        title: "Zdrojový kód je otvorený",
        text: "Keby sme raz skončili, váš program beží ďalej. Môže ho prevziať hociktorá IT firma.",
      },
    },
    includes: {
      install: {
        title: "Vlastný systém",
        text: "Nastavený a pripravený, na našom serveri alebo na vašom.",
      },
      access: {
        title: "Prístupy pre váš tím",
        text: "Každý má vlastné prihlásenie a vidí len to, čo má.",
      },
      hours: {
        title: "Naša práca v cene, hodiny: {{hours}}",
        text: "Napríklad na prenos údajov alebo na prvú vlastnú aplikáciu. Potom stojí hodina {{price}} bez DPH, a to len vtedy, keď si ju objednáte.",
      },
    },
    all: "Celý cenník",
  },
  prices: {
    metaTitle: "Cenník {{name}}",
    text: "Traja ľudia či tridsať, jedna aplikácia či všetkých {{count}}: cena je rovnaká.",
    start: "{{price}} na začiatok.\nZa to dostanete:",
    terms: "Bez DPH, na našom serveri. Zrušíte kedykoľvek, ku koncu mesiaca.",
    perMonthNet: "mesačne bez DPH",
    cloud: {
      name: "Na našom serveri",
      text: "Server len pre vašu firmu. Zavedieme ho s vami osobne. Hosting, aktualizácie a údržba sú v cene.",
    },
    server: {
      name: "Na vašom serveri",
      text: "Všetko beží u vás vo firme. My to nastavíme a udržiavame. K poskytovateľovi modelu ide len to, čo AI potrebuje na odpoveď.",
      cta: "Vyžiadať ponuku",
      enquiry: "Chceli by sme {{name}} používať na vlastnom serveri.",
    },
    self: {
      text: "Máte vlastných informatikov? Softvér, na ktorom stojí {{name}}, je otvorený, takže si ho môžete zadarmo nasadiť a prevádzkovať sami.",
      cta: "Viac o technike",
    },
    setup: "Zavedenie, jednorazovo",
    safety: {
      title: "Čo ak…",
      items: {
        backup: {
          title: "spadne server?",
          text: "Ak je náš, rozbehneme ho bez príplatku. Údaje obnovíme zo zálohy. V ponuke je napísané, ako často zálohujeme a kde zálohu držíme. Skôr než začnete, skúšobne jednu obnovíme, aby bolo vidno, že funguje.",
        },
        help: {
          title: "niečo nefunguje?",
          text: "Pošlite nám e-mail a vyriešime to. Telefonickú linku nemáme.",
        },
        leave: {
          title: "budete chcieť skončiť?",
          text: "Stačí nám napísať e-mail a zmluva sa skončí s koncom mesiaca. Na želanie dostanete všetko: databázu aj každý súbor. Kópiu držíme ešte 90 dní, potom ju zmažeme.",
        },
        gone: {
          title: "{{name}} skončí?",
          text: "Zdrojový kód je otvorený a údaje sú vaše. Program vám môže ďalej prevádzkovať hociktorá IT firma.",
        },
      },
    },
    detailsTitle: "Ešte niečo k cene?",
    details: {
      usage: {
        title: "Koľko stojí AI?",
        text: "Príklad: počet ľudí {{people}}, každý sa jej spýta takýto počet otázok denne: {{questions}}, pracovné dni v mesiaci: {{days}}. S modelom {{small}} je to asi {{low}} mesačne, s modelom {{large}} asi {{high}}. Obe sumy sú bez DPH a nikdy nie viac než váš limit.",
      },
      pay: {
        title: "Ako sa platí?",
        text: "Každý mesiac vám pošleme faktúru. Zaplatíte prevodom alebo kartou. Prvý mesiac sa začína dňom, keď je váš systém pripravený.",
      },
      who: {
        title: "Kto môže byť zákazníkom?",
        text: "Firmy a úrady. Súkromným osobám nepredávame.",
      },
    },
  },
  contact: {
    /** What the page was about decides what it asks at the end. */
    about: {
      desk: {
        title: "Čo vám ešte leží na stole?",
        text: "Stačí jedna veta. Odpíšeme najneskôr v nasledujúci pracovný deň.",
      },
      prices: {
        title: "Čo potrebujete?",
        text: "Stačí jedna veta. Odpíšeme najneskôr v nasledujúci pracovný deň.",
      },
      technology: {
        title: "Ostala ešte otázka?",
        text: "Opýtajte sa nás, alebo stránku najprv ukážte svojmu informatikovi. Odpíšeme najneskôr v nasledujúci pracovný deň.",
      },
    },
    direct: "Radšej e-mailom?",
    reads: "Váš dopyt číta majiteľ a Thea, naša AI asistentka.",
    plain: "Máme záujem o {{name}}. Ozvite sa nám, prosím.",
    fields: {
      message: "Vaša veta (nepovinné)",
      name: "Vaše meno",
      email: "Vaša e-mailová adresa",
    },
    problems: {
      message: "Text je pridlhý. Skráťte ho, prosím.",
      name: "Napíšte nám, prosím, svoje meno.",
      email: "Zadajte platnú e-mailovú adresu, aby sme mohli odpísať.",
    },
    send: "Odoslať dopyt",
    failed:
      "Váš dopyt neprešiel. Skúste to znova, alebo napíšte na adresu v právnych informáciách.",
    sent: {
      title: "Ďakujeme, dopyt máme.",
      text: "Odpíšeme e-mailom najneskôr v nasledujúci pracovný deň.",
    },
  },
  footer: {
    imprint: "Právne informácie",
    privacy: "Ochrana údajov",
    technology: "Technika",
  },
  missing: {
    metaTitle: "Stránka sa nenašla",
    title: "Takáto stránka\nneexistuje.",
    text: "Možno sa presťahovala. Všetky aplikácie a cenník nájdete tu:",
  },
  imprint: {
    title: "Právne informácie",
    description: "Kto prevádzkuje {{name}} a ako nás zastihnete.",
    provider: "Poskytovateľ",
    contact: "Kontakt",
    responsible: "Zodpovedný za obsah",
  },
  privacy: {
    title: "Ochrana údajov",
    description: "Aké údaje táto stránka spracúva a prečo.",
    controller: {
      title: "Prevádzkovateľ",
    },
    visit: {
      title: "Keď stránku navštívite",
      text: "Pri prvej návšteve si náš server vytvorí záznam: náhodný identifikátor prehliadača, vašu IP adresu a krajinu, ku ktorej patrí, prehliadač, zariadenie a jazyk a stránku, z ktorej ste prišli. Slúži na ochranu webu pred útokmi a formulára pred zneužitím a na to, aby sme videli, ako nás návštevníci nachádzajú. Je to náš oprávnený záujem (čl. 6 ods. 1 písm. f GDPR). Analytické nástroje tretích strán nepoužívame.",
    },
    cookies: {
      title: "Cookies",
      text: "Dve cookies uchovávajú identifikátor prehliadača a zostávajú najviac desať rokov. Jedna chráni formuláre pred falošnými požiadavkami a po dni vyprší. Ďalšie si pamätajú jazyk a krajinu. Reklamné cookies tu nie sú.",
    },
    form: {
      title: "Keď nám napíšete",
      text: "Uložíme vaše meno, e-mailovú adresu, správu, čas a stránku, z ktorej ste formulár odoslali. Potrebujeme to, aby sme vám odpovedali a pripravili ponuku (čl. 6 ods. 1 písm. b GDPR).",
    },
    readers: {
      title: "Kto váš dopyt číta",
      text: "Váš dopyt sa uloží v našej databáze a e-mailom príde do dvoch schránok na našom poštovom serveri. Jedna patrí prevádzkovateľovi, druhá našej AI asistentke Thea. Keď ho Thea číta, obsah ide poskytovateľovi jej jazykového modelu v USA, spoločnosti Anthropic alebo OpenAI.",
    },
    hosting: {
      title: "Kde sú údaje uložené",
      text: "Servery si prenajímame od spoločnosti Hostinger v dátových centrách v Nemecku. Náš poštový server je u hosttech vo Švajčiarsku, na ktoré sa vzťahuje rozhodnutie EÚ o primeranosti. E-maily na adresy u Microsoft a Deutsche Telekom odosielame cez Amazon SES vo Švédsku.",
    },
    storage: {
      title: "Ako dlho údaje držíme",
      text: "Záznamy o chybách mažeme po 180 dňoch. Záznam o návštevníkovi zmažeme, ak nám nikdy nenapísal a dvanásť mesiacov tu nebol. Váš dopyt sa nemaže automaticky, ale hneď ako nás o to požiadate.",
    },
    rights: {
      title: "Vaše práva",
      text: "Môžete žiadať o prístup k údajom, ich opravu, vymazanie, obmedzenie spracúvania a prenos a namietať proti spracúvaniu. Sťažnosť môžete podať na bavorskom úrade na ochranu údajov (BayLDA) v Ansbachu.",
    },
  },
};
