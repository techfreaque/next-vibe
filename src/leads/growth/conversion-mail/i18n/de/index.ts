import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  mailNext: {
    review: "Zahlungsrisiko prüfen",
    reason: "Öffne die Zahlungsübersicht und prüfe das auffällige Muster.",
    none: "Kein Handlungsbedarf.",
  },
  category: "Ops-Benachrichtigungen",
  template: {
    subscription: {
      name: "Neues Abo (Ops)",
      description:
        "Ops-Mail zu neuen, wiederkehrenden, umgezogenen und geänderten Abos mit Herkunft und Umsatz.",
    },
    pack: {
      name: "Credit-Paket-Kauf (Ops)",
      description:
        "Ops-Mail zu jedem Credit-Paket-Verkauf mit Herkunft und Gesamtumsatz.",
    },
  },
  title: {
    subscriptionNew: "Neues Abo",
    subscriptionReturning: "Wiederkehrender Abonnent",
    subscriptionRenewal: "Abo verlängert",
    subscriptionSwitch: "Abo zu neuem Anbieter umgezogen",
    subscriptionChange: "Abo geändert",
    pack: "Credit-Paket verkauft",
  },
  subject: {
    purchaseCluster:
      "Mögliche Betrugsserie: {{payments}} Zahlungen, {{names}} Namen",
    subscriptionNew:
      "Neues Abo: {{offer}} {{amount}} via {{provider}} | {{source}} -> {{landing}} | {{country}}",
    subscriptionReturning:
      "Wieder-Abo: {{offer}} {{amount}} via {{provider}} | {{source}} -> {{landing}} | {{country}}",
    subscriptionRenewal:
      "Verlängerung: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionSwitch:
      "Umzug: {{offer}} {{previous}} -> {{provider}} {{amount}} | {{country}}",
    subscriptionChange:
      "Planwechsel: {{previous}} -> {{offer}} via {{provider}} | {{country}}",
    pack: "Paket: {{offer}} {{amount}} via {{provider}} | {{source}} -> {{landing}} | {{country}}",
  },
  preview: "{{source}} -> {{landing}}",
  cardholderAttempts: {
    heading: "Zahlungsversuche mit Karteninhabern",
    failed: "Abgelehnt",
    open: "Offen",
    paid: "Bezahlt",
    refunded: "Erstattet",
  },
  section: {
    who: "Wer",
    source: "Herkunft",
    value: "Wert",
    risk: "Risiko",
  },
  row: {
    user: "Nutzer",
    offer: "Gekauft",
    payment: "Zahlung",
    previous: "Vorher",
    firstSource: "Erstkontakt",
    landing: "Einstiegsseite",
    referrer: "Verweis",
    lastCampaign: "Letzter Kampagnenkontakt",
    lastPage: "Letzte Seite vor dem Kauf",
    signupPath: "Registrierung",
    localeCountry: "Sprache / Land",
    device: "Gerät",
    timeline: "Zeitachse",
    purchases: "Frühere Käufe",
    revenue: "Gesamtumsatz",
    usedLastMonth: "Im letzten Monat verbrauchte Credits",
    nextRenewal: "Nächste Verlängerung",
    balance: "Credit-Guthaben",
    balanceAfterPurchase: "Guthaben nach dem Kauf",
    firstModel: "Erstes Modell",
    topModel: "Meistgenutztes Modell",
    abuse: "Signale",
    admin: "Admin",
  },
  value: {
    month: "{{number}}. Monat",
    year: "{{number}}. Jahr",
    endsOn: "endet am {{date}}",
    partialPayment: "Teilzahlung",
    signupAt: "Registrierung {{date}}",
    paymentVia: "{{amount}} über {{provider}}",
    none: "keine",
    unknown: "unbekannt",
    noLanding: {
      api: "API- oder Skript-Signup, kein Browserbesuch",
      noVisit: "kein Browserbesuch erfasst",
      noLead: "kein Lead verknüpft",
    },
    direct: "Direkt",
    firstVisit: "Erstbesuch {{date}}",
    signup: "Registrierung +{{duration}}",
    payment: "Zahlung +{{duration}}",
    purchases: "{{count}} vor diesem",
    topModel: "{{model}} ({{credits}} Credits)",
    openUser: "Nutzer öffnen",
    openBilling: "Abrechnung",
  },
  sourceKind: {
    search: "Suche",
    ai: "KI-Assistent",
    referral: "Empfehlungscode",
    campaign: "Kampagne",
    website: "Webseite",
    direct: "direkt",
  },
  abuse: {
    disposable: "Wegwerf-Maildomain",
    sharedNetwork: "teilt ein Netzwerk mit {{count}} anderen Konten",
    hosting: "Hosting- / VPN-Netz (ASN {{asn}})",
  },
  footer: "Interne Ops-Mail. Keine IP-Adressen, E-Mail maskiert.",
};
