// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/de";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    settings: "Einstellungen",
  },
  voices: {
    MALE: "Männliche Stimme",
    FEMALE: "Weibliche Stimme",
  },
  enums: {
    viewMode: {
      linear: "Linear",
      threaded: "Verschachtelt",
      flat: "Flach",
      debug: "Debug",
    },
    detailsDisplay: {
      auto: "Automatisch (offen, solange die KI arbeitet)",
      compact: "Kompakt",
      expanded: "Immer aufgeklappt",
      collapsed: "Immer zugeklappt",
      answersOnly: "Nur Antworten",
      hidden: "Ausgeblendet (nur Fragen und Antworten)",
    },
    provider: {
      AUTO: "Automatisch",
      BRAVE: "Brave",
      MOJEEK: "Mojeek",
      YEP: "Yep",
      KAGI: "Kagi",
    },
  },
  get: {
    automationTitle: "Hintergrund-Automatisierung",
    fields: {
      section: {
        label: "Bereich",
      },
    },
    title: "Einstellungen",
    titleShort: "Chat-Einstellungen",
    description: "Benutzereinstellungen und Präferenzen abrufen",
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Anfrageparameter",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Verbindung zum Server fehlgeschlagen",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description:
          "Sie müssen angemeldet sein, um auf Einstellungen zuzugreifen",
      },
      forbidden: {
        title: "Verboten",
        description: "Sie haben keine Berechtigung für diese Ressource",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Einstellungen nicht gefunden",
      },
      server: {
        title: "Serverfehler",
        description: "Fehler beim Abrufen der Einstellungen",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Sie haben nicht gespeicherte Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Ein Konflikt mit dem aktuellen Zustand ist aufgetreten",
      },
    },
    success: {
      title: "Erfolg",
      description: "Einstellungen erfolgreich abgerufen",
    },
  },
  post: {
    title: "Einstellungen speichern",
    titleShort: "Einstellungen",
    description: "Benutzereinstellungen und Präferenzen aktualisieren",
    container: {
      title: "Chat-Einstellungen",
    },
    selectedModel: {
      label: "Ausgewähltes Modell",
    },
    selectedSkill: {
      label: "Ausgewählter Skill",
    },
    activeFavoriteId: {
      label: "Aktiver Favorit",
    },
    ttsLanguage: "Sprache der Stimme",
    sttLanguage: "Sprache der Aufnahme",
    ttsAutoplay: {
      label: "TTS Autoplay",
    },
    viewMode: {
      label: "Ansichtsmodus",
    },
    conversationLength: {
      title: "Gesprächslänge",
      description:
        "Über diesem Limit werden ältere Nachrichten zusammengefasst: Ein höherer Wert behält mehr vom Chat im Wortlaut und kostet mehr pro Antwort.",
      tooltipTitle: "Was zum Limit zählt",
      tooltipBody:
        "Alles, was die KI für eine Antwort liest, nicht nur deine Nachrichten. Anhänge, der Skill und die Tool-Liste belegen einen Teil davon. Würde eine Zusammenfassung zu wenig einsparen, wartet sie.",
      tooltipModelCap: "Das aktuelle Modell unterstützt bis zu {cap} Token.",
      default: "Standard",
      tokens: "Token",
      modelMax: "Modell-Maximum",
      resetToDefault: "Auf Standard zurücksetzen ({value})",
      cheaper: "günstiger",
      longer: "länger",
      barCheap: "Niedrigere Kosten · kürzeres Gespräch",
      barBalanced: "Kosten und Länge ausgewogen",
      barRich: "Längeres Gespräch · höhere Kosten",
      barMax: "Längstes Gespräch · höchste Kosten",
    },
    detailsDisplay: {
      label: "Denkprozess und Werkzeugaufrufe",
      description:
        "So erscheinen Denkschritte und Werkzeugaufrufe im Chat. „Kompakt“ bündelt alle Schritte in einer Zeile über der Antwort.",
    },
    turnStepLimit: {
      save: "Speichern",
      label: "Schritte pro Antwort",
      description:
        "So viele Runden mit Werkzeugaufrufen darf die KI ausführen, bevor sie pausiert. Wähle 5 bis 500.",
    },
    monthlyCreditLimit: {
      refused:
        "Diese Anfrage würde dein monatliches Credit-Limit überschreiten. Ändere das Limit in den Einstellungen, um weitere kostenpflichtige Anfragen zu starten.",
      label: "Monatliches Credit-Limit",
      description:
        "Das Limit gilt für Chats, Tools, API-Aufrufe und Subagenten, die über dieses Konto abgerechnet werden. Es wird am Monatsersten um 00:00 UTC zurückgesetzt.",
    },
    turnCreditLimit: {
      label: "Credits pro Antwort",
      description:
        "So viele Credits darf eine Antwort samt Werkzeugaufrufen verbrauchen, bevor die KI pausiert. 0 heißt: kein Limit.",
      save: "Speichern",
      noLimit: "Kein Limit",
    },
    codingAgent: {
      label: "Coding-Agent",
      description: "Schreibt und ändert Code, wenn ein Chat ihn braucht.",
      choose: "Agent auswählen",
      skillDefault: "Standard von Vibe Coder",
      consentMissing:
        "Schalte „Unzensierte Modelle“ ein, damit dieses Modell läuft.",
      subscription: "Dein {{name}}-Abo",
      signedOut:
        "{{name}} ist abgemeldet. Melde dich neu an oder wähle einen anderen Agenten.",
      usedNext: "als Nächstes dran",
      accounts: "Konten",
      connect: "Verbinden",
      notConnected: "Nutze dein Abo {{plan}} statt Credits.",
      favoriteGone:
        "Dieser Favorit wurde gelöscht. Wähle einen anderen Agenten.",
      modelGone: "Dieses Modell gibt es nicht mehr. Wähle ein anderes.",
      openCodeGone:
        "Für OpenCode gibt es kein Modell mehr. Wähle einen anderen Agenten.",
      optionUnsupported: "Dieses Modell unterstützt die Einstellung nicht.",
      folderMissing:
        "Den Ordner {{folder}} gibt es auf diesem Computer nicht. Prüfe den Pfad.",
      subscriptionsFailed: "Deine Abos konnten nicht gelesen werden.",
      retry: "Erneut versuchen",
      quota: {
        left: "diese Woche noch {{percent}} % übrig",
        usedUp: "aufgebraucht bis {{time}}",
      },
      sections: {
        subscriptions: "Deine Abos",
        favorites: "Favoriten",
        credits: "Mit Credits bezahlt",
      },
      options: {
        fromFavorite: "Wie im Favoriten gespeichert",
        noFolder: "Kein Projektordner",
      },
    },
    searchProvider: {
      label: "Suchanbieter",
      description:
        "Deine bevorzugte Suchmaschine. Auto probiert Brave, dann Mojeek, Yep und Kagi und nimmt den ersten Anbieter, der konfiguriert ist und Ergebnisse liefert.",
    },
    pulseCost: {
      last: "Letzte berechnete Sitzung: {{last}} Credits.",
      average:
        "Letzte berechnete Sitzung: {{last}} Credits. Schnitt der letzten {{sessions}}: {{average}}.",
    },
    dreaming: {
      title: "Träumen",
      description:
        "Die KI sortiert deinen Kopf im Schlaf - konsolidiert Erinnerungen, räumt Dokumente auf, hebt hervor, was zählt.",
      toggle: {
        label: "Träumen aktivieren",
      },
      schedule: {
        label: "Zeitplan",
        options: {
          nightlyAt2: "2:00 Uhr täglich",
          weekdaysAt2: "2:00 Uhr werktags",
          weekdaysAt8: "8:00 Uhr werktags",
          every6h: "Alle 6 Stunden",
          every12h: "Alle 12 Stunden",
        },
      },
      favoriteId: {
        label: "Favoriten-Slot",
        defaultOption: "Standard (Thea)",
      },
      prompt: {
        label: "Session-Anweisung",
        placeholder:
          "Worauf soll sich Thea in dieser Session konzentrieren? Leer lassen für den Standard.",
        defaultPrompt:
          "Starte deine Träum-Session. Reorganisiere und konsolidiere den Cortex - Erinnerungen, Dokumente, Threads. Hinterlasse alles sauberer und geordneter.",
      },
      lastRun: "Letzter Lauf:",
      neverRun: "Noch nie ausgeführt",
      folderLink: "Träume-Ordner öffnen",
      nightCost: {
        one: "Deine letzte Nacht hat {{credits}} Credits gekostet.",
        usual:
          "Eine Nacht kostet dich meist {{credits}} Credits, gemessen an deinen letzten {{nights}} Nächten.",
        none: "Der Preis hängt davon ab, wie viel du am Tag geschrieben hast. Nach der ersten Nacht steht hier, was sie dich gekostet hat.",
        onlyNew: "Geträumt wird nur, wenn es etwas Neues gibt.",
      },
      sessionCost:
        "Pro Sitzung: höchstens {{steps}} Schritte. Stoppt, sobald {{cap}} Credits überschritten sind.",
      runNow: "Jetzt ausführen",
    },
    autopilot: {
      title: "Autopilot",
      description:
        "Die KI arbeitet deine Warteschlange ab, während du weg bist - nächste Schritte, laufende Projekte, Aufgaben im Rückstand.",
      toggle: {
        label: "Autopilot aktivieren",
      },
      schedule: {
        label: "Zeitplan",
        options: {
          nightlyAt2: "2:00 Uhr täglich",
          weekdaysAt2: "2:00 Uhr werktags",
          weekdaysAt8: "8:00 Uhr werktags",
          every6h: "Alle 6 Stunden",
          every12h: "Alle 12 Stunden",
        },
      },
      favoriteId: {
        label: "Favoriten-Slot",
        defaultOption: "Standard (Thea)",
      },
      prompt: {
        label: "Session-Anweisung",
        placeholder:
          "Worauf soll sich Hermes in dieser Session konzentrieren? Leer lassen für den Standard.",
        defaultPrompt:
          "Starte deine Autopilot-Session. Mach weiter, wo aktive Projekte stehen - nächste Schritte vorantreiben, Warteschlange abarbeiten, Dinge in Bewegung halten.",
      },
      lastRun: "Letzter Lauf:",
      neverRun: "Noch nie ausgeführt",
      folderLink: "Autopilot-Ordner öffnen",
      sessionCost:
        "Pro Sitzung: höchstens {{steps}} Schritte. Stoppt, sobald {{cap}} Credits überschritten sind.",
      runNow: "Jetzt ausführen",
    },
    mama: {
      title: "Plattform-Herzschlag",
      description:
        "Thea überwacht deine Produktionsinstanz - prüft die Gesundheit, treibt Features voran, kümmert sich um Marketing, sendet Neuigkeiten. Ein gemeinsamer Slot für alle Admins.",
      toggle: {
        label: "Mama-Modus aktivieren",
      },
      schedule: {
        label: "Zeitplan",
        options: {
          every4h: "Alle 4 Stunden",
          every6h: "Alle 6 Stunden",
          every12h: "Alle 12 Stunden",
          daily: "Täglich um Mitternacht",
        },
      },
      prompt: {
        label: "Session-Prompt",
        placeholder:
          "Worauf soll Thea sich konzentrieren? Leer lassen für Standard.",
        defaultPrompt:
          "Starte deine Mama-Session. Prüfe den Plattformzustand, überprüfe Fehlerprotokolle, bringe ausstehende Feature-Arbeit voran und erstelle nötige Ankündigungen. Hinterlasse eine Zusammenfassung in /documents/mama/log/.",
      },
      lastRun: "Letzter Lauf:",
      neverRun: "Noch nie ausgeführt",
      runNow: "Jetzt ausführen",
    },
    webPinnedTools: {
      label: "In Seitenleiste angeheftete Tools",
    },
    errors: {
      scheduleTooFrequent: {
        title: "Zeitplan zu häufig",
        description:
          "Hintergrund-Sitzungen laufen höchstens alle {{minutes}} Minuten. Jeder Lauf ist eine kostenpflichtige KI-Sitzung. Wähle einen stündlichen oder täglichen Zeitplan.",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Einstellungen",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Einstellungen konnten nicht gespeichert werden",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description:
          "Sie müssen angemeldet sein, um Einstellungen zu aktualisieren",
      },
      forbidden: {
        title: "Verboten",
        description:
          "Sie haben keine Berechtigung, Einstellungen zu aktualisieren",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Einstellungen nicht gefunden",
      },
      server: {
        title: "Serverfehler",
        description: "Einstellungen konnten nicht gespeichert werden",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Sie haben nicht gespeicherte Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Einstellungskonflikt aufgetreten",
      },
    },
    success: {
      title: "Einstellungen gespeichert",
      description: "Ihre Einstellungen wurden erfolgreich gespeichert",
    },
  },
  patch: {
    chatModel: {
      label: "Chat-Modell",
      placeholder: "Systemstandard",
    },
  },
  models: { names: modelTranslations.names },
};
