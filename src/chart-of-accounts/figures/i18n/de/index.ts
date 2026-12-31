import { translations as creditLiabilities } from "@/finance/credit-liabilities/i18n/de";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    receivablesAgingTotal: "Offene Forderungen insgesamt",
    cashDesks: "Bargeld je Kasse",
  },
  tags: {
    accounting: "Buchhaltung",
  },
  get: {
    title: "Zahlen der Buchhaltung",
    titleShort: "Zahlen",
    description:
      "Kassen- und Bankbestand, Gewinn und Stand der Bücher als Zahlen für Übersichten.",
    fields: {
      companyId: {
        label: "Unternehmen",
        description: "Unternehmen, für das die Übersicht geladen wird",
      },
      range: "Zeitraum",
      figures: "Nur diese Zahlen",
    },
    figures: {
      ratioHistory: {
        ratios: "Finanzkennzahlen im Zeitverlauf",
        amounts: "Beträge hinter den Finanzkennzahlen",
        periodKind: "Vergleichen nach",
        periods: "Perioden",
      },
      creditLiabilities: {
        label: creditLiabilities.title,
        description: creditLiabilities.description,
      },
      ledgerTrend: {
        currency: "Währung",
        dimension: "Kostenstelle oder Projekt",
        revenue: "Umsatz der letzten Monate",
        expenses: "Ausgaben der letzten Monate",
        result: "Gewinn der letzten Monate",
        summary: "Wohin sich Umsatz, Ausgaben und Gewinn bewegen",
        monthly: "Umsatz, Ausgaben und Gewinn pro Monat",
        movers: "Größte Veränderungen: letzte 3 Monate gegenüber den 3 davor",
      },
      cashBalance: {
        label: "Kasse und Bank",
        description: "Gebuchter Bestand aller Kassen- und Bankkonten von heute",
        lastPosted: "Zuletzt gebucht: {{timestamp}}",
      },
      profit: {
        label: "Gewinn",
        description:
          "Erträge abzüglich Kosten aus gebuchten Vorgängen bis heute",
      },
      income: {
        label: "Erträge",
        description: "Gebuchte Erträge bis heute",
      },
      costs: {
        label: "Kosten",
        description: "Gebuchte Kosten bis heute",
      },
      topCosts: {
        label: "Wohin ging das Geld?",
        description: "Die größten Kosten im Monat, die teuersten zuerst",
        name: "Art der Kosten",
      },
      resultByMonth: {
        label: "Erträge und Kosten je Monat",
        description: "Gebuchte Erträge, Kosten und Gewinn je Monat",
      },
      receivablesByAge: {
        customer: "Offene Forderungen je Kunde",
        label: "Offene Rechnungen nach Alter",
        description: "Was Kunden schulden, nach Tagen überfällig",
        age: "Überfällig",
        amount: "Betrag",
      },
      payablesByAge: {
        approved: "Freigegebene, unbezahlte Rechnungen",
        received: "Rechnungen, die auf Freigabe warten",
        disputed: "Strittige Rechnungen",
        label: "Offene Eingangsrechnungen nach Alter",
        description: "Freigegebene Eingangsrechnungen, nach Tagen überfällig",
      },
      cashIn30Days: {
        label: "Geldbestand in 30 Tagen",
        description:
          "Kasse und Bank heute, plus erwartete Eingänge, minus Ausgänge",
      },
      forecastDetails: {
        startingCash: "Kassen- und Bankbestand zum Stichtag",
        horizons: "Liquiditätsvorschau nach Zeitraum",
        buckets: "Zahlungsströme nach Zeitraum",
        warnings: "Hinweise zur Liquiditätsvorschau",
      },
      cashForecast: {
        label: "Erwarteter Geldbestand",
        description: "Kasse und Bank heute und in 30, 60 und 90 Tagen",
        date: "Datum",
        cash: "Geldbestand",
      },
      planAndActual: {
        label: "Plan und Ist",
        description: "Erträge, Kosten und Gewinn des aktiven Budgets",
      },
      budgetVariance: {
        budget: "Budget",
        accounts: "Plan und Ist je Konto",
        months: "Plan und Ist je Monat",
        alerts: "Konten, die vom Plan abweichen",
      },
      cashFlow: {
        label: "Cashflow",
        description: "Geldfluss aus Geschäft, Investitionen und Finanzierung",
        operating: "Laufendes Geschäft",
        investing: "Investitionen",
        financing: "Finanzierung",
        other: "Nicht zugeordnet",
        change: "Veränderung der Liquidität",
      },
      auditFindings: {
        label: "Auffälligkeiten",
        description: "Buchungen und Zahlungen, die noch niemand geprüft hat",
      },
      expensesToApprove: {
        label: "Spesen zu genehmigen",
        description: "Spesenabrechnungen, die auf deine Entscheidung warten",
        link: "Spesenabrechnungen",
      },
      expensesToReimburse: {
        label: "Spesen zu erstatten",
        description:
          "Gebuchte Spesenabrechnungen, deren Betrag noch nicht ausgezahlt ist",
      },
      debtLeft: {
        label: "Restschuld",
        description:
          "Was bei Krediten und Leasing noch zu tilgen ist, ohne Zinsen",
      },
      nextInstalments: {
        label: "Nächste Kreditraten",
        description: "Die nächste Rate jedes Kredits und Leasingvertrags",
        loan: "Kredit",
        due: "Fällig",
      },
      financialAnalysis: {
        ebitda: "EBITDA",
        cashConversionCycle: "Geldumschlagsdauer (CCC)",
        financialLiquidity: "Liquidität & Working Capital",
        financialProfitability: "Rentabilität & Margen",
        financialDebt: "Verschuldung & Zinsdeckung",
        financialEfficiency: "Effizienz & Geldumschlagsdauer",
        financialDupont: "DuPont-3-Faktor-ROE-Zerlegung",
        financialVerticalPnl: "Vertikale Analyse der GuV (% vom Umsatz)",
        financialVerticalBalance:
          "Vertikale Analyse der Bilanz (% der Bilanzsumme)",
        financialRisk: "Vorläufige Bonitäts- und Risikobewertungen",
      },
      quickRatio: {
        label: "Liquidität 2. Grades",
        description:
          "Geld und Forderungen gegen kurzfristige Schulden. Unter 1 wird es eng",
      },
      grossMargin: {
        label: "Bruttomarge",
        description: "Anteil vom Umsatz nach Wareneinsatz",
      },
      netMargin: {
        label: "Nettomarge",
        description: "Anteil vom Umsatz, der als Gewinn bleibt",
      },
      equityRatio: {
        label: "Eigenkapitalquote",
        description: "Anteil des Vermögens, der dem Unternehmen selbst gehört",
      },
      books: {
        label: "Stand der Bücher",
        description:
          "Die heute offene Periode und noch nicht gebuchte Entwürfe",
        currentPeriod: "Zeitraum für deine Buchungen",
        noPeriod: "Keine offene Periode",
        noPeriodHint: "Öffne eine Buchungsperiode, bevor du Buchungen erfasst.",
        reviewPeriods: "Prüfen & abschließen",
        drafts: "Entwürfe",
      },
      openBankLines: {
        label: "Offene Bankumsätze",
        description: "Umsätze, denen noch keine Buchung zugeordnet ist",
      },
      cashDesks: {
        label: "Bargeld in der Kasse",
        description: "Was laut Kassenbuch gerade in jeder Kasse liegt",
        desk: "Kasse",
      },
      ledgerForecast: {
        historyMonths: "Monate Vergangenheit",
        horizonMonths: "Monate voraus",
        currency: "Währung",
        dimension: "Kostenstelle oder Projekt",
        revenue: "Prognostizierter Umsatz",
        expenses: "Prognostizierter Aufwand",
        result: "Prognostiziertes Ergebnis",
        months: "Prognose nach Monaten",
        history: "Monate, auf denen die Gewinnprognose beruht",
        notes: "Hinweise zur Gewinnprognose",
      },
      resultForecast: {
        label: "Erwarteter Gewinn je Monat",
        description:
          "Einnahmen, Kosten und Gewinn der nächsten sechs Monate, berechnet aus den gebuchten Monaten",
      },
      breakEven: {
        status: "Gewinnschwelle: Stand",
        summary: "Gewinnschwelle und Deckungsbeitrag",
        accounts: "Fixe und variable Kosten je Konto",
        unitsSold: "Verkaufte Einheiten",
        label: "Umsatz bis zur Gewinnschwelle",
        description:
          "So viel Umsatz braucht der Zeitraum, bevor Gewinn übrig bleibt",
      },
      safetyMargin: {
        label: "Sicherheitsabstand",
        description: "So weit darf der Umsatz sinken, bevor Verlust entsteht",
      },
      resultByDimension: {
        label: "Gewinn je Kostenstelle",
        description:
          "Einnahmen und Kosten je Kostenstelle, Abteilung oder Projekt",
        name: "Kostenstelle",
      },
      openingCash: { label: "Anfangsbestand Zahlungsmittel" },
      closingCash: { label: "Endbestand Zahlungsmittel" },
      equityIncome: { label: "Periodenergebnis" },
      capitalMovements: { label: "Kapitalbewegungen (netto)" },
      dividends: { label: "Dividenden & Ausschüttungen" },
      equity: {
        label: "Eigenkapital",
        description:
          "Was den Eigentümern am Ende des Zeitraums gehört, verglichen mit dem Anfang",
      },
      currentRatio: {
        label: "Liquidität 3. Grades",
        description:
          "Kurzfristiges Vermögen samt Lager im Verhältnis zu kurzfristigen Schulden",
      },
      debtToEquity: {
        label: "Verschuldungsgrad",
        description: "Schulden je Euro Eigenkapital",
      },
      daysToCollect: {
        label: "Tage bis zur Zahlung",
        description: "Im Schnitt von der Rechnung bis zum Geldeingang",
      },
      returnOnEquity: {
        label: "Eigenkapitalrendite",
        description: "Gewinn im Verhältnis zum Eigenkapital",
      },
      marginsByMonth: {
        label: "Margen je Monat",
        description:
          "Rohmarge, Nettomarge und Eigenkapitalquote der letzten zwölf Monate",
        month: "Monat",
      },
      postingProblems: {
        label: "Buchungen mit Fehlern",
        description:
          "Belege ohne Buchung und Buchungen, die nicht zu ihrem Beleg passen",
        missingLines: "Fehlende Buchungszeilen",
        invalidLegs: "Fehlerhafte Buchungszeilen",
        invoiceLink: "Buchung zu Kundenrechnung",
        billLink: "Buchung zu Eingangsrechnung",
      },
    },
    errors: {
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Anmeldung erforderlich",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Eingaben prüfen",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Kein Zugriff auf dieses Unternehmen",
      },
      server: {
        title: "Serverfehler",
        description: "Übersicht konnte nicht geladen werden",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      conflict: {
        title: "Konflikt",
        description: "Datenkonflikt",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Server nicht erreichbar",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Unternehmen nicht gefunden",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Du hast ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Erfolg",
      description: "Übersichtsdaten geladen",
    },
  },
};
