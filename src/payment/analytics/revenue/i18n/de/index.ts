import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/de";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  get: {
    title: "Zahlungseingänge",
    titleShort: "Zahlungseingänge",
    description:
      "Zahlungseingänge, Erstattungen und den verbleibenden Betrag nach Tag oder Monat prüfen. Wiederkehrende Umsätze zum Periodenende ansehen.",
    tags: {
      revenue: "Umsatz",
      mrr: "MRR",
    },
    fields: {
      kind: {
        label: "Art",
        description: "Credit-Pakete, Neuabos, Verlängerungen oder alle",
      },
      provider: {
        label: "Zahlungsanbieter",
        description: "Nur Zahlungen über diesen Zahlungsanbieter",
      },
      currency: {
        label: "Währung",
        description: "Nur Zahlungen in dieser Währung (USD, EUR, PLN)",
      },
      plan: {
        label: "Plan",
        description: "Nur Zahlungen und Abos in diesem Plan",
      },
      includeInternal: {
        label: "Admin-Konten einbeziehen",
        description: "Zahlungen von Admin-Konten mitzählen",
      },
    },
    response: {
      window: "Zeitraum",
      appliedFilters: "Aktive Filter",
      kpis: "Kennzahlen",
      revenueByKind: "Umsatz nach Art",
      revenueByProcessor: "Umsatz nach Zahlungsanbieter",
      subscriptionFlow: "Neue vs. gekündigte Abos",
      byPlan: "Nach Plan oder Produkt",
      byCurrency: "Nach Währung",
      byProcessor: "Nach Zahlungsanbieter",
      recentPayments: "Letzte Zahlungen",
      fxRates: "Wechselkurse zu USD",
    },
    errors: {
      validation: {
        title: "Ungültige Filter",
        description: "Zeitraum und Filter prüfen, dann erneut versuchen.",
      },
      unauthorized: {
        title: "Anmeldung erforderlich",
        description: "Als Admin anmelden, um den Umsatz zu sehen.",
      },
      forbidden: {
        title: "Nur für Admins",
        description: "Nur Admins sehen den Umsatz.",
      },
      notFound: {
        title: "Nichts gefunden",
        description: "Keine Zahlungen zu dieser Anfrage.",
      },
      server: {
        title: "Bericht fehlgeschlagen",
        description:
          "Der Umsatzbericht konnte nicht erstellt werden. Erneut versuchen.",
      },
      unknown: {
        title: "Unerwarteter Fehler",
        description: "Beim Laden des Berichts ist etwas schiefgelaufen.",
      },
      network: {
        title: "Verbindungsfehler",
        description: "Der Server ist nicht erreichbar.",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Filteränderungen erst anwenden oder verwerfen.",
      },
      conflict: {
        title: "Datenkonflikt",
        description:
          "Die Daten haben sich beim Laden geändert. Bericht neu laden.",
      },
    },
    success: {
      title: "Bericht bereit",
      description: "Umsatz geladen",
    },
  },
  widget: {
    costs: {
      title: "Einnahmen nach Zahlungsanbieter",
      subtitle:
        "Hier siehst du die Einnahmen, Erstattungen, Rückbuchungen, Gebühren und den verbleibenden Betrag.",
      totalFees: "Zahlungsgebühren",
      disputeFeeAmount: "Gebühren für Streitfälle und Warnmeldungen {{amount}}",
      processingFees: "Transaktionsgebühren",
      processingFeesHint: "Gebühren pro Verkauf: {{rate}} vom Brutto",
      disputeCosts: "Streitfallkosten",
      disputeCostsHint:
        "Alarm- und Streitfallgebühren, Alarm-Erstattungen und verlorene Rückbuchungen: {{rate}} vom Brutto",
      disputeFees: "Streitfall- und Alarmgebühren",
      alertRefunds: "Erstattungen nach Streitfallwarnung",
      chargebacks: "Verlorene Rückbuchungen",
      otherRefunds: "Kunden- und sonstige Erstattungen",
      afterFees: "Netto nach Gebühren",
      afterFeesHint:
        "Brutto abzüglich Erstattungen, Anbietergebühren und verlorener Rückbuchungen",
      footer:
        "Gebühren und Rückbuchungen basieren auf bestätigten Buchungen. Einbehaltene Gebühren sind in den Zahlungsgebühren enthalten.",
      movement: "Buchung",
      currentPeriod: "Dieser Zeitraum",
      priorPeriod: "Vorheriger Zeitraum",
      protectiveRefunds: "Vorsorgliche Erstattungen bei Betrug",
      refundFees: "Erstattungsgebühren",
      eventCount: "Anzahl {{count}}",
      unavailable: "Nicht verfügbar",
      retainedFees: "{{amount}} an ursprünglichen Gebühren einbehalten",
      deletedCustomer: "Gelöschtes Kundenkonto",
    },
    answer: "In diesem Zeitraum gingen netto {{amount}} ein.",
    loadingReport: "Umsatzbericht wird geladen…",
    operatingTitle: "Wie viel wurde eingenommen?",
    currencyBasis: "Beträge in ungefährer USD-Umrechnung",
    today: "Heute",
    todayInProgress: "Der heutige Tag ist noch nicht abgeschlossen.",
    collectionsTrend: "Zahlungseingänge und Erstattungen im Zeitverlauf",
    collectionsTrendHint:
      "Zahlungen, Erstattungen und Nettoeinnahmen nach Buchungsdatum.",
    showMetrics: "Weitere Kennzahlen",
    hideMetrics: "Weniger Kennzahlen",
    emptyHint: "Ändere den Zeitraum oder entferne einen Filter.",
    filterDisclosure: "Filter",
    extra: {
      grossHint: "Abos {{subs}} · Pakete {{packs}} · ca. USD",
      newSubsHint: "Im Zeitraum gestartete Abos · {{count}} Erstzahlungen",
      churn30Hint: "Im Zeitraum beendet · 30-Tage-Kündigungsrate {{rate}}",
      notLoaded: "Bericht nicht geladen. Zum erneuten Versuch aktualisieren.",
      firstPayments: "Erste Abo-Zahlungen",
      openAll: "Alle Zahlungen öffnen",
      churnChart: "30-Tage-Kündigungsrate",
      churnNote:
        "In den 30 Tagen vor jedem Punkt beendete Abos ÷ aktive Abos zu Beginn dieser 30 Tage",
      kindPack: "Credit-Paket",
      kindNew: "Erste Abo-Zahlung",
      kindRenewal: "Verlängerung",
      paid: "Bezahlt",
      subscriptionNote:
        "Abo-Kennzahlen ignorieren den Art- und Währungsfilter.",
      netHint:
        "Brutto abzüglich Erstattungen, erfasster Gebühren und verlorener Rückbuchungen.",
      mrrHint:
        "Bezahlte Abos zum Periodenende ohne erstattete Zahlungen. Jahreszahlungen werden auf 12 Monate verteilt.",
      mrrChart: "MRR im Zeitverlauf",
      mrrNote: "Wiederkehrender Umsatz der jeweils laufenden Abos.",
      churnRate: "{{rate}} der Abos, die zu Periodenbeginn aktiv waren",
      seriesMrr: "MRR",
      seriesActive: "Aktive Abos",
      packUnknown: "Credit-Paket, Größe nicht erfasst",
      filterIgnored: "Unabhängig vom Art- und Währungsfilter",
      processorAll: "Alle Anbieter",
      currencyAll: "Alle Währungen",
    },
    group: {
      money: "Geld",
      customers: "Kunden und Abos",
      volume: "Zahlungsvolumen",
    },
    kpi: {
      grossRevenueUsd: "Zahlungseingänge vor Erstattungen",
      netRevenueUsd: "Zahlungseingänge nach Erstattungen",
      refundsUsd: "Erstattungen",
      mrrUsd: "MRR",
      payingCustomers: "Zahlende Kunden",
      activeSubscriptions: "Aktive Abos",
      newSubscriptions: "Neuabos",
      churnedSubscriptions: "Gekündigt",
      renewals: "Verlängerungen",
      packPurchases: "Paketkäufe",
      disputes: "Rückbuchungen",
      failedPayments: "Fehlgeschlagene Zahlungen",
    },
    hint: {
      grossRevenueUsd: "Eingegangene Zahlungen vor Erstattungen",
      netRevenueUsd: "Brutto minus Erstattungen im Zeitraum",
      refundsUsd: "Erfolgreiche Erstattungen mit Datum im gewählten Zeitraum",
      mrrUsd: "Aktive Abos zum Periodenende, jährlich / 12",
      payingCustomers: "Konten mit mindestens einer eingegangenen Zahlung",
      activeSubscriptions: "Laufend zum Periodenende",
      newSubscriptions: "Im Zeitraum gestartete Abos",
      churnedSubscriptions: "Im Zeitraum beendete Abos",
      renewals: "Eingegangene Verlängerungszahlungen",
      packPurchases: "Eingegangene Zahlungen für Credit-Pakete",
      disputes: "Im Zeitraum eröffnete Rückbuchungen",
      failedPayments: "Im Zeitraum fehlgeschlagene Zahlungen",
    },
    chart: {
      kind: "Umsatz nach Art",
      processor: "Umsatz nach Zahlungsanbieter",
      flow: "Abos: neu vs. gekündigt",
    },
    series: {
      pack: "Credit-Pakete",
      newSubscription: "Neuabos",
      renewal: "Verlängerungen",
      new: "Neu",
      churned: "Gekündigt",
    },
    breakdown: {
      byPlan: "Nach Plan oder Produkt",
      byCurrency: "Nach Währung",
      byProcessor: "Nach Zahlungsanbieter",
      recent: "Letzte Zahlungen",
      recentHint:
        "Klicke eine Zahlung an, um sie in den Zahlungsvorgängen zu öffnen.",
      drillHint: "Zeile anklicken, um den Bericht zu filtern.",
      plan: "Plan oder Produkt",
      currency: "Währung",
      processor: "Zahlungsanbieter",
      payment: "Zahlung",
    },
    column: {
      revenueUsd: "Umsatz",
      amount: "Originalbetrag",
      payments: "Zahlungen",
      customers: "Kunden",
      failed: "Fehlgeschl.",
      refundsUsd: "Erstattet",
      usd: "USD",
    },
    label: {
      creditPack: "Credit-Paket ({{credits}})",
      creditPackLarge: "Credit-Paket (2.500)",
      pack: "Credit-Paket",
      newSubscription: "Neuabo, Plan nicht erfasst",
      renewal: "Verlängerung, Plan nicht erfasst",
      rate: "1 {{currency}} = {{rate}} USD",
    },
    fxNote:
      "Für Whop gilt der gespeicherte EZB-Kurs am jeweiligen Buchungstag. Pro Währung steht der gewichtete Kurs für den ausgewählten Zeitraum.",
    subscriptionNote:
      "Abo-Zahlen folgen nur den Filtern für Zahlungsanbieter und Plan.",
    filter: {
      kind: "Art",
      provider: "Anbieter",
      currency: "Währung",
      plan: "Plan",
      internal: "Inkl. Admins",
    },
    empty: "Keine Zahlungseingänge oder Erstattungen im Zeitraum",
    includeInternal: "Admins einbeziehen",
    answerZeroBoth:
      "Keine Zahlungen in diesem Zeitraum eingegangen (Vorzeitraum ebenfalls {{prior}}).",
    answerZeroNoPrior: "Keine Zahlungen in diesem Zeitraum eingegangen.",
    answerZeroFromPrior:
      "Keine Zahlungen in diesem Zeitraum eingegangen, gegenüber {{prior}} im Vorzeitraum.",
    answerFromZero:
      "{{current}} netto in diesem Zeitraum eingenommen (zuvor {{prior}}).",
    answerUp:
      "{{current}} netto eingenommen, {{change}} mehr als {{prior}} im Vorzeitraum.",
    answerDown:
      "{{current}} netto eingenommen, {{change}} weniger als {{prior}} im Vorzeitraum.",
    answerSteady:
      "{{current}} netto eingenommen, unverändert gegenüber {{prior}} im Vorzeitraum.",
    preset7d: "Letzte 7 Tage",
    preset30d: "Letzte 30 Tage",
    presetThisMonth: "Dieser Monat",
    preset90d: "90 Tage",
    exportCsv: "CSV exportieren",
    copyCsv: "CSV kopieren",
    copiedCsv: "CSV kopiert",
    copyFailed: "CSV konnte nicht kopiert werden",
    widenTo90Days: "Auf 90 Tage erweitern",
    resetFilters: "Filter zurücksetzen",
    todayPaceLabel: "Heute bisher ({{day}} bis {{time}} UTC)",
    todayPaceHeadline: "{{net}} netto aus {{count}} Zahlungen",
    todayPaceDetail:
      "Brutto {{gross}}, Erstattungen {{refunds}} (davon {{protective}} vorsorglich)",
    todayPaceOpen: "Heute ansehen",
    whyMrrTitle: "Warum sich der MRR bewegt hat",
    whyMrrSubtitle:
      "Wiederkehrender Umsatz von Periodenbeginn bis Ende sowie Kündigungsgründe",
    mrrOpening: "Anfangs-MRR",
    mrrNew: "Neue Abos ({{count}})",
    mrrExpansion: "Erweiterung ({{count}})",
    mrrContraction: "Herabstufung ({{count}})",
    mrrChurned: "Kündigungen ({{count}})",
    mrrClosing: "End-MRR",
    mrrNoMovement: "Keine MRR-Bewegung bei Abos in diesem Zeitraum.",
    cancellationsTitle: "Warum gekündigt wurde",
    cancellationsEmpty: "Keine Abo-Kündigungen in diesem Zeitraum.",
    cancellationCount: "{{count}} gekündigt",
    cancellationUnspecified: "Kein Grund angegeben",
    needsYouTitle: "Das braucht deine Aufmerksamkeit",
    needsYouSubtitle: "{{count}} Punkte zu prüfen",
    needsYouEmptyTitle: "In diesem Zeitraum ist nichts offen",
    needsYouEmptyDetail:
      "Geprüft wurden Rückbuchungen, fehlgeschlagene Verlängerungen und Kulanzfristen, Erstattungen ab 5% sowie Kündigungen.",
    attentionDisputesTitle: "{{count}} offene Rückbuchungen",
    attentionDisputesDetail:
      "Im Zeitraum geöffnete Rückbuchungen brauchen Belege.",
    attentionDisputesRule: "Regel: Jede Rückbuchung im Zeitraum",
    attentionDisputesAction: "Zahlungen öffnen",
    attentionFailedTitle: "{{failed}} fehlgeschlagene Zahlungen",
    attentionFailedWithGraceTitle:
      "{{failed}} fehlgeschlagene Zahlungen, {{grace}} in Kulanzfrist",
    attentionFailedDetail:
      "Fehlgeschlagene Abbuchungen oder Verlängerungen in der Kulanzfrist gefährden den Zugang.",
    attentionFailedRule:
      "Regel: Fehlgeschlagene Zahlungen oder aktive Kulanzfristen",
    attentionFailedAction: "Fehlgeschlagene prüfen",
    attentionRefundsTitle: "Erstattungen bei {{amount}}",
    attentionRefundsDetail:
      "Erstattungsquote liegt bei {{rate}} der Bruttoeinnahmen im Zeitraum.",
    attentionRefundsRule: "Regel: Erstattungsquote ab 5% der Bruttoeinnahmen",
    attentionRefundsAction: "Erstattungen ansehen",
    attentionChurnTitle: "{{count}} Abos beendet",
    attentionChurnDetail: "Beendete Abos und Kündigungsgründe prüfen.",
    attentionChurnRule: "Regel: Im Zeitraum beendete Abos",
    attentionChurnAction: "Gekündigte ansehen",
    planAll: "Alle Tarife",
    customDates: "Eigener Zeitraum",
  },
  enums: {
    kind: {
      all: "Alle",
      pack: "Pakete",
      newSubscription: "Erstzahlungen",
      renewal: "Verlängerungen",
    },
    paymentProvider: {
      stripe: "Stripe",
      nowpayments: "NOWPayments",
      whop: "Whop",
    },
    paymentStatus: {
      pending: "Ausstehend",
      processing: "In Bearbeitung",
      succeeded: "Erfolgreich",
      failed: "Fehlgeschlagen",
      canceled: "Storniert",
      refunded: "Erstattet",
      expired: "Abgelaufen",
    },
    plan: {
      subscription: "Starter",
      plus: "Plus",
      pro: "Pro",
      ultra: "Ultra",
    },
  },
};
