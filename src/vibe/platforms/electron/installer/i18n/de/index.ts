import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  app: {
    title: "unbottled.ai Installer",
    name: "unbottled.ai",
    tagline: "basiert auf next-vibe",
  },
  rail: {
    steps: {
      welcome: "Willkommen",
      folder: "Ordner",
      tools: "Werkzeuge",
      source: "Download",
      configure: "Einrichten",
      launch: "Starten",
      finish: "Fertig",
    },
    language: "Sprache",
    themeLight: "Heller Modus",
    themeDark: "Dunkler Modus",
    version: "Version {{version}}",
  },
  common: {
    back: "Zurück",
    continue: "Weiter",
    retry: "Erneut versuchen",
    showDetails: "Details anzeigen",
    hideDetails: "Details ausblenden",
    pending: "Wartet",
    working: "Läuft",
    done: "Fertig",
    failed: "Fehlgeschlagen",
    skipped: "Übersprungen",
    copy: "Kopieren",
    copied: "Kopiert",
    recommended: "Empfohlen",
    whatNow: "So behebst du es",
    noOutput: "Noch keine Ausgabe.",
  },
  welcome: {
    title: "Deine eigene KI-Plattform. Auf deinem Rechner.",
    subtitle:
      "Dieser Installer richtet unbottled.ai mit wenigen Klicks ein. Kein Terminal, kein Systempasswort.",
    points: {
      tools: {
        title: "Werkzeuge holen",
        body: "Prüft git und Bun. Installiert, was fehlt, in deinen Benutzerordner.",
      },
      folder: {
        title: "unbottled.ai herunterladen",
        body: "In einen Ordner deiner Wahl. Als Standardkopie oder als private Kopie auf deinem GitHub.",
      },
      run: {
        title: "Starten und anmelden",
        body: "Legt deinen Admin-Zugang an, verbindet deine KI und öffnet unbottled.ai im Browser.",
      },
    },
    duration:
      "Dauert je nach Verbindung 5 bis 15 Minuten. Braucht rund 5 GB freien Speicherplatz.",
    start: "Einrichtung starten",
  },
  launcher: {
    resetDone: "Neues Passwort gespeichert. Melde dich damit an.",
    resetSave: "Speichern und neu starten",
    newPassword: "Neues Admin-Passwort",
    resetPassword: "Admin-Passwort zurücksetzen",
    updateFailed:
      "Aktualisierung fehlgeschlagen. Deine Kopie hat lokale Änderungen oder keine Verbindung.",
    updated: "Aktualisiert und gestartet.",
    update: "Aktualisieren",
    title: "unbottled.ai",
    subtitle: "Deine Kopie auf diesem Rechner.",
    folder: "Ordner",
    address: "Adresse",
    running: "Läuft",
    stopped: "Läuft nicht",
    start: "unbottled.ai starten",
    starting: "unbottled.ai startet",
    open: "unbottled.ai öffnen",
    stop: "Stoppen",
    failed: "unbottled.ai ist nicht gestartet.",
    another: "Weitere Kopie einrichten",
  },
  folder: {
    useInside: "Neuen Ordner darin verwenden",
    title: "Wo soll unbottled.ai wohnen?",
    subtitle:
      "Wähle einen neuen oder leeren Ordner. Ein bestehender unbottled.ai-Ordner geht auch: Die Einrichtung macht damit weiter und überschreibt nichts.",
    label: "Installationsordner",
    browse: "Durchsuchen",
    pickerTitle: "unbottled.ai-Ordner wählen",
    status: {
      new: "Neuer Ordner. Wird für dich angelegt.",
      empty: "Leerer Ordner. Startklar.",
      checkout:
        "unbottled.ai liegt schon hier. Deine Dateien bleiben unverändert, die Einrichtung macht mit dieser Kopie weiter.",
      occupied:
        "In diesem Ordner liegen andere Dateien. Wähle einen leeren oder neuen Ordner.",
      file: "Das ist eine Datei, kein Ordner. Wähle einen anderen Speicherort.",
      unwritable:
        "Hier hast du keine Schreibrechte. Wähle einen Ordner in deinem Benutzerverzeichnis.",
    },
  },
  tools: {
    title: "Werkzeuge werden geholt",
    subtitle:
      "unbottled.ai braucht git und Bun. Was fehlt, landet in deinem Benutzerordner. Ohne Admin-Rechte.",
    git: {
      title: "git",
      body: "Lädt unbottled.ai und seine Updates.",
    },
    bun: {
      title: "Bun",
      body: "Führt unbottled.ai aus. Schnelle JavaScript-Laufzeit.",
    },
    ready: "Beide Werkzeuge sind bereit.",
  },
  source: {
    preparing: "Download wird vorbereitet",
    subtitleRunning:
      "Wird geladen. Du kannst weiterarbeiten, das läuft von allein.",
    title: "unbottled.ai herunterladen",
    subtitle: "Wähle die Art der Kopie. Die meisten nehmen die Standardkopie.",
    public: {
      title: "Standardkopie",
      body: "Lädt unbottled.ai von GitHub. Updates holst du dir jederzeit.",
    },
    private: {
      title: "Private Kopie auf deinem GitHub",
      body: "Für alle, die den Code ändern. Braucht ein kostenloses GitHub-Konto. Updates kommen trotzdem an.",
      noAccount: "Kein GitHub-Konto? Leg eins an",
    },
    summary: {
      public: "Standardkopie von GitHub",
      private: "Private Kopie auf deinem GitHub: {{repo}}",
    },
    existing: "Nutzt die vorhandene unbottled.ai-Kopie in {{dir}}.",
    github: {
      checking: "GitHub-Anmeldung wird geprüft",
      missing:
        "Die GitHub CLI ist noch nicht installiert. Der Installer lädt sie in deinen Benutzerordner.",
      install: "GitHub CLI holen",
      installing: "GitHub CLI wird geladen",
      installFailed: "Download der GitHub CLI fehlgeschlagen: {{error}}",
      signInTitle: "Bei GitHub anmelden",
      signInBody:
        "Bestätige diesen Installer auf github.com. unbottled.ai speichert dabei nichts.",
      signIn: "Mit GitHub anmelden",
      codeLabel: "Dein Einmalcode",
      openGithub: "Code kopieren und GitHub öffnen",
      waiting: "Warte auf deine Bestätigung auf github.com",
      signInFailed: "GitHub-Anmeldung nicht abgeschlossen. Versuch es erneut.",
      signedIn: "Angemeldet als {{user}}",
      repoName: "Repository-Name",
      repoHint: "Wird als privates Repository in deinem Konto angelegt.",
      repoInvalid:
        "Nur Buchstaben, Ziffern, Punkte, Bindestriche oder Unterstriche.",
      needSignIn: "Melde dich zuerst bei GitHub an.",
    },
    progress:
      "{{received}} von etwa {{total}} MB, {{speed}} MB/s, noch etwa {{minutes}} Min.",
    progressReceived: "{{received}} von etwa {{total}} MB",
    cancel: "Abbrechen",
    cancelled:
      "Download abgebrochen. Die halb geladenen Dateien sind entfernt.",
    start: "Herunterladen",
    startPrivate: "Herunterladen und private Kopie anlegen",
    tasks: {
      clone: {
        title: "unbottled.ai herunterladen",
        body: "Rund 1 GB.",
      },
      github: {
        title: "Private Kopie anlegen",
        body: "Neues privates Repository, dann Upload.",
      },
      dependencies: {
        title: "Pakete installieren",
        body: "Die Bibliotheken, auf denen unbottled.ai läuft.",
      },
    },
    ready: "unbottled.ai ist heruntergeladen und bereit zur Einrichtung.",
  },
  configure: {
    title: "Mach es zu deinem",
    subtitle:
      "Deine KI und dein Admin-Zugang. Nur in deinem unbottled.ai-Ordner gespeichert.",
    admin: {
      title: "Admin-Zugang für deine Kopie",
      body: "Ein neuer Zugang für unbottled.ai auf diesem Rechner. Nicht dein unbottled.ai-Konto.",
      email: "E-Mail",
      emailPlaceholder: "du@beispiel.de",
      password: "Passwort",
      passwordPlaceholder: "Mindestens 8 Zeichen",
      show: "Passwort anzeigen",
      hide: "Passwort ausblenden",
      useAccountEmail: "Meine unbottled.ai-E-Mail nehmen",
    },
    ai: {
      title: "KI-Verbindung",
      unbottled: {
        title: "unbottled.ai-Konto",
        short: "Deine Credits, alle Modelle",
        body: "Das Konto, das du schon auf unbottled.ai nutzt. Keine API-Schlüssel zu verwalten.",
        email: "unbottled.ai-E-Mail",
        password: "unbottled.ai-Passwort",
        signup: "Noch kein Konto? Kostenlos anlegen",
      },
      openrouter: {
        title: "OpenRouter-Schlüssel",
        short: "Eigener Schlüssel",
        body: "Du zahlst OpenRouter direkt für das, was du nutzt.",
        key: "API-Schlüssel",
        keyPlaceholder: "sk-or-v1-...",
        getKey: "Schlüssel auf openrouter.ai holen",
      },
      later: {
        title: "Später einrichten",
        short: "In der App verbinden",
        body: "Ohne KI starten. Einen Anbieter verbindest du jederzeit in der App.",
      },
    },
    keep: {
      title: "Aktuelle Einstellungen behalten",
      body: "Dieser Ordner ist schon eingerichtet. Admin-Zugang und KI-Schlüssel bleiben, wie sie sind.",
    },
    checking: "Dein unbottled.ai-Login wird geprüft",
    errors: {
      email: "Gib eine gültige E-Mail-Adresse ein.",
      password: "Mindestens 8 Zeichen.",
      unbottled: "Gib deine unbottled.ai-E-Mail und dein Passwort ein.",
      unbottledInvalid: "E-Mail oder Passwort für unbottled.ai stimmt nicht.",
      unbottledUnreachable:
        "unbottled.ai ist gerade nicht erreichbar. Mach weiter und verbinde es später in der App, oder versuch es erneut.",
      openrouter: "Füge deinen OpenRouter-API-Schlüssel ein.",
    },
    submit: "Speichern und starten",
  },
  launch: {
    title: "unbottled.ai startet",
    subtitle:
      "Beim ersten Start wird alles einmal kompiliert. Gib ihm ein, zwei Minuten.",
    tasks: {
      config: {
        title: "Einstellungen speichern",
        body: "Gespeichert in deinem unbottled.ai-Ordner.",
      },
      server: {
        title: "unbottled.ai starten",
        body: "Läuft nur auf diesem Rechner.",
      },
      account: {
        title: "unbottled.ai verbinden",
        body: "Verknüpft dein Konto mit dieser Kopie.",
      },
    },
    accountFailed:
      "Dein unbottled.ai-Konto ließ sich nicht verbinden. Prüf E-Mail und Passwort oder verbinde es später in der App.",
    skipAccount: "Später verbinden",
    ready: "unbottled.ai läuft.",
  },
  finish: {
    title: "unbottled.ai läuft",
    subtitle: "Öffne unbottled.ai und melde dich mit deinem Admin-Zugang an.",
    address: "Adresse",
    folder: "Ordner",
    adminLogin: "Admin-Zugang",
    privateRepo: "Privates Repository",
    open: "unbottled.ai öffnen",
    openFolder: "Ordner öffnen",
    stop: "unbottled.ai stoppen",
    stopped:
      "unbottled.ai ist gestoppt. Öffne diesen Installer erneut, um es zu starten.",
    close: "Installer schließen",
    background:
      'unbottled.ai läuft weiter, wenn du dieses Fenster schließt. Mit "Beim Anmelden starten" ist es auch nach einem Neustart wieder da.',
  },
  autostart: {
    title: "Beim Anmelden starten",
    body: "unbottled.ai startet im Hintergrund, sobald du dich an deinem Rechner anmeldest.",
  },
  errors: {
    generic: "Etwas ist schiefgelaufen.",
    unexpected: "Unerwarteter Fehler: {{error}}",
  },
};
