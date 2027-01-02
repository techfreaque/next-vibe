import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Systém",
  tags: {
    cron: "Cron",
    scheduling: "Plánovanie",
  },
  get: {
    title: "Načítať naplánovanú úlohu",
    titleShort: "Naplánovaná úloha",
    description: "Načítať naplánovanú úlohu podľa ID",
    container: {
      title: "Podrobnosti naplánovanej úlohy",
      description: "Zobraziť podrobnosti vybranej naplánovanej úlohy",
    },
    fields: {
      id: {
        label: "ID úlohy",
        description: "Jedinečný identifikátor úlohy",
      },
    },
    response: {
      task: {
        title: "Úloha",
        id: "ID úlohy",
        shortId: "Krátke ID",
        routeId: "ID trasy",
        displayName: "Zobrazovaný názov",
        taskDescription: "Opis",
        version: "Verzia",
        category: "Kategória",
        schedule: "Plán",
        timezone: "Časové pásmo",
        enabled: "Zapnuté",
        hidden: "Skryté",
        priority: "Priorita",
        timeout: "Časový limit (ms)",
        retries: "Počet opakovaní",
        retryDelay: "Odstup medzi pokusmi (ms)",
        taskInput: "Vstup úlohy",
        runOnce: "Spustiť raz",
        outputMode: "Režim výstupu",
        notificationTargets: "Príjemcovia oznámení",
        lastExecutedAt: "Čas posledného spustenia",
        lastExecutionStatus: "Stav posledného spustenia",
        lastExecutionError: "Chyba pri poslednom spustení",
        lastExecutionDuration: "Trvanie posledného spustenia (ms)",
        nextExecutionAt: "Čas ďalšieho spustenia",
        executionCount: "Počet spustení",
        successCount: "Počet úspešných spustení",
        errorCount: "Počet chýb",
        averageExecutionTime: "Priemerné trvanie (ms)",
        consecutiveFailures: "Po sebe nasledujúce zlyhania",
        targetInstance: "Cieľová inštancia",
        tags: "Značky",
        owner: "Vlastník",
        createdAt: "Čas vytvorenia",
        updatedAt: "Čas poslednej aktualizácie",
      },
    },
    errors: {
      validation: {
        title: "Chyba overenia",
        description: "Zadané ID úlohy je neplatné.",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Na zobrazenie tejto úlohy nemáte oprávnenie.",
      },
      notFound: {
        title: "Úloha sa nenašla",
        description: "Požadovaná úloha sa nenašla.",
      },
      internal: {
        title: "Interná chyba servera",
        description: "Úlohu sa nepodarilo načítať.",
      },
      forbidden: {
        title: "Prístup zakázaný",
        description: "Nemáte povolenie na prístup k tejto úlohe",
      },
      network: {
        title: "Chyba siete",
        description: "Nastala chyba siete",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neznáma chyba",
      },
      unsaved: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
      conflict: {
        title: "Konflikt",
        description: "Nastal konflikt",
      },
    },
    success: {
      retrieved: {
        title: "Úloha sa načítala",
        description: "Úloha sa načítala.",
      },
    },
  },
  put: {
    title: "Aktualizovať naplánovanú úlohu",
    titleShort: "Aktualizovať úlohu",
    description: "Aktualizovať existujúcu naplánovanú úlohu",
    container: {
      title: "Aktualizovať naplánovanú úlohu",
      description: "Upraviť nastavenia úlohy",
    },
    fields: {
      id: {
        label: "ID úlohy",
        description: "Jedinečný identifikátor úlohy",
      },
      displayName: {
        label: "Zobrazovaný názov",
        description: "Názov úlohy, ktorý sa zobrazí používateľom",
        placeholder: "Zadajte zobrazovaný názov",
      },
      outputMode: {
        label: "Režim výstupu",
        description: "Kedy odoslať oznámenia po dokončení úlohy",
        placeholder: "Vyberte výstupný režim",
      },
      description: {
        label: "Opis",
        description: "Opis úlohy",
        placeholder: "Zadajte opis úlohy",
      },
      schedule: {
        label: "Plán",
        description:
          'Kedy sa spustí: riadok cron v UTC alebo anglické slová: "every 2 weeks on sunday at 02:17", "every 3 months on last monday at 09:00 until 2027-12-31", "every 2 hours on monday-friday between 08:00 and 18:00". Časové pásmo pridáš cez "in Europe/Vienna"',
        placeholder: "*/5 * * * *",
      },
      enabled: {
        label: "Zapnuté",
        description: "Či je úloha povolená",
      },
      priority: {
        label: "Priorita",
        description: "Úroveň priority úlohy",
        placeholder: "Vybrať prioritu",
      },
      category: {
        label: "Kategória",
        description: "Kategória úlohy",
        placeholder: "Vybrať kategóriu",
      },
      timeout: {
        label: "Časový limit (ms)",
        description:
          "Maximálny čas vykonávania v milisekundách. Napríklad 300000 znamená 5 minút.",
        placeholder: "300000",
      },
      retries: {
        label: "Počet opakovaní",
        description: "Počet ďalších pokusov po zlyhaní",
        placeholder: "3",
      },
      retryAttempts: {
        label: "Počet opakovaných pokusov",
        description: "Počet ďalších pokusov po zlyhaní",
      },
      retryDelay: {
        label: "Odstup medzi pokusmi (ms)",
        description:
          "Odstup medzi pokusmi v milisekundách. Napríklad 5000 znamená 5 sekúnd.",
        placeholder: "5000",
      },
      taskInput: {
        label: "Vstup úlohy",
        description: "Vstupné údaje JSON pre úlohu",
        invalidJson:
          "Neplatný JSON. Skontrolujte úvodzovky, čiarky a zátvorky.",
        notObject:
          'Vstupom úlohy musí byť objekt JSON, napríklad { "key": "value" }.',
      },
      hidden: {
        label: "Skryté",
        description:
          "Skryť úlohu v systémových pokynoch pre AI aj v predvolených zoznamoch úloh",
      },
      runOnce: {
        label: "Spustiť raz",
        description: "Úloha sa spustí iba raz a potom sa vypne.",
      },
      targetInstance: {
        label: "Cieľová inštancia",
        description:
          "ID inštancie, na ktorej má úloha bežať. Ak pole necháte prázdne, spustí sa len na hostiteľskej inštancii.",
        placeholder: "napr. hermes, thea-prod",
      },
      lastExecutionStatus: {
        label: "Stav spustenia",
        description:
          "Prepíše stav posledného spustenia. Použite, ak úloha zostala v stave running.",
        placeholder: "Vybrať stav",
      },
    },
    response: {
      task: {
        title: "Aktualizovaná úloha",
        id: "ID úlohy",
        shortId: "Krátke ID",
        routeId: "ID trasy",
        displayName: "Zobrazovaný názov",
        taskDescription: "Opis",
        version: "Verzia",
        category: "Kategória",
        schedule: "Plán",
        timezone: "Časové pásmo",
        enabled: "Zapnuté",
        hidden: "Skryté",
        priority: "Priorita",
        timeout: "Časový limit (ms)",
        retries: "Počet opakovaní",
        retryDelay: "Odstup medzi pokusmi (ms)",
        taskInput: "Vstup úlohy",
        runOnce: "Spustiť raz",
        outputMode: "Režim výstupu",
        notificationTargets: "Príjemcovia oznámení",
        lastExecutedAt: "Čas posledného spustenia",
        lastExecutionStatus: "Stav posledného spustenia",
        lastExecutionError: "Chyba pri poslednom spustení",
        lastExecutionDuration: "Trvanie posledného spustenia (ms)",
        nextExecutionAt: "Čas ďalšieho spustenia",
        executionCount: "Počet spustení",
        successCount: "Počet úspešných spustení",
        errorCount: "Počet chýb",
        averageExecutionTime: "Priemerné trvanie (ms)",
        consecutiveFailures: "Po sebe nasledujúce zlyhania",
        targetInstance: "Cieľová inštancia",
        tags: "Značky",
        owner: "Vlastník",
        createdAt: "Čas vytvorenia",
        updatedAt: "Čas poslednej aktualizácie",
      },
      success: {
        title: "Úspech",
      },
    },
    errors: {
      validation: {
        title: "Chyba overenia",
        description: "Poskytnuté údaje sú neplatné",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Na úpravu tejto úlohy nemáte oprávnenie.",
      },
      notFound: {
        title: "Úloha sa nenašla",
        description: "Úloha na aktualizáciu sa nenašla.",
      },
      internal: {
        title: "Interná chyba servera",
        description: "Nastala chyba pri aktualizácii úlohy",
      },
      forbidden: {
        title: "Prístup zakázaný",
        description: "Nemáte povolenie aktualizovať túto úlohu",
      },
      network: {
        title: "Chyba siete",
        description: "Nastala chyba siete",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neznáma chyba",
      },
      unsaved: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
      conflict: {
        title: "Konflikt",
        description: "Pri aktualizácii úlohy nastal konflikt.",
      },
    },
    submitButton: {
      label: "Uložiť úlohu",
      loadingText: "Ukladá sa…",
    },
    success: {
      updated: {
        title: "Úloha sa aktualizovala",
        description: "Úloha sa aktualizovala.",
      },
    },
  },
  delete: {
    title: "Odstrániť naplánovanú úlohu",
    titleShort: "Odstrániť úlohu",
    description: "Odstrániť naplánovanú úlohu",
    container: {
      title: "Odstrániť naplánovanú úlohu",
      description: "Odstrániť úlohu zo systému",
    },
    fields: {
      id: {
        label: "Kľúč úlohy",
        description: "Jedinečné ID úlohy na odstránenie",
      },
    },
    response: {
      success: {
        title: "Úspech",
      },
      message: {
        title: "Správa",
      },
    },
    errors: {
      validation: {
        title: "Chyba overenia",
        description: "Zadané ID úlohy je neplatné.",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Nie ste oprávnení túto úlohu odstrániť",
      },
      notFound: {
        title: "Úloha sa nenašla",
        description: "Úloha na odstránenie sa nenašla.",
      },
      internal: {
        title: "Interná chyba servera",
        description: "Pri odstraňovaní úlohy nastala chyba.",
      },
      forbidden: {
        title: "Prístup zakázaný",
        description: "Na odstránenie tejto úlohy nemáte oprávnenie.",
      },
      network: {
        title: "Chyba siete",
        description: "Nastala chyba siete",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neznáma chyba",
      },
      unsaved: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
      conflict: {
        title: "Konflikt",
        description: "Konflikt údajov bráni odstráneniu úlohy.",
      },
    },
    success: {
      deleted: {
        title: "Úloha bola odstránená",
        description: "Úloha bola odstránená.",
      },
    },
  },
  priority: {
    critical: "Kritická",
    high: "Vysoká",
    medium: "Stredná",
    low: "Nízka",
    background: "Cron",
  },
  status: {
    pending: "Čaká",
    running: "Prebieha",
    completed: "Dokončené",
    failed: "Zlyhalo",
    timeout: "Časový limit",
    cancelled: "Zrušené",
    skipped: "Preskočené",
    blocked: "Blokované",
    scheduled: "Plánované",
    stopped: "Zastavené",
    error: "Chyba",
  },
  taskCategory: {
    development: "Vývoj",
    build: "Zostavenie",
    watch: "Sledovanie zmien",
    generator: "Generátor",
    test: "Test",
    maintenance: "Údržba",
    database: "Databáza",
    system: "Systém",
    monitoring: "Monitorovanie",
    leadManagement: "Správa potenciálnych zákazníkov",
  },
  enabledFilter: {
    all: "Všetky",
    enabled: "Zapnuté",
    disabled: "Vypnuté",
  },
  hiddenFilter: {
    visible: "Viditeľné",
    hidden: "Skryté",
    all: "Všetky",
  },
  outputMode: {
    storeOnly: "Iba uložiť",
    notifyOnFailure: "Upozorniť na zlyhanie",
    notifyAlways: "Upozorniť vždy",
  },
  widget: {
    notFound: "Úloha sa nenašla.",
    never: "Nikdy",
    history: "História",
    edit: "Upraviť",
    delete: "Odstrániť",
    enabled: "Zapnuté",
    disabled: "Vypnuté",
    identity: "Identita",
    id: "ID úlohy",
    routeId: "ID trasy",
    displayName: "Zobrazovaný názov",
    version: "Verzia",
    category: "Kategória",
    priority: "Priorita",
    annualSchedule: "Každý rok {{date}} o {{time}}",
    schedule: "Plán",
    timezone: "Časové pásmo",
    createdAt: "Vytvorené",
    updatedAt: "Aktualizované",
    owner: "Vlastník",
    ownerSystem: "Systém",
    ownerUser: "Používateľ",
    outputMode: "Režim výstupu",
    outputModes: {
      storeOnly: "Iba uložiť",
      notifyOnFailure: "Upozorniť na zlyhanie",
      notifyAlways: "Upozorniť vždy",
    },
    stats: {
      totalExecutions: "Spustenia spolu",
      successful: "Úspešné",
      errors: "Chyby",
      successRate: "Miera úspešnosti",
    },
    timingSection: "Načasovanie",
    timing: {
      avgDuration: "Priemerné trvanie",
      lastDuration: "Trvanie posledného spustenia",
      lastRun: "Posledné spustenie",
      nextRun: "Ďalšie spustenie",
      timeout: "Časový limit",
      retries: "Počet opakovaní",
      retryDelay: "Odstup medzi pokusmi",
    },
    lastExecutionError: "Posledná chyba",
    schedulePaused: "Plán je pozastavený",
    runManually: "Spustiť ručne",
    run: "Spustiť teraz",
    runSuccess: "Úloha sa úspešne vykonala.",
    running: "Prebieha…",
    refreshing: "Obnovuje sa úloha…",
    refreshSucceeded: "Úloha bola obnovená.",
    refreshFailed: "Úlohu sa nepodarilo obnoviť. Skúste znova.",
    refresh: "Obnoviť",
    taskInput: {
      title: "Vstup úlohy",
      loading: "Načítava sa definícia koncového bodu…",
      notFound: "Pre túto úlohu sa nenašla definícia koncového bodu.",
      empty: "Nie sú nastavené žiadne vstupné parametre.",
      editTitle: "Vstupné parametre úlohy",
      editDescription: "Nastavte vstupné parametre koncového bodu tejto úlohy.",
    },
  },
};
