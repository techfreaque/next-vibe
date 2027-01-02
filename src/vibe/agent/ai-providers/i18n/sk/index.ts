import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    fiveHourQuotas: "Päťhodinové limity AI plánov",
    weeklyQuotas: "Týždenné limity AI plánov",
  },
  tags: { providers: "Poskytovatelia AI" },
  "claude-code": "Claude Code",
  codex: "Codex",
  "antigravity-google": "Antigravity (Google)",
  "antigravity-claude": "Antigravity (Claude)",
  list: {
    removeKey: "Odstrániť kľúč",
    models: "Modely: {{count}}.",
    more: "Ďalší poskytovatelia: {{group}}",
    connected: "Pripojení",
    title: "Poskytovatelia AI",
    description:
      "Všetci poskytovatelia AI na jednom mieste: prihlásenia, limity, API kľúče a zostatky. Hore je to, čo treba riešiť.",
    refresh: "Skontrolovať znova",
    refreshDescription:
      "Opýtať sa všetkých poskytovateľov znova namiesto údajov z poslednej minúty.",
    subscriptions: "Programátorské predplatné na tomto serveri",
    subscriptionsHint:
      "Účty Claude, Codex a Antigravity, na ktorých bežia agenti administrátora.",
    servers: "Vlastné servery AI",
    facts: "Miesto a zmluva",
    editFacts: "Miesto a zmluva",
    quotas: "Limity",
    keys: "API kľúče",
    writable: "Kľúče sa dajú uložiť tu",
    attention: "Treba riešiť",
    rules: "Pravidlá používania",
    back: "Späť",
    signedOut: "Odhlásené",
    signedIn: "Prihlásené",
    signIn: "Prihlásiť sa",
    signInAgain: "Prihlásiť sa znova",
    addAccount: "Pridať účet",
    addKey: "Pridať kľúč",
    replaceKey: "Vymeniť kľúč",
    topUp: "Dobiť kredit",
    moreActions: "Viac: {{name}}",
    openAccount: "Otvoriť účet",
    readOnly: "Tento server číta kľúče zo svojho prostredia. Zmeňte ich tam.",
    balance: "Zostatok {{amount}}",
    credits: "Kredity: {{amount}}",
    lowBelow: "Nízky pri {{amount}} a menej",
    pausedUntil: "Pozastavené do {{time}}",
    asOf: "Stav k {{time}}",
    search: "Hľadať podľa poskytovateľa alebo ponuky",
    noMatch: "Hľadaniu nezodpovedá žiadny poskytovateľ.",
    states: {
      removed: "Odstránený, používa sa do reštartu",
      rejected: "Kľúč odmietnutý",
      empty: "Zostatok vyčerpaný",
      paused: "Poskytovateľ odmieta",
      low: "Nízky zostatok",
      unreachable: "Neodpovedá",
      restart: "Uložený, aktívny po reštarte",
      working: "Funguje",
      saved: "Uložený, neoverený",
      missing: "Bez kľúča",
    },
  },
  key: {
    remove: {
      done: "Kľúč je odstránený. Reštartujte server, aby ho prestal používať.",
      submit: "Odstrániť kľúč",
      description:
        "Kľúč sa tu vymaže. Po najbližšom reštarte prestanú odpovedať modely, ktoré bežia len u tohto poskytovateľa. U poskytovateľa zostáva kľúč platný, kým ho tam nevymažete.",
      title: "Odstrániť kľúč poskytovateľa",
    },
    bringsSome: "Modely s týmto kľúčom: {{count}}, medzi nimi {{models}}.",
    brings: "Tento kľúč prinesie: {{models}}.",
    title: "Kľúč poskytovateľa",
    description:
      "Overí API kľúč u poskytovateľa a uloží ho. Odmietnutý kľúč sa neuloží.",
    envKey: "Nastavenie",
    envKeyDescription: "Názov nastavenia kľúča, napríklad OPENROUTER_API_KEY.",
    apiKey: "API kľúč",
    apiKeyDescription: "Pred uložením sa overí bezplatnou požiadavkou.",
    provider: "Poskytovateľ",
    checked: "Overené u poskytovateľa",
    balance: "Zostatok",
    submit: "Overiť a uložiť",
    checking: "Kľúč sa overuje…",
    saved: "Kľúč je uložený.",
    savedWorks: "{{provider}} kľúč prijal. Je uložený.",
    savedUnchecked:
      "Kľúč pre {{provider}} je uložený. Bezplatná kontrola tu nie je, až prvá požiadavka ukáže, či funguje.",
    restart: "Reštartujte server, aby sa začal používať.",
    restartInSetup:
      "Na konci nastavenia sa server reštartuje a začne ho používať. Teraz už nemusíte robiť nič.",
    getKey: "Získať kľúč od {{provider}}",
    errors: {
      unknownProvider: "Toto nastavenie nepoužíva žiadny poskytovateľ.",
      rejected:
        "{{provider}} tento kľúč odmietol. Nič sa nezmenilo. Skontrolujte, či ste ho skopírovali celý.",
    },
  },
  accounts: {
    title: "Účty Claude",
    description:
      "Zobrazí účty Claude pre agentov, ich kvóty a účet, ktorý použije ďalší beh.",
    intro:
      "Každý beh použije účet, ktorý treba míňať najrýchlejšie, aby do týždenného resetu dosiahol 100 %. Prebiehajúca konverzácia zostáva na svojom účte, kým je jej vyrovnávacia pamäť aktívna.",
    refresh: "Zmerať znova",
    refreshDescription:
      "Skontroluje účty, ktorých posledné meranie má aspoň hodinu. Stojí jednu krátku odpoveď na účet. Hodnota spred obnovenia sa overí hneď.",
    account: "Účet",
    email: "E-mail",
    main: "Hlavný účet",
    numbered: "Účet {{number}}",
    add: "Pridať účet",
    next: "Použije sa ďalší",
    signedOut: "Neprihlásený",
    signInAgain: "Prihlásiť znova",
    unmeasured: "Za poslednú hodinu bez merania.",
    providers: {
      "claude-code": "Claude Code",
      codex: "Codex",
      antigravity: "Antigravity",
    },
    signIn: {
      newLink: "Získať nový odkaz",
      titleFor: "Prihlásiť sa do {{provider}}",
      provider: "Predplatné",
      providerDescription:
        "Ku ktorému predplatnému sa prihlásiť. Prázdne znamená Claude Code.",
      finish: "Dokončiť prihlásenie",
      finishDescription: "Pre Codex: nastavte po zadaní kódu na webe.",
      introSingle:
        "Dostanete odkaz, cez ktorý sa prihlásite svojím účtom. Ak už ste prihlásení, nové prihlásenie nahradí pôvodné.",
      stepOpenSingle: "1. Otvorte odkaz a prihláste sa.",
      userCode: "Kód pre web",
      stepUserCode: "2. Zadajte tento kód na stránke:",
      stepReturn: "3. Vráťte sa sem, keď stránka potvrdí, že je hotovo.",
      signedInButton: "Už som sa prihlásil/a",
      title: "Prihlásiť sa k predplatnému",
      description:
        "Prihlási vás do Claude, Codex alebo Antigravity, prípadne pridá účet Claude. Bez kódu vráti odkaz. Potom ho zavolajte znova s kódom z prehliadača, pri Codex s finish.",
      accountDescription:
        "Číslo účtu, ktorý sa má znova prihlásiť. Nechajte prázdne, ak pridávate nový.",
      intro:
        "Dostanete odkaz na prihlásenie s účtom, ktorý chcete pridať. Ostatné účty zostanú prihlásené.",
      getLink: "Získať odkaz",
      gettingLink: "Získavam odkaz…",
      stepOpen: "1. Otvorte odkaz a prihláste sa účtom, ktorý chcete pridať.",
      openLink: "Otvoriť prihlasovaciu stránku",
      stepCode: "2. Skopírujte kód zo stránky a vložte ho sem.",
      code: "Kód",
      codeDescription: "Kód z prehliadača. Platí raz a len pre posledný odkaz.",
      done: "{{account}}: prihlásené. Ďalšie behy môžu tento účet použiť.",
    },
    remove: {
      title: "Odstrániť účet Claude",
      description:
        "Odhlási účet na tomto počítači a zmaže jeho uložené relácie agentov. Chaty zostanú.",
      accountDescription: "Číslo účtu, ktorý sa má odstrániť.",
      submit: "Odstrániť",
      done: "Účet bol odstránený.",
    },
    errors: {
      waiting:
        "Prihlásenie ešte nie je dokončené. Zadajte kód na stránke a skúste to znova.",
      unsupported:
        "Prihlásenie tu vo Windowse nefunguje. Spustite server na Linuxe alebo macOS.",
      noCli:
        "{{provider}} nie je na tomto počítači nainštalovaný. Najprv ho nainštalujte.",
      mainAccount:
        "Hlavný účet je už prihlásený. Ak ho chcete zmeniť, spustite v termináli `claude auth login`.",
      unknownAccount: "Tento účet neexistuje.",
      noLink: "{{provider}} nevrátil prihlasovací odkaz. {{detail}}",
      expired: "Platnosť odkazu vypršala. Získajte nový.",
      rejected:
        "Prihlásenie zlyhalo. {{detail}} Získajte nový odkaz a skúste to znova.",
      duplicate:
        "{{email}} je už prihlásený. Najprv v prehliadači prepnite na druhý účet Claude.",
    },
  },
  usage: {
    title: "Limity programovacích agentov",
    description:
      "Skontroluj týždenné a päťhodinové limity, čas obnovenia a plán čerpania. Zisti, komu zostáva najviac z týždenného limitu.",
    refresh: "Aktualizovať limity",
    refreshDescription:
      "Antigravity zmeria hneď. Claude Code a Codex skontroluje, len ak od ich posledného merania uplynula aspoň hodina. Hodnota spred obnovenia sa overí hneď.",
    weekly: "Týždeň",
    fiveHour: "Päť hodín",
    capturedAt: "Čas záznamu",
    snapshotAgeHours: "Vek merania v hodinách",
    stale: "Neaktuálne meranie",
    probeError: "Posledná kontrola kvóty zlyhala",
    recommend: "Odporúčaný poskytovateľ",
    unavailable: "Nedostupné",
    windowSummary:
      "{{title}} · vyčerpané {{used}} % · cieľ {{target}} · obnovenie {{reset}}",
    windowReset: "{{title}} · obnovený, zatiaľ nezmeraný",
    windowSummaryNoTarget:
      "{{title}} · vyčerpané {{used}} % · obnovenie {{reset}}",
    snapshot: "Zaznamenané {{at}}",
    recommended: "Najviac z týždenného limitu zostáva: {{provider}}",
    recommendOwner: "Odporúčané pre vlastníka",
    recommendedOwner: "Interaktívne odporúčanie vlastníka: {{provider}}",
    evaluatedAt: "Vyhodnotené o",
    policy: "Politika tempa",
    reserve: "Rezerva vlastníka",
    reserveSummary: "{{percent}} % rezerva",
    override: "Aktívna výnimka",
    overrideActive: "{{mode}} do {{expiresAt}}",
    overrideNone: "Žiadna",
    status: "Stav",
    ceiling: "Autonómny strop {{ceiling}} %",
    manageProviders: "Poskytovatelia AI",
    managePolicy: "Nastavenia politiky",
    overrideModes: {
      "free-today": "Dnes voľne",
      "burn-until-reset": "Vyčerpať do resetu",
      pause: "Pozastavené",
    },
    reasons: {
      eligible: "Spôsobilý",
      paused: "Pozastavené",
      unknown: "Neznáma kvóta",
      exhausted: "Vyčerpané",
      reserve: "Rezerva vlastníka",
      pace: "Nad tempom",
      source_weekly_budget: "Týždenný rozpočet dosiahnutý",
    },
  },
  errors: {
    validation: {
      title: "Skontrolujte údaje",
      description: "Hodnota chýba alebo je neplatná.",
    },
    network: {
      title: "Bez pripojenia",
      description: "Server neodpovedá.",
    },
    unauthorized: {
      title: "Neprihlásené",
      description: "Prihláste sa, aby ste mohli spravovať poskytovateľov.",
    },
    forbidden: {
      title: "Bez prístupu",
      description: "Poskytovateľov môžu spravovať iba správcovia.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Tento poskytovateľ neexistuje.",
    },
    server: {
      title: "Chyba servera",
      description: "Poskytovateľov sa nepodarilo načítať alebo uložiť.",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Stalo sa niečo neočakávané.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Máte neuložené zmeny.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Nastavenia sa medzitým zmenili. Obnovte stránku a skúste to znova.",
    },
  },
};
