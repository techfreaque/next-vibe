import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Unzensiertes KI-Framework: API, MCP & Self-Host | next-vibe",
    description:
      "Unzensierter KI-Stack zum Selbsthosten: OpenAI- und Anthropic-kompatible API, nativer MCP-Server und ein TypeScript-Endpunkt für Web, CLI, Mobilgeräte und KI.",
    category: "Entwickler",
    imageAlt: "unbottled.ai für Entwickler: API, MCP und Self-Hosting",
    keywords:
      "unzensierte KI-API, OpenAI-kompatible API, Anthropic-kompatible API, abliterierte Modelle API, UncensoredLM API, MCP-Server, selbst gehostete KI, next-vibe",
  },
  hero: {
    eyebrow: "next-vibe, Open Source seit 2023",
    title: "Eine definition.ts.",
    titleAccent: "Für alle Oberflächen.",
    subtitle:
      "next-vibe ist das TypeScript-Framework hinter {{appName}}. Felder, Validierung und Rechte gelten für Web, CLI, MCP und KI. Die Geschäftslogik liegt im Handler.",
    stats: {
      endpoints: "typisierte Endpoints im gesamten Repo",
      languages: "Sprachen eingebaut",
    },
    ctaSource: "Endpoint ansehen",
    ctaGithub: "Auf GitHub klonen",
    ctaApi: "Gehostete API nutzen",
    meta: "MIT + GPL-3.0 für den Framework-Kern. TypeScript, Bun, Drizzle, Zod.",
    fanout: {
      gen: "registriert es auf {{count}} Oberflächen",
      native: "Expo-Screen, Beta",
      more: "Dazu:",
    },
  },
  modules: {
    eyebrow: "Darauf gebaut",
    title: "Ganze Produkte, gleiches Muster.",
    intro:
      "Buchhaltung, Rechnungen, CRM und Nachrichten folgen demselben Muster wie das Kontaktformular oben. Jeder Endpoint ist CLI-Befehl, MCP-Tool und KI-Tool, außer seine Definition schaltet das ab. Öffne einen beliebigen Ordner: definition, repository, route.",
    source: "Module auf GitHub ansehen",
    items: {
      accounting: "Doppelte Buchführung",
      documents: "Rechnungen und Angebote",
      purchasing: "Einkauf",
      pos: "Kasse",
      inventory: "Lager",
      crm: "CRM und Leads",
      newsletter: "Newsletter",
      messaging: "Posteingang und Nachrichten",
    },
    total: "der {{total}} Endpoints stecken in diesen {{count}} Modulen",
  },
  quickstart: {
    eyebrow: "Gehostete API",
    title: "{{modelCount}} öffentliche Chatmodelle über die API",
    intro:
      "Mainstream- und unzensierte Modelle über eine API. Sie spricht OpenAI Chat Completions und Responses sowie Anthropic Messages. Dein Code braucht drei Änderungen: Base-URL, Schlüssel und Modell-ID.",
    step1: {
      title: "Abo buchen, Schlüssel erstellen",
      description:
        "Jedes Abo ab {{subPrice}} im Monat enthält die API. Dann API-Schlüssel öffnen, Schlüssel benennen, kopieren. Er wird nur einmal angezeigt.",
      catalog:
        "Die Modellauswahl der App enthält auch Modelle außerhalb dieses API-Katalogs.",
      ctaPlans: "Abos ansehen",
      ctaKeys: "API-Schlüssel öffnen",
    },
    step2: {
      title: "Client auf uns umstellen",
      description:
        "OpenAI-Clients nehmen die erste URL. Claude Code und Anthropic-SDKs die zweite.",
      baseUrl: "OpenAI-Base-URL",
      baseUrlNote:
        "Jedes Sprachkürzel im Pfad funktioniert (de-DE, en-US). Es ändert nur die Sprache der Fehlermeldungen.",
      anthropicBaseUrl: "Anthropic-Base-URL",
      anthropicNote:
        "Ohne `/v1` am Ende: Anthropic-Clients hängen `/v1/messages` selbst an.",
    },
    step3: {
      title: "Anfrage senden",
      description:
        "Schlüssel eintragen und ausführen. `{{model}}` ist eine Modell-ID. `GET /v1/models` listet jede ID, die dein Schlüssel aufrufen darf.",
    },
    agents: {
      title: "Coding-Agenten laufen sofort",
      link: "Agent-Setups",
    },
    reference: "Vollständige API-Referenz",
  },
  pricing: {
    title: "Was es kostet",
    unlockPlan: "Freigeschaltet mit jedem Abo, ab {{subPrice}} im Monat",
    unlockGrant: "Oder mit Credits, die wir dir gutschreiben, etwa als Tester",
    never:
      "Nicht der Gratis-Tarif. Ohne Abo oder vergebene Credits antwortet `/v1` mit 402 `paid_plan_required`.",
    bill: "Provider-Kosten plus unser Aufschlag, abgerechnet in Credits pro Aufruf. `GET /v1/models` listet den Preis jedes Modells.",
    topup:
      "Brauchst du mehr? Abonnenten laden mit Credit-Paketen ab {{packPrice}} nach. Paket-Credits verfallen nie.",
    facts: {
      credit: "1 Credit = {{creditValue}}",
      rate: "Kein festes Ratenlimit (Abrechnung pro Anfrage)",
      keys: "Bis zu {{maxKeys}} Schlüssel pro Konto",
      preflight: "Zu wenig Credits: 402, bevor etwas läuft",
    },
  },
  uncensored: {
    title: "Zwei Arten unzensiert. Beide über die API.",
    intro:
      "Fast jede unzensierte KI ist ein Mainstream-Modell, dem die Verweigerungen herausgeschnitten oder abtrainiert wurden. Die betreiben wir, dazu eines, das von Anfang an anders trainiert wurde. Die Modell-ID entscheidet pro Anfrage.",
    abliterated: {
      label: "Abliteriert und feingetunt",
      title: "Mainstream-Modelle, die nicht mehr ausweichen",
      body: "Verweigerungen aus den Gewichten geschnitten oder abtrainiert. Gleiches Wissen, klare Antworten.",
    },
    worldview: {
      label: "Wirklich unzensiert",
      title: "Ein Modell mit eigenem Weltbild",
      body: "{{model}} ist mit Büchern und Dokumenten trainiert, die aus dem Mainstream-Internet verbannt wurden. Das Ergebnis: ein Modell mit gegenläufigen politischen Ansichten.",
    },
    more: "+{{count}} weitere",
    consent:
      "18+ einmal auf der API-Schlüssel-Seite bestätigen. Bis dahin antworten unzensierte Modelle mit 403 `uncensored_consent_required`, und nichts wird berechnet.",
    allModels: "Alle unzensierten Modelle",
    titleOne: "Unzensierte Modelle mit demselben Schlüssel.",
  },
  agentSubscriptions: {
    title: "Agenten mit deinem KI-Abo",
    intro:
      "Auf deiner eigenen Instanz nutzt die Agentenschleife von next-vibe Claude Code, Codex CLI und Gemini in Antigravity für Chats und Subagenten über deine Konten.",
    cta: "KI-Abo für deine Instanz einrichten",
  },
  mcp: {
    title: "Endpoints als Tools für deinen Coding-Agenten",
    intro:
      "`bun i` schreibt die MCP-Konfiguration für Claude Code, Cursor, VS Code, OpenCode und Codex. Öffne das Repo in deinem Agenten, und die Tools sind da.",
    points: {
      stdio: "MCP über stdio. Kein zusätzlicher Server, kein Port.",
      roles:
        "Dieselben Rollen und dieselbe Validierung wie in der Web-UI. Modelle erreichen nur, was deine Rolle erlaubt.",
      connect:
        "Verbinde die Installation mit deinem {{appName}}-Konto, dann laufen ihre Agenten auf unseren Modellen.",
      help: "Jeder Befehl dokumentiert sich selbst: `vibe <command> --help`.",
    },
    configNote:
      "Der `atlas`-Eintrag, den `bun i` schreibt, gekürzt. Die echte Datei enthält auch einen `hermes`-Server und nutzt den Pfad deines Klons.",
  },
  selfHost: {
    eyebrow: "Selbst betreiben",
    title: "Drei Befehle. Kein Docker.",
    intro:
      "Die komplette Plattform hinter {{appName}} auf deinem Rechner. Klonen, installieren, starten. Den Rest richtest du im Browser ein.",
    terminal: "Terminal",
    db: "Standardmäßig eingebettetes Postgres (PGlite). Reicht es nicht mehr, setz `DATABASE_URL` auf dein eigenes Postgres.",
    guide: "Komplette Self-Hosting-Anleitung",
  },
  framework: {
    eyebrow: "So funktioniert es",
    title: "Ein Endpoint von Anfang bis Ende.",
    intro:
      "Das Kontaktformular von {{appName}}, gekürzt, aber echt. Drei Dateien, danach läuft es auf jeder Oberfläche.",
    call: {
      cli: "CLI",
      mcp: "MCP",
      ai: "KI-Tool",
      cron: "Cron",
    },
    source: "Kompletter Quellcode auf GitHub",
    moreSurfaces: {
      webApi: "REST-API",
      websocket: "WebSocket-Events",
      adminPanel: "Admin-Panel",
      vibeFrame: "Einbettbares Widget",
    },
    surfaces: {
      web: {
        title: "Web-UI",
        body: "Das Formular unten auf dieser Seite. Felder, Validierung und Erfolgsmeldung stammen aus der Definition.",
      },
      cli: {
        title: "CLI-Befehl",
        body: "`vibe contact-form`, ein Flag pro Feld, Hilfetext inklusive.",
      },
      mcp: {
        title: "MCP-Tool",
        body: "Agenten erreichen es über `vibe mcp` mit dem Tool `execute-tool`. Das Eingabeschema kommt direkt aus Zod.",
      },
      ai: {
        title: "KI-Tool",
        body: "Modelle können es aufrufen. Mit `requiresConfirmation` muss der Nutzer erst zustimmen.",
      },
      native: {
        title: "Nativer Screen",
        body: "Die Expo-App rendert dasselbe Widget mit nativen Eingabefeldern. Beta.",
      },
      cron: {
        title: "Cron-Job",
        body: "Jeder Endpoint läuft auch nach Zeitplan. Derselbe Handler, kein zweiter Codepfad.",
      },
    },
    maturity: {
      stable: {
        title: "Im Produktivbetrieb",
        body: "{{appName}} nutzt lokal TanStack Start und im Produktivbetrieb Next.js. Web, CLI-Befehle, MCP, KI-Tools, geplante Jobs, Echtzeit und Zahlungen teilen sich eine Codebasis.",
      },
      beta: {
        title: "Beta",
        body: "React-Native-Oberflächen, der Abgleich zwischen Instanzen und Remote-Skills sind in der Beta.",
      },
      fork: {
        title: "Mach den Code zu deinem",
        body: "Forke next-vibe und passe den Code an. Updates für das Framework kommen als Git-Commits. Du entscheidest, welche du in deinen Fork übernimmst.",
        link: "Deinen Fork aktualisieren",
      },
      title: "Was stabil ist und was nicht",
    },
    steps: {
      define: {
        title: "Einmal definieren",
        body: "Felder, Zod-Schemas, Rollen, Fehler und Beispiele stehen in `definition.ts`. Jede Oberfläche liest genau diese Datei.",
      },
      implement: {
        title: "Logik schreiben",
        body: "Normales TypeScript in zwei Dateien. Das Repository enthält die Logik, `route.ts` verbindet sie mit der Definition.",
        points: {
          types: "Ein- und Ausgabetypen kommen aus der Definition.",
          noThrow:
            "Kein `throw`: Jeder Pfad gibt `success()` oder `fail()` zurück.",
          db: "Abfragen laufen über Drizzle auf der Tabelle aus `db.ts`.",
          route:
            "`route.ts` ordnet jeder HTTP-Methode einen Handler zu. Mehr nicht.",
        },
      },
      call: {
        title: "Von überall aufrufen",
        body: "`vibe gen` registriert den Endpoint. Gleicher Handler, gleiche Validierung, gleiche Rollen auf jeder Oberfläche.",
      },
      add: {
        title: "Eigene Features bauen",
        body: "Ein Feature ist ein Ordner. Ordner anlegen, `vibe gen` ausführen, und es steht auf jeder Oberfläche. Ordner löschen, und es verschwindet überall auf einen Schlag.",
      },
    },
    webLive: {
      open: "Kontaktformular ausprobieren",
      widget:
        "Dieselbe widget.tsx rendert dieses Formular im Web, in der nativen App und auf den Oberflächen für CLI, MCP und KI.",
      badge: "Live",
      body: "Direkt aus der Definition gerendert. Abschicken, und die Nachricht landet bei unserem Team.",
    },
  },
  faq: {
    title: "Häufige Fragen",
    free: {
      q: "Gibt es einen Gratis-Tarif für die API?",
      a: "Nein. Die API schaltet sich mit jedem Abo ab {{subPrice}} im Monat frei, oder mit Credits, die unser Team vergibt. Das kostenlose Chat-Kontingent schaltet sie nicht frei.",
    },
    sdks: {
      q: "Welche SDKs und Tools funktionieren?",
      a: "Die offiziellen OpenAI- und Anthropic-SDKs, jede OpenAI-kompatible Bibliothek und Coding-Agenten wie Claude Code, Codex CLI, OpenCode, Aider, Cline und Continue. Base-URL und Schlüssel tauschen, fertig.",
    },
    uncensored: {
      q: "Kann ich unzensierte Modelle über die API aufrufen?",
      a: "Ja. Einmal auf der Seite für API-Schlüssel bestätigen, dass du mindestens 18 bist, dann wie jedes andere Modell aufrufen. Abliterierte Modelle und UncensoredLM nutzen dieselben Endpoints.",
    },
    media: {
      q: "Auch Bilder, Sprache, Video und Musik?",
      a: "Derselbe Schlüssel. `/v1/images`, `/v1/audio`, `/v1/videos` und `/v1/music` folgen den OpenAI-Formaten, wo es eines gibt. Die API-Referenz deckt jeden Endpoint ab.",
    },
    limits: {
      q: "Welche Rate-Limits gelten?",
      a: "Kein festes Rate-Limit. Jede Anfrage wird mit deinen Credits abgerechnet. Schutz gegen Bursts und zu viele parallele Streams hält Missbrauch fern. 429-Antworten der Provider reichen wir mit `Retry-After`-Header durch. Du planst sehr viel Volumen? Schreib uns über das Formular unten.",
    },
    selfHost: {
      q: "Ist Selbsthosten kostenlos?",
      a: "Ja. Der Code ist Open Source: MIT, der Framework-Kern unter GPL-3.0. Nutze eigene Provider-Schlüssel oder verbinde die Installation mit deinem {{appName}}-Konto und zahle nur, was du nutzt.",
    },
    eyebrow: "FAQ",
  },
  code: {
    copy: "Kopieren",
    copied: "Kopiert",
    wrap: "Umbrechen",
    anthropic: "Anthropic",
    show: "Code zeigen: {{name}}",
  },
  finalCta: {
    title: "Fang mit einem Endpoint an.",
    subtitle:
      "Repo klonen, Ordner anlegen, `vibe gen` ausführen. Oder das Setup überspringen und die gehostete API mit einem Schlüssel aufrufen.",
  },
};
