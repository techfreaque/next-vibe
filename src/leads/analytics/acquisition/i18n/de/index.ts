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
    title: "Woher deine Kunden kommen",
    titleShort: "Kundenquellen",
    description:
      "Sieh, wie Besucher dich gefunden haben und aus welchen Quellen neue zahlende Kunden kamen.",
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
        description: "Lade den Bericht zu Kundenquellen erneut.",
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
    breakdownSubtitle:
      "Die Quellen stehen nach Anzahl der Interessenten. Erste Zahlungen zählen Kunden, die in diesem Zeitraum erstmals bezahlt haben.",
    agentsTitle: "Wer auftaucht",
    agentsSubtitle: "Agent-Familie laut User Agent.",
    browserLanguagesTitle: "Browsersprachen (letzte 30 Tage)",
    browserLanguagesSubtitle:
      "Hauptsprache des Browsers bei Nicht-Bot-Leads, unabhängig von der URL-Sprache.",
    filtersTitle: "Segment",
    filtersSubtitle: "Grenzt jede Zahl auf dieser Seite ein.",
    apply: "Anwenden",
    empty: "Keine Leads in diesem Zeitraum.",
    emptyHint: "Wähle einen anderen Zeitraum oder entferne einen Filter.",
    visitorToSignup: "Besucher zu Registrierung",
    automatedSignups: "Automatische Registrierungen",
    automatedSignupsHint:
      "In den Registrierungen enthalten. Viele Konten in einer Stunde mit demselben veralteten Browser, ohne jede Aktivität auf der Seite",
    bridgeWithoutAutomated:
      "Automatische Registrierungen sind im Vergleich nicht enthalten.",
    visitorToSignupHint:
      "Registrierungen ohne automatische, geteilt durch menschliche Besuche",
    visitorToSignupNoVisits: "Keine Besuche in diesem Zeitraum erfasst",
    botsExcludedChip: "{{count}} Bot-Besuche ausgeschlossen",
    coverageUnknownChip:
      "{{percent}} unbekannte Quelle ({{unknown}} von {{total}} Registrierungen)",
    coverageFullChip: "100% zugeordnet",
    coverageNoSignupsChip: "Noch keine Registrierungen in diesem Zeitraum",
    completeDaysCaption: "{{days}} vollständige Tage, wochentagsgleich",
    todayPaceLabel: "Heute bisher ({{day}} bis {{time}} UTC)",
    todayPaceHeadline: "{{signups}} Registrierungen, {{payers}} Erstzahler",
    todayPaceDetail:
      "Gestern zur selben Zeit: {{signups}} Registrierungen, {{payers}} Erstzahler",
    todayPaceOpen: "Heute ansehen",
    answerZero:
      "Keine Registrierungen oder Erstzahler in diesem Zeitraum (Vorzeitraum ebenfalls 0).",
    answerZeroNoPrior:
      "Keine Registrierungen oder Erstzahler in diesem Zeitraum.",
    answerFromZero:
      "{{signups}} Registrierungen (zuvor 0) und {{payers}} Erstzahler in diesem Zeitraum.",
    answerUp:
      "{{signups}} Registrierungen (+{{change}} gegenüber {{prior}}) und {{payers}} Erstzahler (zuvor {{priorPayers}}).",
    answerDown:
      "{{signups}} Registrierungen (-{{change}} gegenüber {{prior}}) und {{payers}} Erstzahler (zuvor {{priorPayers}}).",
    answerSteady:
      "{{signups}} Registrierungen (unverändert gegenüber {{prior}}) und {{payers}} Erstzahler (zuvor {{priorPayers}}).",
    answerCurrent:
      "{{signups}} Registrierungen und {{payers}} Erstzahler in diesem Zeitraum.",
    whyTitle: "Warum es sich verändert hat",
    whySubtitle:
      "Exakte Aufteilung der Registrierungsänderung in Besuchsvolumen vs Konversionsrate sowie Beitrag pro Quelle.",
    bridgeTitle: "Besuche vs Konversionsrate",
    bridgePrior: "Vorzeitraum",
    bridgeTraffic: "Volumeneffekt",
    bridgeTrafficDetail: "{{visitDelta}} Besuche bei {{rate}} Vorrate",
    bridgeConversion: "Konversionseffekt",
    bridgeConversionDetail: "Rate auf {{rate}} bei {{visits}} Besuchen",
    bridgeCurrent: "Aktueller Zeitraum",
    bridgeFormula:
      "{{prior}} {{traffic}} {{conversion}} = {{current}} Registrierungen",
    bridgeUnavailableCoverage:
      "Die Besuchserfassung startet am {{date}}. Die Zerlegung steht erst bereit, wenn beide Zeiträume abgedeckt sind.",
    bridgeUnavailableZero:
      "In mindestens einem Zeitraum gab es 0 menschliche Besuche, daher lässt sich keine Zerlegung berechnen.",
    bridgeUnavailableNoPrior:
      "Wähle einen Zeitraum mit Vorvergleich, um die Zerlegung zu berechnen.",
    contributionTitle: "Beitrag nach Quelle",
    contributionSubtitle:
      "Änderung der Registrierungen pro Quelle, sortiert nach Einfluss",
    contributionEmpty: "Keine Änderungen nach Quelle in diesem Zeitraum.",
    contributionRate: "{{rate}} Konv.",
    signalsTitle: "Was zu tun ist",
    signalsSubtitle: "{{matched}} von {{checked}} Regeln ausgelöst",
    signalsEmptyTitle:
      "Keine Handlungssignale ausgelöst ({{checked}} Regeln geprüft)",
    signalsEmptyDetail:
      "Die Regeln prüfen Creator- oder Kampagnenquellen mit 30+ Registrierungen ohne Zahler, Anstiege ab 50% (30+ Registrierungen), Rückgänge ab 10% (20+ Registrierungen), Zuordnung unter 70% sowie neue Quellen mit 10+ Registrierungen.",
    signalCreatorTitle: "{{source}}: {{signups}} Registrierungen, 0 Erstzahler",
    signalCreatorDetail:
      "{{visits}} menschliche Besuche und {{signups}} Registrierungen ohne erste Zahlung.",
    signalCreatorRule:
      "Regel: Creator- oder Kampagnenquelle mit 30+ Registrierungen und 0 Zahlern",
    signalSurgeTitle: "{{source}} stieg um {{percent}}",
    signalSurgeDetail:
      "{{signups}} Registrierungen gegenüber {{prior}} zuvor ({{payers}} Erstzahler).",
    signalSurgeRule: "Regel: Quelle um 50%+ gestiegen mit 30+ Registrierungen",
    signalDropTitle: "{{source}} fiel um {{percent}}",
    signalDropDetail:
      "{{signups}} Registrierungen gegenüber {{prior}} zuvor ({{payers}} Erstzahler).",
    signalDropRule: "Regel: Quelle um 10%+ gefallen mit 20+ Registrierungen",
    signalCoverageTitle: "{{percent}} der Registrierungen ohne bekannte Quelle",
    signalCoverageDetail:
      "{{unknown}} von {{total}} Registrierungen kamen ohne zugeordnete externe Quelle.",
    signalCoverageRule: "Regel: Bekannte Quellenzuordnung unter 70%",
    signalNewTitle: "Neue Quelle: {{source}} ({{signups}} Registrierungen)",
    signalNewDetail:
      "{{signups}} Registrierungen (0 im Vorzeitraum) und {{payers}} Erstzahler.",
    signalNewRule: "Regel: Neue Quelle mit 10+ Registrierungen",
    signalOpenSignups: "{{count}} Registrierungen ansehen",
    signalOpenPayers: "{{count}} Zahler ansehen",
    moreBreakdowns: "Weitere Aufschlüsselungen",
    peakDayChip: "Spitze: {{date}} ({{count}})",
  },
};
