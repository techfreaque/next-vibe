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
    badge: "Open Source seit {{sinceYear}}",
    title: "Dein KI‑Chat.",
    titleHighlight: "Mit dem KI-Abo, das du schon bezahlst.",
    subtitle:
      "Chats, Agenten und geplante Jobs laufen über dein ChatGPT-, Claude- oder Google-Abo, ohne Kosten pro Token. Für unzensierte Modelle reicht ein Login.",
    ctaStart: "Herunterladen",
    ctaGithub: "GitHub",
    copyLink: "Link für den Computer kopieren",
    copied: "Kopiert. Öffne ihn auf deinem Computer.",
    ctaMeta:
      "Kostenlos für Windows, macOS und Linux. In 5 bis 15 Minuten startklar, rund 5 GB.",
    noPlan:
      "Kein KI-Abo? Nimm ein {{appName}}-Konto mit unzensierten Modellen, ab {{subPrice}} im Monat",
    receipt: {
      caption:
        "Beispielbeleg: {{cost}} echte Kosten über dein ChatGPT-Abo, {{value}} zu API-Preisen.",
      question:
        "Schau jeden Morgen um {{time}} Uhr ({{timezone}}) in meinen Posteingang. Sag mir, welche Mails eine Antwort brauchen, und entwirf die Antworten.",
      answer:
        "Ich habe {{count}} Antworten im Entwurfsordner deines Postfachs gespeichert. Morgen um {{time}} Uhr ({{timezone}}) schaue ich wieder rein.",
      taskName: "Posteingangscheck am Morgen",
      taskPrompt:
        "Prüfe ungelesene Nachrichten aus den letzten 24 Stunden. Öffne Nachrichten, wenn du mehr Kontext brauchst. Speichere nötige Antworten als E-Mail-Entwürfe und nenne die Anzahl.",
      drafts: {
        dentist: {
          subject: "Zahnarzttermin",
          snippet:
            "Wir müssen Ihren Termin verschieben. Wäre nächsten Dienstag möglich?",
          reply:
            "Danke für die Nachricht. Welche Uhrzeiten wären nächsten Dienstag frei?",
        },
        school: {
          subject: "Begleitpersonen für den Schulausflug",
          snippet:
            "Könnten Sie beim Schulausflug mithelfen? Bitte geben Sie uns bis Freitag Bescheid.",
          reply:
            "Danke für die Anfrage. Zu welchen Uhrzeiten brauchen Sie Unterstützung?",
        },
      },
    },
  },
  proof: {
    same: "Derselbe Code, auf dem {{appName}} läuft",
    license: "MIT + GPL-3.0 (Framework-Kern)",
  },
  power: {
    eyebrow: "KI wählen",
    title: "Nimm dein Abo mit. Ergänze, was ihm fehlt.",
    intro:
      "Jede Option funktioniert für sich. Kombiniere sie auf einer Instanz und wähle das Modell pro Chat.",
    shot: {
      alt: "Der Einrichtungsassistent von {{appName}}, Schritt 3: KI-Anbieter verbinden",
      caption:
        "Einrichtungsassistent, Schritt 3 von 3. Claude Code auf diesem Rechner erkannt, kein API-Schlüssel nötig.",
    },
    plans: {
      title: "ChatGPT, Claude oder Google",
      body: "Die App startet die CLI des Anbieters auf deinem Rechner. Du meldest dich einmal an, die Modelle liefert die CLI.",
      cli: "über {{cli}}",
      rows: {
        chatgpt: { account: "ChatGPT-Abo", cli: "Codex CLI" },
        claude: { account: "Claude-Abo", cli: "Claude Code" },
        google: {
          account: "Google-Konto",
          cli: "Antigravity",
        },
      },
      cost: "Keine Kosten pro Token bei diesen Aufrufen. Es zählt das Kontingent deines Abos.",
      admin:
        "Läuft über die offizielle CLI des Anbieters, angemeldet als du. Nur dein Admin-Login kann sie nutzen.",
    },
    account: {
      badge: "Unzensiert",
      title: "Ein {{appName}}-Konto",
      body: "Einmal im Einrichtungsassistenten anmelden. Deine Instanz bekommt den ganzen Katalog, unzensierte Modelle inklusive. Modellaufrufe gehen von deinem Guthaben ab.",
      cta: "Unzensierte Modelle ab {{subPrice}}",
    },
    keys: {
      title: "Eigene API-Schlüssel",
      body: "Kein Konto bei uns nötig. Schlüssel im Assistenten einfügen und direkt beim Anbieter zahlen.",
      providers: {
        openrouter: "OpenRouter",
        venice: "Venice AI",
        nanogpt: "NanoGPT",
      },
    },
  },
  control: {
    eyebrow: "Alles im Griff",
    title: "Grenzen einmal setzen. Die Kosten jeder Antwort sehen.",
    intro:
      "Wenn Agenten nachts arbeiten, ist das Wochenkontingent schnell aufgebraucht. Vier Regler bremsen sie rechtzeitig.",
    cards: {
      receipt: {
        title: "Jede Antwort zeigt ihre Kosten",
        body: "Unter jeder Antwort: welches Abo oder welcher Schlüssel gezahlt hat, die echten Kosten und der Listenpreis.",
      },
      pace: {
        title: "Nachtjobs fressen nicht dein Wochenkontingent",
        body: "Hintergrundjobs bekommen pro Abo einen Tagesanteil. Was sie heute nicht brauchen, bleibt für später.",
      },
      reserve: {
        title: "Deine eigenen Chats haben immer Platz",
        body: "Halte einen Teil jedes Abos für dich frei. Hintergrundjobs stoppen, bevor sie ihn anrühren.",
      },
      override: {
        title: "Heute mehr nötig? Limit anheben.",
        body: "Abo pausieren, seinen Tagesanteil bis Mitternacht anheben oder den Rest vor dem Reset freigeben.",
      },
    },
    data: {
      title: "Deine Daten liegen auf deiner Instanz.",
      body: "Deine Instanz speichert alles in ihrer eigenen Datenbank, auf deiner Festplatte oder deinem Server.",
      local: {
        label: "Bleibt auf deinem Rechner",
        points: {
          chats: "Chats, Erinnerungen und Uploads",
          books: "Buchhaltung, Kunden und Rechnungen",
          logs: "Logs, Jobs und Einstellungen",
        },
      },
      remote: {
        label: "Verlässt deinen Rechner",
        points: {
          calls:
            "Prompts und Anhänge, die du an den gewählten Modellanbieter sendest",
          sync: "Daten, die du mit einer anderen {{appName}}-Instanz synchronisierst",
        },
      },
    },
  },
  suite: {
    eyebrow: "Was du installierst",
    title: "Chat, Agent und Backoffice in einer Installation.",
    intro:
      "Eine Codebasis, eine Datenbank, ein Admin-Login. Alles Folgende steckt schon im Download.",
    link: "Die Unternehmenssoftware ansehen",
    modules: { title: "Ebenfalls enthalten" },
    chat: {
      title: "KI-Chat",
      stat: "Modelle mit einem {{appName}}-Konto",
      body: "Mainstream, offen und unzensiert. Modell mitten im Chat wechseln, der Verlauf bleibt.",
      rows: {
        memory: {
          label: "Gedächtnis und Dateien",
          text: "Merkt sich Informationen über mehrere Chats hinweg und kann deine Dateien lesen, erstellen und bearbeiten.",
        },
        browserDesktop: {
          label: "Browser und Desktop",
          text: "Durchsucht das Web, bedient einen eigenen Browser und steuert deinen Desktop unter Windows oder Linux mit KDE Wayland.",
        },
        media: {
          label: "Medien",
          text: "Bilder, Video und Musik im selben Chat",
        },
      },
    },
    agent: {
      title: "Thea, der eingebaute Agent",
      body: "Beschreibe wiederkehrende Aufgaben in deinen eigenen Worten. Thea greift auf dein Postfach zu, arbeitet per SSH und startet Coding-Agenten, die Code ändern und Tests ausführen.",
      jobs: {
        inbox: {
          when: "Täglich 07:00",
          task: "Posteingang sortieren, Antworten vorschreiben",
        },
        server: {
          when: "Nachts 03:30",
          task: "Speicherplatz und Backups per SSH prüfen",
        },
        prices: {
          when: "Mo 09:00",
          task: "Konkurrenzpreise im Browser vergleichen",
        },
      },
      note: "Geplante Aufgaben laufen hier oder auf einer anderen verbundenen Instanz. Thea meldet das Ergebnis im Chat.",
    },
    cards: {
      books: {
        title: "Buchhaltung und ERP",
        body: "Hauptbuch, Rechnungen, Eingangsrechnungen, Lager und Kasse.",
      },
      customers: {
        title: "Kunden",
        body: "CRM, Newsletter, ein Posteingang für E-Mail, SMS und WhatsApp.",
      },
      payments: {
        title: "Zahlungen",
        body: "Checkout über Stripe und Krypto, Erstattungen inklusive.",
      },
      build: {
        title: "Eigene Funktionen",
        body: "Aus einer Datei werden Webseite, CLI-Befehl und KI-Tool.",
      },
    },
  },
  downloadMobile:
    "Der Installer ist eine Desktop-App. Öffne diese Seite am Computer, um zu installieren.",
  start: {
    eyebrow: "Für Entwickler",
    title: "Drei Befehle, dann der Browser.",
    intro:
      "Klonen, installieren, starten. Der Einrichtungsassistent öffnet sich von selbst unter {{url}}. Du musst keine Konfigurationsdatei anfassen.",
    local: "Auf deinem Laptop",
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
    },
    prereqs: {
      summary: "Neuer Rechner? Erst git und Bun installieren",
      body: "Einmal pro Rechner. Du brauchst git und Bun 1.4. Wähle dein System.",
      newTerminal:
        "Danach ein neues Terminal öffnen, damit git und bun im PATH liegen.",
    },
  },
  server: {
    title: "Auf einem Server",
    terminalTitle: "Auf deinem Server",
    rows: {
      start: "Erster Start: Produktions-Build",
      update: "Nach git pull: Update ohne Ausfallzeit",
    },
    points: {
      proxy: "Caddy oder nginx als HTTPS-Proxy vor Port 3000 setzen.",
      env: "Beim ersten Aufruf derselbe Einrichtungsassistent. Lieber Umgebungsvariablen? Im Deployment setzen und neu starten.",
      connect:
        "Dein {{appName}}-Konto verbindest du auf dem Server genau wie auf dem Laptop.",
      db: "Standardmäßig eingebettetes Postgres (PGlite). Für den Produktivbetrieb setzt du DATABASE_URL auf dein eigenes Postgres.",
    },
  },
  faq: {
    eyebrow: "Fragen",
    title: "Vor der Installation",
    items: {
      tokens: {
        q: "Zahle ich mit meinem ChatGPT- oder Claude-Abo noch einmal für Token?",
        a: "Nein. Ein Abo-Aufruf läuft über das Kontingent deines Abos und kostet 0 $. Der Beleg unter der Antwort zeigt den Anteil am Wochenkontingent, sofern die CLI ihn meldet.",
      },
      terms: {
        q: "Darf ich mein ChatGPT- oder Claude-Abo so nutzen?",
        a: "Die App startet die CLI des Anbieters (Codex, Claude Code oder Antigravity), angemeldet mit deinem Konto, genau wie im Terminal. Es gelten wie gewohnt die Bedingungen des Anbieters. Deshalb nutzt nur dein Admin-Login diese Abos.",
      },
      gpu: {
        q: "Brauche ich eine Grafikkarte?",
        a: "Nein. Die Modelle laufen auf den Servern der Anbieter, also bei OpenAI, Anthropic, Google oder über den {{appName}}-Katalog. Ein normaler Laptop reicht.",
      },
      updates: {
        q: "Wie bekomme ich Updates?",
        a: "Auf dem Computer holt der Update-Knopf im Launcher den neuesten Code von GitHub. Auf einem Server führst du `git pull` aus, danach `vibe rebuild` für ein Update ohne Ausfallzeit.",
      },
      team: {
        q: "Können andere Nutzer meiner Instanz mein Abo verwenden?",
        a: "Im Chat nicht. Die Abo-Modelle setzen einen Admin-Login voraus. Andere Nutzer chatten mit {{appName}}-Modellen oder deinen API-Schlüsseln und zahlen mit Guthaben auf deiner Instanz.",
      },
      uncensored: {
        q: "Wie komme ich an unzensierte Modelle?",
        a: "Verbinde im Einrichtungsassistenten ein {{appName}}-Konto. Jedes {{appName}}-Abo oder Guthabenpaket schaltet auf deiner Instanz den ganzen Katalog mit {{modelCount}} Modellen frei.",
      },
      requirements: {
        q: "Was braucht mein Rechner?",
        a: "Windows 10 oder 11, macOS oder Linux mit rund 5 GB freiem Speicher. Der Installer holt git, Bun und die App. Postgres ist eingebaut.",
      },
    },
  },
  final: {
    title: "Dein eigener KI-Chat in 15 Minuten.",
    subtitle:
      "Auf dem Computer installieren, im Einrichtungsassistenten deine KI verbinden, erste Frage stellen.",
  },
  help: {
    title: "Kommst du nicht weiter? Oder brauchst du es fürs Team?",
    cta: "Schreib uns",
  },
  subscriptionGuide: {
    meta: {
      title: "ChatGPT, Claude oder Gemini im eigenen Chat nutzen",
      description:
        "Nutze dein ChatGPT-, Claude- oder Google-Konto im eigenen KI-Chat. Mit CLI-Anmeldung, Kontingentregeln und Modellzugriff.",
    },
    title: "Dein KI-Abo im eigenen Chat",
    intro:
      "Du hast schon ein ChatGPT-, Claude- oder Google-Konto? Melde dich über die passende CLI an und wähle das Modell in deiner eigenen Instanz.",
    link: "Anleitung fürs KI-Abo lesen",
    cta: "Konten vergleichen und einrichten",
    faqTitle: "So nutzt du dein Abo",
    framework: "So arbeitet die Agentenschleife",
    faq: {
      chatgpt: {
        q: "Kann ich mein ChatGPT-Abo im eigenen Chat nutzen?",
        a: "Ja. Installiere Codex CLI auf dem Rechner, auf dem die App läuft. Melde dich über `codex login` bei ChatGPT an und wähle als Admin in einem privaten Chat {{models}}.",
      },
      claude: {
        q: "Wie nutze ich mein Claude-Abo?",
        a: "Installiere Claude Code auf dem Rechner und melde dich dort an. Der Assistent prüft, ob Claude Code installiert ist. Danach wählst du in der Modellauswahl {{models}}.",
      },
      google: {
        q: "Wie nutze ich mein Google-Konto mit Antigravity?",
        a: "Installiere die Antigravity-CLI auf dem Rechner und starte `agy acp --login`. Melde dich bei Google an und wähle in der Modellauswahl {{models}}.",
      },
      charges: {
        q: "Zahle ich noch einmal für die Token?",
        a: "Der Aufruf läuft über das Kontingent deines Anbieters. Vom lokalen Guthaben des Betreibers wird nichts abgezogen. Unter der Antwort stehen die Kosten von 0 $ und, sofern messbar, der Verbrauch beim Wochenkontingent.",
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
};
