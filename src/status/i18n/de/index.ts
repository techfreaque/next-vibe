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
    metaTitle: "KI-Status: Sind ChatGPT, Claude, Gemini oder Grok gestört?",
    metaDescription:
      "Was OpenAI, Anthropic, Google und xAI gerade über ihre KIs melden, jede Minute aktualisiert. Dazu der Status von {{appName}} mit der Verfügbarkeit der letzten 90 Tage.",
    aiMetaTitle: "{{name}}-Störung? Der aktuelle Status",
    aiMetaDescription:
      "Was {{maker}} gerade über {{name}} meldet, jede Störung der letzten {{days}} Tage, woran Sie erkennen, ob es nur an Ihnen liegt, und welches Modell inzwischen antwortet.",
    aiHeading: "Ist {{name}} gestört?",
    keywords: "ki status",
    aiKeywords: "{{name}} störung, ist {{name}} down, {{name}} status",
    otherAis: "Suchen Sie eine andere KI?",
  },
  ai: {
    title: "Ist Ihre KI gestört?",
    titleShort: "KI-Status",
    description:
      "Was die Hersteller von ChatGPT, Claude, Gemini, Grok, DeepSeek und Perplexity gerade über ihre eigenen Dienste melden, die letzten Tage und ein Modell, das hier inzwischen antwortet.",
    service: "KI",
    serviceHint: "Welche KI Sie sehen möchten. Leer lassen für alle.",
    names: {
      chatgpt: "ChatGPT",
      claude: "Claude",
      gemini: "Gemini",
      grok: "Grok",
      deepseek: "DeepSeek",
      perplexity: "Perplexity",
    },
    state: {
      ok: "Keine Störung gemeldet",
      problem: "Störung gemeldet",
      outage: "Ausfall gemeldet",
      unknown: "Gerade nicht lesbar",
      noData: "Keine Daten",
    },
    verdict: {
      ok: "{{maker}} sagt nein.",
      problem: "Ja, teilweise.",
      outage: "Ja.",
      unknown: "Das wissen wir nicht.",
    },
    answer: {
      ok: "Die offizielle Statusseite zeigt keine Störung bei {{name}}.",
      problem: "{{maker}} meldet eine Störung bei {{name}}.",
      outage: "{{maker}} meldet einen Ausfall von {{name}}.",
      unknown:
        "Die Statusseite von {{maker}} ist gerade nicht lesbar. Deshalb fehlen hier auch die letzten Tage.",
    },
    since: "Seit {{time}}",
    readAt: "Quelle: Statusseite von {{maker}}, {{time}}",
    openSource: "Offizielle Statusseite öffnen",
    lastProblem: "Letzte gemeldete Störung: {{time}}",
    lag: "Bei Ihnen geht es trotzdem nicht? Offizielle Seiten hinken manchmal hinterher.",
    steps: "Diese vier Schritte probieren",
    affected: "Betroffen: {{parts}}",
    answeredHour:
      "Modelle von {{maker}} haben hier in der letzten Stunde geantwortet.",
    answeredDay:
      "Modelle von {{maker}} haben hier in den letzten 24 Stunden geantwortet.",
    answeredNote: "Über die App von {{name}} sagt das nichts.",
    alternative: {
      title: "In der Zwischenzeit weiterarbeiten",
      titleIdle: "Brauchen Sie jetzt eine Antwort?",
      sameMaker:
        "{{model}} auf {{app}} ist auch ein Modell von {{maker}}. Es hat seit Beginn der Störung geantwortet.",
      other: "{{model}} auf {{app}} liest Text und Bilder und schreibt Code.",
      answeredHour: "Das Modell hat in der letzten Stunde geantwortet.",
      free: "Kostenlos ausprobieren, ohne Konto.",
      button: "{{model}} jetzt fragen",
    },
    daysTitle: "Die letzten {{days}} Tage",
    daysSummary: "Tage mit gemeldeter Störung: {{count}} von {{days}}",
    pickDay: "Wählen Sie einen Tag, um die Meldungen zu sehen.",
    incidentsTitle: "Was {{maker}} gemeldet hat",
    noIncidents: "Nichts in den letzten {{days}} Tagen.",
    ongoing: "Noch offen",
    took: "{{duration}} nach der Meldung geschlossen",
    solved: "Behoben",
    tips: {
      title: "Liegt es nur an Ihnen?",
      privateWindow:
        "Öffnen Sie {{name}} in einem privaten Fenster. Geht es dort, melden Sie sich ab und wieder an oder löschen Sie die Cookies der Seite.",
      network:
        "Wechseln Sie vom WLAN zu mobilen Daten und schalten Sie das VPN aus. Hilft das, liegt es an Ihrem Netz.",
      device:
        "Nehmen Sie die App statt der Website oder umgekehrt. Oft ist nur eines von beiden betroffen.",
      newChat:
        "Beginnen Sie einen neuen Chat. Ein sehr langer Chat kann scheitern, während ein neuer funktioniert.",
    },
    source: {
      title: "Woher die Angaben kommen",
      body: "Unser Server liest den öffentlichen Status-Feed von {{maker}} höchstens einmal pro Minute. Oben steht, was {{maker}} selbst sagt, nicht was wir vermuten.",
      gemini:
        "Google meldet Gemini im Status-Dashboard von Workspace. Eine Störung der privaten Gemini-App kann dort fehlen.",
    },
    listTitle: "Sind andere KIs gestört?",
    listIntro:
      "Was jeder Hersteller über seinen eigenen Dienst sagt. Die Balken zeigen die letzten {{days}} Tage.",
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
