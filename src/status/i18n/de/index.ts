import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    status: "Systemstatus",
  },
  enums: {
    component: {
      platform: "Website und API",
      database: "Datenbank",
      aiChat: "KI-Chat",
    },
    state: {
      operational: "Läuft",
      degraded: "Eingeschränkt",
      down: "Ausfall",
      maintenance: "Wartung",
      noData: "Keine Daten",
    },
    impact: {
      minor: "Gering",
      major: "Schwer",
      maintenance: "Wartung",
    },
    incidentState: {
      scheduled: "Geplant",
      investigating: "Wird untersucht",
      identified: "Ursache gefunden",
      monitoring: "Unter Beobachtung",
      resolved: "Behoben",
    },
  },
  get: {
    title: "Systemstatus",
    titleShort: "Status",
    description:
      "Läuft alles? Aktueller Zustand von Website, Datenbank und KI-Chat, die Verfügbarkeit der letzten 90 Tage und jede Störung mit Verlauf.",
    success: "Status geladen",
  },
  page: {
    metaTitle: "Systemstatus",
    metaDescription:
      "Aktueller Zustand von Website, Datenbank und KI-Chat, die Verfügbarkeit der letzten 90 Tage und jede Störung mit Verlauf.",
  },
  fields: {
    overall: "Gesamt",
    checkedAt: "Letzte Prüfung",
    components: "Bereiche",
    incidents: "Störungen",
  },
  probe: {
    title: "Statusprüfung starten",
    titleShort: "Statusprüfung",
    description:
      "Prüft Website, Datenbank und KI-Chat einmal und speichert das Ergebnis für die Statusseite. Läuft sonst automatisch alle 5 Minuten.",
    dryRun: "Probelauf",
    dryRunHint: "Nur prüfen, nichts speichern.",
    checks: "Prüfungen",
    aiTurns: "KI-Antworten (30 Min.)",
    aiFailures: "Fehlgeschlagene KI-Antworten (30 Min.)",
    pruned: "Alte Prüfungen gelöscht",
    saved: "Gespeichert",
    submit: "Prüfung starten",
    success: "Prüfung abgeschlossen",
    taskDescription:
      "Alle 5 Minuten: Website, Datenbank und KI-Chat für die Statusseite prüfen.",
  },
  incidentCreate: {
    title: "Störung melden",
    titleShort: "Neue Störung",
    description:
      "Informiere Nutzer über einen Ausfall, eine Verlangsamung oder geplante Wartung. Die Meldung steht sofort auf der Statusseite, deine Nachricht ist der erste Eintrag.",
    submit: "Störung melden",
    success: "Störung gemeldet",
  },
  incidentUpdate: {
    title: "Störung aktualisieren",
    titleShort: "Neuer Stand",
    description:
      "Fügt dem Verlauf einen Schritt hinzu. „Behoben“ schließt die Störung, jeder andere Status öffnet sie wieder.",
    submit: "Stand veröffentlichen",
    success: "Stand veröffentlicht",
  },
  incident: {
    id: "Störung",
    title: "Überschrift",
    titleHint: "Was Nutzer merken, in wenigen Worten.",
    impact: "Auswirkung",
    impactHint:
      "Gering: langsamer oder teilweise gestört. Schwer: nicht nutzbar. Wartung: geplante Arbeiten.",
    components: "Betroffen",
    componentsHint: "Welche Teile des Dienstes betroffen sind.",
    componentsKeepHint: "Leer lassen, um die bisherige Auswahl zu behalten.",
    state: "Status",
    stateHint: "Wie weit die Arbeit ist.",
    message: "Nachricht",
    messageHint:
      "Was passiert ist und was Nutzer tun können. Öffentlich sichtbar.",
    startsAt: "Beginn",
    startsAtHint:
      "Leer heißt jetzt. Wartung mit Beginn in der Zukunft wird als geplant gespeichert.",
  },
  widget: {
    loading: "Status wird geladen…",
    latency: "{{ms}} ms",
    yes: "Ja",
    no: "Nein",
    overall: {
      operational: "Alle Systeme laufen",
      degraded: "Einige Systeme sind langsam oder teilweise gestört",
      down: "Aktuell gibt es einen Ausfall",
      maintenance: "Wartung läuft",
    },
    checkedAt: "Zuletzt geprüft {{time}}",
    noProbeYet: "Noch keine automatische Prüfung gelaufen.",
    openIncidents: "Aktuelle Störungen",
    components: "Bereiche",
    postIncident: "Störung melden",
    addUpdate: "Neuer Stand",
    uptime: "{{percent}} % verfügbar",
    noUptime: "Noch keine Verfügbarkeitsdaten",
    historyLabel: "Zustand pro Tag in den letzten {{days}} Tagen",
    daysAgo: "vor {{days}} Tagen",
    today: "Heute",
    pastIncidents: "Frühere Störungen (30 Tage)",
    noIncidents: "Keine Störungen in den letzten 30 Tagen.",
    since: "seit {{from}}",
    lasted: "{{from}} bis {{to}}",
  },
  errors: {
    validation: {
      title: "Eingabe prüfen",
      description: "Einige Felder fehlen oder sind ungültig.",
    },
    network: {
      title: "Verbindungsproblem",
      description:
        "Die Anfrage hat den Server nicht erreicht. Versuch es erneut.",
    },
    unauthorized: {
      title: "Anmeldung nötig",
      description: "Melde dich an, um die Statusseite zu ändern.",
    },
    forbidden: {
      title: "Nicht erlaubt",
      description:
        "Nur Admins können Störungen melden oder die Prüfung starten.",
    },
    notFound: {
      title: "Störung nicht gefunden",
      description: "Diese Störung gibt es nicht.",
    },
    server: {
      title: "Status nicht verfügbar",
      description:
        "Der Status konnte nicht geladen oder gespeichert werden. Versuch es erneut.",
    },
    unknown: {
      title: "Etwas ist schiefgelaufen",
      description:
        "Ein unerwarteter Fehler ist aufgetreten. Versuch es erneut.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichere oder verwirf zuerst deine Änderungen.",
    },
    conflict: {
      title: "Inzwischen geändert",
      description:
        "Jemand anderes hat die Störung geändert. Lade neu und versuch es erneut.",
    },
  },
};
