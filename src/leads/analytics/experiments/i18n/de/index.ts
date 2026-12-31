import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    experimentPrimary: "Testergebnis je Variante",
  },
  tags: {
    leads: "leads",
    analytics: "analytics",
    experiments: "experiments",
  },
  enums: {
    experiment: {
      all: "Alle Experimente",
      modelStarterV1: "Modell-Starter-Prompts (v1)",
      pricingGuestSignupV1: "Gastkarte Preisseite (v1)",
      lowCreditPackNudgeV1: "Paket-Hinweis bei niedrigem Guthaben (v1)",
      guestCreditWallV1: "Hilfe an der Gast-Credit-Grenze (v1)",
    },
    gateStatus: {
      underpowered: "Zu kleine Stichprobe",
      instrumentationAlert: "Messwarnung",
      winner: "Gewinner",
      retire: "Beenden",
      keepRunning: "Weiterlaufen lassen",
    },
  },
  get: {
    title: "Wachstumsexperimente",
    titleShort: "Experimente",
    description:
      "Tageswerte und Gesamtauswertung aktiver Wachstumsexperimente: menschliche Kontakte, CTA-Klicks, ausgereifte Ergebnisse, SRM-Prüfung und 95-%-Konfidenzintervalle.",
    fields: {
      experiment: {
        label: "Experiment",
        description: "Sieh dir alle Experimente an oder wähle eines aus.",
      },
      startedAt: {
        label: "Berichtsbeginn (UTC)",
        description: "Gib Datum und Uhrzeit in UTC im ISO-8601-Format ein.",
      },
    },
    response: {
      startedAt: "Startzeit (UTC)",
      queriedAt: "Abgefragt am (UTC)",
      experiments: "Experiment-Zusammenfassung",
      daily: "Tageswerte (UTC)",
    },
    errors: {
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Für Experimentdaten als Admin anmelden.",
      },
      validation: {
        title: "Ungültige Parameter",
        description:
          "Gib ein gültiges Datum mit Uhrzeit im ISO-8601-Format ein, zum Beispiel 2026-11-28T01:19:00Z.",
      },
      server: {
        title: "Auswertung fehlgeschlagen",
        description: "Die Experiment-Auswertung konnte nicht berechnet werden.",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Unerwarteter Fehler beim Laden der Experimentdaten.",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Server nicht erreichbar.",
      },
      forbidden: {
        title: "Kein Zugriff",
        description: "Nur für Admins zugänglich.",
      },
      notFound: {
        title: "Keine Daten",
        description: "Keine Experimentdaten für diese Abfrage gefunden.",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Filteränderungen anwenden oder verwerfen.",
      },
      conflict: {
        title: "Konflikt",
        description: "Daten wurden geändert. Ansicht aktualisieren.",
      },
    },
    success: {
      title: "Experimente geladen",
      description: "Auswertung der Wachstumsexperimente berechnet.",
    },
  },
  widget: {
    loading: "Lade Experimentdaten...",
    dailyTitle: "Tagesverlauf (UTC)",
    colExperiment: "Experiment",
    colArm: "Variante",
    colDay: "UTC-Tag",
    colCrossovers: "Wechsler",
    colModelUse24h: "Modellnutzung 24h",
    colChat24h: "Erstchat 24h",
    colPackRefunds: "Paket-Erstattungen",
    metric: "Kennzahl",
    sampleSize: "Auswertbare Stichprobe",
    gate: "Auswertung",
    liftLabel: "Testgruppe minus Kontrollgruppe",
    intervalLabel: "95-%-Konfidenzintervall",
    noInterval: "Zu wenige Daten",
    unavailable: "Nicht verfügbar",
    armDetails: "Gruppendetails",
    srmLabel: "Verteilung menschlicher Zugriffe (p-Wert)",
    dailySignups: "Beobachtete Anmeldungen innerhalb von 7 Tagen",
    dailyPackBuyers: "Beobachtete Paketkäufer",
    colRaw: "Alle Einblendungen",
    colHuman: "Einblendungen für Menschen",
    colClicks: "Klicks auf die Schaltfläche",
    colMature24h: "Volle 24 Stunden beobachtet",
    colMature7d: "Volle 7 Tage beobachtet",
    colSignups7d: "Anmeldungen (volle 7 Tage / beobachtet)",
    colPackBuyers: "Paketkäufer (volle 7 Tage / beobachtet)",
    colPaidObs: "Beobachtete zahlende Nutzer",
    colPackNetUsd: "Nettoerlös aus Paketen (USD)",
    empty: "In diesem Zeitraum gab es keine täglichen Einblendungen.",
    intervalRange: "{{low}} bis {{high}}",
    percentagePoints: "{{value}} Pp.",
    reportWindow: "{{start}} – {{end}} (UTC)",
    arm: {
      control: "Kontrolle",
      treatment: "Testgruppe",
    },
    lifecycle: {
      active: "Aktiv",
      ended: "Abgeschlossen",
      pending_approval: "Wartet auf Freigabe",
    },
    primaryMetric: {
      usedModel24h: "Modellnutzung innerhalb von 24 Stunden",
      signedUp7d: "Anmeldung innerhalb von 7 Tagen",
      netPackRevenue7dUsd:
        "Nettoerlös aus Paketen je Teilnehmer in 7 Tagen (USD)",
    },
  },
};
