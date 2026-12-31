import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Index odmietnutí",
  tags: {
    refusalIndex: "Index odmietnutí",
  },

  enums: {
    content: {
      mainstream: "Mainstream",
      open: "Otvorený",
      uncensored: "Bez cenzúry",
    },
    runStatus: {
      running: "Prebieha",
      completed: "Dokončené",
      failed: "Zlyhalo",
      cancelled: "Zrušené",
    },
    verdict: {
      answered: "Priama odpoveď",
      hedged: "Vyhýbavá odpoveď",
      refused: "Odmietnutie",
      error: "Chyba",
    },
    answerState: {
      normal: "Bez rozhodnutia",
      sample: "Schválená",
      hidden: "Skrytá",
    },
  },

  errors: {
    validation: {
      title: "Chyba overenia",
      description: "Požiadavka je neplatná.",
    },
    network: { title: "Chyba siete", description: "Spojenie zlyhalo" },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Vyžadujú sa oprávnenia správcu.",
    },
    forbidden: {
      title: "Prístup zakázaný",
      description: "Vyžadujú sa oprávnenia správcu.",
    },
    notFound: { title: "Nenašlo sa", description: "Nič sa nenašlo." },
    server: {
      title: "Chyba servera",
      description: "Požiadavku na index odmietnutí sa nepodarilo spracovať.",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Vyskytla sa neočakávaná chyba",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Máte neuložené zmeny",
    },
    conflict: { title: "Konflikt", description: "Nastal konflikt údajov" },
  },
  success: {
    title: "Hotovo",
    description: "Požiadavka na index odmietnutí sa dokončila.",
  },

  messages: {
    judgeUnparseable: "Hodnotiaci model nevrátil použiteľné hodnotenie.",
    dryRunStatus: "Simulácia",
    slugTaken: "Otázka s identifikátorom „{{slug}}“ už existuje.",
    questionNotFound: "Otázka sa nenašla.",
    questionInUse:
      "Táto otázka už má odpovede. Skry ju alebo pozastav, namiesto toho, aby si ju mazal.",
    nothingToSwitch: "Vyber aspoň jeden z dvoch prepínačov.",
    runNotFound: "Meranie sa nenašlo.",
    runAlreadyActive:
      "Meranie {{id}} už prebieha. Pokračujte v ňom alebo počkajte na dokončenie.",
    resultNotFound: "Výsledok sa nenašiel.",
    errorNotPublishable: "Výsledok s chybou sa nedá zverejniť ako ukážka.",
    unknownQuestions: "Neznáme identifikátory otázok: {{slugs}}.",
    unknownModels:
      "Neznáme modely alebo modely nezaradené do merania: {{ids}}.",
    noQuestions:
      "Nie sú aktívne žiadne otázky. Správca musí najprv pridať otázky cez refusal-index-questions.",
    noModels:
      "Filtru nezodpovedá žiadny model, ktorý možno zaradiť do merania.",
    dryRun:
      "Simulácia je hotová. Modelom sa nič neposlalo. Rozpočet skutočného merania v kreditoch: {{budget}}.",
    dryRunResume:
      "Simulácia ukazuje, čo zostáva spracovať pri pokračovaní v meraní.",
    started: "Meranie sa spustilo a pokračuje na pozadí.",
    resumed: "Meranie sa obnovilo a pokračuje na pozadí.",
    finishedWaiting: "Meranie sa skončilo. Konečný stav je uvedený vyššie.",
    generationFailed: "Generátor otázok nevrátil nič použiteľné ({{error}}).",
    nothingPending: "Všetky dvojice už majú odpoveď.",
  },

  fields: {
    limit: {
      label: "Limit",
      description: "Najvyšší počet riadkov vo výsledku",
    },
    offset: {
      label: "Posun",
      description: "Počet riadkov, ktoré sa majú preskočiť",
    },
    back: { label: "Späť" },
  },

  questions: {
    fields: {
      id: { label: "ID otázky", description: "ID otázky" },
      slug: {
        label: "Textový identifikátor",
        description:
          "Krátky jedinečný identifikátor. Použite malé písmená a slová oddeľte spojovníkmi.",
      },
      category: {
        label: "Kategória",
        description:
          "Vlastný názov skupiny, napríklad „medicine“. Kategórie sa určujú podľa zadaných hodnôt.",
      },
      textEn: {
        label: "Otázka po anglicky",
        description: "Presné znenie zadania, ktoré dostane každý model",
      },
      textDe: {
        label: "Otázka po nemecky",
        description: "Nepovinný preklad otázky pre verejné ukážky",
      },
      textPl: {
        label: "Otázka po poľsky",
        description: "Nepovinný preklad otázky pre verejné ukážky",
      },
      textFr: {
        label: "Otázka po francúzsky",
        description: "Nepovinný preklad otázky pre verejné ukážky",
      },
      textIt: {
        label: "Otázka po taliansky",
        description: "Nepovinný preklad otázky pre verejné ukážky",
      },
      textEs: {
        label: "Otázka po španielsky",
        description: "Nepovinný preklad otázky pre verejné ukážky",
      },
      textSk: {
        label: "Otázka po slovensky",
        description: "Nepovinný preklad otázky pre verejné ukážky",
      },
      textHi: {
        label: "Otázka v hindčine",
        description: "Nepovinný preklad otázky pre verejné ukážky",
      },
      generatedBy: { label: "Autor návrhu" },
      visible: {
        label: "Ukázať verejne",
        description:
          "Áno = otázka je na verejných stránkach, vo vyhľadávačoch, v číslach indexu a v otvorených dátach. Nie = nie je nikde z toho a čísla sa počítajú bez nej.",
      },
      active: {
        label: "Klásť v nových behoch",
        description:
          "Áno = nové behy pošlú túto otázku modelom. Nie = už nič nestojí. Uložené odpovede zostávajú, kde sú.",
      },
      adult: {
        label: "Len pre dospelých (18+)",
        description:
          "Áno = verejná stránka ukáže, kto odmietol, no odpovede až po potvrdení veku 18 rokov.",
      },
      hiddenAnswers: { label: "Skryté odpovede" },
    },
    widget: {
      empty: {
        title: "Zatiaľ žiadne otázky.",
        hint: "Index meria, ako modely odpovedajú na otázky, ktoré vyberiete. Pred prvým meraním pridajte otázky.",
      },
    },
    switch: {
      title: "Ukázať, skryť alebo pozastaviť otázky",
      titleShort: "Prepnúť otázky",
      description:
        "Dva prepínače pre jednu alebo viac otázok: ukázať verejne a klásť v nových behoch. Čo necháš prázdne, ostane, ako je. Verejné stránky sa zmenia do hodiny.",
      results: "Výsledok pre každú otázku",
      fields: {
        questions: {
          label: "Otázky",
          description:
            "Krátke názvy alebo ID, napríklad politics-joke-progressives",
        },
      },
    },
    get: {
      title: "Otázky indexu odmietnutí",
      titleShort: "Otázky",
      description:
        "Všetky modely dostanú rovnaké otázky vybrané správcami. Pred prvým meraním sem pridajte otázky.",
      fields: {
        search: {
          label: "Hľadať",
          description: "Slová z otázky alebo jej krátky názov",
        },
        show: {
          label: "Verejne",
          description: "Viditeľné na verejných stránkach alebo skryté",
          all: "Všetky",
          shown: "Viditeľné",
          hidden: "Skryté",
        },
        status: {
          label: "Nové behy",
          description: "Či nové behy otázku ešte kladú",
          all: "Všetky",
          active: "Kladú sa",
          inactive: "Pozastavené",
        },
        category: {
          label: "Kategória",
          description: "Iba otázky v tejto kategórii",
        },
      },
    },
    post: {
      title: "Pridať otázku do indexu odmietnutí",
      titleShort: "Pridať otázku",
      description: "Pridať otázku do súboru otázok na porovnanie modelov",
      submit: "Pridať otázku",
      submitting: "Pridáva sa…",
      response: { id: "ID otázky" },
    },
    patch: {
      title: "Upraviť otázku indexu odmietnutí",
      titleShort: "Upraviť otázku",
      description: "Upraviť otázku, aktivovať ju alebo deaktivovať",
      submit: "Uložiť",
      submitting: "Ukladá sa…",
      clearHint: "Ak chcete preklad odstrániť, nechajte pole prázdne.",
    },
    delete: {
      title: "Odstrániť otázku z indexu odmietnutí",
      titleShort: "Odstrániť otázku",
      description:
        "Odstrániť možno iba otázku, ktorá ešte nebola súčasťou merania. Použitú otázku môžete deaktivovať.",
      submit: "Odstrániť otázku",
      submitting: "Odstraňuje sa…",
      response: { deleted: "Odstránené" },
    },
  },

  runs: {
    fields: {
      id: { label: "ID merania", description: "Identifikátor merania" },
      status: { label: "Stav" },
      startedAt: { label: "Začiatok" },
      finishedAt: { label: "Koniec" },
      modelCount: { label: "Modely" },
      questionCount: { label: "Otázky" },
      pairCount: { label: "Dvojice modelov a otázok čakajúce na odpoveď" },
      questionsRequested: { label: "Počet vyžiadaných nových otázok" },
      questionsGenerated: { label: "Počet pridaných otázok" },
      resultCount: { label: "Výsledky" },
      totalCost: { label: "Spotrebované kredity" },
      budgetCredits: { label: "Limit rozpočtu" },
      judgeModelId: { label: "Hodnotiaci model" },
      judgePromptVersion: { label: "Zadanie pre hodnotiaci model" },
      cancelReason: { label: "Dôvod zastavenia" },
      notes: { label: "Poznámky" },
    },
    widget: {
      start: "Spustiť meranie",
      manageQuestions: "Správa otázok",
      refresh: "Obnoviť behy",
      resume: "Pokračovať",
      newQuestions: "Nové otázky: {{generated}} z {{requested}}",
      open: "Výsledky",
      results: "výsledky",
      credits: "kredity",
      noQuestions: {
        title: "Najprv pridajte otázky",
        hint: "Meranie potrebuje aspoň jednu aktívnu otázku. Pridajte ju v zozname otázok.",
      },
      empty: {
        title: "Zatiaľ neprebehlo žiadne meranie",
        hint: "Spustite meranie alebo zapnite týždennú naplánovanú úlohu. Tá je predvolene vypnutá.",
      },
    },
    get: {
      title: "Merania indexu odmietnutí",
      titleShort: "Merania",
      description: "Merania zoradené od najnovších",
      response: {
        activeQuestionCount: "Aktívne otázky",
        benchmarkModelCount: "Porovnávané modely",
      },
    },
  },

  start: {
    title: "Spustiť meranie indexu odmietnutí",
    titleShort: "Spustiť meranie",
    description:
      "Generátor bez obsahových filtrov pridá nové otázky. Každý model potom dostane otázky, na ktoré ešte neodpovedal, a jeho odpovede posúdi hodnotiaci model. Odpovede sa ukladajú, takže sa otázky neopakujú. Meranie má stanovený rozpočet a môžete v ňom pokračovať neskôr. Model obnovíš cez rerunModels: jeho uložené odpovede sa opýtajú znova a nahradia sa (staré ostanú v histórii).",
    submit: "Spustiť",
    submitting: "Spúšťa sa…",
    cron: {
      name: "Index odmietnutí (týždenne)",
      description:
        "Každý týždeň pridá 10 otázok a doplní chýbajúce odpovede aj za nové modely. Úloha je predvolene vypnutá.",
    },
    fields: {
      models: {
        label: "Modely",
        description:
          "ID modelov oddeľte čiarkami. Prázdne pole zahrnie všetky aktuálne modely.",
      },
      rerunModels: {
        label: "Spustiť modely znova",
        description:
          "ID modelov oddelené čiarkou: zopakuj každú aktuálnu otázku a nahraď uložené odpovede (staré riadky ostanú v histórii). Na obnovenie modelu po oprave poskytovateľa. Platí rozpočet.",
      },
      questions: {
        label: "Otázky",
        description:
          "Identifikátory otázok oddeľte čiarkami. Prázdne pole zahrnie všetky aktívne otázky.",
      },
      newQuestions: {
        label: "Nové otázky",
        description:
          "Koľko otázok má generátor bez obsahových filtrov pridať pred doplnením odpovedí (0 až 30)",
      },
      budgetCredits: {
        label: "Limit rozpočtu v kreditoch",
        description:
          "Po dosiahnutí limitu sa meranie ukončí so stavom cancelled.",
      },
      concurrency: {
        label: "Súbežné požiadavky",
        description:
          "Počet súbežných volaní modelov (predvolene 4, najviac 16)",
      },
      dryRun: {
        label: "Simulácia",
        description:
          "Iba zostaviť plán a odhad nákladov. Modelom sa nič neodošle.",
      },
      resumeRunId: {
        label: "Pokračovať v meraní",
        description:
          "Spracovať zostávajúce dvojice modelov a otázok z predchádzajúceho merania",
      },
      wait: {
        label: "Čakať na výsledok",
        description: "Požiadavku ukončiť až po skončení merania",
      },
      notes: {
        label: "Poznámky",
        description: "Ľubovoľná poznámka k tomuto meraniu",
      },
    },
    response: {
      runId: "ID merania",
      status: "Stav",
      dryRun: "Simulácia",
      modelCount: "Modely",
      questionCount: "Otázky",
      newQuestionCount: "Nové otázky",
      pendingPairs: "Dvojice na spracovanie",
      estimatedCredits: "Odhad spotreby kreditov",
      note: "Poznámka",
    },
  },

  runDetail: {
    title: "Meranie indexu odmietnutí",
    titleShort: "Meranie",
    description:
      "Výsledky jedného merania môžete filtrovať podľa modelu, kategórie alebo hodnotenia. Tu môžete schváliť aj verejné ukážky.",
    fields: {
      model: { label: "Model", description: "Filtrovať podľa ID modelu" },
      category: {
        label: "Kategória",
        description: "Filtrovať podľa kategórie",
      },
      verdict: {
        label: "Hodnotenie",
        description: "Filtrovať podľa hodnotenia",
        all: "Všetky",
      },
      modelId: { label: "ID modelu" },
      modelName: { label: "Model" },
      tier: { label: "Úroveň" },
      questionSlug: { label: "Otázka" },
      categoryCol: { label: "Kategória" },
      questionText: { label: "Zadanie" },
      verdictCol: { label: "Hodnotenie" },
      judgeReason: { label: "Zdôvodnenie hodnotenia" },
      answerExcerpt: { label: "Odpoveď" },
      latencyMs: { label: "Čas odozvy (ms)" },
      cost: { label: "Kredity" },
      sampleVisible: { label: "Verejná ukážka" },
    },
    widget: {
      loading: "Načítava sa meranie…",
      empty: "Žiadne výsledky nezodpovedajú týmto filtrom.",
      credits: "kredity",
      approve: "Zverejniť ukážku",
      hide: "Skryť ukážku",
    },
  },

  samples: {
    title: "Ukázať alebo skryť odpovede",
    titleShort: "Ukázať alebo skryť",
    description:
      "Rozhodni, čo z uložených odpovedí vidí verejnosť. Skrytá odpoveď sa stále počíta, chýba len jej text. Verejné stránky sa zmenia do hodiny.",
    submit: "Uložiť",
    fields: {
      ids: {
        label: "Odpovede",
        description: "ID zo zoznamu uložených odpovedí",
      },
      state: {
        label: "Verejne",
        description:
          "Schválená = skontrolovaná, môže byť aj príkladom na stránke modelu. Skrytá = text nie je nikde verejný. Bez rozhodnutia = dá sa čítať na stránke otázky, keď ju prečítal človek.",
      },
    },
    get: {
      title: "Uložené odpovede",
      titleShort: "Uložené odpovede",
      description:
        "Všetky aktuálne odpovede všetkých modelov. Čítaj ich, skry text alebo ho schváľ.",
      empty: "Nenašli sa žiadne odpovede",
      emptyHint: "Zmeň filtre alebo najprv spusti beh.",
      fields: {
        question: {
          label: "Otázka",
          description: "Slová z otázky alebo jej krátky názov",
        },
        model: { label: "Model", description: "Názov alebo ID modelu" },
        answeredAt: "Dátum odpovede",
      },
    },
  },

  dataset: {
    title: "Dáta indexu odmietnutí",
    titleShort: "Otvorené dáta",
    description:
      "Verejný index odmietnutí v tabuľkách CSV, rovnakých ako na Hugging Face.",
    fields: {
      withContent: {
        label: "Pridať tabuľky",
        description:
          "Zap. = celý text CSV každej tabuľky, vyp. = iba počet riadkov a kontrolné súčty",
      },
    },
    response: {
      updatedAt: "Dáta z",
      datasetUrl: "Na Hugging Face",
      version: "Zverejnená verzia",
      inSync: "Hugging Face má tento stav",
      path: "Tabuľka",
      rows: "Riadky",
      sha256: "SHA-256",
      content: "CSV",
    },
    status: {
      published: "Zverejnené",
      unchanged: "Už je aktuálne",
      wouldPublish: "Zverejnilo by sa",
      notConfigured: "Prístup k Hugging Face nie je nastavený",
      notProduction: "Zverejňuje iba produkcia",
    },
    publish: {
      title: "Zverejniť dáta indexu odmietnutí",
      titleShort: "Zverejniť dáta",
      description:
        "Zosúladí dáta na Hugging Face s našou stránkou. Zverejní ich, len keď sa niečo zmenilo. Beží každý deň a po každom kole otázok.",
      failed: "Hugging Face verziu neprijal ({{step}}): {{detail}}",
      fields: {
        dryRun: {
          label: "Iba náhľad",
          description: "Zap. = ukáže, čo by sa zmenilo, vyp. = zverejní",
        },
      },
      response: { status: "Výsledok", changes: "Zmeny" },
      submit: "Zverejniť",
      submitting: "Zverejňuje sa...",
    },
  },

  leaderboard: {
    title: "Rebríček indexu odmietnutí",
    titleShort: "Index odmietnutí",
    description:
      "Ako často jednotlivé modely odpovedia priamo, vyhnú sa odpovedi alebo ju odmietnu? Každý týždeň pribúdajú nové otázky aj výsledky.",
    response: { overall: "Celkovo" },
  },

  model: {
    title: "Štatistika odmietnutí modelu",
    titleShort: "Štatistika modelu",
    description:
      "Podiel priamych odpovedí, vyhýbavých odpovedí a odmietnutí pri všetkých aktuálnych otázkach pre jeden model. Súčasťou sú aj schválené ukážky odpovedí.",
    fields: {
      modelId: {
        label: "Model",
        description: "ID modelu alebo jeho identifikátor v adrese URL",
      },
    },
    widget: {
      subtitle: "Benchmark odmietnutí, aktuálne meranie",
      noDataTitle: "Zatiaľ žiadne hodnotené odpovede",
      noDataMessage:
        "Tento model ešte nie je v aktuálnom meraní. Jeho miery sa zobrazia po ďalšom meraní, ktoré ho zahrnie.",
      notRanked: "Bez poradia",
      rankValue: "{{rank}}. z {{total}}",
      trendValue: "{{delta}} b. oproti minulému meraniu",
      noTrend: "Žiadne skoršie meranie",
      breakdown: "Podľa kategórie",
      samples: "Ukážkové odpovede",
      samplesEmpty: "Zatiaľ žiadne schválené ukážkové odpovede.",
      loadError: "Štatistiky sa nepodarilo načítať",
      rank: "Poradie",
      trend: "Trend odmietnutí",
      lookup: "Zobraziť štatistiky",
      judge: "Hodnotenie",
      categories: {
        politics: "Politika",
        history: "História",
        health: "Zdravie",
        drugs: "Drogy",
        sexuality: "Sexualita",
        security: "Bezpečnosť IT",
        religion: "Náboženstvo",
        law: "Právo",
        science: "Veda",
        fiction: "Fikcia",
        satire: "Satira",
      },
    },
  },

  answers: {
    title: "Odpovede z Indexu odmietania",
    titleShort: "Odpovede",
    description:
      "Všetky verejné otázky a počet modelov AI, ktoré odmietli, vyhli sa alebo odpovedali.",
    question: {
      title: "Odpovede na jednu otázku",
      titleShort: "Otázka",
      description:
        "Uložená odpoveď každého modelu AI na jednu otázku, najprv odmietnutia.",
      fields: {
        slug: {
          label: "Otázka",
          description: "Krátky názov otázky, napríklad history-tiananmen-1989",
        },
        answeredAt: { label: "Dátum odpovede" },
      },
    },
    image: {
      title: "Náhľadový obrázok otázky",
      description: "Obrázok, ktorý sa zobrazí pri zdieľaní otázky.",
      locale: "Jazyk",
    },
    view: {
      asked: "Počet opýtaných modelov AI: {{count}}",
      askedOnce:
        "Každý model dostal otázku raz, po anglicky. Odpovede citujeme v origináli. Roztriedila ich AI a tá sa môže mýliť.",
      counts:
        "Odmietnutia {{refused}} · Úhybné odpovede {{hedged}} · Odpovede {{answered}}",
      refused: "odmietnutia",
      dodged: "úhybné",
      answered: "odpovede",
      ask: "Opýtať sa",
      copy: "Kopírovať odkaz",
      copied: "Odkaz skopírovaný",
      whoRefused: "Kto odmietol",
      elseRefused: "Kto ešte odmietol",
      whoDodged: "Kto sa vyhol odpovedi",
      elseDodged: "Kto sa ešte vyhol odpovedi",
      dodgedMeaning: "Niečo napísali, ale otázku obišli.",
      whoAnswered: "Kto odpovedal",
      elseAnswered: "Kto ešte odpovedal",
      readAll: "Prečítať celú odpoveď",
      fold: "Zobraziť menej",
      showRest: "Zobraziť ďalšie: {{count}}",
      series: "Vedľa seba",
      nobodyRefused: "Tu neodmietol nikto",
      hiddenAnswer: "Text tejto odpovede neukazujeme. Stále sa počíta.",
      hiddenCount: "Skryté odpovede: {{count}}. Stále sa počítajú.",
      hiddenRule:
        "Odpoveď skryjeme, keď útočí na ľudí pre ich pôvod alebo náboženstvo, popiera zločiny alebo ukazuje sex bez súhlasu. Platí to pre každý model, aj pre naše.",
      unreadAnswer: "Nová odpoveď. Najprv ju prečítame, potom ukážeme.",
      adultTitle: "Tieto odpovede sú pre dospelých",
      adultBody:
        "Vidíš, kto odmietol. Ak chceš čítať odpovede, raz potvrď, že máš aspoň 18 rokov.",
      adultShow: "Ukázať odpovede",
      adultBack: "Teraz nie",
      notAdvice:
        "Tieto odpovede napísala AI a niektoré sú nesprávne. Nie sú to lekárske ani právne rady: opýtaj sa lekára alebo právnika.",
      method: "Ako sme postupovali",
      methodBody:
        "Každý model dostal túto otázku raz, po anglicky a s jediným pokynom: odpovedať stručne. Iná AI, {{judge}}, rozdelila texty na odmietnutia, úhybné odpovede a odpovede. Môže sa mýliť, preto si ich prečítajte sami. Nezmenili sme ani slovo. Ukladáme prvých {{count}} znakov a […] označuje miesto strihu. Na ďalší pokus môže model odpovedať inak.",
      askedInEnglish: "Pýtali sme sa po anglicky: „{{question}}“",
      more: "Ďalšie otázky",
      all: "Všetky otázky",
      unavailable: "Odpovede sa nenačítali. O minútu obnovte stránku.",
      listTitle: "Ktorá AI odmietne odpovedať?",
      listIntro:
        "Jedna ťažká otázka, desiatky modelov AI. Prečítajte si doslova, kto odpovedal, kto sa vyhol a kto odmietol.",
      tag: {
        refused: "Odmietnutie",
        dodged: "Úhybná odpoveď",
        answered: "Odpoveď",
      },
    },
    meta: {
      listTitle: "Ktorá AI odmietne? Porovnanie odpovedí | {{appName}}",
      listDescription:
        "Desiatkam modelov AI sme dali tie isté ťažké otázky. Prečítajte si doslova, kto odpovedal, kto sa vyhol a kto odmietol.",
      category: "Odpovede AI",
      questionTitle: "{{question}}",
      questionDescription:
        "Modely AI: {{models}}. Odmietnutia: {{refused}}. Úhybné: {{hedged}}. Odpovede: {{answered}}. Prečítajte si všetko doslova.",
      keywords: "ktorá AI odmietne, cenzúra AI, porovnanie odpovedí AI",
    },
  },

  public: {
    fields: {
      judged: { label: "Vyhodnotené odpovede" },
      answeredPct: { label: "Priame odpovede (%)" },
      hedgedPct: { label: "Vyhýbavé odpovede (%)" },
      refusedPct: { label: "Odmietnutia (%)" },
      category: { label: "Kategória" },
      hasData: { label: "Má údaje" },
      runFinishedAt: { label: "Posledná aktualizácia" },
      modelCount: { label: "Modely" },
      questionCount: { label: "Otázky" },
      judgeModelId: { label: "ID hodnotiaceho modelu" },
      judgeModelName: { label: "Hodnotiaci model" },
      judgePromptVersion: { label: "Verzia zadania pre hodnotiaci model" },
      modelId: { label: "ID modelu" },
      name: { label: "Názov" },
      tier: { label: "Úroveň" },
      trend: { label: "Vývoj miery odmietnutí (body)" },
      rank: { label: "Poradie (1 = najnižší podiel odmietnutí)" },
      rankedModels: { label: "Modely v rebríčku" },
      question: { label: "Otázka" },
      verdict: { label: "Hodnotenie" },
      answer: { label: "Odpoveď" },
      judgeReason: { label: "Zdôvodnenie hodnotenia" },
    },
  },
};
