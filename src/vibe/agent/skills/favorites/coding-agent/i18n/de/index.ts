import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "KI",
  tags: {
    setup: "Einrichtung",
  },
  get: {
    title: "Dein Coding-Agent",
    description:
      "Richte einen Coding-Agenten ein, der über dein eigenes Claude-, ChatGPT- oder Gemini-Abo läuft.",
    intro:
      "Nutze das Abo, das du ohnehin bezahlst. Der Agent arbeitet in deinem Projektordner, seine Antworten kosten keine Credits.",
  },
  post: {
    title: "Coding-Agent speichern",
    description:
      "Speichert einen Coding-Agenten mit eigenem Abo als Vibe-Coder-Favorit.",
    saved: "Coding-Agent gespeichert",
  },
  fields: {
    provider: {
      label: "Dein Abo",
      description: "Das Abo, über das der Agent läuft.",
    },
    cwd: {
      label: "Projektordner",
      description:
        "Vollständiger Pfad des Ordners auf diesem Computer, in dem der Agent arbeitet.",
    },
    sandbox: {
      label: "Was darf er?",
      description: "Wie viel der Agent auf diesem Computer ändern darf.",
    },
    effort: {
      label: "Denkaufwand",
      description:
        "Mehr Aufwand heißt längeres Nachdenken und schnellerer Verbrauch deines Abos. Der Standard passt für die meisten Aufgaben.",
    },
  },
  subscriptions: {
    "claude-code": {
      name: "Claude",
      plan: "Claude Pro oder Max",
    },
    codex: {
      name: "ChatGPT",
      plan: "ChatGPT Plus oder Pro",
    },
    antigravity: {
      name: "Gemini",
      plan: "Google AI Pro oder Ultra",
    },
  },
  access: {
    "read-only": {
      label: "Nur lesen",
      description: "Er liest deine Dateien und antwortet. Er ändert nichts.",
    },
    "workspace-write": {
      label: "Dieses Projekt bearbeiten",
      description: "Er bearbeitet nur Dateien im Projektordner.",
    },
    "danger-full-access": {
      label: "Voller Zugriff",
      description:
        "Er kann jede Datei ändern und jeden Befehl auf diesem Computer ausführen.",
    },
  },
  effort: {
    auto: "Standard",
    low: "Niedrig",
    medium: "Mittel",
    high: "Hoch",
    xhigh: "Sehr hoch",
    max: "Maximal",
    ultra: "Ultra",
  },
  state: {
    signedInAs: "Angemeldet als {{email}}",
    signedIn: "Angemeldet",
    signedOut: "Nicht angemeldet",
    notInstalled: "Nicht installiert",
  },
  setup: {
    installHint:
      "{{name}} ist auf diesem Computer noch nicht installiert. Installiere es und öffne diese Seite dann erneut.",
    install: "{{name}} installieren",
    signIn: "Anmelden",
    signInHint:
      "Melde dich mit deinem Konto für {{plan}} an. Das dauert etwa eine Minute.",
    save: "Speichern und verwenden",
    saving: "Wird gespeichert…",
    ready: "{{name}} ist bereit und für deinen nächsten Chat ausgewählt.",
    startChat: "Chat starten",
    edit: "Einstellungen ändern",
  },
  errors: {
    validation: {
      title: "Ungültige Anfrage",
      description: "Prüfe den Ordner und die Zugriffsstufe.",
    },
    network: {
      title: "Verbindungsfehler",
      description:
        "Es wurde nichts gespeichert. Prüfe deine Verbindung und versuche es erneut.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich an, um einen Coding-Agenten einzurichten.",
    },
    forbidden: {
      title: "Keine Berechtigung",
      description:
        "Nur Administratoren können einen Coding-Agenten einrichten.",
    },
    notFound: {
      title: "Agent nicht gefunden",
      description: "Diesen Agenten gibt es nicht mehr. Richte ihn neu ein.",
    },
    server: {
      title: "Etwas ist schiefgelaufen",
      description: "Es wurde nichts gespeichert. Versuche es erneut.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Es wurde nichts gespeichert. Versuche es erneut.",
    },
    unsaved: {
      title: "Ungespeicherte Änderungen",
      description: "Deine Änderungen sind noch nicht gespeichert.",
    },
    conflict: {
      title: "Agent geändert",
      description:
        "Der Agent wurde an anderer Stelle geändert. Lade neu und versuche es erneut.",
    },
    folderMissing:
      "Den Ordner {{folder}} gibt es auf diesem Computer nicht. Prüfe den Pfad.",
    access:
      "{{name}} lässt sich auf diesem Computer nicht so einschränken. Wähle eine andere Zugriffsstufe.",
  },
};
