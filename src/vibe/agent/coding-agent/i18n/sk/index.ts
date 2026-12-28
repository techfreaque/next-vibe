import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agent",
  "claude-code": "Claude Code",
  "open-code": "OpenCode",
  codex: "Codex",
  antigravity: "Antigravity CLI",
  idle: "Nečinný",
  running: "Prebieha",
  completed: "Dokončené",
  interrupted: "Prerušené",
  failed: "Zlyhalo",
  "read-only": "Iba na čítanie",
  "workspace-write": "Zápis v pracovnom priestore",
  "danger-full-access": "Plný prístup",
  start: "Spustenie",
  message: "Správa",
  tool: "Činnosť nástroja",
  "antigravity-google": "Antigravity (Google)",
  "antigravity-claude": "Antigravity (Claude)",
  codingAgent: {
    follow: {
      title: "Sledovať programovacích agentov",
      description:
        "Terminál priebežne vypisuje udalosti po riadkoch JSON. V každom rozhraní môžeš pokračovať od zadaného kurzora.",
      all: "Všetci agenti",
      since: "Po kurzore",
      sinceDescription:
        "Na pokračovanie použi posledný vrátený kurzor. Hodnota 0 načíta udalosti od začiatku.",
      poll: "Načítať jednu stranu",
      pollDescription:
        "Vráti jednu stranu a ďalší kurzor, potom sa príkaz ukončí.",
      events: "Udalosti",
      cursor: "Kurzor",
      nextCursor: "Ďalší kurzor",
      more: "K dispozícii sú ďalšie udalosti",
      turnId: "ID kola",
      at: "Čas",
      type: "Udalosť",
      text: "Správa alebo činnosť nástroja",
      invalidFilter: "Vyber jedného agenta alebo všetkých.",
      readFailed: "Denník programovacích agentov sa nepodarilo načítať.",
    },
    accounts: {
      title: "Účty Claude",
      description:
        "Zobrazí účty Claude pre agentov, ich kvóty a účet, ktorý použije ďalší beh.",
      intro:
        "Každý beh použije účet, ktorý treba míňať najrýchlejšie, aby do týždenného resetu dosiahol 100 %. Prebiehajúca konverzácia zostáva na svojom účte, kým je jej vyrovnávacia pamäť aktívna.",
      refresh: "Zmerať znova",
      refreshDescription:
        "Skontroluje účty, ktorých posledné meranie má aspoň hodinu. Stojí jednu krátku odpoveď na účet.",
      account: "Účet",
      email: "E-mail",
      main: "Hlavný účet",
      numbered: "Účet {{number}}",
      add: "Pridať účet",
      back: "Späť",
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
        codeDescription:
          "Kód z prehliadača. Platí raz a len pre posledný odkaz.",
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
        "Antigravity zmeria hneď. Claude Code a Codex skontroluje, len ak od ich posledného merania uplynula aspoň hodina.",
      weekly: "Týždeň",
      fiveHour: "Päť hodín",
      capturedAt: "Čas záznamu",
      snapshotAgeHours: "Vek merania v hodinách",
      stale: "Neaktuálne meranie",
      probeError: "Posledná kontrola kvóty zlyhala",
      probeErrorSummary: "Kontrola kvóty zlyhala: {{error}}",
      recommend: "Odporúčaný poskytovateľ",
      unavailable: "Nedostupné",
      windowSummary:
        "{{title}} · vyčerpané {{used}} % · cieľ {{target}} · obnovenie {{reset}}",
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
    tags: {
      tasks: "Úlohy",
    },
    run: {
      post: {
        standaloneNotice:
          "Agent bežal samostatne. Aplikácia pri tomto spustení neuložila konverzáciu ani nezaznamenala využitie.",
        title: "Spustiť programátorského agenta",
        titleShort: "Programátorský agent",
        dynamicTitle: "Programátorský agent: {{prompt}}",
        description:
          "Spusti Claude Code, OpenCode, Codex alebo Antigravity. Použi rovnaký názov na pokračovanie v Claude Code, Codexe alebo Antigravity. interactiveMode=true otvorí terminál.",
        fields: {
          name: {
            label: "Názov agenta",
            description:
              "Voliteľný trvalý názov agenta (1 až 40 písmen, číslic, pomlčiek alebo podčiarkovníkov). Rovnaký názov nadviaže na konverzáciu.",
          },
          prompt: {
            label: "Zadanie",
            description:
              "Úloha alebo otázka pre programátorského agenta. Uveď cesty k súborom, kontext a očakávané overenie.",
          },
          promptFile: {
            label: "Súbor so zadaním",
            description:
              "Cesta k súboru so zadaním vzhľadom na aktuálny pracovný priečinok. Alternatíva k priamemu textu.",
          },
          provider: {
            label: "Poskytovateľ",
            description:
              "Príkazový nástroj agenta: claude-code, open-code, codex alebo antigravity. Predvolene codex pre nových pomenovaných agentov a claude-code bez názvu.",
            options: {
              claudeCode: "Claude Code",
              openCode: "OpenCode",
              codex: "Codex",
              antigravity: "Antigravity CLI",
            },
          },
          model: {
            label: "Model",
            description:
              "ID modelu poskytovateľa. Prázdne pole použije predvolený model (Antigravity používa Gemini 4 Neon High, Codex používa gpt-6.2-sol).",
          },
          effort: {
            label: "Úroveň uvažovania",
            description:
              "Úroveň uvažovania pre Codex alebo Antigravity (napr. low, medium, high).",
          },
          sandbox: {
            label: "Izolácia Codex",
            description:
              "Izolácia súborového systému pre Codex (read-only, workspace-write alebo danger-full-access).",
          },
          cwd: {
            label: "Pracovný priečinok",
            description:
              "Priečinok, v ktorom agent pracuje. Predvolene aktuálny pracovný priečinok.",
          },
          fresh: {
            label: "Začať odznova",
            description:
              "Začne novú konverzáciu namiesto pokračovania v uloženej relácii pod týmto názvom.",
          },
          taskTitle: {
            label: "Názov úlohy",
            description:
              "Krátky názov na archiváciu úlohy. Ak ho nezadáš, vytvorí sa zo zadania.",
          },
          interactiveMode: {
            label: "Interaktívny režim",
            description:
              "false (PREDVOLENÉ): pracuje bez otvorenia terminálu a vráti výstup. true: otvorí živý terminál a po skončení odošle výsledok.",
          },
          output: {
            label: "Výstup",
            description:
              "Výsledná odpoveď alebo súhrnný stdout agenta. Pri presune na pozadie zostane prázdne.",
          },
          durationMs: {
            label: "Trvanie (ms)",
            description: "Celkový čas behu procesu.",
          },
          threadId: {
            label: "ID konverzácie",
            description:
              "Uložené ID vlákna alebo relácie na pokračovanie v práci pomenovaného agenta.",
          },
          status: {
            label: "Stav",
            description: "Výsledok ťahu trvalého agenta.",
          },
          taskId: {
            label: "ID úlohy",
            description:
              "V interaktívnom režime slúži ID na sledovanie úlohy. Výsledok príde automaticky.",
          },
          hint: {
            label: "Pomôcka",
            description: "Informácia pre AI o tom, ako dostane výsledok.",
          },
        },
        errors: {
          validation: {
            title: "Neplatné údaje",
            description: "Skontroluj názov agenta, zadanie a možnosti.",
          },
          unauthorized: {
            title: "Vyžaduje sa prihlásenie",
            description:
              "Prihlás sa účtom správcu alebo cez CLI vybraného poskytovateľa.",
          },
          internal: {
            title: "Spustenie zlyhalo",
            description:
              "Proces programátorského agenta sa nespustil alebo neočakávane skončil.",
          },
          binaryMissing: {
            title:
              "Na tejto inštancii chýba {{bin}}. Nainštaluj ho alebo vyber iného poskytovateľa.",
            description:
              "Spustiteľný súbor agenta sa nenašiel v PATH tohto servera.",
          },
          internalExitCode: {
            title: "Spustenie zlyhalo (kód {{exitCode}})",
            description:
              "Proces programátorského agenta skončil s nenulovým kódom.",
          },
          forbidden: {
            title: "Prístup zamietnutý",
            description:
              "Nedostatočné oprávnenia. Skontroluj práva poskytovateľa.",
          },
          notFound: {
            title: "Nenašlo sa",
            description:
              "Agent, súbor so zadaním alebo pracovný priečinok sa nenašiel.",
          },
          vibeCoderRedirect: {
            title: "Použi ai-run so zručnosťou vibe-coder",
            description:
              "Ako programátorský agent je nastavený vibe-coder. Spusti ho nástrojom ai-run so zručnosťou vibe-coder.",
          },
          network: {
            title: "Chyba siete",
            description:
              "Poskytovateľ alebo programátorský agent je momentálne nedostupný.",
          },
          unknown: {
            title: "Neznáma chyba",
            description: "Počas vykonávania nastala neočakávaná chyba.",
          },
          unsaved: {
            title: "Neuložené zmeny",
            description: "Neuložené zmeny sú v konflikte s touto operáciou.",
          },
          conflict: {
            title: "Konflikt",
            description:
              "Pod týmto názvom už beží iná relácia alebo uložená konverzácia patrí inému poskytovateľovi.",
          },
          detail: "Operácia agenta zlyhala: {{detail}}",
        },
        backButton: {
          label: "Späť",
        },
        submitButton: {
          label: "Spustiť",
          loadingText: "Prebieha...",
        },
        success: {
          title: "Agent dokončil úlohu",
          description:
            "Programátorský agent skončil. Ak je výstup prázdny, výsledok príde priamo do vlákna.",
        },
        widget: {
          runningBatch: "Prebieha spracovanie...",
          runningInteractive: "Otvára sa interaktívny terminál...",
          escalated:
            "Úloha beží na pozadí. Po dokončení príde výsledok do vlákna.",
          taskIdLabel: "ID úlohy",
          outputLabel: "Výstup",
          interactiveSessionLaunched:
            "Interaktívna relácia je otvorená v termináli.",
          copyOutput: "Kopírovať",
          copied: "Skopírované",
          interactive: "Interaktívny režim",
          emptyPromptHint: "Zadaj úlohu pre programátorského agenta.",
          agentNamePlaceholder: "Názov agenta (voliteľné)",
        },
      },
    },
    say: {
      post: {
        title: "Usmerniť programátorského agenta",
        titleShort: "Usmerniť agenta",
        description:
          "Pošlite pokyny bežiacemu agentovi. Codex a Antigravity ich dostanú ešte počas behu. Ak ich práve žiadny beh nemôže prijať, a pri Claude Code vždy, počkajú na ďalšie spustenie s týmto menom.",
        success: {
          title: "Správa doručená",
          description: "Správa bola doručená bežiacemu agentovi.",
        },
        fields: {
          message: {
            label: "Správa",
            description: "Pokyn na vloženie do prebiehajúceho ťahu.",
          },
          messageFile: {
            label: "Súbor so správou",
            description:
              "Cesta k súboru so správou vzhľadom na aktuálny pracovný priečinok.",
          },
          queued: { label: "Čaká na ďalšie kolo" },
          delivered: {
            label: "Doručené",
          },
        },
      },
    },
    interrupt: {
      post: {
        title: "Prerušiť programátorského agenta",
        titleShort: "Prerušiť agenta",
        description:
          "Preruš prebiehajúce kolo v Codexe, Antigravity alebo Claude Code. Rozhovor obnovíš pod rovnakým názvom.",
        success: {
          title: "Prerušenie vyžiadané",
          description: "Požiadavka na prerušenie bola spracovaná.",
        },
        fields: {
          interrupted: {
            label: "Prerušenie odoslané",
          },
          noInterrupt: {
            label: "Žiadny aktívny ťah",
          },
        },
      },
    },
    list: {
      post: {
        title: "Zobraziť programátorských agentov",
        titleShort: "Zoznam agentov",
        description:
          "Zobraz aktívnych a uložených agentov. Príkaz --name=<name> --lines=0 vráti poslednú záverečnú odpoveď bez denníka.",
        success: {
          title: "Zoznam agentov je pripravený",
          description: "Načítaní aktívni aj uložení agenti.",
        },
        fields: {
          summary: "{{name}} · {{provider}} · {{status}}",
          agents: {
            label: "Agenti",
          },
          noAgents: {
            label: "Zatiaľ žiadni trvalí agenti.",
          },
          lines: {
            label: "Riadky záznamu",
            description:
              "Zadaj 0 spolu s názvom agenta a dostaneš poslednú záverečnú odpoveď bez denníka.",
          },
          tail: {
            label: "Posledné riadky záznamu",
          },
          emptyTail: {
            label: "Záznam je prázdny.",
          },
          lastMessage: {
            label: "Posledná odpoveď",
          },
          lastError: {
            label: "Posledná chyba",
          },
          startedAt: {
            label: "Začiatok",
          },
          finishedAt: {
            label: "Koniec",
          },
        },
      },
    },
  },
};
