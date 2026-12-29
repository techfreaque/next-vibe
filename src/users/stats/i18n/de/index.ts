import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/de";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  title: "Registrierungen",
  titleShort: "Registrierungen",
  description:
    "Sieh, wer sich über welchen Kanal oder Empfehlungscode registriert hat, wer seine E-Mail-Adresse bestätigt hat, aktiv blieb, bezahlt hat oder Gratis-Credits nutzt. Vergleiche die Zahlen mit dem vorherigen Zeitraum und öffne die passenden Konten über die Kacheln und Zeilen.",
  category: "Nutzer",
  tag: "Statistik",
  response: {
    window: "Zeitraum",
    kpis: "Kennzahlen",
    totals: "Summen",
    signupTrend: "Registrierungen im Verlauf",
    activityTrend: "Aktivität im Verlauf",
    funnel: "Registrierungs-Funnel",
    byChannel: "Nach Kanal",
    byRefCode: "Nach Ref-Code",
    byPlan: "Abonnenten nach Tarif",
    byLocale: "Nach Sprache",
    freeBurners: "Höchster Gratis-Credit-Verbrauch",
  },
  widget: {
    cohortNote:
      "Stand heute. Ältere Konten hatten mehr Zeit für Bestätigung, Credit-Nutzung oder Zahlung.",
    activityToggle: "Kontoaktivität",
    reviewUnverified: "{{count}} unbestätigte Anmeldungen prüfen",
    planLapsed: "Abo abgelaufen",
    planPacks: "Nur Credit-Pakete",
    groups: {
      abuse: "Missbrauch",
      signups: "Registrierungen im Zeitraum",
      accounts: "Alle passenden Konten, dieser Zeitraum",
    },
    cliHint:
      "Konten hinter diesen Registrierungen: vibe users-list --audience=enums.audience.humans --signupFrom={{from}} --signupTo={{to}}",
    loading: "Zahlen werden berechnet...",
    filters: "Filter",
    openUsers: "Konten öffnen",
    empty: "Keine Registrierungen in diesem Zeitraum.",
    noJourney: "(nicht erfasst)",
    noRefCodes: "Keine Registrierungen mit Ref-Code in diesem Zeitraum.",
    noSubscribers: "Keine aktiven Abonnenten in dieser Gruppe.",
    noBurners: "In diesem Zeitraum hat niemand Gratis-Credits verbraucht.",
    signedUpOn: "dabei seit {{date}}",
    banned: "Gesperrt",
    unverified: "Unbestätigt",
    kpi: {
      revenuePerPayerHint: "Umsatz im Zeitraum / zahlende Konten",
      revenuePerPayer: "Umsatz pro Zahler",
      revenuePeriod: "Umsatz im Zeitraum",
      activatedRate: "Credits genutzt",
      signups: "Registrierungen",
      signupsHint:
        "Im Zeitraum registriert. {{total}} passende Konten insgesamt",
      verifiedRate: "Bestätigt",
      paidConversion: "Anteil mit Zahlung",
      ofSignups: "{{count}} von {{total}} Registrierungen",
      activeUsers: "Aktive Konten",
      activeHint: "Alle passenden Konten mit Credit-Verbrauch im Zeitraum",
      payingUsers: "Zahlende Konten",
      payingHint: "Alle passenden Konten mit Zahlung im Zeitraum",
      revenue: "Umsatz",
      revenueHint:
        "Alle passenden Konten, erfolgreiche Zahlungen im Zeitraum, USD",
      freeBurn: "Gratis-Credit-Verbrauch",
      freeBurnHint: "Credits von Konten ohne Zahlung. Konten: {{count}}",
      banned: "Gesperrte Registrierungen",
      bannedHint: "Im Zeitraum registriert, jetzt gesperrt",
    },
    series: {
      paid: "Bezahlt",
      verified: "Bestätigt, nicht bezahlt",
      unverified: "Unbestätigt, nicht bezahlt",
      active: "Aktive Konten",
      paying: "Zahlende Konten",
    },
    funnel: {
      paid: "Bezahlt",
      active: "Credits genutzt",
      verified: "E-Mail bestätigt",
      signups: "Registriert",
    },
    charts: {
      signups: "Registrierungen",
      signupsHint:
        "Neue Konten pro Intervall, aufgeteilt nach dem, was sie seitdem getan haben. Balken anklicken für die Konten.",
      activity: "Aktivität",
      activityHint:
        "Alle passenden Konten pro Intervall. Legende zeigt eindeutige Konten im Zeitraum",
      funnel: "Meilensteine der Registrierungen",
      funnelHint:
        "Registrierungen im Zeitraum, die jeden Meilenstein erreicht haben. Zahlen entsprechen den Kacheln oben.",
      byChannel: "Registrierungen nach Erstkontakt-Kanal",
      byChannelHint:
        "Erstkontakt dieser Registrierungen. Umsatz = ihre Zahlungen im Zeitraum",
      byRefCode: "Registrierungen nach Empfehlungscode",
      byRefCodeHint:
        "Registrierungen zählen zum zugeordneten Empfehlungscode oder zum Code beim ersten Besuch. Die Summe kann höher sein als beim Empfehlungskanal (ref:).",
      byPlan: "Zahlende Konten nach Tarif",
      byPlanHint:
        "Konten mit Zahlung im Zeitraum und ihr Umsatz; ergibt die Kacheln Zahlende und Umsatz",
      byLocale: "Registrierungen nach Sprache",
      freeBurners: "Höchster Gratis-Credit-Verbrauch",
      freeBurnersHint: "Nie bezahlt, meiste Credits im Zeitraum",
    },
    columns: {
      ofSignups: "% der Registr.",
      accounts: "Konten",
      milestone: "Meilenstein",
      active: "Credits genutzt",
      creditsGranted: "Gutgeschrieben",
      creditsSpentTotal: "Gesamt",
      creditBalance: "Guthaben",
      signups: "Registr.",
      verified: "Bestätigt",
      paid: "Bezahlt",
      conversion: "Conv.",
      revenue: "Umsatz im Zeitraum",
      channel: "Kanal",
      refCode: "Empfehlungscode",
      plan: "Tarif",
      subscribers: "Konten",
      revenueWindow: "Umsatz",
      locale: "Sprache",
      account: "Konto",
      creditsSpent: "Im Zeitraum",
    },
    definitions:
      "Standardmäßig sind Administratoren und Testdomains ausgeschlossen. Ein Konto gilt als aktiv, wenn es Credits aus dem eigenen Guthaben oder dem eines verknüpften Gastkontos verbraucht. Der Umsatz steht in USD zu festen Wechselkursen. Für den Anteil zahlender Konten zählt jede Zahlung nach der Registrierung.",
  },
  errors: {
    validation: {
      title: "Ungültige Anfrage",
      description: "Prüfe Zeitraum und Daten",
    },
    unauthorized: {
      title: "Anmeldung nötig",
      description: "Melde dich an, um Statistiken zu sehen",
    },
    forbidden: {
      title: "Nur für Admins",
      description: "Dafür brauchst du die Admin-Rolle",
    },
    notFound: {
      title: "Keine Daten",
      description: "Für diesen Zeitraum liegen keine Daten vor",
    },
    server: {
      title: "Statistik fehlgeschlagen",
      description: "Der Server konnte die Nutzerstatistik nicht berechnen",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Server nicht erreichbar",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Bei der Berechnung ist etwas schiefgelaufen",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Du hast ungespeicherte Änderungen",
    },
    conflict: {
      title: "Konflikt",
      description: "Die Anfrage widerspricht den aktuellen Daten",
    },
  },
  success: {
    title: "Statistik bereit",
    description: "Nutzerstatistik berechnet",
  },
  figures: {
    title: "Konten echter Menschen",
    verifiedRate: "Menschen mit bestätigter E-Mail",
    activatedRate: "Neue Nutzer, die Credits verbraucht haben",
    paidConversion: "Neue Nutzer, die bezahlt haben",
    activeAccounts: "Konten mit Credit-Verbrauch",
    freeBurn: "Credits von Nutzern, die nie bezahlt haben",
    bannedSignups: "Neue, inzwischen gesperrte Konten",
    signupOutcomes: "Neue Nutzer nach heutigem Stand",
    activity: "Konten mit Credit-Verbrauch im Verlauf",
    byLocale: "Neue Nutzer nach Sprache",
    freeBurners: "Meiste Credits ohne Zahlung",
    ofSignups:
      "{{count}} von {{total}} neuen Nutzern, ohne Admins und Testkonten",
  },
};
