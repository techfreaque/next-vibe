import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    forecastDays: "Geldbestand Tag für Tag",
    reserveStatus: "Stand der Liquiditätsreserve",
  },
  enums: {
    state: {
      ok: "Reserve reicht",
      tight: "Reserve wird im Planungszeitraum unterschritten",
      short: "Heute unter der Reserve",
    },
  },
  tags: {
    cash: "Liquidität",
    reserve: "Liquiditätsreserve",
  },
  reserve: {
    title: "Mindestliquidität",
    titleShort: "Liquiditätsreserve",
    description:
      "Sieh, wie viel Geld auf dem Konto bleiben muss und ob es nach den geplanten Zahlungen reicht. Die Berechnung nutzt deine Kontostände, die durchschnittlichen laufenden Kosten und den Zahlungsplan.",
    success: "Liquiditätsreserve berechnet",
    show: "Berechnen",
    editPolicy: "Regel ändern",
    openPlan: "Zahlungsplan öffnen",
    ok: "Bis {{date}} sind {{free}} frei verfügbar, ohne die Reserve anzutasten.",
    tight:
      "Am {{date}} fällt der Kontostand unter die Reserve. Der tiefste Stand liegt bei {{lowest}}. Verschiebe oder stoppe Rechnungen im Zahlungsplan.",
    short:
      "Auf dem Konto liegen {{cash}}, die Reserve verlangt {{required}}. Rechnungen zurückhalten oder für Geldeingang sorgen.",
    defaultPolicyTitle: "Standardregel",
    defaultPolicy:
      "Ein Monat laufende Kosten, 10 % Aufschlag auf geplante Rechnungen. Offene Forderungen zählen nicht. Passe die Regel an dein Geschäft an.",
    costBasis:
      "{{amount}} pro Monat (letzte {{months}} Monate), Reserve für {{reserveMonths}} Monate",
    withBuffer: "{{amount}}, mit Aufschlag {{buffered}}",
    counted: "{{amount}} fällig, davon {{counted}} angerechnet",
    excluded:
      "Rechnungen in {{currencies}} fließen nicht in die Berechnung ein. Es zählt nur die Unternehmenswährung.",
    belowReserve: "unter Reserve",
  },
  policy: {
    title: "Regel für die Liquiditätsreserve",
    titleShort: "Regel",
    description:
      "Wie viel Geld das Unternehmen als Sicherheitspolster hält. Es gilt der höhere Wert aus Mindestbetrag und Monaten laufender Kosten.",
    success: "Regel gespeichert",
    submit: "Regel speichern",
    saved:
      "{{months}} Monate laufende Kosten, mindestens {{minimum}}, {{days}} Tage Vorschau.",
    reserveSection: "Reserve",
    horizonSection: "Vorschau",
  },
  fields: {
    companyId: "Unternehmen",
    currency: "Währung",
    horizonEnd: "Vorschau bis",
    policy: "Regel",
    state: "Status",
    cash: "Bank und Kasse heute",
    cashAccounts: "Bank- und Kassenkonten",
    monthlyCosts: "Laufende Kosten",
    costMonths: "Laufende Kosten pro Monat",
    requiredReserve: "Erforderliche Reserve",
    plannedPayments: "Geplante Rechnungszahlungen",
    plannedPaymentsBuffered: "Geplante Zahlungen mit Aufschlag",
    heldBills: "Zurückgehaltene Rechnungen (nicht angerechnet)",
    receivablesDue: "Fällige Kundenrechnungen",
    receivablesCounted: "Angerechnete Kundenzahlungen",
    projectedCash: "Kontostand am Ende",
    lowestBalance: "Tiefster Kontostand",
    lowestDate: "Tiefststand am",
    headroom: "Spielraum",
    freeCash: "Frei verfügbar",
    breachDate: "Unter der Reserve ab",
    days: "Tag für Tag",
    excludedCurrencies: "Andere Währungen",
    date: "Datum",
    outflow: "Ausgang",
    inflow: "Eingang",
    balance: "Saldo",
    account: "Konto",
    reserveMonths: "Monate laufende Kosten",
    reserveMonthsHint:
      "Wie viele Monate das Unternehmen seine laufenden Kosten ohne Einnahmen tragen könnte. Üblich sind 1 bis 3.",
    minimumAmount: "Mindestbetrag",
    minimumAmountHint: "Nie darunter, egal wie hoch die laufenden Kosten sind.",
    horizonDays: "Tage Vorschau",
    horizonDaysHint:
      "Wie weit Zahlungsplan und Kundenrechnungen in die Zukunft berücksichtigt werden.",
    outflowBufferPercent: "Aufschlag auf Rechnungen (%)",
    outflowBufferPercentHint:
      "Zuschlag auf geplante Rechnungszahlungen für Kosten, die noch nicht in Rechnung gestellt sind.",
    receivablesPercent: "Angerechnete Kundenzahlungen (%)",
    receivablesPercentHint:
      "Anteil der fälligen Kundenrechnungen, mit dem du rechnest. Bei 0 zählt keine Forderung.",
    averageMonths: "Monate für den Durchschnitt",
    averageMonthsHint:
      "Volle Monate, aus denen der Durchschnitt der laufenden Kosten berechnet wird.",
  },
  errors: {
    validation: {
      title: "Eingaben prüfen",
      description: "Einige Felder fehlen oder sind ungültig.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Der Server ist nicht erreichbar. Versuch es erneut.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich an, um fortzufahren.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Du brauchst in diesem Unternehmen Buchhalter-, Admin- oder Inhaberrechte, um die Regel zu ändern.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Dieses Unternehmen gibt es nicht.",
    },
    server: {
      title: "Etwas ist schiefgelaufen",
      description: "Die Berechnung ist fehlgeschlagen. Versuch es erneut.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Die Anfrage ist fehlgeschlagen. Versuch es erneut.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Du hast ungespeicherte Änderungen.",
    },
    conflict: {
      title: "Gerade nicht möglich",
      description:
        "Die Daten haben sich geändert. Neu laden und erneut versuchen.",
    },
  },
};
