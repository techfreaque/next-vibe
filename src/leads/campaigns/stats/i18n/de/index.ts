import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/de";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  title: "Ergebnisse aller E-Mails",
  description:
    "Sieh, wie viele E-Mails deine Empfänger bekommen, geöffnet oder angeklickt haben.",
  enums: {
    emailJourneyVariantFilter: {
      all: "Alle",
      uncensoredConvert: "Unzensierter Konverter",
      sideHustle: "Nebenverdienst",
      quietRecommendation: "Stille Empfehlung",
      signupNurture: "E-Mails nach der Anmeldung",
      retention: "Kundenbindung",
      winback: "Rückgewinnung",
      newsletterMay2026: "Rundbrief Mai 2026",
      newsletterNov2026: "Rundbrief November 2026",
    },
    emailJourneyVariant: {
      uncensoredConvert: "Unzensierter Konverter",
      sideHustle: "Nebenverdienst",
      quietRecommendation: "Stille Empfehlung",
      signupNurture: "E-Mails nach der Anmeldung",
      retention: "Kundenbindung",
      winback: "Rückgewinnung",
      newsletterMay2026: "Rundbrief Mai 2026",
      newsletterNov2026: "Rundbrief November 2026",
    },
    emailCampaignStageFilter: {
      all: "Alle",
    },
    emailCampaignStage: {
      notStarted: "Nicht gestartet",
      initial: "Erster Kontakt",
      followup1: "Nachfassung 1",
      followup2: "Nachfassung 2",
      followup3: "Nachfassung 3",
      nurture: "Pflege",
      reactivation: "Reaktivierung",
    },
  },
  get: {
    title: "Ergebnisse aller E-Mails",
    titleShort: "Kampagnen",
    description:
      "Vergleiche, wie viele E-Mails je Folge, Stufe und Sprache verschickt, geöffnet und angeklickt wurden. Die Zahlen führen zu den passenden Kontakten.",
    fields: {
      journeyVariant: {
        label: "E-Mail-Folge",
        description: "Nur diese E-Mail-Folge",
        placeholder: "Jede E-Mail-Folge",
      },
      stage: {
        label: "Stufe",
        description: "Nur E-Mails dieser Kampagnenstufe",
        placeholder: "Jede Stufe",
      },
      locale: {
        label: "Sprache",
        description: "Grenze die Übersicht nach der Sprache der E-Mails ein.",
        placeholder: "Jede Sprache",
      },
    },
    response: {
      variantTrend: "Gesendet nach E-Mail-Folge",
      window: "Zeitraum",
      engine: "Versandstatus",
      queue: "Wartende E-Mails",
      kpis: "Kennzahlen",
      totals: "Summen",
      trend: "Gesendet, geöffnet, geklickt",
      problems: "Fehler, unzustellbare E-Mails, Abmeldungen",
      funnel: "Vom Versand zum Klick",
      byVariant: "Nach E-Mail-Folge",
      byStage: "Nach Stufe",
      byLocale: "Nach Sprache",
      topErrors: "Häufigste Sendefehler",
    },
    errors: {
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Melde dich an, um die Ergebnisse zu sehen.",
      },
      forbidden: {
        title: "Verboten",
        description: "Keine Berechtigung",
      },
      server: {
        title: "Serverfehler",
        description: "Fehler beim Abrufen der Statistiken",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unbekannter Fehler ist aufgetreten",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Eingabeparameter",
      },
    },
    success: {
      title: "Statistiken abgerufen",
      description: "Kampagnenstatistiken erfolgreich abgerufen",
    },
  },
  widget: {
    noSends: "In diesem Zeitraum wurde keine E-Mail versendet.",
    bounceProcessingOff:
      "Unzustellbare E-Mails werden gerade nicht erfasst. Ihre Zahl kann höher sein.",
    groups: {
      now: "Jetzt",
      period: "Im gewählten Zeitraum",
    },
    stuck: "Kein Versand im Zeitraum",
    title: "Ergebnisse aller E-Mails",
    loading: "Kampagnenzahlen werden geladen...",
    filters: "Filter",
    openQueue: "Wartende E-Mails ansehen",
    empty: "Keine Sendungen in diesem Zeitraum.",
    emptySendingOff:
      "Keine Sendungen in diesem Zeitraum. Der Versand ist aus, siehe oben.",
    noProblems:
      "Keine Fehler, unzustellbare E-Mails oder Abmeldungen in diesem Zeitraum.",
    noErrors: "Keine Sendefehler in diesem Zeitraum.",
    sentNoteOff:
      "Der Versand ist ausgeschaltet. Deshalb gehen zurzeit keine fälligen E-Mails raus.",
    errors: {
      duplicate: "Übersprungen: doppelter Empfänger",
      statusChange: "Übersprungen: Kontakt ist jetzt {{status}}",
    },
    engine: {
      dryRun: "Testmodus",
      dryRunNote: "Im Testmodus werden keine echten E-Mails verschickt.",
      delayed: "Versand verzögert",
      delayedNote: "Prüf den Zeitplan und die letzten Versandversuche.",
      waiting: "Erster Lauf steht aus",
      waitingNote: "Der Versand ist geplant. Der erste Lauf steht noch aus.",
      details: "Automatisierungsdetails",
      missingSummary: "Für den Versand fehlt ein Zeitplan.",
      disabledSummary: "Der Versand ist deaktiviert.",
      starterOff:
        "Die Automatik nimmt gerade keine neuen Kontakte in eine E-Mail-Folge auf.",
      otherPath: "Diese E-Mails wurden als Rundbrief oder von Hand versendet.",
      openDispatcher: "Versandeinstellungen ansehen",
      neverSent: "Noch nie wurde eine Kampagnen-E-Mail gesendet.",
      lastSend: "Letzter Versand {{when}}. Gesendet in 24 h: {{count}}.",
      offTitle: "Versand ist aus",
      failingTitle: "{{count}} Versandversuche in Folge fehlgeschlagen",
      onTitle: "Versand läuft",
      missing:
        "{{count}} E-Mails sind fällig. Lege einen Zeitplan fest, damit sie verschickt werden.",
      disabled:
        "Der automatische Versand ist aus. {{count}} fällige E-Mails warten.",
      on: "Letzter Lauf {{last}}, nächster Lauf {{next}}.",
      noError: "Keine Fehlermeldung gespeichert.",
      openDue: "{{count}} Kontakte zeigen",
      state: {
        dryRun: "Testmodus",
        delayed: "Versand verzögert",
        waiting: "Erster Lauf steht aus",
        missing: "nicht eingeplant",
        disabled: "deaktiviert",
        failing: "fehlerhaft",
        running: "läuft",
      },
    },
    queue: {
      oldestBiggest:
        "{{emails}} Kontakte. Größter Rückstau: {{journey}} ({{count}} E-Mails)",
      stuckClaims: "Stockender Versand",
      stuckClaimsHint: "Der Versand wurde begonnen, aber noch nicht bestätigt.",
      stuckDaysHint: "Fällig seit {{when}}",
      stuckDays: "Älteste fällig, Tage",
      nothingScheduled: "Nichts geplant",
      dueNow: "Fällige E-Mails",
      oldest: "{{emails}} Kontakte warten",
      nothingDue: "Nichts wartet",
      scheduled: "Für später geplant",
      scheduledHint: "{{count}} in den nächsten 24 h, nächste {{when}}",
    },
    kpi: {
      bouncedOff:
        "{{rate}} der verschickten E-Mails kamen zurück. Weitere Rückläufer können fehlen, weil die Erfassung aus ist.",
      ofSentRate: "{{rate}} der gesendeten",
      skippedHint:
        "{{count}} übersprungen, weil die Adresse doppelt war oder sich der Kontaktstatus geändert hat.",
      sent: "Gesendet",
      openRate: "Öffnungsrate",
      clickRate: "Klickrate",
      ofSent: "{{count}} der gesendeten E-Mails",
      unsubscribed: "Abgemeldet",
      bounced: "Unzustellbar",
      failed: "Sendefehler im Zeitraum",
    },
    series: {
      sent: "Gesendet",
      opened: "Geöffnet",
      clicked: "Geklickt",
      failed: "Sendefehler",
      bounced: "Unzustellbar",
      unsubscribed: "Abgemeldet",
    },
    charts: {
      errorsHint:
        "{{count}} ausgelassene E-Mails wegen doppelter Adressen oder geändertem Kontaktstatus sind hier nicht gezählt.",
      variantTrendHint: "Gesendete E-Mails pro Intervall, nach E-Mail-Folge",
      variantTrend: "Gesendet nach E-Mail-Folge",
      trend: "Gesendet, geöffnet, geklickt",
      trendHint:
        "Nach Versandtag: gesendete E-Mails und wie viele davon später geöffnet oder geklickt wurden. Tag anklicken für diese Kontakte.",
      problems: "Probleme",
      problemsHint:
        "Fehlgeschlagene Sendungen, unzustellbare E-Mails und Abmeldungen pro Intervall",
      funnel: "Vom Versand zum Klick",
      funnelHint: "Im Zeitraum gesendete E-Mails und was Empfänger damit taten",
      byVariant: "Nach E-Mail-Folge",
      byVariantHint:
        "Die Sendungen stammen aus dem gewählten Zeitraum. Fällige E-Mails warten gerade auf den Versand.",
      byStage: "Nach Stufe",
      byLocale: "Nach Sprache",
      errors: "Sendefehler",
    },
    columns: {
      failed: "Sendefehler",
      sent: "Gesendet",
      openRate: "Öffn.",
      clickRate: "Klick",
      unsubscribed: "Abm.",
      bounced: "Unzustellbar",
      due: "Fällige E-Mails",
      variant: "E-Mail-Folge",
      stage: "Stufe",
      locale: "Sprache",
      error: "Fehler",
      count: "Anzahl",
    },
    definitions:
      "Öffnungen und Klicks gehören zum Versandtag der E-Mail. Fällig heißt, dass der geplante Zeitpunkt schon vorbei ist und die E-Mail noch auf den Versand wartet.",
  },
  figures: {
    signupsJoined:
      "Registrierungen mit Newsletter-Haken, die ihn wirklich erhalten",
    signupsJoinedOf:
      "{{joined}} von {{ticked}} Personen, die den Haken gesetzt und ihre Adresse bestätigt haben",
    latestNewsletter: "Letzter Rundbrief",
    newsletterIssue: "Ausgabe",
    newsletterDate: "Erstmals verschickt",
    newsletterDetails: "Ergebnisse ansehen",
    noNewsletter: "Es wurde noch kein Rundbrief verschickt.",
    title: "Kampagnenmails",
    description:
      "Verschickte, geöffnete und liegengebliebene Kampagnenmails im Vergleich zum Zeitraum davor.",
    sent: "Verschickte Kampagnenmails",
    openRate: "Geöffnete Kampagnenmails",
    clickRate: "Angeklickte Kampagnenmails",
    unsubscribed: "Abmeldungen von Kampagnenmails",
    bounced: "Unzustellbare Kampagnenmails",
    failed: "Fehlgeschlagene Kampagnenmails",
    due: "Überfällige Kampagnenmails",
    overTime: "Kampagnenmails im Zeitverlauf",
    byJourney: "Kampagnenmails nach Strecke",
  },
};
