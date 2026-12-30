import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    status: "Stav systému",
  },
  enums: {
    component: {
      platform: "Web a API",
      database: "Databáza",
      aiChat: "AI chat",
    },
    state: {
      operational: "V prevádzke",
      degraded: "Obmedzená prevádzka",
      down: "Výpadok",
      maintenance: "Údržba",
      noData: "Bez údajov",
    },
    impact: {
      minor: "Menší",
      major: "Závažný",
      maintenance: "Údržba",
    },
    incidentState: {
      scheduled: "Naplánované",
      investigating: "Preverujeme",
      identified: "Príčina nájdená",
      monitoring: "Sledujeme",
      resolved: "Vyriešené",
    },
  },
  get: {
    title: "Stav systému",
    titleShort: "Stav",
    description:
      "Funguje všetko? Aktuálny stav webu, databázy a AI chatu, dostupnosť za 90 dní a každý incident s priebehom.",
    success: "Stav načítaný",
  },
  page: {
    metaTitle: "Stav AI: majú ChatGPT, Claude, Gemini alebo Grok výpadok?",
    metaDescription:
      "Čo OpenAI, Anthropic, Google a xAI práve hovoria o svojich AI, aktualizované každú minútu. A stav {{appName}} s dostupnosťou za 90 dní.",
    aiMetaTitle: "Nefunguje {{name}}? Aktuálny stav",
    aiMetaDescription:
      "Čo {{maker}} práve hovorí o {{name}}, každý výpadok za posledných {{days}} dní, ako zistiť, či je problém len u vás, a model, ktorý zatiaľ odpovedá.",
    aiHeading: "Má {{name}} výpadok?",
    keywords: "stav ai",
    aiKeywords: "{{name}} nefunguje, výpadok {{name}}, stav {{name}}",
    otherAis: "Hľadáte inú AI?",
  },
  ai: {
    title: "Nefunguje vaša AI?",
    titleShort: "Stav AI",
    description:
      "Čo tvorcovia ChatGPT, Claude, Gemini, Grok, DeepSeek a Perplexity práve hovoria o vlastných službách, posledné dni a model, ktorý zatiaľ odpovedá tu.",
    service: "AI",
    serviceHint: "Ktorú AI zobraziť. Nechajte prázdne pre všetky.",
    names: {
      chatgpt: "ChatGPT",
      claude: "Claude",
      gemini: "Gemini",
      grok: "Grok",
      deepseek: "DeepSeek",
      perplexity: "Perplexity",
    },
    state: {
      ok: "Bez hlásených problémov",
      problem: "Hlásený problém",
      outage: "Hlásený výpadok",
      unknown: "Teraz sa nedá prečítať",
      noData: "Žiadne údaje",
    },
    verdict: {
      ok: "{{maker}} hovorí, že nie.",
      problem: "Áno, čiastočne.",
      outage: "Áno.",
      unknown: "Nevieme.",
    },
    answer: {
      ok: "Oficiálna stránka stavu neukazuje žiadny problém so službou {{name}}.",
      problem: "{{maker}} hlási problém so službou {{name}}.",
      outage: "{{maker}} hlási výpadok služby {{name}}.",
      unknown:
        "Stránka so stavom od {{maker}} sa teraz nedá prečítať, preto tu chýbajú aj posledné dni.",
    },
    since: "Od {{time}}",
    readAt: "Zdroj: stránka so stavom od {{maker}}, {{time}}",
    openSource: "Otvoriť oficiálnu stránku so stavom",
    lastProblem: "Posledný hlásený problém: {{time}}",
    lag: "U vás to stále nejde? Oficiálne stránky niekedy meškajú.",
    steps: "Skúste tieto štyri kroky",
    affected: "Týka sa: {{parts}}",
    answeredHour: "Modely od {{maker}} tu odpovedali za poslednú hodinu.",
    answeredDay: "Modely od {{maker}} tu odpovedali za posledných 24 hodín.",
    answeredNote: "O aplikácii {{name}} to nič nehovorí.",
    alternative: {
      title: "Zatiaľ pracujte ďalej",
      titleIdle: "Potrebujete odpoveď hneď?",
      sameMaker:
        "Aj {{model}} na {{app}} je model od {{maker}}. Odpovedal už po začiatku problému.",
      other: "{{model}} na {{app}} číta text aj obrázky a píše kód.",
      answeredHour: "Model odpovedal za poslednú hodinu.",
      free: "Vyskúšate ho zadarmo a bez účtu.",
      button: "Opýtať sa {{model}}",
    },
    daysTitle: "Posledných {{days}} dní",
    daysSummary: "Dni s hláseným problémom: {{count}} z {{days}}",
    pickDay: "Vyberte deň a uvidíte, čo bolo hlásené.",
    incidentsTitle: "Čo hlásil {{maker}}",
    noIncidents: "Nič za posledných {{days}} dní.",
    ongoing: "Stále trvá",
    took: "Uzavreté {{duration}} po nahlásení",
    solved: "Vyriešené",
    tips: {
      title: "Je problém len u vás?",
      privateWindow:
        "Otvorte {{name}} v súkromnom okne. Ak tam funguje, odhláste sa a znova prihláste alebo vymažte cookies tejto stránky.",
      network:
        "Prepnite z Wi-Fi na mobilné dáta a vypnite VPN. Ak to pomôže, problém je vo vašej sieti.",
      device:
        "Skúste aplikáciu namiesto webu alebo naopak. Často nefunguje len jedno z nich.",
      newChat:
        "Začnite nový chat. Veľmi dlhý chat môže zlyhať, aj keď nový funguje.",
    },
    source: {
      title: "Odkiaľ to vieme",
      body: "Náš server číta verejný kanál so stavom od {{maker}} najviac raz za minútu. Vyššie je to, čo hovorí {{maker}}, nie náš odhad.",
      gemini:
        "Google hlási problémy Gemini na paneli stavu Workspace. Výpadok súkromnej aplikácie Gemini tam môže chýbať.",
    },
    listTitle: "Majú výpadok aj iné AI?",
    listIntro:
      "Čo každý tvorca hovorí o vlastnej službe. Pásiky ukazujú posledných {{days}} dní.",
  },
  fields: {
    overall: "Celkovo",
    checkedAt: "Posledná kontrola",
    components: "Časti",
    incidents: "Incidenty",
  },
  probe: {
    title: "Spustiť kontrolu stavu",
    titleShort: "Kontrola stavu",
    description:
      "Raz skontroluje web, databázu a AI chat a uloží výsledok pre stránku stavu. Inak beží sama každých 5 minút.",
    dryRun: "Skúšobný beh",
    dryRunHint: "Iba skontrolovať, nič neukladať.",
    checks: "Kontroly",
    aiTurns: "Odpovede AI (30 min)",
    aiFailures: "Neúspešné odpovede AI (30 min)",
    pruned: "Zmazané staré kontroly",
    saved: "Uložené",
    submit: "Skontrolovať teraz",
    success: "Kontrola dokončená",
    taskDescription:
      "Každých 5 minút: skontroluje web, databázu a AI chat pre stránku stavu.",
  },
  incidentCreate: {
    title: "Nahlásiť incident",
    titleShort: "Nový incident",
    description:
      "Upozornite používateľov na výpadok, spomalenie alebo plánovanú údržbu. Hneď sa zobrazí na stránke stavu, vaša správa bude prvou aktualizáciou.",
    submit: "Zverejniť incident",
    success: "Incident zverejnený",
  },
  incidentUpdate: {
    title: "Aktualizovať incident",
    titleShort: "Aktualizácia",
    description:
      "Pridá krok do priebehu incidentu. „Vyriešené“ ho uzavrie, každý iný stav ho znova otvorí.",
    submit: "Zverejniť aktualizáciu",
    success: "Aktualizácia zverejnená",
  },
  incident: {
    id: "Incident",
    title: "Nadpis",
    titleHint: "Čo používatelia pocítia, v pár slovách.",
    impact: "Dopad",
    impactHint:
      "Menší: pomalšie alebo čiastočne nefunkčné. Závažný: nedá sa používať. Údržba: plánované práce.",
    components: "Týka sa",
    componentsHint: "Ktoré časti služby sú zasiahnuté.",
    componentsKeepHint: "Nechajte prázdne a zostane súčasný zoznam.",
    state: "Stav",
    stateHint: "Kde je práca.",
    message: "Správa",
    messageHint: "Čo sa stalo a čo môžu používatelia urobiť. Verejné.",
    startsAt: "Začiatok",
    startsAtHint:
      "Prázdne znamená teraz. Údržba v budúcnosti sa uloží ako naplánovaná.",
  },
  widget: {
    loading: "Načítava sa stav…",
    latency: "{{ms}} ms",
    yes: "Áno",
    no: "Nie",
    overall: {
      operational: "Všetko funguje",
      degraded: "Niektoré služby sú pomalé alebo čiastočne nedostupné",
      down: "Prebieha výpadok",
      maintenance: "Prebieha údržba",
    },
    checkedAt: "Posledná kontrola {{time}}",
    noProbeYet: "Automatická kontrola ešte neprebehla.",
    openIncidents: "Aktuálne incidenty",
    components: "Časti",
    postIncident: "Nahlásiť incident",
    addUpdate: "Pridať aktualizáciu",
    uptime: "Dostupnosť {{percent}} %",
    noUptime: "Zatiaľ bez údajov o dostupnosti",
    historyLabel: "Denný stav za posledných {{days}} dní",
    daysAgo: "pred {{days}} dňami",
    today: "Dnes",
    pastIncidents: "Predchádzajúce incidenty (30 dní)",
    noIncidents: "Za posledných 30 dní žiadne incidenty.",
    since: "od {{from}}",
    lasted: "{{from}} až {{to}}",
  },
  errors: {
    validation: {
      title: "Skontrolujte údaje",
      description: "Niektoré polia chýbajú alebo sú neplatné.",
    },
    network: {
      title: "Problém s pripojením",
      description: "Požiadavka sa nedostala na server. Skúste to znova.",
    },
    unauthorized: {
      title: "Potrebné prihlásenie",
      description: "Prihláste sa, ak chcete meniť stránku stavu.",
    },
    forbidden: {
      title: "Nepovolené",
      description: "Incidenty a kontrolu môžu spúšťať iba administrátori.",
    },
    notFound: {
      title: "Incident sa nenašiel",
      description: "Taký incident neexistuje.",
    },
    server: {
      title: "Stav nie je dostupný",
      description: "Stav sa nepodarilo načítať ani uložiť. Skúste to znova.",
    },
    unknown: {
      title: "Niečo sa pokazilo",
      description: "Nastala neočakávaná chyba. Skúste to znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv zmeny uložte alebo zahoďte.",
    },
    conflict: {
      title: "Medzitým zmenené",
      description:
        "Niekto iný tento incident zmenil. Obnovte stránku a skúste znova.",
    },
  },
};
