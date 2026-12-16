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
    title: "Dein eigener KI-Chat.",
    titleHighlight: "Mit dem KI-Abo, das du schon bezahlst.",
    subtitle:
      "Chats, Agenten und geplante Jobs laufen über dein ChatGPT-, Claude- oder Google-Abo, ohne Kosten pro Token, auf deinem Laptop oder Server. Unzensierte Modelle ab {{subPrice}} im Monat.",
    ctaStart: "Installer herunterladen",
    ctaGithub: "GitHub",
    copyLink: "Link für den Computer kopieren",
    copied: "Kopiert. Öffne ihn auf deinem Computer.",
    ctaMeta:
      "Windows, macOS und Linux. In 5 bis 15 Minuten startklar, rund 5 GB.",
    facts: {
      free: "Installation kostenlos",
      noKey: "Kein API-Schlüssel nötig",
      uncensored: "Unzensierte Modelle mit einem Login",
      data: "Chats bleiben in deiner eigenen Datenbank",
    },
    receipt: {
      caption:
        "Die graue Zeile ist dein Beleg, nur du siehst ihn: 0 $ bezahlt über dein ChatGPT-Abo, {{value}} zu API-Preisen.",
      question:
        "Mein Postgres-Container startet jede Nacht um 3:00 neu, im Log steht out of memory. Die Kiste hat 4 GB. Wo fange ich an?",
      answer:
        "3:00 spricht für einen geplanten Job, nicht für normalen Traffic. Prüf in dieser Reihenfolge:\n\n1. **Was um 3:00 läuft.** `crontab -l` und `systemctl list-timers`. Backups und `VACUUM`-Jobs sind die üblichen Verdächtigen.\n2. **Die Speichereinstellungen von Postgres.** Bei 4 GB `shared_buffers` bei etwa 1 GB halten und `maintenance_work_mem` auf höchstens 256 MB setzen.\n3. **Das Container-Limit.** Ohne `mem_limit` sucht sich der Kernel selbst ein Opfer. Setz eins, dann bricht der Job ab und nicht die Datenbank.\n\nSchick mir die crontab, dann finde ich den Job.",
    },
  },
  proof: {
    since: "Open Source seit {{sinceYear}} (next-vibe)",
    same: "Derselbe Code, auf dem {{appName}} läuft",
    license: "MIT + GPL-3.0 (Framework-Kern)",
  },
  power: {
    ctaNote: "Erst installieren, dann die KI im Einrichtungsassistenten wählen",
    eyebrow: "KI wählen",
    title: "Nimm dein Abo mit. Ergänze, was ihm fehlt.",
    intro:
      "Jede Option funktioniert für sich. Kombinier sie auf einer Instanz und wähl das Modell pro Chat.",
    plans: {
      title: "ChatGPT, Claude oder Google",
      body: "Die App startet die CLI des Anbieters auf deinem Rechner. Du meldest dich einmal an, die Modelle liefert die CLI.",
      cli: "über {{cli}}",
      modelCount: "{{count}} Modelle",
      signIn: "Am Rechner anmelden",
      rows: {
        chatgpt: { account: "ChatGPT-Abo", cli: "Codex CLI" },
        claude: { account: "Claude-Abo", cli: "Claude Code" },
        google: {
          account: "Google-Konto",
          cli: "Antigravity",
          note: "Über Antigravity laufen auch Claude-Modelle auf deinem Google-Kontingent.",
        },
      },
      cost: "Keine Kosten pro Token bei diesen Aufrufen. Es zählt das Kontingent deines Abos.",
      admin:
        "Diese Abos nutzt nur dein Admin-Login. Es gelten die Bedingungen des Anbieters.",
    },
    account: {
      badge: "Unzensiert",
      title: "Ein {{appName}}-Konto",
      body: "Einmal im Einrichtungsassistenten anmelden. Deine Instanz bekommt den ganzen Katalog, unzensierte Modelle inklusive. Modellaufrufe gehen von deinem Guthaben ab.",
      points: {
        models: "Mainstream, offene und unzensierte Modelle in einem Katalog",
        local:
          "Chats bleiben in deiner Datenbank. Chat-Sync ist standardmäßig aus.",
        sync: "Erinnerungen, Dokumente, Skills und Favoriten werden synchronisiert. Je ein Schalter.",
        paid: "Freigeschaltet mit jedem {{appName}}-Abo oder Guthabenpaket. Bis zu {{maxConnections}} Instanzen pro Konto.",
      },
      cta: "Unzensierte Modelle ab {{subPrice}}",
    },
    keys: {
      title: "Eigene API-Schlüssel",
      body: "Kein Konto bei uns. Schlüssel im Assistenten einfügen und direkt beim Anbieter zahlen.",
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
      "Arbeiten Agenten nachts, ist das Wochenkontingent schnell weg. Vier Regler halten es im Griff.",
    cards: {
      receipt: {
        title: "Jede Antwort zeigt ihre Kosten",
        body: "Unter jeder Antwort: welches Abo oder welcher Schlüssel gezahlt hat, die echten Kosten und der Listenpreis. Dazu der Anteil am Wochenkontingent, sofern die CLI ihn meldet.",
      },
      pace: {
        title: "Nachtjobs leeren nicht deine Woche",
        body: "Gib Hintergrundjobs pro Abo einen Tagesanteil. Was sie heute nicht verbrauchen, bleibt bis zum Reset erhalten.",
      },
      reserve: {
        title: "Deine eigenen Chats haben immer Platz",
        body: "Halte einen Teil jedes Abos für dich frei. Hintergrundjobs stoppen, bevor sie ihn erreichen.",
      },
      override: {
        title: "Heute mehr nötig? Limit anheben.",
        body: "Abo pausieren, den Tagesanteil bis Mitternacht anheben oder Jobs den Rest vor dem Reset nutzen lassen.",
      },
    },
    data: {
      title: "Was deinen Rechner verlässt",
      local: {
        label: "Bleibt auf deinem Rechner",
        points: {
          chats: "Chats, Erinnerungen und Uploads",
          books: "Buchhaltung, Kunden und Rechnungen",
          logs: "Logs, Jobs und Einstellungen",
        },
      },
      remote: {
        label: "Geht raus",
        points: {
          calls: "Der Prompt jedes Modellaufrufs, an den Anbieter deiner Wahl",
          sync: "Synchronisierte Daten, wenn du ein {{appName}}-Konto verbindest",
        },
      },
    },
  },
  suite: {
    eyebrow: "Was du installierst",
    title: "Chat, Agent und Backoffice in einer Installation.",
    intro:
      "Eine Codebasis, eine Datenbank, ein Admin-Login. Alles hier unten steckt schon im Download.",
    link: "Die ganze Unternehmenssoftware ansehen",
    chat: {
      title: "KI-Chat",
      stat: "Modelle mit einem {{appName}}-Konto",
      body: "Mainstream, offen und unzensiert. Modell pro Chat wechseln, der Verlauf bleibt.",
      rows: {
        memory: {
          label: "Gedächtnis",
          text: "Merkt sich, was du sagst, in jedem Chat",
        },
        search: { label: "Websuche", text: "Antworten mit aktuellen Quellen" },
        media: {
          label: "Medien",
          text: "Bilder, Video und Musik im selben Chat",
        },
      },
    },
    agent: {
      title: "Thea, der eingebaute Agent",
      body: "Gib Thea eine Aufgabe und einen Zeitplan. Thea arbeitet mit SSH, einem Browser und deinen E-Mails und meldet sich danach im Chat.",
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
      note: "Beispiele. Die Aufgabe schreibst du in normalen Worten, die Uhrzeit wählst du.",
    },
    cards: {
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
        body: "Checkout über Stripe und Krypto für alles, was du verkaufst, mit Webhooks und Erstattungen.",
      },
      build: {
        title: "Eigene Funktionen",
        body: "Eine Definitionsdatei wird zur Webseite, zum CLI-Befehl, MCP-Tool und KI-Tool.",
      },
    },
  },
  downloadMobile:
    "Der Installer ist eine Desktop-App. Öffne diese Seite am Computer, um zu installieren.",
  start: {
    eyebrow: "Für Entwickler",
    title: "Drei Befehle, dann der Browser.",
    intro:
      "Klonen, installieren, starten. Der Einrichtungsassistent öffnet sich von selbst, keine Konfigurationsdatei anfassen. Auf einem Server ersetzt ein Produktions-Build den letzten Befehl.",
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
          title: "KI verbinden",
          body: "Du nutzt ein CLI-Abo? Melde dich am Rechner an und überspring diesen Schritt. Für unzensierte Modelle meldest du dich hier mit deinem {{appName}}-Konto an.",
        },
        extras: {
          title: "Extras, wenn du sie brauchst",
          body: "E-Mail, Stripe-Zahlungen, S3-Speicher. Alles optional. Überspringen und später nachholen.",
        },
      },
      done: "Einrichtung abschließen. Chat starten.",
    },
  },
  server: {
    title: "Ab auf den Server",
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
  faq: {
    eyebrow: "Fragen",
    title: "Vor der Installation",
    items: {
      free: {
        q: "Ist das wirklich kostenlos?",
        a: "Ja. Der Code liegt öffentlich auf GitHub: MIT, mit GPL-3.0 für den Framework-Kern. Du zahlst nur für die KI, die du nutzt: dein ChatGPT-, Claude- oder Google-Abo, eigene API-Schlüssel oder {{appName}}-Guthaben.",
      },
      tokens: {
        q: "Zahle ich mit meinem ChatGPT- oder Claude-Abo noch einmal für Token?",
        a: "Nein. Ein Abo-Aufruf läuft über das Kontingent deines Abos und kostet 0 $. Der Beleg unter der Antwort zeigt den Anteil am Wochenkontingent, sofern die CLI ihn meldet.",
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
    title: "Ein Download, und der KI-Chat gehört dir.",
    subtitle:
      "Herunterladen, im Einrichtungsassistenten deine KI verbinden, erste Frage stellen. Deine Chats bleiben in deiner eigenen Datenbank.",
  },
  help: {
    title: "Festgefahren? Oder fürs ganze Team?",
    description:
      "Hilfe beim Setup, Team-Installationen, eigene Integrationen. Jede Nachricht liest ein Mensch.",
    cta: "Schreib uns",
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
};
