import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Verkauf",
  tags: {
    sales: "Verkauf",
    order: "Auftrag",
    delivery: "Lieferung",
    invoice: "Rechnung",
  },
  enums: {
    orderStatus: {
      draft: "Entwurf",
      confirmed: "Bestätigt",
      partiallyDelivered: "Teilweise geliefert",
      delivered: "Geliefert",
      cancelled: "Storniert",
    },
    invoiceStatus: {
      nothing: "Nichts abzurechnen",
      toInvoice: "Abzurechnen",
      partiallyInvoiced: "Teilweise abgerechnet",
      invoiced: "Vollständig abgerechnet",
    },
    invoiceKind: {
      regular: "Rechnung",
      downPayment: "Anzahlung",
    },
    invoiceMode: {
      delivered: "Gelieferte Mengen",
      downPayment: "Anzahlung",
      lines: "Ausgewählte Mengen",
    },
  },
  errors: {
    validation: {
      title: "Auftrag prüfen",
      description:
        "Einige Angaben fehlen oder liegen außerhalb des zulässigen Bereichs.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melden Sie sich an, um Aufträge zu bearbeiten.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Ihre Rolle in diesem Unternehmen erlaubt das nicht.",
    },
    notFound: {
      title: "Auftrag nicht gefunden",
      description:
        "Den Auftrag gibt es nicht oder er gehört zu einem anderen Unternehmen.",
    },
    conflict: {
      title: "In diesem Status nicht möglich",
      description:
        "Der Auftrag wurde inzwischen geändert. Laden Sie ihn neu und versuchen Sie es noch einmal.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Der Auftrag konnte nicht gespeichert werden. Bitte erneut versuchen.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas ist schiefgelaufen. Bitte erneut versuchen.",
    },
    network: {
      title: "Keine Verbindung",
      description:
        "Prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichern oder verwerfen Sie zuerst Ihre Änderungen.",
    },
    invalidReference:
      "Kunde, Lieferadresse, Lager oder Artikel gehören nicht zu diesem Unternehmen.",
    invalidLine:
      "Jede Position braucht eine Bezeichnung, eine Menge über 0, einen Preis ab 0, einen Rabatt von 0 bis 100 % und einen Steuersatz von 0 bis 100 %.",
    invalidCurrency: "Diese Währung wird für Rechnungen nicht unterstützt.",
    notDraft: "Nur Aufträge im Entwurf lassen sich bearbeiten.",
    notOpen:
      "Bestätigen Sie zuerst den Auftrag. Stornierte Aufträge können weder geliefert noch abgerechnet werden.",
    noLines: "Fügen Sie vor dem Bestätigen mindestens eine Position hinzu.",
    cancelBlocked:
      "Es wurde bereits Ware geliefert oder abgerechnet. Eine Stornierung ist nicht mehr möglich.",
    overDelivery:
      "Sie können nicht mehr liefern, als auf der Position noch offen ist.",
    noWarehouse: "Wählen Sie das Lager, aus dem die Ware geliefert wird.",
    insufficientStock: "Der Lagerbestand reicht für diese Lieferung nicht aus.",
    noCogsAccounts:
      "Legen Sie ein Konto für den Wareneinsatz und ein Bestandskonto an, bevor Sie Lagerware liefern.",
    posting:
      "Der Wareneinsatz konnte nicht gebucht werden. Prüfen Sie, ob die Buchungsperiode offen ist.",
    nothingToInvoice: "Auf diesem Auftrag ist noch nichts abrechenbar.",
    overInvoice:
      "Sie können nicht mehr abrechnen, als auf der Position noch offen ist.",
    downPaymentInvalid:
      "Geben Sie entweder einen Prozentsatz über 0 oder einen festen Betrag über 0 für die Anzahlung an, nicht beides.",
    downPaymentTooLarge:
      "Die Anzahlungen würden den offenen Auftragswert übersteigen.",
    finalNotPositive:
      "Nach Abzug der Anzahlungen läge diese Rechnung bei 0 oder darunter. Rechnen Sie eine größere Menge ab.",
    deliveryReplay:
      "Diese Liefer-ID wurde bereits mit anderen Mengen verwendet.",
  },
  fields: {
    companyId: {
      label: "Unternehmen",
      description: "Das verkaufende Unternehmen.",
      placeholder: "Unternehmen wählen",
    },
    orderId: {
      label: "Auftrag",
      description: "Der zu bearbeitende Auftrag.",
    },
    partnerId: {
      label: "Kunde",
      description: "Der Kunde aus Ihren Kontakten.",
      placeholder: "Kunde wählen",
    },
    deliveryPartnerId: {
      label: "Lieferadresse",
      description:
        "Lieferung an eine andere Adresse des Kunden. Leer bedeutet Lieferung an die Kundenadresse.",
      placeholder: "Wie Kundenadresse",
    },
    warehouseId: {
      label: "Versand ab",
      description: "Das Lager, aus dem Lagerware geliefert wird.",
      placeholder: "Lager wählen",
    },
    currency: {
      label: "Währung",
      description:
        "Währung für Preise und Rechnungen. Leer bedeutet Firmenwährung.",
      placeholder: "Firmenwährung",
    },
    commitmentDate: {
      label: "Liefertermin",
      description: "Der dem Kunden zugesagte Termin.",
      placeholder: "Datum wählen",
    },
    customerReference: {
      label: "Kundenreferenz",
      description: "Die Bestellnummer des Kunden, erscheint auf Rechnungen.",
      placeholder: "z. B. Bestellung 4711",
    },
    paymentTermsDays: {
      label: "Zahlungsziel (Tage)",
      description:
        "Tage bis zur Fälligkeit der Rechnungen. Leer bedeutet Zahlungsziel des Kunden.",
      placeholder: "z. B. 14",
    },
    notes: {
      label: "Notizen",
      description: "Interne Notizen zum Auftrag.",
      placeholder: "Optional",
    },
    lines: {
      replaceDescription:
        "Die neue vollständige Liste der Positionen. Weglassen, um die gespeicherten zu behalten.",
      label: "Positionen",
      description:
        "Artikel oder Leistungen mit Menge, Preis, Rabatt und Steuersatz.",
    },
    lineId: {
      label: "Position",
      description: "Die Auftragsposition.",
    },
    productId: {
      label: "Artikel",
      description:
        "Artikel aus dem Katalog. Physische Artikel gehen vom Lager ab.",
      placeholder: "Freitextposition",
    },
    description: {
      label: "Bezeichnung",
      description: "Text auf Auftrag und Rechnung.",
      placeholder: "z. B. Eichentisch 180 cm",
    },
    quantity: {
      label: "Menge",
      description: "Bestellte Einheiten.",
      placeholder: "1",
    },
    unitPrice: {
      label: "Einzelpreis",
      description:
        "Nettopreis pro Einheit vor Rabatt. Nach der Produktwahl leer lassen, dann gilt der Preis aus der Preisliste des Kunden.",
      placeholder: "0.00",
    },
    discountPercent: {
      label: "Rabatt %",
      description: "Positionsrabatt in Prozent, wird vor Steuern abgezogen.",
      placeholder: "0",
    },
    taxRate: {
      label: "Steuersatz",
      description: "USt-Satz als Dezimalzahl, z. B. 0.19 für 19 %.",
      placeholder: "0.19",
    },
    status: {
      label: "Status",
      description: "Lieferstatus des Auftrags.",
      placeholder: "Alle Status",
    },
    invoiceStatus: {
      label: "Abrechnung",
      description: "Wie viel vom Auftrag bereits abgerechnet ist.",
      placeholder: "Alle",
    },
    search: {
      label: "Suche",
      description: "Auftragsnummer, Kunde oder Kundenreferenz.",
      placeholder: "Aufträge durchsuchen",
    },
    page: { label: "Seite", description: "Seitennummer." },
    pageSize: { label: "Pro Seite", description: "Aufträge pro Seite." },
    deliveryId: {
      label: "Liefer-ID",
      description:
        "Mit derselben ID lässt sich eine Lieferung gefahrlos erneut senden.",
    },
    deliveryLines: {
      label: "Liefermengen",
      description: "Auftragsposition und die jetzt gelieferte Menge.",
    },
    mode: {
      label: "Was abrechnen",
      description: "Gelieferte Mengen, eine Anzahlung oder ausgewählte Mengen.",
    },
    downPaymentPercent: {
      label: "Anzahlung %",
      description: "Prozent vom Nettowert des Auftrags.",
      placeholder: "z. B. 30",
    },
    downPaymentAmount: {
      label: "Anzahlungsbetrag",
      description:
        "Fester Nettobetrag vor Steuern, aufgeteilt nach den Steuersätzen des Auftrags.",
      placeholder: "z. B. 500",
    },
    invoiceLines: {
      label: "Abzurechnende Mengen",
      description: "Auftragsposition und die jetzt abgerechnete Menge.",
    },
    dueDate: {
      label: "Fälligkeitsdatum",
      description: "Leer bedeutet Zahlungsziel des Auftrags.",
      placeholder: "Datum wählen",
    },
  },
  response: {
    id: "Auftrags-ID",
    orderNumber: "Auftrag",
    partnerName: "Kunde",
    status: "Status",
    invoiceStatus: "Abrechnung",
    orderDate: "Auftragsdatum",
    commitmentDate: "Liefertermin",
    currency: "Währung",
    subtotal: "Netto",
    taxAmount: "Steuer",
    total: "Gesamt",
    createdAt: "Angelegt",
    customerReference: "Kundenreferenz",
    warehouseName: "Versand ab",
    deliveryPartnerName: "Lieferadresse",
    paymentTermsDays: "Zahlungsziel (Tage)",
    estimateId: "Angebot",
    lines: "Positionen",
    deliveries: "Lieferungen",
    invoices: "Rechnungen",
    deliveryNumber: "Lieferschein",
    deliveryId: "Liefer-ID",
    journalEntryId: "Buchungssatz",
    totalCogs: "Wareneinsatz",
    invoiceId: "Rechnungs-ID",
    invoiceAmount: "Rechnungsbetrag",
    invoiceKind: "Art",
    lineCount: "Positionen",
    canWrite: "Darf bearbeiten",
    canInvoice: "Darf abrechnen",
  },
  orderCreate: {
    title: "Neuer Auftrag",
    titleShort: "Neuer Auftrag",
    description:
      "Tragen Sie ein, was der Kunde bestellt hat, mit Preisen, Rabatten und USt. Der Auftrag bleibt ein Entwurf, bis Sie ihn bestätigen.",
    success: {
      title: "Auftrag angelegt",
      description: "Der Auftragsentwurf ist gespeichert.",
    },
    widget: {
      more: "Weitere Angaben",
      addLine: "Position hinzufügen",
      removeLine: "Entfernen",
      submit: "Auftrag anlegen",
      openOrder: "Auftrag öffnen",
      back: "Zurück",
      lineTotal: "Positionsnetto",
    },
  },
  orderList: {
    title: "Aufträge",
    titleShort: "Aufträge",
    description: "Aufträge nach Kunde, Lieferstatus und Abrechnungsstatus.",
    success: {
      title: "Aufträge geladen",
      description: "Die Auftragsliste ist aktuell.",
    },
    widget: {
      newOrder: "Neuer Auftrag",
      empty: "Noch keine Aufträge.",
      emptyFiltered: "Keine Aufträge passen zu diesen Filtern.",
      clearFilters: "Filter zurücksetzen",
      loading: "Aufträge werden geladen",
      back: "Zurück",
      order: "Auftrag",
      orders: "Aufträge",
      toInvoice: "Abzurechnen",
      presetDrafts: "Entwürfe",
      presetToDeliver: "Zu liefern",
      presetToInvoice: "Abzurechnen",
      colOrder: "Auftrag",
      colDate: "Datum",
      colTotal: "Gesamt",
      colStatus: "Status",
      retry: "Erneut versuchen",
    },
  },
  orderGet: {
    title: "Auftrag",
    titleShort: "Auftrag",
    description:
      "Ein Auftrag mit seinen Positionen, Lieferungen und Rechnungen.",
    success: {
      title: "Auftrag geladen",
      description: "Der Auftrag ist aktuell.",
    },
    widget: {
      select: "Auftrag öffnen",
      back: "Zurück",
      edit: "Bearbeiten",
      addLine: "Position hinzufügen",
      removeLine: "Entfernen",
      confirm: "Auftrag bestätigen",
      cancel: "Auftrag stornieren",
      deliver: "Liefern",
      invoice: "Rechnung erstellen",
      tabLines: "Positionen",
      tabDeliveries: "Lieferungen",
      tabInvoices: "Rechnungen",
      noLines:
        "Noch keine Positionen. Fügen Sie den ersten Artikel oder die erste Leistung hinzu.",
      noDeliveries: "Noch nichts geliefert.",
      noInvoices: "Noch keine Rechnungen.",
      colDescription: "Bezeichnung",
      colQuantity: "Menge",
      colPrice: "Einzelpreis",
      colDiscount: "Rabatt",
      colTax: "Steuer",
      colNet: "Netto",
      colDelivered: "Geliefert",
      colInvoiced: "Abgerechnet",
      customer: "Kunde und Lieferung",
      orderDetails: "Auftrag",
      deliveryDetails: "Lieferung",
      fromQuote: "Aus Angebot",
      openInvoice: "Rechnung öffnen",
      printDeliveryNote: "Lieferschein drucken",
      deliveryNote: "Lieferschein",
      deliveredOn: "Geliefert am",
      cogs: "Gebuchter Wareneinsatz",
      shipTo: "Lieferung an",
      signature: "Erhalten von (Name, Unterschrift, Datum)",
      noValue: "-",
    },
  },
  orderUpdate: {
    title: "Auftrag bearbeiten",
    titleShort: "Auftrag bearbeiten",
    description:
      "Kunde, Termine, Konditionen oder Notizen eines Auftragsentwurfs ändern.",
    success: {
      title: "Auftrag gespeichert",
      description: "Ihre Änderungen sind gespeichert.",
    },
    widget: {
      submit: "Änderungen speichern",
      back: "Zurück zum Auftrag",
      blocked: "Nur Aufträge im Entwurf lassen sich bearbeiten.",
    },
  },
  orderLineAdd: {
    title: "Auftragsposition hinzufügen",
    titleShort: "Position hinzufügen",
    description:
      "Einem Auftragsentwurf eine Artikel- oder Leistungsposition hinzufügen.",
    success: {
      title: "Position hinzugefügt",
      description: "Die Auftragssummen sind aktualisiert.",
    },
    widget: {
      submit: "Position hinzufügen",
      back: "Zurück zum Auftrag",
    },
  },
  orderLineRemove: {
    title: "Auftragsposition entfernen",
    titleShort: "Position entfernen",
    description: "Eine Position aus einem Auftragsentwurf entfernen.",
    success: {
      title: "Position entfernt",
      description: "Die Auftragssummen sind aktualisiert.",
    },
    widget: {
      consequence: "Die Position wird entfernt und die Summen neu berechnet.",
      submit: "Position entfernen",
    },
  },
  orderConfirm: {
    title: "Auftrag bestätigen",
    titleShort: "Bestätigen",
    description:
      "Einen Auftragsentwurf bestätigen. Die Positionen werden gesperrt, der Auftrag kann geliefert und abgerechnet werden.",
    success: {
      title: "Auftrag bestätigt",
      description: "Sie können ihn jetzt liefern und abrechnen.",
    },
    widget: {
      consequence:
        "Positionen und Preise sind danach festgeschrieben. Lieferungen und Rechnungen sind ab dann möglich.",
      blocked:
        "Nur Auftragsentwürfe mit mindestens einer Position lassen sich bestätigen.",
    },
  },
  orderCancel: {
    title: "Auftrag stornieren",
    titleShort: "Stornieren",
    description:
      "Einen Auftrag stornieren, zu dem es noch keine Lieferungen und keine Rechnungen gibt.",
    success: {
      title: "Auftrag storniert",
      description: "Der Auftrag bleibt als storniert in der Liste.",
    },
    widget: {
      consequence:
        "Der Auftrag wird geschlossen. Da nichts geliefert oder abgerechnet wurde, bleiben Lager und Buchhaltung unverändert.",
      blocked:
        "Es wurde bereits Ware geliefert oder abgerechnet, daher lässt sich der Auftrag nicht stornieren.",
    },
  },
  orderDeliver: {
    title: "Ware liefern",
    titleShort: "Liefern",
    description:
      "Die offenen Mengen ganz oder teilweise liefern. Die Ware geht vom Lager ab und der Wareneinsatz wird gebucht.",
    success: {
      title: "Lieferung erfasst",
      description: "Lagerabgang und Wareneinsatz sind gebucht.",
    },
    widget: {
      open: "offen",
      submit: "Lieferung erfassen",
      nothingOpen: "Dieser Auftrag ist vollständig geliefert.",
      consequence:
        "Lagerartikel gehen zum Durchschnittspreis vom Lager ab. Der Betrag wird als Wareneinsatz gebucht.",
    },
  },
  orderInvoice: {
    title: "Rechnung aus Auftrag erstellen",
    titleShort: "Abrechnen",
    description:
      "Einen Rechnungsentwurf für gelieferte Mengen, eine Anzahlung oder ausgewählte Mengen erstellen. Anzahlungen werden in der Schlussrechnung verrechnet.",
    success: {
      title: "Rechnungsentwurf erstellt",
      description: "Prüfen und versenden Sie ihn in der Rechnung.",
    },
    widget: {
      submit: "Rechnungsentwurf erstellen",
      openInvoice: "Rechnung öffnen",
      open: "offen",
      downPaymentDeduction: "Abzüglich Anzahlung",
      downPaymentLine: "Anzahlung",
      downPaymentHint:
        "Geben Sie einen Prozentsatz oder einen festen Nettobetrag ein. Die Steuer kommt nach den Steuersätzen des Auftrags hinzu.",
      nothingOpen: "Nichts abrechenbar.",
    },
  },
};
