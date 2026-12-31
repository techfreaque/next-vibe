import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { appMenuWords, menuLabel } from "next-vibe/help-tool/menu-label";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { USER_ME_ALIAS } from "@/user/private/me/constants";

export const category: CategoryDefinition = {
  toolCopy: {
    "task-health": {
      en: {
        title: "Task health",
        description:
          "Check running tasks, recent failures, and open incidents.",
      },
      de: {
        title: "Aufgabenzustand",
        description:
          "Prüfe laufende Aufgaben, aktuelle Fehler und offene Störungen.",
      },
      pl: {
        title: "Stan zadań",
        description:
          "Sprawdź trwające zadania, ostatnie błędy i otwarte zgłoszenia.",
      },
      es: {
        title: "Estado de las tareas",
        description:
          "Revisa las tareas activas, los fallos recientes y las incidencias abiertas.",
      },
      fr: {
        title: "État des tâches",
        description:
          "Vérifiez les tâches en cours, les échecs récents et les incidents ouverts.",
      },
      it: {
        title: "Stato delle attività",
        description:
          "Controlla le attività in corso, gli errori recenti e gli incidenti aperti.",
      },
      sk: {
        title: "Stav úloh",
        description:
          "Skontrolujte spustené úlohy, posledné zlyhania a otvorené incidenty.",
      },
      hi: {
        title: "टास्क की स्थिति",
        description: "चल रहे टास्क, हाल की विफलताएँ और खुले मामले देखें।",
      },
      pt: {
        title: "Status das tarefas",
        description:
          "Confira as tarefas em execução, as falhas recentes e os incidentes em aberto.",
      },
      id: {
        title: "Status tugas",
        description:
          "Periksa tugas yang berjalan, kegagalan terbaru, dan insiden yang masih terbuka.",
      },
    },
    "task-health-series": {
      en: {
        title: "Task health trend",
        description:
          "Chart background task runs, duration, credit spend and watchdog incidents.",
      },
      de: {
        title: "Aufgabentrends",
        description:
          "Zeigt Ausführungen, Laufzeiten, Guthabenverbrauch und Störungen bei Hintergrundaufgaben.",
      },
      pl: {
        title: "Trendy zadań w tle",
        description:
          "Porównaj uruchomienia, czas trwania, zużycie środków i zgłoszone incydenty.",
      },
      es: {
        title: "Tendencias de tareas en segundo plano",
        description:
          "Consulta las ejecuciones, su duración, el gasto de créditos y las incidencias.",
      },
      fr: {
        title: "Tendances des tâches de fond",
        description:
          "Visualisez les exécutions, leur durée, les crédits consommés et les incidents.",
      },
      it: {
        title: "Andamento delle attività in background",
        description:
          "Visualizza esecuzioni, durata, consumo di crediti e incidenti.",
      },
      sk: {
        title: "Trendy úloh na pozadí",
        description:
          "Zobrazte priebeh spustení, trvanie, spotrebu kreditov a incidenty.",
      },
      hi: {
        title: "बैकग्राउंड टास्क के रुझान",
        description: "टास्क रन, अवधि, क्रेडिट खर्च और निगरानी में दर्ज घटनाएँ देखें।",
      },
      pt: {
        title: "Tendências das tarefas em segundo plano",
        description:
          "Veja as execuções, a duração, os créditos consumidos e os incidentes.",
      },
      id: {
        title: "Tren tugas latar belakang",
        description:
          "Lihat jumlah eksekusi, durasi, pemakaian kredit, dan insiden yang tercatat.",
      },
    },
    "error-logs-series": {
      en: {
        title: "Error trend",
        description:
          "Plot daily error counts and track unresolved errors over time.",
      },
      de: {
        title: "Fehlerverlauf",
        description:
          "Tägliche Fehlerzahlen und die Entwicklung offener Fehler ansehen.",
      },
      pl: {
        title: "Trend błędów",
        description:
          "Wyświetl wykres dziennej liczby błędów i nierozwiązane zgłoszenia.",
      },
      es: {
        title: "Evolución de errores",
        description:
          "Consulta el recuento diario y la evolución de los errores sin resolver.",
      },
      fr: {
        title: "Évolution des erreurs",
        description:
          "Suivez le nombre d’erreurs par jour et l’évolution des erreurs ouvertes.",
      },
      it: {
        title: "Andamento degli errori",
        description:
          "Visualizza il conteggio giornaliero e l’andamento degli errori irrisolti.",
      },
      sk: {
        title: "Vývoj chýb",
        description: "Zobrazte denný počet chýb a sledujte nevyriešené chyby.",
      },
      hi: {
        title: "त्रुटियों का रुझान",
        description: "हर दिन की त्रुटियों और अनसुलझी त्रुटियों की संख्या देखें।",
      },
      pt: {
        title: "Evolução dos erros",
        description:
          "Veja quantos erros ocorreram por dia e acompanhe os que seguem em aberto.",
      },
      id: {
        title: "Tren galat",
        description:
          "Lihat jumlah galat harian dan pantau galat yang belum ditangani.",
      },
    },
  },
  searchTerms: {
    "error-logs": {
      en: ["error logs", "application errors", "exceptions", "error monitor"],
      de: [
        "fehlerprotokolle",
        "fehlerlogs",
        "fehlerlog",
        "fehlerprotokoll",
        "systemfehler",
      ],
      pl: ["dzienniki błędów", "logi błędów", "błędy aplikacji"],
      es: [
        "registros de errores",
        "errores de la aplicación",
        "logs de errores",
      ],
      fr: ["journaux d’erreurs", "logs d’erreurs", "erreurs de l’application"],
      it: [
        "registri degli errori",
        "log degli errori",
        "errori dell’applicazione",
      ],
      sk: ["protokoly chýb", "záznamy chýb", "chyby aplikácie"],
      hi: ["गड़बड़ी के लॉग", "त्रुटि लॉग", "ऐप की त्रुटियाँ"],
      pt: ["logs de erros", "registos de erros", "erros da aplicação"],
      id: ["log galat", "log kesalahan", "catatan kesalahan aplikasi"],
    },
  },
  key: "serviceHealth",
  job: "operations",
  space: "errors",
  label: menuLabel({
    en: "System health",
    de: "Systemzustand",
    pl: "Stan systemu",
    fr: "État du système",
    it: "Stato del sistema",
    es: "Estado del sistema",
    sk: "Stav systému",
    hi: "सिस्टम हेल्थ",
    pt: "Saúde do sistema",
    id: "Kesehatan sistem",
  }),
  description: {
    "en-US":
      "Review unresolved errors, failing scheduled tasks and connected instance health.",
    "de-DE":
      "Prüfen Sie offene Fehler, fehlgeschlagene Aufgaben und verbundene Instanzen.",
    "pl-PL":
      "Sprawdź otwarte błędy, nieudane zadania i stan połączonych instancji.",
    "fr-FR":
      "Consultez les erreurs ouvertes, les tâches en échec et l’état des instances connectées.",
    "it-IT":
      "Controlla gli errori aperti, le attività non riuscite e le istanze connesse.",
    "es-ES":
      "Consulta los errores abiertos, las tareas fallidas y el estado de las instancias conectadas.",
    "sk-SK":
      "Skontrolujte otvorené chyby, neúspešné naplánované úlohy a stav pripojených inštancií.",
    "hi-IN": "अनसुलझे एरर, फ़ेल होते शेड्यूल टास्क और कनेक्टेड इंस्टेंस की हेल्थ देखें।",
    "pt-BR":
      "Veja os erros pendentes, as falhas em tarefas agendadas e o estado das instâncias conectadas.",
    "id-ID":
      "Periksa galat yang belum terselesaikan, kegagalan tugas terjadwal, dan kondisi instans yang terhubung.",
    "en-GLOBAL":
      "Review unresolved errors, failing scheduled tasks and connected instance health.",
  },
  group: "system",
  icon: "activity",
  order: 1,
  appHome: ["operations-summary"],
  launcher: { group: "system", order: 2 },
  adminPathPrefixes: [
    "vibe/logger/error-monitor",
    "vibe/tasks/watchdog",
    "vibe/platforms/web/health",
    "vibe/server/guard",
  ],
  landing: {
    summary: { alias: "operations-summary", scope: "platform" },
    destinations: [
      "error-logs",
      "task-health",
      "health",
      "remote-connections",
      "task-budget-caps",
    ],
    destinationDescriptions: {
      "error-logs": {
        "en-US": "Unresolved errors with counts, trend and affected users.",
        "en-GLOBAL": "Unresolved errors with counts, trend and affected users.",
        "de-DE": "Offene Fehler mit Anzahl, Verlauf und betroffenen Nutzern.",
        "pl-PL":
          "Nierozwiązane błędy z liczbą, trendem i dotkniętymi użytkownikami.",
        "fr-FR":
          "Erreurs non résolues avec volume, tendance et utilisateurs touchés.",
        "it-IT": "Errori aperti con conteggi, andamento e utenti coinvolti.",
        "es-ES":
          "Errores sin resolver con recuento, tendencia y usuarios afectados.",
        "sk-SK":
          "Nevyriešené chyby s počtom, trendom a dotknutými používateľmi.",
        "hi-IN": "अनसुलझे एरर, गिनती, ट्रेंड और प्रभावित यूज़र के साथ।",
        "pt-BR":
          "Erros pendentes, número de ocorrências, evolução e usuários afetados.",
        "id-ID":
          "Galat yang belum terselesaikan, jumlah kejadian, tren, dan pengguna yang terdampak.",
      },
      "task-health": {
        "en-US": "Running tasks, recent failures and open incidents.",
        "en-GLOBAL": "Running tasks, recent failures and open incidents.",
        "de-DE": "Laufende Aufgaben, letzte Fehlschläge und offene Vorfälle.",
        "pl-PL": "Trwające zadania, ostatnie awarie i otwarte incydenty.",
        "fr-FR": "Tâches en cours, échecs récents et incidents ouverts.",
        "it-IT": "Attività in corso, errori recenti e incidenti aperti.",
        "es-ES": "Tareas en curso, fallos recientes e incidentes abiertos.",
        "sk-SK": "Bežiace úlohy, posledné zlyhania a otvorené incidenty.",
        "hi-IN": "चल रहे टास्क, हाल के फ़ेलियर और खुली घटनाएँ।",
        "pt-BR":
          "Tarefas em andamento, falhas recentes e incidentes em aberto.",
        "id-ID":
          "Tugas yang sedang berjalan, kegagalan terbaru, dan insiden yang masih terbuka.",
      },
      health: {
        "en-US": "Server status and diagnostics right now.",
        "en-GLOBAL": "Server status and diagnostics right now.",
        "de-DE": "Aktueller Serverstatus und Diagnose.",
        "pl-PL": "Bieżący stan serwera i diagnostyka.",
        "fr-FR": "État du serveur et diagnostic en temps réel.",
        "it-IT": "Stato del server e diagnostica in tempo reale.",
        "es-ES": "Estado del servidor y diagnóstico en tiempo real.",
        "sk-SK": "Aktuálny stav servera a diagnostika.",
        "hi-IN": "अभी का सर्वर स्टेटस और डायग्नॉस्टिक्स।",
        "pt-BR": "Status e diagnóstico do servidor neste momento.",
        "id-ID": "Status dan hasil diagnostik server saat ini.",
      },
      "remote-connections": {
        "en-US": "Linked instances and the health of each connection.",
        "en-GLOBAL": "Linked instances and the health of each connection.",
        "de-DE": "Verbundene Instanzen und der Zustand jeder Verbindung.",
        "pl-PL": "Połączone instancje i stan każdego połączenia.",
        "fr-FR": "Instances liées et état de chaque connexion.",
        "it-IT": "Istanze collegate e stato di ogni connessione.",
        "es-ES": "Instancias vinculadas y el estado de cada conexión.",
        "sk-SK": "Prepojené inštancie a stav každého pripojenia.",
        "hi-IN": "जुड़े इंस्टेंस और हर कनेक्शन की हेल्थ।",
        "pt-BR": "Instâncias vinculadas e status de cada conexão.",
        "id-ID": "Daftar instans yang terhubung beserta kondisi koneksinya.",
      },
      "task-budget-caps": {
        "en-US": "Credit limits that stop runaway background tasks.",
        "en-GLOBAL": "Credit limits that stop runaway background tasks.",
        "de-DE": "Credit-Limits, die ausufernde Hintergrundaufgaben stoppen.",
        "pl-PL": "Limity kredytów zatrzymujące niekontrolowane zadania w tle.",
        "fr-FR":
          "Plafonds de crédits qui arrêtent les tâches de fond incontrôlées.",
        "it-IT":
          "Limiti di crediti che fermano le attività in background fuori controllo.",
        "es-ES":
          "Límites de créditos que detienen tareas en segundo plano descontroladas.",
        "sk-SK":
          "Limity kreditov, ktoré zastavia nekontrolované úlohy na pozadí.",
        "hi-IN": "क्रेडिट लिमिट जो बेकाबू बैकग्राउंड टास्क रोकती हैं।",
        "pt-BR":
          "Limites de créditos para interromper tarefas em segundo plano que gastam demais.",
        "id-ID":
          "Batas kredit untuk menghentikan tugas latar belakang yang menghabiskan terlalu banyak kredit.",
      },
    },
  },
  defaultEntry: {
    [UserPermissionRole.ADMIN]: "task-health",
    [UserPermissionRole.CUSTOMER]: USER_ME_ALIAS,
    [UserPermissionRole.PUBLIC]: USER_ME_ALIAS,
  },
  subcategories: {
    appMenuOverview: {
      icon: "home",
      order: 0,
      label: appMenuWords.overview,
      items: ["operations-summary"],
    },
    appMenuHealth: {
      icon: "activity",
      order: 1,
      label: menuLabel({
        en: "Health",
        de: "Zustand",
        pl: "Stan",
        fr: "État",
        it: "Stato",
        es: "Estado",
        sk: "Stav",
        hi: "हेल्थ",
        pt: "Saúde",
        id: "Kesehatan",
      }),
      items: ["error-logs", "task-health", "health", "task-budget-caps"],
    },
    appMenuJobs: {
      icon: "calendar",
      order: 2,
      label: menuLabel({
        en: "Scheduled jobs",
        de: "Geplante Jobs",
        pl: "Zaplanowane zadania",
        fr: "Tâches planifiées",
        it: "Job pianificati",
        es: "Tareas programadas",
        sk: "Plánované úlohy",
        hi: "शेड्यूल्ड जॉब",
        pt: "Tarefas agendadas",
        id: "Tugas terjadwal",
      }),
      items: [
        "task-list",
        "cron-stats",
        "cron-history",
        "cron-queue",
        "pulse-status",
        "pulse-history",
      ],
    },
    appMenuInstances: {
      icon: "network",
      order: 3,
      label: menuLabel({
        en: "Instances",
        de: "Instanzen",
        pl: "Instancje",
        fr: "Instances",
        it: "Istanze",
        es: "Instancias",
        sk: "Inštancie",
        hi: "इंस्टेंस",
        pt: "Instâncias",
        id: "Instans",
      }),
      items: [
        "remote-connections",
        "vibe_remote-connection_sync_providers_GET",
      ],
    },
    appMenuServers: {
      icon: "terminal",
      order: 4,
      label: menuLabel({
        en: "Servers",
        de: "Server",
        pl: "Serwery",
        fr: "Serveurs",
        it: "Server",
        es: "Servidores",
        sk: "Servery",
        hi: "सर्वर",
        pt: "Servidores",
        id: "Server",
      }),
      items: [
        "ssh-connections-list",
        "ssh_linux_users_list_GET",
        "cortex-terminals",
      ],
    },
  },
};
