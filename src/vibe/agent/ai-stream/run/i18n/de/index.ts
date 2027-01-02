// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/de";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    selectEndpoint: "Endpunkt auswählen...",
    searchEndpoints: "Endpunkte suchen...",
    value: "{{value}}",
    selectEndpointHint: "Endpunkt auswählen, um Parameter zu konfigurieren.",
    resolvingEndpoint: "Endpunkt wird aufgelöst...",
    preCallsDescription:
      "Tool-Aufrufe vor dem Prompt. Ergebnisse werden als Kontext eingefügt.",
    addPreCall: "Pre-Call hinzufügen",
    preCalls: "Pre-Calls",
    instructions: "Anweisungen",
    instructionsTooltip: "System-Anweisungen überschreiben",
    preCallsTooltip: "Tool-Aufrufe vor der Ausführung",
    more: "Mehr",
    moreTooltip: "Erweiterte Optionen",
    ownPlan: "Eigenes Abo",
    ownPlanTooltip:
      "Über dein eigenes Claude-, ChatGPT- oder Gemini-Abo ausführen",
    emptyState: {
      title: "Skill oder Favorit auswählen",
      description:
        "Wähle unten ein Skill oder lade einen gespeicherten Favoriten. Das Modell wird automatisch aufgelöst.",
    },
    noResponse: "Keine Antwort",
    steps: "Schritte: {{steps}}",
    notSaved: "Nicht gespeichert: {{path}}. {{reason}}",
    cli: {
      submitting: "…",
      promptPrefix: "› ",
      skillPrefix: "Skill ",
      promptHint: "Enter: Senden  ·  Esc: Beenden  ·  Tab: Feld wechseln",
      promptPlaceholder: "Prompt eingeben...",
      skillLabel: "Skill: {{skill}}",
    },
  },
  answered: "Beantwortet",
  noFinalAnswer: "Keine abschließende Antwort",
  stoppedByProvider: "Vom Anbieter abgebrochen",
  idle: "Inaktiv",
  running: "Läuft",
  completed: "Abgeschlossen",
  interrupted: "Unterbrochen",
  failed: "Fehlgeschlagen",
  start: "Gestartet",
  message: "Nachricht",
  tool: "Werkzeugaktivität",
  category: "Agent",
  tags: {
    tasks: "Aufgaben",
  },
  agent: {
    name: {
      label: "Agentenname",
      description:
        "Optionaler dauerhafter Name (1 bis 40 Buchstaben, Ziffern, Binde- oder Unterstriche). Derselbe Name setzt das Gespräch fort.",
    },
    title: "Titel",
    status: "Status",
    cwd: "Arbeitsverzeichnis",
    threadId: "Gesprächs-ID",
    model: "Modell",
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Prüfe Name, Aufgabe und Optionen.",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Melde dich an, um mit deinen Agenten zu arbeiten.",
      },
      internal: {
        title: "Ausführung fehlgeschlagen",
        description: "Der Agent konnte nicht starten oder brach unerwartet ab.",
      },
      forbidden: {
        title: "Verboten",
        description: "Diese Agenten gehören jemand anderem.",
      },
      notFound: {
        title: "Nicht gefunden",
        description:
          "Agent, Aufgabendatei oder Arbeitsverzeichnis nicht gefunden.",
      },
      network: {
        title: "Netzwerkfehler",
        description:
          "Das Modell oder sein Anbieter ist gerade nicht erreichbar.",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Unerwarteter Fehler während der Ausführung.",
      },
      unsaved: {
        title: "Ungespeicherte Änderungen",
        description: "Konflikt durch ungespeicherte Änderungen erkannt.",
      },
      conflict: {
        title: "Konflikt",
        description:
          "Der Agent läuft noch oder hat die letzte Anfrage nicht bestätigt.",
      },
      confined:
        "Dieser Lauf arbeitet in {{folder}}. Ein Agent, den er startet, bekommt denselben Ordner und Zugriff oder weniger. Nenne nur Pfade darin, keine weitere Sandbox und kein Terminal.",
      busy: "{{name}} läuft noch. Schreib dem Agenten mit agent-say, stoppe ihn oder nimm einen anderen Namen.",
      missing:
        "Auf dieser Instanz gibt es keinen Agenten namens {{name}}. Ein Name gilt nur auf der Instanz, die den Agenten gestartet hat.",
      missingSimilar:
        "Auf dieser Instanz gibt es keinen Agenten namens {{name}}. Ähnliche Namen hier: {{names}}.",
      outOfPublicReach:
        "{{name}} ist kein Agent, den dieser Chat gestartet hat. Andere können lesen, was dieser Chat antwortet, deshalb erreicht er nur seine eigenen Agenten.",
      outOfReach:
        "{{name}} wurde nicht von diesem Lauf gestartet. Ein Lauf, der in {{folder}} arbeitet, erreicht nur seine eigenen Agenten, und davon nur die mit demselben Ordner und Zugriff oder weniger.",
      stopPending:
        "{{name}} hat den Stopp noch nicht bestätigt. Stoppe den Agenten noch einmal.",
      message:
        "Schreib eine Nachricht oder nenne eine Datei, nicht beides. Eine Nachricht hat höchstens 16.384 Zeichen.",
    },
  },
  say: {
    title: "Einem laufenden Agenten schreiben",
    titleShort: "Agenten schreiben",
    description:
      "Schreib einem deiner Agenten, über seinen Namen oder die Gesprächs-ID. Läuft er, liest er die Nachricht nach dem aktuellen Tool-Aufruf und handelt danach. Läuft er nicht, wird sie gespeichert und gelesen, sobald du ihn mit ai-run wieder startest.",
    notRunning:
      "{{name}} läuft gerade nicht. Deine Nachricht ist in seinem Chat gespeichert. Starte ihn mit ai-run, damit er sie liest und beantwortet.",
    success: {
      title: "Nachricht zugestellt",
      description: "Der laufende Agent hat die Nachricht.",
    },
    fields: {
      message: {
        label: "Nachricht",
        description: "Anweisung für den laufenden Durchlauf.",
      },
      messageFile: {
        label: "Nachrichtendatei",
        description:
          "Pfad zu einer Datei mit der Nachricht, relativ zum Arbeitsverzeichnis.",
      },
      queued: {
        label: "Wartet auf den nächsten Schritt oder Start des Agenten",
      },
      hint: {
        label: "Hinweis",
      },
      delivered: {
        label: "Zugestellt",
      },
    },
  },
  stop: {
    title: "Einen Agenten stoppen",
    titleShort: "Agent stoppen",
    description:
      "Stoppt die laufende Runde eines Agenten mit allen Befehlen, die er gerade ausführt. Unter demselben Namen kannst du sie später fortsetzen.",
    success: {
      title: "Agent gestoppt",
      description: "Die Runde und ihre Befehle sind beendet.",
    },
    fields: {
      interrupted: {
        label: "Gestoppt",
      },
      noInterrupt: {
        label: "Kein laufender Durchlauf",
      },
    },
  },
  list: {
    title: "KI-Agenten",
    titleShort: "KI-Agenten",
    description:
      "Zeige laufende und gespeicherte Agenten. Mit --name=<name> --lines=0 rufst du die letzte Abschlussantwort ohne Protokoll ab.",
    success: {
      title: "Agenten geladen",
      description: "Laufende und gespeicherte Agenten geladen.",
    },
    fields: {
      agents: {
        label: "Agenten",
      },
      noAgents: {
        label: "Noch keine benannten Agenten.",
      },
      lines: {
        label: "Protokollzeilen",
        description:
          "Mit einem Agentennamen und dem Wert 0 erhältst du die letzte Abschlussantwort ohne Protokoll.",
      },
      tail: {
        label: "Letzte Protokollzeilen",
      },
      emptyTail: {
        label: "Das Protokoll ist leer.",
      },
      lastMessage: {
        label: "Letzte Antwort",
      },
      lastError: {
        label: "Letzter Fehler",
      },
      startedAt: {
        label: "Startzeit",
      },
      finishedAt: {
        label: "Endzeit",
      },
    },
  },
  follow: {
    title: "Agenten verfolgen",
    description:
      "Die CLI streamt Agentenereignisse als JSON-Zeilen. Mit einer Cursor-Abfrage lassen sich Ereignisse auf jeder Oberfläche nachlesen.",
    since: "Nach Cursor",
    sinceDescription:
      "Letzten zurückgegebenen Cursor zum Fortsetzen verwenden. Mit 0 beginnt die Abfrage beim ersten Ereignis.",
    before: "Vor Cursor",
    beforeDescription:
      "Liest die Ereignisse vor diesem Cursor. Mit „end“ kommen die neuesten.",
    earlierCursor: "Cursor für ältere Ereignisse",
    showEarlier: "Frühere anzeigen",
    noEvents: "Noch keine Ereignisse.",
    poll: "Einmal abfragen",
    pollDescription: "Eine Seite mit Folgecursor abrufen und beenden.",
    events: "Ereignisse",
    cursor: "Cursor",
    nextCursor: "Folgecursor",
    more: "Weitere Ereignisse verfügbar",
    at: "Zeitpunkt",
    type: "Ereignis",
    text: "Nachricht oder Werkzeugaktivität",
    readFailed: "Die Chats der Agenten konnten nicht gelesen werden.",
  },
  models: { names: modelTranslations.names },
};
