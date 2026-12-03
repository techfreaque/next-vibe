import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/de";

import { translations as leadAnalyticsTranslations } from "@/leads/analytics/i18n/de";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  ...leadAnalyticsTranslations,
  tags: {
    leads: "Leads",
    analytics: "Analytics",
  },
  get: {
    title: "Woher Ihre Kunden kommen",
    titleShort: "Kundenquellen",
    description:
      "Sehen Sie, wie Besucher Sie gefunden haben und aus welchen Quellen neue zahlende Kunden kamen.",
    response: {
      window: "Zeitraum",
      kpis: "Kennzahlen",
      trend: "Verlauf",
      breakdown: "Aufschlüsselung",
      agents: "Agents",
      browserLanguagesLast30Days: "Browsersprachen (letzte 30 Tage)",
      coverage: "Tracking-Abdeckung",
    },
    errors: {
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Als Admin anmelden.",
      },
      validation: {
        title: "Ungültige Filter",
        description: "Zeitraum und Filterwerte prüfen.",
      },
      server: {
        title: "Der Bericht konnte nicht geladen werden",
        description: "Laden Sie den Bericht zu Kundenquellen erneut.",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Etwas ist schiefgelaufen.",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Server nicht erreichbar.",
      },
      forbidden: { title: "Kein Zugriff", description: "Nur für Admins." },
      notFound: {
        title: "Nicht gefunden",
        description: "Keine Berichtsdaten.",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Filteränderungen anwenden oder verwerfen.",
      },
      conflict: {
        title: "Konflikt",
        description: "Daten haben sich geändert. Neu laden.",
      },
    },
    success: {
      title: "Bericht bereit",
      description: "Akquise-Bericht geladen.",
    },
  },
  widget: {
    firstPayments: "Erste Zahlungen",
    retry: "Erneut versuchen",
    noActivity: "Keine Aktivität im gewählten Zeitraum",
    clearFilters: "Filter zurücksetzen",
    showLast90Days: "Letzte 90 Tage anzeigen",

    revenue: "Umsatz",
    humanVisits: "Menschliche Besuche",
    botVisits: "Bot-Besuche",
    botVisitsHint: "{{count}} Bot-Besuche",
    unknownLeadsHint: "Dazu {{count}} ohne User Agent (unbekannt)",
    botsTitle: "Bot-Leads",
    botsSubtitle:
      "Crawler, Link-Vorschauen und Skripte. Klick auf einen Balken zeigt die Leads.",
    loading: "Akquise-Bericht wird geladen...",
    pageSubtitle:
      "Die Tabelle zeigt, aus welchen Quellen Kunden kamen, die im gewählten Zeitraum zum ersten Mal bezahlt haben.",
    coverage:
      "Besuche werden seit {{date}} erfasst. Ältere Leads zählen, nur ohne Besuche.",
    botShareHint: "{{percent}} der neuen Leads",
    leadsTitle: "Menschliche Leads",
    leadsSubtitle:
      "Neue menschliche Leads. Klick auf einen Balken zeigt die Leads.",
    visitsTitle: "Erfasste Besuche",
    visitsSubtitle: "Erfasste Besuche. Menschen vs als Bot erkannte Leads.",
    conversionsTitle: "Registrierungen und Zahler",
    conversionsSubtitle: "Nach dem Tag, an dem der Schritt passierte.",
    breakdownTitle: "Kundenquellen und erste Zahlungen",
    breakdownSubtitle: "Die Quellen stehen nach Anzahl der Interessenten. Erste Zahlungen zählen Kunden, die in diesem Zeitraum erstmals bezahlt haben.",
    agentsTitle: "Wer auftaucht",
    agentsSubtitle: "Agent-Familie laut User Agent.",
    browserLanguagesTitle: "Browsersprachen (letzte 30 Tage)",
    browserLanguagesSubtitle:
      "Hauptsprache des Browsers bei Nicht-Bot-Leads, unabhängig von der URL-Sprache.",
    filtersTitle: "Segment",
    filtersSubtitle: "Grenzt jede Zahl auf dieser Seite ein.",
    apply: "Anwenden",
    empty: "Keine Leads in diesem Zeitraum.",
    emptyHint: "Wählen Sie einen anderen Zeitraum oder entfernen Sie einen Filter.",
  },
};
