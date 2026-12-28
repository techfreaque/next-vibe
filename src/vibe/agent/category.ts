/**
 * Category definition for the Agent module.
 * Covers AI inference, generation, tools, and web search.
 */

import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { appMenuWords, menuLabel } from "next-vibe/help-tool/menu-label";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { CODING_AGENT_LIST_ALIAS } from "./ai-stream/agents/constants";
import { AI_STREAM_ALIAS } from "./ai-stream/stream/constants";

export const category: CategoryDefinition = {
  toolCopy: {
    "coding-agent": {
      en: {
        title: "Start a coding agent",
        description: "Run a coding agent with a prompt you provide.",
      },
      de: {
        title: "Coding-Agent starten",
        description: "Einen Coding-Agenten mit einer eigenen Aufgabe starten.",
      },
      pl: {
        title: "Uruchom agenta programistycznego",
        description: "Uruchom agenta z własnym poleceniem.",
      },
      es: {
        title: "Iniciar un agente de programación",
        description: "Ejecuta un agente con las instrucciones que escribas.",
      },
      fr: {
        title: "Lancer un agent de programmation",
        description: "Exécutez un agent avec les instructions de votre choix.",
      },
      it: {
        title: "Avvia un agente di programmazione",
        description: "Esegui un agente con le istruzioni che scrivi.",
      },
      sk: {
        title: "Spustiť programátorského agenta",
        description: "Spustite agenta s vlastným zadaním.",
      },
      hi: {
        title: "कोडिंग एजेंट शुरू करें",
        description: "अपना काम लिखकर एक कोडिंग एजेंट चलाएँ।",
      },
      pt: {
        title: "Iniciar um agente de programação",
        description: "Execute um agente com as instruções que você escrever.",
      },
      id: {
        title: "Jalankan agen pemrograman",
        description: "Jalankan agen dengan instruksi yang Anda tulis.",
      },
    },
    "coding-agent-follow": {
      en: {
        title: "Follow agent activity",
        description: "Watch new messages from a running coding agent.",
      },
      de: {
        title: "Agentenaktivität verfolgen",
        description: "Neue Meldungen eines laufenden Coding-Agenten ansehen.",
      },
      pl: {
        title: "Śledź aktywność agenta",
        description: "Przeglądaj nowe komunikaty działającego agenta.",
      },
      es: {
        title: "Seguir la actividad del agente",
        description:
          "Lee los mensajes nuevos de un agente de programación en ejecución.",
      },
      fr: {
        title: "Suivre l’activité d’un agent",
        description:
          "Consultez les nouveaux messages d’un agent de programmation en cours d’exécution.",
      },
      it: {
        title: "Segui l’attività di un agente",
        description:
          "Leggi i nuovi messaggi di un agente di programmazione in esecuzione.",
      },
      sk: {
        title: "Sledovať činnosť agenta",
        description:
          "Prezerajte si nové správy bežiaceho programátorského agenta.",
      },
      hi: {
        title: "एजेंट की गतिविधि देखें",
        description: "चल रहे कोडिंग एजेंट के नए संदेश देखें।",
      },
      pt: {
        title: "Acompanhar a atividade do agente",
        description:
          "Veja as novas mensagens de um agente de programação em execução.",
      },
      id: {
        title: "Pantau aktivitas agen",
        description:
          "Lihat pesan baru dari agen pemrograman yang sedang berjalan.",
      },
    },
    "coding-agent-list": {
      en: {
        title: "Coding agents",
        description:
          "Check active and saved agents and read their latest activity.",
      },
      de: {
        title: "Coding-Agenten",
        description:
          "Laufende und gespeicherte Agenten prüfen und ihre letzte Aktivität ansehen.",
      },
      pl: {
        title: "Agenci programistyczni",
        description:
          "Sprawdź aktywnych i zapisanych agentów oraz ich ostatnią aktywność.",
      },
      es: {
        title: "Agentes de programación",
        description:
          "Consulta los agentes activos y guardados y revisa su actividad reciente.",
      },
      fr: {
        title: "Agents de programmation",
        description:
          "Consultez les agents actifs et enregistrés, ainsi que leur activité récente.",
      },
      it: {
        title: "Agenti di programmazione",
        description:
          "Controlla gli agenti attivi e salvati e consulta le loro ultime attività.",
      },
      sk: {
        title: "Programátorskí agenti",
        description:
          "Pozrite si aktívnych aj uložených agentov a ich poslednú činnosť.",
      },
      hi: {
        title: "कोडिंग एजेंट",
        description: "चल रहे और सहेजे गए एजेंटों की हाल की गतिविधि देखें।",
      },
      pt: {
        title: "Agentes de programação",
        description:
          "Veja os agentes ativos e salvos e consulte a atividade mais recente.",
      },
      id: {
        title: "Agen pemrograman",
        description:
          "Lihat agen aktif dan tersimpan serta aktivitas terakhirnya.",
      },
    },
  },
  searchTerms: {
    "agent-list": {
      en: [
        "coding agents",
        "coding agent list",
        "code assistants",
        "running coding agents",
      ],
      de: [
        "coding agenten",
        "programmieragenten",
        "code agenten",
        "coding agents",
        "entwicklungsagenten",
      ],
      pl: ["agenci programistyczni", "agenci do kodowania", "lista agentów"],
      es: [
        "agentes de programación",
        "agentes de código",
        "agentes de desarrollo",
      ],
      fr: [
        "agents de programmation",
        "agents de code",
        "agents de développement",
      ],
      it: [
        "agenti di programmazione",
        "agenti di sviluppo",
        "agenti di codice",
      ],
      sk: [
        "programátorskí agenti",
        "agenti na programovanie",
        "agenti na písanie kódu",
      ],
      hi: ["कोडिंग एजेंट", "प्रोग्रामिंग एजेंट", "कोड लिखने वाले एजेंट"],
      pt: [
        "agentes de programação",
        "agentes de código",
        "agentes de desenvolvimento",
      ],
      id: ["agen koding", "agen pemrograman", "agen pengembang"],
    },
  },
  key: "ai",
  job: "ai-media",
  space: "ai",
  label: menuLabel({
    en: "AI usage",
    de: "KI-Nutzung",
    pl: "Użycie AI",
    fr: "Usage de l'IA",
    it: "Uso dell'IA",
    es: "Uso de la IA",
    sk: "Využitie AI",
    hi: "AI इस्तेमाल",
    pt: "Uso de IA",
    id: "Pemakaian AI",
  }),
  description: {
    "en-US": "Explore models, skills and conversations.",
    "de-DE": "Öffnen Sie Modelle, Fähigkeiten und Unterhaltungen.",
    "pl-PL": "Przeglądaj modele, umiejętności i rozmowy.",
    "fr-FR": "Retrouvez les modèles, les compétences et les conversations.",
    "it-IT": "Esplori modelli, competenze e conversazioni.",
    "es-ES": "Explore modelos, habilidades y conversaciones.",
    "sk-SK": "Prezrite si modely, zručnosti a konverzácie.",
    "hi-IN": "मॉडल, स्किल और बातचीत देखें।",
    "pt-BR": "Veja modelos, habilidades e conversas.",
    "id-ID": "Jelajahi model, skill, dan percakapan.",
    "en-GLOBAL": "Explore models, skills and conversations.",
  },
  group: "ai",
  icon: "bot",
  order: 10,
  appHome: ["ai-admin-summary"],
  launcher: { group: "ai", order: 2 },
  createActions: ["skill-create"],
  landing: {
    heading: {
      "en-US": "AI",
      "en-GLOBAL": "AI",
      "de-DE": "KI",
      "pl-PL": "AI",
      "fr-FR": "IA",
      "it-IT": "IA",
      "es-ES": "IA",
      "sk-SK": "AI",
      "hi-IN": "AI",
      "pt-BR": "IA",
      "id-ID": "AI",
    },
    summary: { alias: "ai-admin-summary", scope: "platform" },
    actions: ["skill-create"],
    destinations: [
      CODING_AGENT_LIST_ALIAS,
      AI_STREAM_ALIAS,
      "models",
      "skills",
      "agent-chat-threads",
      "task-list",
      "chat-moderation",
      "skill-moderation",
    ],
    destinationDescriptions: {
      models: {
        "en-US": "Browse available models and compare prices.",
        "en-GLOBAL": "Browse available models and compare prices.",
        "de-DE": "Verfügbare Modelle ansehen und Preise vergleichen.",
        "pl-PL": "Przeglądaj dostępne modele i porównuj ceny.",
        "fr-FR": "Consultez les modèles disponibles et comparez les prix.",
        "it-IT": "Esplori i modelli disponibili e confronti i prezzi.",
        "es-ES": "Consulte los modelos disponibles y compare los precios.",
        "sk-SK": "Prezrite si dostupné modely a porovnajte ceny.",
        "hi-IN": "उपलब्ध मॉडल देखें और कीमतों की तुलना करें।",
        "pt-BR": "Veja os modelos disponíveis e compare os preços.",
        "id-ID": "Lihat model yang tersedia dan bandingkan harganya.",
      },
      skills: {
        "en-US": "Browse reusable instructions and tools for agents.",
        "en-GLOBAL": "Browse reusable instructions and tools for agents.",
        "de-DE":
          "Wiederverwendbare Anweisungen und Werkzeuge für Agenten ansehen.",
        "pl-PL":
          "Przeglądaj instrukcje i narzędzia wielokrotnego użytku dla agentów.",
        "fr-FR":
          "Parcourez les instructions et outils réutilisables par les agents.",
        "it-IT":
          "Esplori istruzioni e strumenti riutilizzabili per gli agenti.",
        "es-ES":
          "Explore instrucciones y herramientas reutilizables para agentes.",
        "sk-SK":
          "Prezrite si opakovane použiteľné pokyny a nástroje pre agentov.",
        "hi-IN": "एजेंट के लिए दोबारा इस्तेमाल होने वाले निर्देश और टूल देखें।",
        "pt-BR":
          "Veja instruções e ferramentas que os agentes podem reutilizar.",
        "id-ID":
          "Lihat instruksi dan alat yang bisa digunakan kembali oleh agen.",
      },
      "agent-chat-threads": {
        "en-US": "Open your saved agent conversations.",
        "en-GLOBAL": "Open your saved agent conversations.",
        "de-DE": "Eigene gespeicherte Unterhaltungen mit Agenten öffnen.",
        "pl-PL": "Otwórz zapisane rozmowy z agentami.",
        "fr-FR": "Ouvrez vos conversations enregistrées avec les agents.",
        "it-IT": "Apra le conversazioni salvate con gli agenti.",
        "es-ES": "Abra sus conversaciones guardadas con agentes.",
        "sk-SK": "Otvorte svoje uložené konverzácie s agentmi.",
        "hi-IN": "अपनी सेव की गई एजेंट बातचीत खोलें।",
        "pt-BR": "Abra suas conversas salvas com agentes.",
        "id-ID": "Buka percakapan Anda dengan agen dari daftar tersimpan.",
      },
      "task-list": {
        "en-US": "Check task status and upcoming runs.",
        "en-GLOBAL": "Check task status and upcoming runs.",
        "de-DE": "Aufgabenstatus und nächste Ausführungen prüfen.",
        "pl-PL": "Sprawdź stan zadań i terminy kolejnych uruchomień.",
        "fr-FR": "Vérifiez l’état des tâches et les prochaines exécutions.",
        "it-IT": "Controlli lo stato delle attività e le prossime esecuzioni.",
        "es-ES":
          "Compruebe el estado de las tareas y sus próximas ejecuciones.",
        "sk-SK": "Skontrolujte stav úloh a ich najbližšie spustenia.",
        "hi-IN": "टास्क स्टेटस और आने वाले रन जाँचें।",
        "pt-BR": "Confira o status das tarefas e quando cada uma vai rodar.",
        "id-ID": "Periksa status tugas dan jadwal berikutnya.",
      },
      "chat-moderation": {
        "en-US": "Reported and hidden public posts, most urgent first.",
        "en-GLOBAL": "Reported and hidden public posts, most urgent first.",
        "de-DE":
          "Gemeldete und ausgeblendete öffentliche Beiträge, Dringendes zuerst.",
        "pl-PL": "Zgłoszone i ukryte publiczne wpisy, najpilniejsze najpierw.",
        "fr-FR":
          "Publications publiques signalées ou masquées, les plus urgentes d’abord.",
        "it-IT": "Post pubblici segnalati o nascosti, prima i più urgenti.",
        "es-ES":
          "Publicaciones públicas denunciadas u ocultas, primero las más urgentes.",
        "sk-SK":
          "Nahlásené a skryté verejné príspevky, najnaliehavejšie navrchu.",
        "hi-IN": "रिपोर्ट किए और छिपाए गए पब्लिक पोस्ट, सबसे ज़रूरी पहले।",
        "pt-BR":
          "Publicações públicas denunciadas ou ocultas, por ordem de urgência.",
        "id-ID":
          "Lihat postingan publik yang dilaporkan atau disembunyikan, dari yang paling mendesak.",
      },
      "skill-moderation": {
        "en-US": "Community skills with reports, most reported first.",
        "en-GLOBAL": "Community skills with reports, most reported first.",
        "de-DE": "Community-Skills mit Meldungen, meistgemeldete zuerst.",
        "pl-PL":
          "Zgłoszone umiejętności społeczności, najczęściej zgłaszane najpierw.",
        "fr-FR":
          "Compétences de la communauté signalées, les plus signalées d’abord.",
        "it-IT": "Skill della community segnalate, prima le più segnalate.",
        "es-ES":
          "Skills de la comunidad denunciadas, primero las más denunciadas.",
        "sk-SK":
          "Zručnosti komunity s hláseniami, najčastejšie nahlásené navrchu.",
        "hi-IN": "रिपोर्ट वाली कम्युनिटी स्किल, सबसे ज़्यादा रिपोर्ट वाली पहले।",
        "pt-BR":
          "Veja as habilidades da comunidade que receberam denúncias, começando pelas mais denunciadas.",
        "id-ID":
          "Lihat skill komunitas yang dilaporkan, mulai dari yang paling banyak laporannya.",
      },
    },
  },
  defaultEntry: {
    [UserPermissionRole.ADMIN]: AI_STREAM_ALIAS,
    [UserPermissionRole.CUSTOMER]: AI_STREAM_ALIAS,
    [UserPermissionRole.PUBLIC]: AI_STREAM_ALIAS,
  },
  subcategories: {
    appMenuOverview: {
      icon: "home",
      order: 0,
      label: appMenuWords.overview,
      items: ["ai-admin-summary"],
    },
    appMenuChats: {
      icon: "message-square",
      order: 3,
      label: menuLabel({
        en: "Chats",
        de: "Chats",
        pl: "Czaty",
        fr: "Discussions",
        it: "Chat",
        es: "Chats",
        sk: "Chaty",
        hi: "चैट",
        pt: "Conversas",
        id: "Obrolan",
      }),
      items: [
        "agent-chat-threads",
        "agent-search-threads",
        "agent-search-messages",
        "chat-moderation",
      ],
    },
    appMenuMedia: {
      icon: "image",
      order: 4,
      label: menuLabel({
        en: "Media",
        de: "Medien",
        pl: "Multimedia",
        fr: "Médias",
        it: "Media",
        es: "Multimedia",
        sk: "Médiá",
        hi: "मीडिया",
        pt: "Mídia",
        id: "Media",
      }),
      items: ["media-history", "voices", "studio-defaults"],
    },
    appMenuSettings: {
      icon: "settings",
      order: 5,
      label: appMenuWords.settings,
      items: [
        "chat-settings",
        {
          alias: "cortex-tree",
          label: menuLabel({
            en: "Cortex files",
            de: "Cortex-Dateien",
            pl: "Pliki Cortex",
            fr: "Fichiers Cortex",
            it: "File Cortex",
            es: "Archivos de Cortex",
            sk: "Súbory Cortex",
            hi: "Cortex फ़ाइलें",
            pt: "Arquivos do Cortex",
            id: "File Cortex",
          }),
        },
        "cortex-terminals",
        "ai-providers",
        {
          alias: "tool-help",
          label: menuLabel({
            en: "Tools",
            de: "Werkzeuge",
            pl: "Narzędzia",
            fr: "Outils",
            it: "Strumenti",
            es: "Herramientas",
            sk: "Nástroje",
            hi: "टूल",
            pt: "Ferramentas",
            id: "Alat",
          }),
        },
      ],
    },
    Inference: {
      icon: "cpu",
      order: 0,
      label: {
        "en-US": "Inference",
        "en-GLOBAL": "Inference",
        "de-DE": "Inferenz",
        "pl-PL": "Wnioskowanie",
        "fr-FR": "Inférence",
        "it-IT": "Inferenza",
        "es-ES": "Inferencia",
        "sk-SK": "Inferencia",
        "hi-IN": "इन्फ़रेंस",
        "pt-BR": "Inferência",
        "id-ID": "Inferensi",
      },
    },
    Generation: {
      icon: "sparkles",
      order: 1,
      label: {
        "en-US": "Generation",
        "en-GLOBAL": "Generation",
        "de-DE": "Generierung",
        "pl-PL": "Generowanie",
        "fr-FR": "Génération",
        "it-IT": "Generazione",
        "es-ES": "Generación",
        "sk-SK": "Generovanie",
        "hi-IN": "जनरेशन",
        "pt-BR": "Geração",
        "id-ID": "Pembuatan konten",
      },
    },
    Tools: {
      icon: "wrench",
      order: 2,
      label: {
        "en-US": "Tools",
        "en-GLOBAL": "Tools",
        "de-DE": "Werkzeuge",
        "pl-PL": "Narzędzia",
        "fr-FR": "Outils",
        "it-IT": "Strumenti",
        "es-ES": "Herramientas",
        "sk-SK": "Nástroje",
        "hi-IN": "टूल",
        "pt-BR": "Ferramentas",
        "id-ID": "Alat",
      },
    },
    Search: {
      icon: "search",
      order: 3,
      label: {
        "en-US": "Search",
        "en-GLOBAL": "Search",
        "de-DE": "Suche",
        "pl-PL": "Wyszukiwanie",
        "fr-FR": "Recherche",
        "it-IT": "Ricerca",
        "es-ES": "Búsqueda",
        "sk-SK": "Vyhľadávanie",
        "hi-IN": "सर्च",
        "pt-BR": "Busca",
        "id-ID": "Pencarian",
      },
    },
    chat: {
      icon: "message-circle",
      order: 4,
      label: {
        "en-US": "Chat",
        "en-GLOBAL": "Chat",
        "de-DE": "Chat",
        "pl-PL": "Chat",
        "fr-FR": "Chat",
        "it-IT": "Chat",
        "es-ES": "Chat",
        "sk-SK": "Chat",
        "hi-IN": "चैट",
        "pt-BR": "Chat",
        "id-ID": "Chat",
      },
    },
    chatFavorites: {
      icon: "star",
      order: 5,
      label: {
        "en-US": "Favorites",
        "en-GLOBAL": "Favorites",
        "de-DE": "Favoriten",
        "pl-PL": "Ulubione",
        "fr-FR": "Favoris",
        "it-IT": "Preferiti",
        "es-ES": "Favoritos",
        "sk-SK": "Obľúbené",
        "hi-IN": "फ़ेवरेट",
        "pt-BR": "Favoritos",
        "id-ID": "Favorit",
      },
    },
    chatOrganization: {
      icon: "folder",
      order: 6,
      label: {
        "en-US": "Organization",
        "en-GLOBAL": "Organization",
        "de-DE": "Organisation",
        "pl-PL": "Organizacja",
        "fr-FR": "Organisation",
        "it-IT": "Organizzazione",
        "es-ES": "Organización",
        "sk-SK": "Organizácia",
        "hi-IN": "संगठन",
        "pt-BR": "Organização do chat",
        "id-ID": "Penataan chat",
      },
    },
    chatSettings: {
      icon: "settings",
      order: 7,
      label: {
        "en-US": "Chat Settings",
        "en-GLOBAL": "Chat Settings",
        "de-DE": "Chat-Einstellungen",
        "pl-PL": "Ustawienia czatu",
        "fr-FR": "Paramètres du chat",
        "it-IT": "Impostazioni chat",
        "es-ES": "Configuración del chat",
        "sk-SK": "Nastavenia chatu",
        "hi-IN": "चैट सेटिंग्स",
        "pt-BR": "Configurações do chat",
        "id-ID": "Pengaturan chat",
      },
    },
    skillsManagement: {
      icon: "book-open",
      order: 8,
      adminPaths: ["vibe/agent/skills"],
      label: {
        "en-US": "Skills",
        "en-GLOBAL": "Skills",
        "de-DE": "Skills",
        "pl-PL": "Umiejętności",
        "fr-FR": "Compétences",
        "it-IT": "Skill",
        "es-ES": "Skills",
        "sk-SK": "Zručnosti",
        "hi-IN": "स्किल",
        "pt-BR": "Habilidades",
        "id-ID": "Skill",
      },
    },
    skillsCommunity: {
      icon: "users",
      order: 9,
      label: {
        "en-US": "Community Skills",
        "en-GLOBAL": "Community Skills",
        "de-DE": "Community-Skills",
        "pl-PL": "Umiejętności społeczności",
        "fr-FR": "Compétences de la communauté",
        "it-IT": "Skill della community",
        "es-ES": "Skills de la comunidad",
        "sk-SK": "Zručnosti komunity",
        "hi-IN": "कम्युनिटी स्किल",
        "pt-BR": "Habilidades da comunidade",
        "id-ID": "Skill komunitas",
      },
    },
    skillsModeration: {
      icon: "shield",
      order: 10,
      label: {
        "en-US": "Skills Moderation",
        "en-GLOBAL": "Skills Moderation",
        "de-DE": "Skills-Moderation",
        "pl-PL": "Moderacja umiejętności",
        "fr-FR": "Modération des compétences",
        "it-IT": "Moderazione delle skill",
        "es-ES": "Moderación de skills",
        "sk-SK": "Moderovanie zručností",
        "hi-IN": "स्किल मॉडरेशन",
        "pt-BR": "Moderação de habilidades",
        "id-ID": "Moderasi skill",
      },
    },
    threadsManagement: {
      icon: "list",
      order: 11,
      adminPaths: ["vibe/agent/chat/threads"],
      label: {
        "en-US": "Threads",
        "en-GLOBAL": "Threads",
        "de-DE": "Threads",
        "pl-PL": "Wątki",
        "fr-FR": "Fils de discussion",
        "it-IT": "Conversazioni",
        "es-ES": "Conversaciones",
        "sk-SK": "Konverzácie",
        "hi-IN": "थ्रेड",
        "pt-BR": "Conversas",
        "id-ID": "Percakapan",
      },
    },
    threadsSharing: {
      icon: "share-2",
      order: 12,
      label: {
        "en-US": "Thread Sharing",
        "en-GLOBAL": "Thread Sharing",
        "de-DE": "Thread-Freigabe",
        "pl-PL": "Udostępnianie wątków",
        "fr-FR": "Partage de fils",
        "it-IT": "Condivisione delle conversazioni",
        "es-ES": "Conversaciones compartidas",
        "sk-SK": "Zdieľanie konverzácií",
        "hi-IN": "थ्रेड शेयरिंग",
        "pt-BR": "Compartilhar conversas",
        "id-ID": "Berbagi percakapan",
      },
    },
    threadsSearch: {
      icon: "search",
      order: 13,
      label: {
        "en-US": "Thread Search",
        "en-GLOBAL": "Thread Search",
        "de-DE": "Thread-Suche",
        "pl-PL": "Wyszukiwanie wątków",
        "fr-FR": "Recherche de fils",
        "it-IT": "Ricerca nelle conversazioni",
        "es-ES": "Búsqueda de conversaciones",
        "sk-SK": "Vyhľadávanie konverzácií",
        "hi-IN": "थ्रेड सर्च",
        "pt-BR": "Buscar conversas",
        "id-ID": "Cari percakapan",
      },
    },
    messagesModerating: {
      icon: "message-square",
      order: 14,
      label: {
        "en-US": "Messages",
        "en-GLOBAL": "Messages",
        "de-DE": "Nachrichten",
        "pl-PL": "Wiadomości",
        "fr-FR": "Messages",
        "it-IT": "Messaggi",
        "es-ES": "Mensajes",
        "sk-SK": "Správy",
        "hi-IN": "मैसेज",
        "pt-BR": "Mensagens",
        "id-ID": "Pesan",
      },
    },
    messagesSearch: {
      icon: "search",
      order: 15,
      label: {
        "en-US": "Message Search",
        "en-GLOBAL": "Message Search",
        "de-DE": "Nachrichtensuche",
        "pl-PL": "Wyszukiwanie wiadomości",
        "fr-FR": "Recherche de messages",
        "it-IT": "Ricerca nei messaggi",
        "es-ES": "Búsqueda de mensajes",
        "sk-SK": "Vyhľadávanie správ",
        "hi-IN": "मैसेज सर्च",
        "pt-BR": "Buscar mensagens",
        "id-ID": "Cari pesan",
      },
    },
    messagesFiles: {
      icon: "paperclip",
      order: 16,
      label: {
        "en-US": "Message Files",
        "en-GLOBAL": "Message Files",
        "de-DE": "Nachrichtendateien",
        "pl-PL": "Pliki wiadomości",
        "fr-FR": "Fichiers des messages",
        "it-IT": "Allegati dei messaggi",
        "es-ES": "Archivos de mensajes",
        "sk-SK": "Súbory v správach",
        "hi-IN": "मैसेज फ़ाइलें",
        "pt-BR": "Arquivos das mensagens",
        "id-ID": "Berkas dalam pesan",
      },
    },
    tasksCron: {
      icon: "clock",
      order: 17,
      label: {
        "en-US": "Scheduled Tasks",
        "en-GLOBAL": "Scheduled Tasks",
        "de-DE": "Geplante Aufgaben",
        "pl-PL": "Zadania cykliczne",
        "fr-FR": "Tâches planifiées",
        "it-IT": "Attività pianificate",
        "es-ES": "Tareas programadas",
        "sk-SK": "Naplánované úlohy",
        "hi-IN": "शेड्यूल टास्क",
        "pt-BR": "Tarefas agendadas",
        "id-ID": "Tugas terjadwal",
      },
    },
    Browser: {
      icon: "globe",
      order: 18,
      label: {
        "en-US": "Browser",
        "en-GLOBAL": "Browser",
        "de-DE": "Browser",
        "pl-PL": "Przeglądarka",
        "fr-FR": "Navigateur",
        "it-IT": "Browser",
        "es-ES": "Navegador",
        "sk-SK": "Prehliadač",
        "hi-IN": "ब्राउज़र",
        "pt-BR": "Navegador",
        "id-ID": "Peramban",
      },
    },
    Desktop: {
      icon: "monitor",
      order: 19,
      label: {
        "en-US": "Desktop",
        "en-GLOBAL": "Desktop",
        "de-DE": "Desktop",
        "pl-PL": "Pulpit",
        "fr-FR": "Bureau",
        "it-IT": "Desktop",
        "es-ES": "Escritorio",
        "sk-SK": "Pracovná plocha",
        "hi-IN": "डेस्कटॉप",
        "pt-BR": "Área de trabalho",
        "id-ID": "Desktop",
      },
    },
  },
};
