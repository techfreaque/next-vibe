import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    total: "Alle Abos",
  },
  get: {
    title: "Abonnement-Übersicht",
    titleShort: "Dashboard",
    description: "Aktive, auslaufende und Test-Abos",
    period: "Zeitraum",
    errors: {
      unauthorized: {
        title: "Anmeldung erforderlich",
        description: "Bitte melde dich an, um dein Abonnement zu sehen",
      },
      validation: {
        title: "Ungültige Eingabe",
        description: "Ungültige Parameter",
      },
      forbidden: {
        title: "Kein Zugriff",
        description: "Du hast keine Berechtigung, dies anzusehen",
      },
      server: {
        title: "Serverfehler",
        description: "Abonnementdaten konnten nicht geladen werden",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Etwas Unerwartetes ist passiert",
      },
      conflict: { title: "Konflikt", description: "Datenkonflikt" },
      network: {
        title: "Verbindungsfehler",
        description: "Überprüfe deine Internetverbindung",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Kein Abonnement gefunden",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Du hast ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Geladen",
      description: "Abonnementdaten geladen",
    },
    response: {
      activeCount: "Derzeit aktive Abos",
      cancelingCount: "Abos, die bald enden",
      trialCount: "Abos in der Testphase",
      totalCount: "Gesamt",
    },
  },
  widget: {
    renewalDiagnostics: "Verlängerungen und Zahlungsfehler",
    mySubscription: "Mein Abonnement",
    manage: "Verwalten",
  },
  figures: {
    title: "Abozahlen",
    description: "Aktive, gekündigte und Testabos als Zahlen für Übersichten.",
    only: "Nur diese Zahlen",
    byStatus: "Abos nach Status",
    byInterval: "Laufende Abos nach Abrechnung",
    interval: "Abrechnung",
    status: "Status",
    count: "Abos",
    canceledWithReason: "Kündigungen mit Grund",
    cancelReasons: "Warum Abos gekündigt wurden",
    cancelAnswers: "Antworten nach der Kündigung",
    reason: "Grund",
    plans: "Abos",
    followUps: "Weitere Antworten",
    words: "In eigenen Worten",
    canceledAt: "Gekündigt",
    plan: "Abo",
    cancellations: "Kündigungen",
    cancelCostly: "Modelle, die zu teuer waren",
    paidPerAnswer: "Bezahlt pro Antwort",
    model: "Modell",
  },
};
