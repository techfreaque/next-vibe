import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Position",
    positionNumberHelp: "Nummer der Position, zum Beispiel 01.020.",
    section: "Abschnitt",
    sectionHelp: "Überschrift, unter der die Zeile steht.",
    unit: "Einheit",
    unitHelp:
      "Einheit der Menge als UN/ECE-Code: H87 Stück, HUR Stunde, DAY Tag, MTR Meter, MTK Quadratmeter, MTQ Kubikmeter, KGM kg, TNE Tonne, LTR Liter, KMT km, SET Satz, LS pauschal, C62 Einheit.",
  },
  figureNames: {
    matchingOrders: "Anzahl der Aufträge",
  },
  category: "Verkauf",
  tags: {
    sales: "Verkauf",
    order: "Auftrag",
    delivery: "Lieferung",
    invoice: "Rechnung",
  },
  enums: {
    deliveryKind: { delivery: "Lieferung", return: "Rücknahme" },
    returnSettlement: {
      credit: "Gutschrift",
      replace: "Ersatz liefern",
      stockOnly: "Nur zurück ins Lager",
    },
    saleStep: {
      deal: "Verkaufschance",
      quote: "Angebot",
      order: "Auftrag",
      delivery: "Lieferung",
      return: "Rücknahme",
      invoice: "Rechnung",
      creditNote: "Gutschrift",
    },
    saleStepStatus: {
      running: "Läuft",
      won: "Gewonnen",
      lost: "Verloren",
      draft: "Entwurf",
      withCustomer: "Beim Kunden",
      accepted: "Angenommen",
      declined: "Abgelehnt",
      expired: "Abgelaufen",
      unpaid: "Offen",
      partlyPaid: "Teilbezahlt",
      paid: "Bezahlt",
    },
    orderStatus: {
      draft: "Entwurf",
      confirmed: "Bestätigt",
      partiallyDelivered: "Teilweise geliefert",
      delivered: "Geliefert",
      cancelled: "Storniert",
    },
    invoiceStatus: {
      nothing: "Noch nichts abzurechnen",
      toInvoice: "Rechnung fehlt",
      partiallyInvoiced: "Ein Teil steht schon auf einer Rechnung",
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
    stockShort:
      "{{product}}: Du willst {{needed}} liefern, im Lager {{warehouse}} sind aber nur {{available}} frei.",
    stockShortElsewhere:
      "{{product}}: Du willst {{needed}} liefern, im Lager {{warehouse}} sind aber nur {{available}} frei. Im Lager {{other}} liegen {{otherAvailable}}. Wähle dieses Lager oder liefere weniger.",
    overReturn:
      "Du kannst höchstens zurücknehmen, was der Kunde bekommen und noch nicht zurückgegeben hat.",
    returnReplay:
      "Diese Rücknahme-ID wurde bereits mit anderen Mengen verwendet.",
    returnDraftInvoice:
      "Die Ware steht auf einem Rechnungsentwurf. Stelle die Rechnung zuerst aus oder lösche den Entwurf.",
    returnNoInvoice:
      "Zu dieser Ware gibt es keine passende Rechnung. Wähle „Nur zurück ins Lager“ und schreibe die Gutschrift auf der Rechnung.",
    validation: {
      title: "Auftrag prüfen",
      description:
        "Einige Angaben fehlen oder liegen außerhalb des zulässigen Bereichs.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich an, um Aufträge zu bearbeiten.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Mit deiner Rolle in diesem Unternehmen darfst du das nicht.",
    },
    notFound: {
      title: "Auftrag nicht gefunden",
      description:
        "Den Auftrag gibt es nicht oder er gehört zu einem anderen Unternehmen.",
    },
    conflict: {
      title: "In diesem Status nicht möglich",
      description:
        "Der Auftrag hat sich inzwischen geändert. Lade ihn neu und versuche es noch einmal.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Der Auftrag ließ sich nicht speichern. Versuche es noch einmal.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas ist schiefgelaufen. Versuche es noch einmal.",
    },
    network: {
      title: "Keine Verbindung",
      description:
        "Prüfe deine Internetverbindung und versuche es noch einmal.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichere oder verwirf zuerst deine Änderungen.",
    },
    invalidReference:
      "Kunde, Lieferadresse, Lager oder Artikel gehören nicht zu diesem Unternehmen.",
    invalidLine:
      "Jede Position braucht eine Bezeichnung, eine Menge über 0, einen Preis ab 0, einen Rabatt von 0 bis 100 % und einen Steuersatz von 0 bis 100 %.",
    invalidCurrency: "Diese Währung wird für Rechnungen nicht unterstützt.",
    notDraft: "Nur Aufträge im Entwurf lassen sich bearbeiten.",
    notOpen:
      "Bestätige zuerst den Auftrag. Stornierte Aufträge kannst du weder liefern noch abrechnen.",
    noLines:
      "Füge mindestens eine Position hinzu, bevor du den Auftrag bestätigst.",
    cancelBlocked:
      "Es wurde bereits Ware geliefert oder abgerechnet. Eine Stornierung ist nicht mehr möglich.",
    overDelivery:
      "Du kannst höchstens die noch offene Menge der Position liefern.",
    noWarehouse: "Wähle das Lager, aus dem du die Ware lieferst.",
    insufficientStock: "Der Lagerbestand reicht für diese Lieferung nicht aus.",
    noCogsAccounts:
      "Lege ein Konto für den Wareneinsatz und ein Bestandskonto an, bevor du Lagerware lieferst.",
    posting:
      "Der Wareneinsatz ließ sich nicht buchen. Prüfe, ob die Buchungsperiode offen ist.",
    nothingToInvoice: "Auf diesem Auftrag ist noch nichts abrechenbar.",
    overInvoice:
      "Du kannst höchstens die noch offene Menge der Position abrechnen.",
    downPaymentInvalid:
      "Wähle für die Anzahlung eine der beiden Angaben: einen Prozentsatz über 0 oder einen Festbetrag über 0.",
    downPaymentTooLarge:
      "Die Anzahlungen würden den offenen Auftragswert übersteigen.",
    finalNotPositive:
      "Nach Abzug der Anzahlungen läge diese Rechnung bei 0 oder darunter. Rechne eine größere Menge ab.",
    deliveryReplay:
      "Diese Liefer-ID wurde bereits mit anderen Mengen verwendet.",
  },
  fields: {
    returnId: {
      label: "Rücknahme-ID",
      description:
        "Mit derselben ID kannst du eine Rücknahme erneut senden, ohne sie doppelt zu erfassen.",
    },
    returnLines: {
      label: "Zurückgegebene Mengen",
      description: "Auftragsposition und die Menge, die der Kunde zurückgibt.",
    },
    returnReason: {
      label: "Grund",
      description: "Steht auf der Gutschrift.",
      placeholder: "z. B. Kratzer bei Ankunft",
    },
    settlement: {
      label: "Was bekommt der Kunde?",
      description: "Eine Gutschrift, Ersatz oder nichts.",
    },
    returnWarehouseId: {
      label: "Zurück ins Lager",
      description:
        "Lässt du das Feld leer, geht die Ware in das Lager, aus dem sie kam.",
    },
    recordType: {
      label: "Art des Belegs",
      description: "Der Beleg, von dem du ausgehst.",
    },
    recordId: {
      label: "Beleg",
      description: "Die ID des Belegs, von dem du ausgehst.",
    },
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
      description: "Wähle den Kunden aus deinen Kontakten.",
      placeholder: "Kunde wählen",
    },
    deliveryPartnerId: {
      label: "Lieferadresse",
      description:
        "Wähle eine andere Lieferadresse des Kunden. Lässt du das Feld leer, gilt die Kundenadresse.",
      placeholder: "Wie Kundenadresse",
    },
    projectId: {
      label: "Projekt",
      description: "Der Auftrag, zu dem das gehört",
      placeholder: "Projekt wählen",
    },
    warehouseId: {
      label: "Versand ab",
      description: "Das Lager, aus dem Lagerware geliefert wird.",
      placeholder: "Lager wählen",
    },
    currency: {
      label: "Währung",
      description:
        "Wähle die Währung für Preise und Rechnungen. Lässt du das Feld leer, gilt die Firmenwährung.",
      placeholder: "Firmenwährung",
    },
    commitmentDate: {
      label: "Liefertermin",
      description: "Der dem Kunden zugesagte Termin.",
      placeholder: "Datum wählen",
    },
    customerReference: {
      label: "Kundenreferenz",
      description: "Die Bestellnummer des Kunden erscheint auf den Rechnungen.",
      placeholder: "z. B. Bestellung 4711",
    },
    paymentTermsDays: {
      label: "Zahlungsziel (Tage)",
      description:
        "Gib an, in wie vielen Tagen die Rechnungen fällig sind. Lässt du das Feld leer, gilt das Zahlungsziel des Kunden.",
      placeholder: "z. B. 14",
    },
    notes: {
      label: "Notizen",
      description: "Interne Notizen zum Auftrag.",
      placeholder: "Optional",
    },
    lines: {
      replaceDescription:
        "Gib die neue vollständige Liste der Positionen an. Lass das Feld weg, wenn du die gespeicherten Positionen behalten möchtest.",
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
        "Nettopreis pro Einheit vor Rabatt. Lass das Feld nach der Artikelwahl leer, wenn du den Preis aus der Preisliste des Kunden übernehmen möchtest.",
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
        "Mit derselben ID kannst du eine Lieferung erneut senden, ohne sie doppelt zu erfassen.",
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
      description:
        "Lass das Feld frei, wenn das Zahlungsziel des Auftrags gelten soll.",
      placeholder: "Datum wählen",
    },
  },
  response: {
    returnNumber: "Rücknahme",
    creditNotes: "Gutschriften",
    steps: "Schritte",
    id: "Auftrags-ID",
    orderNumber: "Auftrag",
    partnerName: "Kunde",
    status: "Status",
    invoiceStatus: "Abrechnung",
    orderDate: "Auftragsdatum",
    commitmentDate: "Liefertermin",
    currency: "Währung",
    subtotal: "Ohne Steuer",
    taxAmount: "Steuer",
    total: "Gesamt",
    createdAt: "Angelegt",
    customerReference: "Kundenreferenz",
    projectName: "Projekt",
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
      "Erfasse, was der Kunde bestellt hat, mit Preisen, Rabatten und USt. Der Auftrag bleibt ein Entwurf, bis du ihn bestätigst.",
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
    description:
      "Sieh dir Aufträge nach Kunde, Lieferstatus und Abrechnungsstatus an.",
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
      toInvoice: "Rechnung fehlt",
      presetDrafts: "Entwürfe",
      presetToDeliver: "Zu liefern",
      presetToInvoice: "Rechnung fehlt",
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
      takeBack: "Ware zurücknehmen",
      colReturned: "Zurückgegeben",
      openQuote: "Angebot öffnen",
      nextConfirm:
        "Bestätige den Auftrag. Danach kannst du liefern und abrechnen.",
      nextAddLine: "Füge die erste Position hinzu.",
      nextDeliver: "Es ist noch Ware zu liefern.",
      nextInvoice:
        "Der Auftrag ist bestätigt. Dafür kannst du jetzt eine Rechnung schreiben.",
      nextIssue: "Der Rechnungsentwurf ist noch nicht ausgestellt.",
      nextPayment: "Der Kunde schuldet dir noch {{amount}}.",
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
        "Noch keine Positionen. Füge den ersten Artikel oder die erste Leistung hinzu.",
      noDeliveries: "Noch nichts geliefert.",
      noInvoices: "Noch keine Rechnungen.",
      colDescription: "Bezeichnung",
      colQuantity: "Menge",
      colPrice: "Einzelpreis",
      colDiscount: "Rabatt",
      colTax: "Steuer",
      colNet: "Ohne Steuer",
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
      "Ändere den Kunden, die Termine, die Konditionen oder die Notizen eines Auftragsentwurfs.",
    success: {
      title: "Auftrag gespeichert",
      description: "Deine Änderungen sind gespeichert.",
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
      "Füge einem Auftragsentwurf einen Artikel oder eine Leistung hinzu.",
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
    description: "Entferne eine Position aus einem Auftragsentwurf.",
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
      "Bestätige einen Auftragsentwurf. Die Positionen sind danach gesperrt. Du kannst den Auftrag jetzt liefern und abrechnen.",
    success: {
      title: "Auftrag bestätigt",
      description: "Du kannst den Auftrag jetzt liefern und abrechnen.",
    },
    widget: {
      consequence:
        "Positionen und Preise stehen danach fest. Ab dann kannst du liefern und abrechnen.",
      blocked:
        "Nur Auftragsentwürfe mit mindestens einer Position lassen sich bestätigen.",
    },
  },
  orderCancel: {
    title: "Auftrag stornieren",
    titleShort: "Stornieren",
    description:
      "Storniere einen Auftrag, zu dem es noch keine Lieferungen und keine Rechnungen gibt.",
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
      "Liefere die offenen Mengen ganz oder teilweise. Die Ware geht vom Lager ab und der Wareneinsatz wird gebucht.",
    success: {
      title: "Lieferung erfasst",
      description: "Lagerabgang und Wareneinsatz sind gebucht.",
    },
    widget: {
      inStock: "auf Lager",
      open: "offen",
      submit: "Lieferung erfassen",
      nothingOpen: "Dieser Auftrag ist vollständig geliefert.",
      consequence:
        "Die Ware geht vom Lager ab. Die Buchung dazu entsteht von selbst.",
    },
  },
  orderReturn: {
    title: "Ware zurücknehmen",
    titleShort: "Rücknahme",
    description:
      "Nimm gelieferte Ware zurück. Sie geht wieder ins Lager, und der Kunde bekommt eine Gutschrift oder Ersatz.",
    success: {
      title: "Ware zurückgenommen",
      description: "Lager und Auftrag stimmen wieder.",
    },
    widget: {
      origin: "Woher sie kam",
      submit: "Ware zurücknehmen",
      open: "beim Kunden",
      nothingOpen:
        "Der Kunde hat keine Ware aus diesem Auftrag, die du zurücknehmen kannst.",
      openCreditNote: "Gutschrift öffnen",
      consequenceCredit:
        "Die Ware geht zurück ins Lager. Was davon schon auf einer Rechnung steht, wird gutgeschrieben.",
      consequenceReplace:
        "Die Ware geht zurück ins Lager. Im Auftrag ist sie wieder offen, damit du Ersatz liefern kannst.",
      consequenceStock:
        "Die Ware geht zurück ins Lager. Der Kunde bekommt keine Gutschrift.",
    },
  },
  saleTrail: {
    title: "Verlauf eines Verkaufs",
    titleShort: "Verlauf",
    description:
      "Zeigt alle Belege eines Verkaufs in ihrer Reihenfolge: Verkaufschance, Angebot, Auftrag, Lieferungen, Rechnungen und Gutschriften.",
    success: {
      title: "Verlauf geladen",
      description: "Alle Belege dieses Verkaufs sind da.",
    },
    widget: { heading: "Dieser Verkauf" },
  },
  orderInvoice: {
    title: "Rechnung aus Auftrag erstellen",
    titleShort: "Rechnung schreiben",
    description:
      "Erstelle einen Rechnungsentwurf für gelieferte Mengen, eine Anzahlung oder ausgewählte Mengen. Anzahlungen werden in der Schlussrechnung verrechnet.",
    success: {
      title: "Rechnungsentwurf erstellt",
      description:
        "Öffne die Rechnung, um den Entwurf zu prüfen und zu versenden.",
    },
    widget: {
      submit: "Rechnungsentwurf erstellen",
      openInvoice: "Rechnung öffnen",
      open: "offen",
      downPaymentDeduction: "Abzüglich Anzahlung",
      downPaymentLine: "Anzahlung",
      downPaymentHint:
        "Gib einen Prozentsatz oder einen festen Nettobetrag ein. Die Steuer kommt nach den Steuersätzen des Auftrags hinzu.",
      nothingOpen: "Nichts abrechenbar.",
    },
  },
  measurement: {
    rules: {
      none: "Jede Öffnung abziehen",
      vobPlaster: "VOB/C DIN 18350 Putz: Öffnungen bis 2,5 m² übermessen",
      vobPaint: "VOB/C DIN 18363 Maler: Öffnungen bis 2,5 m² übermessen",
      vobTiles: "VOB/C DIN 18352 Fliesen: Öffnungen bis 0,1 m² übermessen",
    },
    name: "Aufmaß",
    fields: {
      sheetId: "Aufmaßblatt",
      orderId: "Auftrag",
      orderIdHelp: "Der Auftrag, dessen Positionen du aufmisst",
      projectId: "Projekt",
      projectIdHelp:
        "Ohne Auftrag: über alle Aufträge eines Projekts aufmessen",
      title: "Bezeichnung",
      titleHelp: "Zum Beispiel Geschoss oder Bauteil",
      measuredOn: "Aufgemessen am",
      overMeasure: "Übermessungsregel",
      overMeasureHelp:
        "Wähle eine VOB/C-Regel nur, wenn die VOB/C vereinbart ist. Sie gilt für m² und lässt sich später nicht ändern.",
      entryId: "Messzeile",
      orderLineId: "Position",
      orderLineIdHelp:
        "Die Auftragsposition, die du misst. Leer lassen für eine Position, die erst vor Ort dazukommt.",
      positionNumber: "Positionsnummer",
      description: "Was wird gemessen",
      unit: "Einheit",
      place: "Raum oder Ort",
      placeExample: "Bad, Nordwand",
      formula: "Formel",
      formulaHelp: "Zum Beispiel 4,20 x 2,60. Komma und Punkt gehen beide.",
      openings: "Öffnungen abziehen",
      openingsHelp:
        "Je Öffnung ein Plus, zum Beispiel 1,01 x 2,13 + 1,20 x 1,40",
    },
    response: {
      order: "Auftrag",
      project: "Projekt",
      customer: "Kunde",
      rows: "Zeilen",
      billedRows: "Abgerechnete Zeilen",
      sheets: "Aufmaßblätter",
      positions: "Positionen",
      entries: "Messzeilen",
      quantity: "Menge",
      deducted: "Abgezogen",
      positionTotal: "Summe der Position",
      filename: "Dateiname",
      deleted: "Gelöscht",
    },
    create: {
      title: "Neues Aufmaßblatt",
      description: "Beginne ein Aufmaß zu einem Auftrag oder Projekt",
      submit: "Aufmaß beginnen",
      success: "Aufmaßblatt angelegt",
    },
    list: {
      title: "Aufmaße",
      description: "Die Aufmaßblätter eines Auftrags oder Projekts",
      empty: "Noch nichts aufgemessen",
      loaded: "Aufmaßblätter geladen",
    },
    get: {
      title: "Aufmaßblatt",
      description: "Positionen mit Räumen, Formeln und Summen",
      loaded: "Aufmaßblatt geladen",
      add: "Messen",
      pdf: "PDF zum Unterschreiben",
      delete: "Blatt löschen",
      none: "Noch keine Zeilen. Tippe auf Messen für die erste.",
      ordered: "Beauftragt",
      measured: "Aufgemessen",
      allSheets: "Alle Blätter",
      billed: "Auf einer Rechnung",
      edit: "Ändern",
      remove: "Entfernen",
      notDeducted: "Übermessen",
      outsideOrder:
        "Nicht im Auftrag. Zum Abrechnen in einen Auftrag aufnehmen.",
    },
    entry: {
      title: "Messen",
      editTitle: "Zeile ändern",
      description: "Ein Maß erfassen: Raum, Formel und Öffnungen",
      submit: "Zeile speichern",
      success: "Gespeichert",
      newPosition: "Andere Position",
      back: "Zurück zum Blatt",
    },
    entryRemove: {
      title: "Zeile entfernen",
      description: "Eine Messzeile aus einem Blatt entfernen",
      success: "Zeile entfernt",
    },
    delete: {
      title: "Blatt löschen",
      description: "Ein Aufmaßblatt mit allen Zeilen löschen",
      success: "Blatt gelöscht",
      consequence: "Die Zeilen und ihre Mengen sind danach weg.",
    },
    pdf: {
      title: "Aufmaß als PDF",
      description: "Das Blatt als PDF mit Platz für beide Unterschriften",
      success: "PDF erstellt",
      download: "PDF herunterladen",
    },
    formulaErrors: {
      empty: "{{field}}: Gib eine Zahl oder Formel ein.",
      character:
        "{{field}}: „{{found}}“ an Stelle {{position}} verstehe ich nicht.",
      number:
        "{{field}}: „{{found}}“ ist keine Zahl. Nur ein Komma oder Punkt, keine Tausendertrennung.",
      incomplete: "{{field}}: Am Ende fehlt eine Zahl.",
      bracket: "{{field}}: Eine Klammer passt nicht (Stelle {{position}}).",
      divideByZero: "{{field}}: Division durch null (Stelle {{position}}).",
      tooLarge: "{{field}}: Formel oder Ergebnis ist zu groß.",
      notPositive:
        "Es bleibt nichts übrig: Die Abzüge sind so groß wie das Maß oder größer.",
    },
    errors: {
      billedRow:
        "Diese Zeile steht auf einer Rechnung. Storniere sie, um die Zeile zu ändern.",
      orderOrProject: "Wähle einen Auftrag oder ein Projekt.",
      foreignLine:
        "Diese Position gehört nicht zum Auftrag oder Projekt des Blatts.",
      descriptionRequired: "Schreib, was du misst, oder wähle eine Position.",
      nothingMeasured: "Zu diesem Auftrag ist noch nichts aufgemessen.",
      belowInvoiced:
        "{{position}}: {{invoiced}} sind schon abgerechnet, mehr als die {{measured}} aus dem Aufmaß. Storniere oder korrigiere zuerst die Rechnung.",
    },
    invoice: {
      mode: "Aufgemessene Mengen",
      final: "Aufmaß ist vollständig",
      finalHelp:
        "Gemessene Positionen gelten als fertig abgerechnet, auch unter der Auftragsmenge, und Anzahlungen werden abgezogen. Für eine Zwischenrechnung ausschalten.",
      note: "Mengen laut Aufmaß:",
      noteLine:
        "{{position}}: aufgemessen {{measured}}, beauftragt {{ordered}}",
      now: "Wird jetzt berechnet",
      invoiced: "Abgerechnet",
    },
  },
};
