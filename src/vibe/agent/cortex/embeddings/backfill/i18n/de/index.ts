import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  enums: {
    action: {
      status: "Ansehen",
      count: "Zählen",
      fill: "Nachtragen",
      stop: "Stoppen",
    },
  },
  post: {
    title: "Fehlende Sucheinträge ergänzen",
    titleShort: "Suche ergänzen",
    description:
      "Findet Chats, Dateien, Suchen und Skills, die die Cortex-Suche noch nicht kennt, nennt die Kosten und trägt sie nach.",
    status: { loading: "Läuft...", done: "Fertig" },
    tags: { cortex: "Cortex" },
    widget: {
      hint: "Erst zählen. Ein Lauf trägt im Hintergrund etwa 100 Einträge pro Minute nach; den Stand siehst du hier. Ein gestoppter Lauf macht dort weiter, wo er war.",
    },
    fields: {
      action: {
        label: "Was tun",
        description:
          "Letzten Lauf ansehen, Fehlendes zählen, nachtragen oder den Lauf stoppen.",
      },
      maxCostUsd: {
        label: "Kostengrenze in USD",
        description:
          "Der Lauf hält an, bevor er mehr ausgibt. Was derselbe Lauf schon ausgegeben hat, zählt mit.",
      },
      force: {
        label: "Alles neu aufbauen",
        description:
          "Löscht zuerst alle Suchvektoren und berechnet sie neu. Nur nach einem Wechsel des Embedding-Modells.",
      },
    },
    submitButton: { label: "Starten", loadingText: "Läuft..." },
    state: {
      none: "Noch kein Lauf",
      running: "Läuft",
      done: "Abgeschlossen",
      stopped: "Gestoppt. Neu starten, um weiterzumachen.",
      costLimit:
        "An der Kostengrenze gestoppt. Grenze erhöhen, um weiterzumachen.",
    },
    response: {
      state: "Fertig",
      filled: "In die Suche aufgenommen",
      counted: "Gezählt, nichts geändert",
      accounts: "Gelesene Konten",
      accountsTotal: "Gelesene Konten",
      chats: "Chats",
      uploads: "Hochgeladene Dateien",
      searches: "Websuchen",
      gens: "Erzeugte Medien",
      skills: "Skills",
      tasks: "Aufgaben",
      vectors: "Einträge ohne Vektor",
      copiedText: "Einträge mit kopiertem Text",
      failed: "Fehlgeschlagen",
      costUsd: "Ausgegeben",
      estimatedUsd: "Geschätzte Kosten",
      limitUsd: "Grenze",
    },
    errors: {
      validation: {
        title: "Ungültige Eingabe",
        description: "Ungültige Anfrage",
      },
      network: {
        title: "Offline",
        description: "Server nicht erreichbar",
      },
      unauthorized: {
        title: "Nicht eingeloggt",
        description: "Erst anmelden",
      },
      forbidden: {
        title: "Nur für Admins",
        description: "Adminrechte nötig",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Ressource nicht gefunden",
      },
      server: {
        title: "Serverfehler",
        description: "Embedding-Dienst fehlgeschlagen",
      },
      unknown: {
        title: "Fehler",
        description: "Etwas ist schiefgelaufen",
      },
      unsavedChanges: {
        title: "Nicht gespeichert",
        description: "Erst speichern oder verwerfen",
      },
      conflict: {
        title: "Läuft bereits",
        description: "Ein Backfill läuft schon",
      },
    },
    success: { title: "Fertig", description: "Abgeschlossen" },
  },
};
