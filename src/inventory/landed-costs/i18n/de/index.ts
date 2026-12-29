import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    method: {
      value: "Nach Warenwert",
      quantity: "Nach Menge",
      weight: "Nach Gewicht",
    },
  },
  tags: {
    inventory: "lager",
    landedCost: "bezugsnebenkosten",
  },
  list: {
    page: "Seite",
    pageSize: "Einträge pro Seite",
    search: "Nach Referenz oder Lieferant suchen",
    eligibleLots: "Chargen für die Kostenumlage",
    title: "Bezugsnebenkosten",
    titleShort: "Bezugsnebenkosten",
    description:
      "Fracht, Zoll und andere Anschaffungsnebenkosten auf eingegangene Ware umlegen. Bestand auf Lager bekommt einen höheren Stückpreis, bereits verkaufte Einheiten gehen in den Wareneinsatz.",
    success: "Bezugsnebenkosten geladen",
    add: "Fracht oder Zoll umlegen",
    addCost: "Kosten hinzufügen",
    empty: "Noch keine Bezugsnebenkosten",
    emptyMessage:
      "Legen Sie eine Fracht- oder Zollrechnung auf eine Lieferung um. So sehen Sie, was Ihr Bestand wirklich kostet.",
    booked: "Gebucht",
    notBooked: "Nicht gebucht",
  },
  allocate: {
    openAllocation: "Kostenumlage öffnen",
    retry: "Erneut versuchen",
    noMatchingLots: "Keine Chargen entsprechen Ihrer Suche.",
    title: "Fracht oder Zoll auf den Bestand umlegen",
    titleShort: "Nebenkosten umlegen",
    description:
      "Fracht, Zoll oder Umschlag verteuern Ihre Ware. Wählen Sie, zu welcher Ware die Kosten gehören.",
    success: "Bezugsnebenkosten gespeichert",
    done: "{{reference}} auf den Bestand umgelegt",
    previewTitle: "Noch nicht gebucht. Prüfen Sie die Aufteilung.",
    summary:
      "{{inventory}} auf den Lagerbestand, {{cogs}} in den Wareneinsatz, gegengebucht auf {{account}}.",
    sourceSection: "Kosten",
    lotsSection: "Ware",
    bookingSection: "Konto, Datum und Notiz",
    defaultReference: "Bezugsnebenkosten",
    journalDescription: "Bezugsnebenkosten {{reference}}",
    cogsDescription:
      "Bezugsnebenkosten {{reference}} auf bereits verkaufte Ware",
    skip: {
      noPeriods:
        "Nicht gebucht: Dieses Unternehmen führt keine Buchungsperioden. Die Stückkosten wurden erhöht.",
    },
    errors: {
      billNotFound:
        "Diese Eingangsrechnung gibt es in diesem Unternehmen nicht.",
      billNotBooked:
        "Nur erfasste, freigegebene oder bezahlte Eingangsrechnungen lassen sich umlegen. Erfassen Sie die Rechnung zuerst.",
      billFullyAllocated:
        "Der Nettobetrag dieser Rechnung ist bereits vollständig auf den Bestand umgelegt.",
      amountRequired:
        "Betrag eingeben oder die Fracht- bzw. Zollrechnung auswählen.",
      overBill:
        "Der Betrag ist höher als der Rest der Rechnung: {{remaining}} {{currency}}.",
      badLots:
        "Die Chargen sind nicht lesbar. Eine Charge pro Zeile, optional mit Gewicht: LOT-001 = 120.",
      noLots:
        "Keine Chargen gefunden. Geben Sie die Wareneingangsnummer oder die Chargennummern ein.",
      lotNotFound: "Charge {{lot}} gibt es in diesem Unternehmen nicht.",
      lotAmbiguous:
        "Die Chargennummer {{lot}} kommt mehrfach vor. Verwenden Sie die Chargen-ID.",
      weightMissing: "Für Charge {{lot}} fehlt das Gewicht.",
      noLotValue:
        "Charge {{lot}} hat keinen Wert in der Unternehmenswährung. Verteilen Sie nach Menge oder Gewicht.",
      zeroBasis: "Alle Chargen haben Wert, Menge oder Gewicht null.",
      badAccount:
        "Auf dieses Konto kann in diesem Unternehmen nicht gebucht werden.",
      accountRequired:
        "Wählen Sie das Konto, auf dem Fracht oder Zoll gebucht wurden. Die Rechnung hat keine gebuchte Kostenzeile, aus der es sich ableiten lässt.",
      periodClosed:
        "Die Buchungsperiode zu diesem Datum ist abgeschlossen. Wählen Sie ein Datum in einer offenen Periode.",
      noPeriod:
        "Für dieses Datum gibt es keine Buchungsperiode. Legen Sie zuerst eine an.",
      missingAccounts:
        "Legen Sie zuerst im Kontenplan ein Bestandskonto und ein Konto für den Wareneinsatz an.",
      postingFailed: "Der Buchungssatz konnte nicht gebucht werden.",
    },
    action: "Auf den Warenwert buchen",
    lotsQuestion: "Zu welcher Ware gehören die Kosten?",
    lotsSearch: "Produkt, Charge oder Lieferung",
    noLotsYet:
      "Noch keine Ware mit Charge eingegangen. Buchen Sie den Wareneingang zuerst mit einer Chargennummer.",
    lotLine:
      "{{lot}}, eingegangen {{date}}, noch {{left}} von {{received}}, {{value}}",
    weight: "Gewicht von {{lot}}",
  },
  fields: {
    companyId: "Unternehmen",
    currency: "Währung",
    allocations: "Umgelegte Kosten",
    lots: "Chargen",
    billId: "Fracht- oder Zollrechnung",
    billIdHint:
      "Die Rechnung, aus der die Kosten stammen. Ohne Betrag wird ihr Nettobetrag verwendet.",
    amount: "Betrag",
    amountHint: "Nettobetrag in Unternehmenswährung, ohne Umsatzsteuer.",
    method: "Verteilen nach",
    methodHint:
      "Nach Einkaufswert, Stückzahl oder einem Gewicht, das Sie eingeben.",
    receipt: "Oder eine ganze Lieferung",
    receiptHint:
      "Die Nummer des Wareneingangs. Alle Waren daraus bekommen einen Anteil.",
    lotsInput: "Chargen",
    lotsInputHint:
      "Chargennummern oder IDs, eine pro Zeile. Bei Verteilung nach Gewicht das Gewicht ergänzen: LOT-001 = 120",
    lotsPlaceholder: "LOT-2026-001 = 120\nLOT-2026-002 = 80",
    counterAccountId: "Kosten gebucht auf",
    counterAccountIdHint:
      "Das Konto, auf dem Fracht oder Zoll jetzt stehen. Leer übernimmt das Aufwandskonto der Rechnung.",
    reference: "Referenz",
    referenceHint: "Steht im Buchungssatz. Leer übernimmt die Rechnungsnummer.",
    date: "Buchungsdatum",
    dateHint: "Leer bedeutet heute.",
    datePlaceholder: "2026-12-31",
    note: "Notiz",
    preview: "Nur Vorschau",
    previewHint:
      "Zeigt die Verteilung, ohne zu buchen. Ausschalten zum Buchen.",
    inventoryAmount: "Auf den Bestand",
    cogsAmount: "In den Wareneinsatz",
    journalEntry: "Buchungssatz",
    skipReason: "Nicht gebucht, weil",
    supplier: "Lieferant",
    lotCount: "Chargen",
    lotNumber: "Charge",
    product: "Artikel",
    warehouse: "Lager",
    receivedAt: "Eingegangen",
    onHand: "Bestand / eingegangen",
    unitCost: "Stückkosten",
    landedSoFar: "Bisher umgelegt",
    basis: "Grundlage",
    unitCostChange: "Stückkosten vorher → nachher",
  },
  errors: {
    validation: {
      title: "Eingaben prüfen",
      description: "Einige Felder fehlen oder sind ungültig.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Der Server ist nicht erreichbar. Bitte erneut versuchen.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melden Sie sich an, um fortzufahren.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Zum Buchen von Bezugsnebenkosten brauchen Sie in diesem Unternehmen die Rolle Buchhaltung, Admin oder Inhaber.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Dieses Unternehmen oder diese Charge gibt es nicht.",
    },
    server: {
      title: "Etwas ist schiefgelaufen",
      description: "Es wurde nichts gespeichert. Bitte erneut versuchen.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas Unerwartetes ist passiert. Bitte erneut versuchen.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Sie haben Änderungen, die noch nicht gespeichert sind.",
    },
    conflict: {
      title: "Gerade nicht möglich",
      description:
        "Die Periode ist abgeschlossen oder die Daten haben sich geändert. Neu laden und erneut versuchen.",
    },
  },
};
