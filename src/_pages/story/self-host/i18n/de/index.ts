import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "KI-Chat selbst hosten mit ChatGPT, Claude und Gemini",
    description:
      "Nutze ChatGPT, Claude oder Gemini im eigenen KI-Chat, für Subagenten und geplante Aufgaben. Unzensierte Modelle gibt es über dein {{appName}}-Konto.",
    category: "Self-Host",
    imageAlt: "{{appName}} auf dem eigenen Rechner selbst hosten",
    keywords:
      "self-host, selbst hosten, selbst gehosteter KI-Chat, next-vibe, {{appName}}, Open Source, private KI, lokale KI, unzensierte KI, Buchhaltung selbst hosten, Open-Source-ERP, CRM selbst hosten",
  },
  hero: {
    badge: "Kostenlos und Open Source",
    title: "Dein KI-Abo.",
    titleHighlight: "Dein eigener Chat.",
    subtitle:
      "Betreibe deinen KI-Chat selbst und nutze unzensierte Modelle über dein {{appName}}-Konto. Mit Codex (ChatGPT), Claude Code (Claude) oder Gemini (Google) über dein bestehendes Konto laufen Chats, Subagenten und geplante Aufgaben ohne zusätzliche Tokenkosten für Abo-Aufrufe.",
    ctaStart: "Installer herunterladen",
    ctaGithub: "Auf GitHub ansehen",
  },
  subscriptions: {
    heroCta: "Modelle je Konto ansehen",
    title: "Welches Konto hast du schon?",
    intro:
      "Die App und das Kommandozeilenprogramm laufen auf deinem Rechner. Das Modell und das Kontingent kommen von dem Anbieter, bei dem du dich anmeldest.",
    table: {
      account: "Konto",
      models: "Modell und CLI",
      work: "Einsatz",
      activities: "Chat, Subagenten, Programmieren, geplante Aufgaben",
      rows: {
        chatgpt: {
          account: "ChatGPT-Abo",
          model: "GPT-6.2 Sol",
          cli: "Codex CLI",
        },
        claude: {
          account: "Claude-Abo",
          model: "Claude Haiku 5.5",
          cli: "Claude Code",
        },
        google: {
          account: "Google-Konto",
          model: "Gemini 4 Neon",
          cli: "Antigravity",
        },
      },
    },
    setup: {
      title: "In drei Schritten chatten",
      steps: {
        login: {
          title: "Am Rechner anmelden",
          body: "Installiere die CLI und melde dich unter dem Systemkonto an, das die App ausführt. Für ChatGPT nutzt du `codex login`, für Claude die Anmeldung in Claude Code und für Google `agy acp --login`.",
        },
        wizard: {
          title: "Einrichtung abschließen",
          body: "Der Assistent prüft, ob Claude Code installiert ist. Ob du in einer CLI angemeldet bist, prüft er nicht. Für reine CLI-Nutzung kannst du die Abfrage nach Konto und API-Schlüsseln überspringen.",
        },
        pick: {
          title: "Modell im Chat wählen",
          body: "Öffne als Admin einen privaten Chat und wähle ein Modell von Codex, Claude Code oder Gemini in Antigravity.",
        },
      },
      cta: "Installer laden und loslegen",
    },
    usage: {
      title: "Verbrauch unter jeder Antwort",
      body: "Unter der Antwort siehst du als Betreiber die Quelle, die Kosten des Aufrufs (0 $ beim Abo) und die gemessene Änderung beim Wochenkontingent, sofern sie sich ermitteln lässt.",
      alt: "Unter der Chatantwort steht der Verbrauch über das Codex-Abo. Der Aufruf kostet 0 Dollar.",
      caption:
        "Screenshot aus Atlas. Zu sehen ist ein aufgezeichneter Codex-Aufruf, der im Chat wiedergegeben wurde.",
      pacing:
        "Lege für jedes Abo ein Verbrauchstempo und eine Reserve für dich fest. Was du heute übrig lässt, kannst du bis zum nächsten Reset nutzen.",
    },
    limits:
      "Für diese Chatmodelle brauchst du ein Admin-Konto. Die Bedingungen und Kontingente des Anbieters gelten. Claude Code, Codex und Gemini in Antigravity haben wir live getestet. OpenCode und Claude in Antigravity haben wir mit Aufzeichnungen geprüft.",
  },
  subscriptionGuide: {
    meta: {
      title: "ChatGPT, Claude oder Gemini im eigenen Chat nutzen",
      description:
        "Nutze dein ChatGPT-, Claude- oder Google-Konto im eigenen KI-Chat. Hier stehen die CLI-Anmeldung, die Regeln fürs Kontingent und der Modellzugriff.",
    },
    title: "Dein KI-Abo im eigenen Chat",
    intro:
      "Du hast schon ein ChatGPT-, Claude- oder Google-Konto? Melde dich über die passende CLI an und wähle das Modell in deiner eigenen Instanz.",
    link: "Anleitung fürs KI-Abo lesen",
    cta: "Konten vergleichen und einrichten",
    faqTitle: "So nutzt du dein Abo",
    framework: "Agentenschleife ansehen",
    faq: {
      chatgpt: {
        q: "Kann ich mein ChatGPT-Abo im eigenen Chat nutzen?",
        a: "Ja. Installiere Codex CLI auf dem Rechner, auf dem die App läuft. Melde dich über `codex login` bei ChatGPT an und wähle als Admin ein Codex-Modell in einem privaten Chat.",
      },
      claude: {
        q: "Wie nutze ich mein Claude-Abo?",
        a: "Installiere Claude Code auf dem Rechner und melde dich dort an. Der Assistent prüft, ob Claude Code installiert ist. Danach wählst du in der Modellauswahl ein Claude-Code-Modell.",
      },
      gemini: {
        q: "Wie nutze ich Gemini mit meinem Google-Konto?",
        a: "Installiere die Antigravity-CLI auf dem Rechner und starte `agy acp --login`. Melde dich bei Google an und wähle anschließend Gemini in Antigravity aus.",
      },
      charges: {
        q: "Zahle ich noch einmal für die Token?",
        a: "Der Aufruf läuft über das Kontingent deines Anbieters. Vom lokalen Guthaben des Betreibers wird nichts abgezogen. Unter der Antwort stehen die Kosten von 0 Dollar und, sofern messbar, der Verbrauch beim Wochenkontingent.",
      },
      access: {
        q: "Können andere Nutzer diese Modelle verwenden?",
        a: "Modellauswahl und Chat-Aufruf setzen für diese Modelle ein Admin-Konto voraus. Die Verbrauchsregeln speichern Freigaben pro Nutzer. Auch mit einer Freigabe ist für diese Modelle ein Admin-Konto nötig.",
      },
      models: {
        q: "Gibt es im selben Chat auch unzensierte Modelle?",
        a: "Ja. Verbinde dein {{appName}}-Konto und wähle ein unzensiertes Modell aus dem Katalog. Für Codex, Claude und Gemini gelten jeweils das Modellverhalten und die Bedingungen ihres Anbieters.",
      },
    },
  },
  diagram: {
    link: "Eine Anmeldung",
    instance: {
      label: "Läuft auf deinem Rechner",
      title: "Deine Instanz",
      points: {
        chats: "Chats, Buchhaltung und Kunden in deinem eigenen Postgres",
        files: "Uploads und generierte Medien auf deiner Platte",
        tools: "Thea, Cronjobs und jedes KI-Tool",
        admin: "Dein Admin, deine Regeln.",
      },
    },
    account: {
      label: "Läuft auf {{appName}}",
      title: "Dein Konto",
      points: {
        models: "{{modelCount}} Modelle, abgerechnet über dein Guthaben",
        keys: "Kein einziger Anbieterschlüssel",
      },
    },
  },
  suite: {
    eyebrow: "Was du installierst",
    title: "Weit mehr als eine Chat-App.",
    intro:
      "Eine Codebasis. Eine Datenbank. Ein Admin. Jedes Modul steckt in derselben Installation.",
    link: "Die ganze Unternehmenssoftware ansehen",
    cards: {
      ai: {
        title: "KI-Chat",
        body: "{{modelCount}} Modelle, Gedächtnis, Websuche und Inkognito-Chats. Dazu Bild, Video, Musik und Sprache.",
      },
      agents: {
        title: "Ein Agent, der arbeitet",
        body: "Thea, der eingebaute Agent, erledigt Aufgaben nach Zeitplan und nutzt SSH, einen Browser und dein E-Mail-Postfach als Werkzeuge.",
      },
      books: {
        title: "Buchhaltung und ERP",
        body: "Doppelte Buchführung, Rechnungen, Eingangsrechnungen, Einkauf, Lager und Kasse.",
      },
      customers: {
        title: "Kunden",
        body: "CRM mit CSV-Import, Newsletter mit Double-Opt-in, ein Posteingang für E-Mail, SMS, Telegram und WhatsApp.",
      },
      payments: {
        title: "Zahlungen",
        body: "Checkout über Stripe und Krypto für Abo-Tarife, mit Webhooks und Erstattungen.",
      },
      build: {
        title: "Eigene Funktionen",
        body: "Eine Definitionsdatei wird zur Webseite, zum CLI-Befehl, MCP-Tool und KI-Tool.",
      },
    },
  },
  start: {
    eyebrow: "Für Entwickler",
    title: "Lieber im Terminal?",
    intro:
      "Klonen, installieren, starten. Drei Befehle, dann übernimmt der Browser. Keine Konfigurationsdatei anfassen.",
    terminal: {
      eyebrow: "Im Terminal",
      title: "Instanz starten",
      copyAll: "Alles kopieren",
      copy: "Kopieren",
      copied: "Kopiert",
      rows: {
        clone: "Code holen",
        install: "Im Terminal den Ordner next-vibe öffnen und installieren",
        dev: "Starten. Datenbank und Startdaten richten sich selbst ein.",
      },
      facts: {
        docker: "Kein Docker",
        postgres: "Keine Postgres-Installation",
        config: "Kein .env-Gefrickel",
      },
    },
    prereqs: {
      summary: "Neuer Rechner? Erst git und Bun installieren",
      body: "Einmal pro Rechner. Du brauchst git und Bun 1.4. Wähle dein System.",
      newTerminal:
        "Danach ein neues Terminal öffnen, damit git und bun im PATH liegen.",
    },
    browser: {
      eyebrow: "Im Browser",
      title: "Den Rest erledigt der Einrichtungsassistent",
      recommended: "Empfohlen",
      steps: {
        open: {
          title: "{{url}} öffnen",
          body: "Eine frische Instanz öffnet den Einrichtungsassistenten von selbst. Auf „Einrichtung starten“ klicken.",
        },
        admin: {
          title: "Admin-Login anlegen",
          body: "Deine E-Mail, dein Passwort. Ersetzt den eingebauten Standard. Sicherheitsschlüssel sind schon erzeugt.",
        },
        ai: {
          title: "Vorhandenes KI-Konto nutzen",
          body: "Für ein CLI-Abo meldest du dich am Rechner an und überspringst hier das Konto. Für den Modellkatalog meldest du dich mit deinem {{appName}}-Konto an.",
        },
        extras: {
          title: "Extras, wenn du sie brauchst",
          body: "E-Mail, Stripe-Zahlungen, S3-Speicher. Alles optional. Überspringen und später nachholen.",
        },
      },
      done: "Einrichtung abschließen. Chat starten.",
    },
  },
  ai: {
    eyebrow: "KI verbinden",
    title: "Weitere KI-Anbieter verbinden",
    intro:
      "Verbinde dein {{appName}}-Konto für den Modellkatalog samt unzensierten Modellen oder nutze einen eigenen API-Schlüssel.",
    account: {
      badge: "Empfohlen",
      title: "Dein {{appName}}-Konto",
      body: "Einmal im Einrichtungsassistenten anmelden. Jeder Chat läuft auf deiner Instanz, jeder Modellaufruf auf {{appName}} und wird über dein Guthaben abgerechnet.",
      points: {
        models: {
          title: "{{modelCount}} Modelle",
          body: "Mainstream, offen und unzensiert. Dieselbe Auswahl wie auf {{appName}}.",
        },
        local: {
          title: "Der Verlauf bleibt lokal",
          body: "Threads liegen in deiner Datenbank. Nur die Modellaufrufe laufen über {{appName}}. Sync ist aus, bis du ihn einschaltest.",
        },
        sync: {
          title: "Dein Setup zieht mit",
          body: "Erinnerungen, Dokumente, Skills und Favoriten synchronisieren standardmäßig. Je ein Schalter.",
        },
        paid: {
          title: "Jeder Kauf schaltet frei",
          body: "Ein Abo oder ein beliebiges Guthabenpaket. Bis zu drei Instanzen pro Konto.",
        },
      },
      cta: "{{appName}}-Konto erstellen",
      pricing: "Tarife ansehen",
    },
    keys: {
      title: "Eigene Anbieterschlüssel",
      body: "Kein {{appName}}-Konto. Schlüssel im selben Schritt einfügen und direkt beim Anbieter zahlen.",
      providers: {
        openrouter: "OpenRouter",
        venice: "Venice AI",
        nanogpt: "NanoGPT",
      },
      cta: "OpenRouter-Schlüssel holen",
    },
  },
  own: {
    eyebrow: "Dein Server, deine Regeln",
    title: "Dein Stack. Dein Filter.",
    subtitle:
      "Dein Postgres, deine Dateien, deine Logs. Du wählst die Modelle und wie viel Filter zwischen dir und ihnen sitzt.",
    cards: {
      api: {
        title: "Deine API gleich mit",
        body: "Jedes Modul ist ein CLI-Befehl und ein MCP-Tool auf deiner Instanz. Skripte es oder lass deinen Agenten ran.",
      },
      filter: {
        title: "Dein Filterniveau",
        body: "Mainstream, offen oder unzensiert. Du entscheidest pro Skill und pro Thread. Keine Richtlinienabteilung dazwischen.",
      },
      code: {
        title: "Offener Code, kein Lock-in",
        body: "Dieselbe Codebasis wie {{appName}}, öffentlich auf GitHub. Lesen, ändern, forken.",
      },
    },
  },
  server: {
    eyebrow: "Live gehen",
    title: "Ab auf den Server.",
    intro:
      "Gleiches Klonen und Installieren. Dann ein Produktions-Build statt Dev-Server.",
    terminalTitle: "Auf deinem Server",
    rows: {
      start: "Erster Start: Produktions-Build",
      update: "Nach git pull: Update ohne Ausfallzeit",
    },
    points: {
      proxy: "Caddy oder nginx für HTTPS auf Port 3000 zeigen lassen.",
      env: "Beim ersten Aufruf derselbe Einrichtungsassistent. Lieber Umgebungsvariablen? Im Deployment setzen und neu starten.",
      connect:
        "Dein {{appName}}-Konto verbindest du auf dem Server genau wie auf dem Laptop.",
      db: "Standardmäßig eingebettetes Postgres (PGlite). Für den Produktivbetrieb setzt du DATABASE_URL auf dein eigenes Postgres.",
    },
  },
  developers: {
    title: "Willst du darauf aufbauen?",
    body: "Jedes Modul ist normales TypeScript im Repo. Forke es, erweitere es oder schreib dein eigenes.",
    cta: "So funktioniert next-vibe",
  },
  help: {
    title: "Festgefahren? Oder fürs ganze Team?",
    description:
      "Hilfe beim Setup, Team-Installationen, eigene Integrationen. Jede Nachricht liest ein Mensch.",
  },
};
