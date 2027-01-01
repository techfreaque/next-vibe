import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    travel: "Dienstreisen",
    fleet: "Firmenwagen",
    tax: "Steuern",
  },
  enums: {
    status: {
      withdrawn: "Zurückgezogen",
      requested: "Wartet auf Genehmigung",
      approved: "Genehmigt",
      rejected: "Abgelehnt",
      settled: "Abgerechnet",
    },
    transport: {
      companyVehicle: "Firmenwagen",
      privateCar: "Privatwagen",
      publicTransport: "Bahn, Bus oder Flugzeug",
      other: "Sonstiges",
    },
    decision: {
      approve: "Reise genehmigen",
      reject: "Reise ablehnen",
    },
    tripPurpose: {
      business: "Dienstlich",
      private: "Privat",
    },
    fuel: {
      petrol: "Benzin",
      diesel: "Diesel",
      hybrid: "Hybrid",
      plugInHybrid: "Plug-in-Hybrid",
      electric: "Elektro",
      gas: "Gas (LPG, CNG)",
    },
    issue: {
      gap: "Fehlende km zwischen zwei Fahrten",
      overlap: "Zwei Fahrten belegen dieselben km",
      order: "Zwei Fahrten stehen in der falschen Reihenfolge",
    },
    tripChange: {
      corrected: "Korrigiert",
      cancelled: "Storniert",
    },
    ownership: {
      bought: "Gekauft",
      leased: "Geleast",
      rented: "Gemietet",
      private: "Privat",
    },
    distanceWay: {
      both: "Hin und zurück",
      oneWay: "Nur hin, zählt doppelt",
    },
  },
  fields: {
    companyId: "Unternehmen",
    employeeId: "Reisende Person",
    employeeIdHelp:
      "Lass das Feld leer, wenn du die Reise für dich selbst erfasst.",
    status: "Status",
    purpose: "Reisezweck",
    destination: "Reiseziel",
    destinationCountry: "Zielland",
    destinationCountryHelp: "Zweistelliger Ländercode, z. B. DE oder SK.",
    departAt: "Abreise",
    returnAt: "Rückkehr",
    transport: "Verkehrsmittel",
    vehicleId: "Wagen",
    distanceKm: "Gefahrene Kilometer",
    breakfasts: "Gestellte Frühstücke",
    lunches: "Gestellte Mittagessen",
    dinners: "Gestellte Abendessen",
    mealsHelp:
      "Mahlzeiten, die das Unternehmen oder der Gastgeber zahlt, kürzen die Verpflegungspauschale.",
    foreignDailyRate: "Auslandstagegeld",
    foreignDailyRateHelp:
      "Tagessatz für einen vollen Tag im Zielland laut amtlicher Tabelle. Pflicht bei Auslandsreisen.",
    advance: "Ausgezahlter Vorschuss",
    decision: "Entscheidung",
    note: "Notiz",
    perDiemAccountId: "Konto für Verpflegungspauschalen",
    mileageAccountId: "Konto für Kilometerpauschalen",
    accountHelp:
      "Leer lassen, dann wählt die Buchhaltung das Konto beim Buchen.",
    orderNumber: "Reise",
    perDiem: "Verpflegungspauschale",
    mileage: "Kilometergeld (Privatwagen)",
    total: "Gesamt",
    netDue: "Noch an Reisende auszuzahlen",
    expenseReport: "Auslage",
    days: "Tage",
    day: "Tag",
    hours: "Stunden",
    allowance: "Pauschale",
    mealCut: "Kürzung für Mahlzeiten",
    amount: "Betrag",
    profileId: "Länderregeln",
    legalBasis: "Rechtsgrundlage",
    currency: "Währung",
    orders: "Reisen",
    assetId: "Anlage in der Buchhaltung",
    plate: "Kennzeichen",
    fuel: "Kraftstoff",
    powerKw: "Leistung (kW)",
    engineCc: "Hubraum (cm³)",
    firstRegistration: "Erstzulassung",
    annualTaxBase: "Jährliche Kfz-Steuer laut Tariftabelle",
    annualTaxBaseHelp:
      "Jahresbetrag für diesen Motor laut amtlicher Tabelle, vor Zu- und Abschlägen für Alter und Kraftstoff.",
    businessUseFrom: "Dienstlich genutzt ab",
    businessUseTo: "Dienstlich genutzt bis",
    from: "Von",
    to: "Nach",
    driverEmployeeId: "Fahrer",
    travelOrderId: "Dienstreise",
    tripDate: "Datum",
    odometerStart: "Kilometerstand Beginn",
    odometerEnd: "Kilometerstand Ende",
    tripPurpose: "Art der Fahrt",
    route: "Strecke",
    fuelLitres: "Getankt (Liter)",
    fuelCost: "Tankkosten",
    km: "km",
    trips: "Fahrten",
    businessKm: "Dienstliche km",
    privateKm: "Private km",
    businessShare: "Dienstlicher Anteil",
    consumption: "Liter pro 100 km",
    findings: "Prüfung Kilometerstände",
    vehicleName: "Fahrzeug",
    taxYear: "Steuerjahr",
    advancesPaid: "Bereits gezahlte Vorauszahlungen",
    months: "Nutzungsmonate",
    agePercent: "Altersanpassung (%)",
    fuelPercent: "Kraftstoffanpassung (%)",
    exempt: "Steuerbefreit",
    missingBase: "Jahresbetrag fehlt",
    tax: "Steuer",
    totalTax: "Steuer für das Jahr",
    balance: "Restbetrag",
    dueDate: "Fällig",
    frequency: "Vorauszahlungen im Folgejahr",
    instalments: "Vorauszahlungsraten",
    number: "Nr.",
    savedAt: "Gespeichert",
    odometer: "Kilometerstand",
    occasion: "Kunde oder Anlass",
    name: "Marke und Modell",
    ownership: "Besitz",
    firstOdometer: "Kilometerstand",
    firstOdometerHelp: "Ab hier beginnt das Fahrtenbuch.",
    firstOdometerOn: "Abgelesen am",
    assetIdHelp: "Nur für einen gekauften Wagen. Das geht auch später.",
    distanceWay: "Die Kilometer gelten für",
  },
  frequency: {
    NONE: "Keine Vorauszahlungen",
    QUARTERLY: "Vierteljährlich",
    MONTHLY: "Monatlich",
  },
  list: {
    search: "Nach Ort, Person oder Reisenummer suchen",
    from: "Unterwegs ab",
    to: "Unterwegs bis",
    title: "Dienstreisen",
    titleShort: "Reisen",
    description:
      "Alle Dienstreisen mit Genehmigung, Verpflegungspauschale, Kilometerpauschale und Abrechnung.",
    success: "Reisen geladen",
    empty: "Noch keine Dienstreisen.",
  },
  get: {
    waitsFor: "Wartet auf die Genehmigung von {{names}}",
    noApprover:
      "In dieser Firma kann noch niemand sonst die Reise genehmigen. Füge eine Person als Inhaber oder Admin hinzu oder trage eine Führungskraft ein.",
    howPaid:
      "Klick nach der Reise auf „Abrechnen“. Pauschalen und Belege werden dann zusammen eingereicht und ausgezahlt.",
    approvers: "Kann genehmigen",
    decidedBy: "Entschieden von",
    decidedOn: "Entschieden am",
    approvedBy: "Genehmigt von {{name}} am {{date}}",
    rejectedBy: "Abgelehnt von {{name}} am {{date}}",
    addReceipt: "Beleg hinzufügen",
    openTrip: "Reise öffnen",
    loggedDistance: "Kilometer im Fahrtenbuch",
    noLoggedDistance: "Noch keine Fahrt eingetragen",
    companyCarHelp: "Für den Firmenwagen gibt es kein Kilometergeld.",
    title: "Dienstreise",
    titleShort: "Reise",
    description:
      "Eine Dienstreise mit Genehmigung, Verpflegungspauschale, Kilometerpauschale und Spesenabrechnung.",
    success: "Reise geladen",
    trip: "Die Reise",
    back: "Zurück",
    meals: "Gestelltes Essen",
    mealCounts:
      "Frühstück: {{breakfasts}}, Mittagessen: {{lunches}}, Abendessen: {{dinners}}",
    onTheWay: "Unterwegs",
    howPaidLater:
      "Sobald die Reise genehmigt ist, rechnest du sie auf dieser Seite ab. Pauschalen und Belege werden dann zusammen ausgezahlt.",
    driveRecorded: "{{km}} km stehen im Fahrtenbuch",
  },
  create: {
    time: "Uhrzeit",
    needDateAndTime: "Wähle ein Datum und gib eine Uhrzeit ein.",
    needDate: "Wähle ein Datum.",
    needTime: "Gib eine Uhrzeit ein, zum Beispiel 08:30.",
    badTime: "Das ist keine Uhrzeit. Schreib sie so: 08:30.",
    clock: "{{label}} (Uhrzeit im 24-Stunden-Format)",
    title: "Dienstreise beantragen",
    titleShort: "Neue Reise",
    description:
      "Sag, wohin und wann. Darunter siehst du sofort, was es zurück gibt.",
    success: "Reise beantragt",
    submit: "Genehmigung anfordern",
    more: "Bezahltes Essen, Vorschuss",
    forMe: "Ich selbst",
    tooManyMeals: "Mehr als die Reise Tage hat ({{days}}).",
    noCar: "Ohne Fahrtenbuch",
  },
  update: {
    title: "Dienstreise ändern",
    titleShort: "Ändern",
    description:
      "Ändere Zeiten, Ort oder Verkehrsmittel. Danach muss die Reise neu genehmigt werden.",
    success: "Reise geändert",
    submit: "Speichern und Genehmigung anfragen",
  },
  withdraw: {
    receiptsStay:
      "Gespeicherte Belege bleiben als Entwurf in deinen Auslagen. Hast du trotzdem etwas bezahlt, reich sie dort ein.",
    title: "Dienstreise zurückziehen",
    titleShort: "Zurückziehen",
    description:
      "Die Reise findet nicht statt. In der Liste bleibt sie als zurückgezogen stehen.",
    success: "Reise zurückgezogen",
    submit: "Reise zurückziehen",
  },
  decide: {
    title: "Reise genehmigen oder ablehnen",
    titleShort: "Entscheiden",
    description:
      "Vor der Reise entscheidet die vorgesetzte Person, ein Inhaber oder ein Admin. Eigene Reisen genehmigt niemand selbst.",
    success: "Entscheidung gespeichert",
    submit: "Entscheidung speichern",
  },
  settle: {
    title: "Dienstreise abrechnen",
    titleShort: "Abrechnen",
    description:
      "Prüf, was wirklich war: Rückkehr, km und Mahlzeiten. Die Summe darunter rechnet mit.",
    success: "Reise abgerechnet",
    submit: "Reise abrechnen",
    openReport: "Auslage öffnen",
    meals: "Mahlzeiten, die du nicht selbst bezahlt hast",
    accounts: "Konten für die Buchhaltung",
  },
  vehicle: {
    title: "Wagen hinzufügen",
    titleShort: "Wagen",
    description:
      "Modell, Kennzeichen und Kilometerstand genügen. Danach trägst du die erste Fahrt ein.",
    success: "Wagen gespeichert",
    submit: "Wagen speichern",
    editTitle: "Wagen bearbeiten",
    more: "Kfz-Steuer und Buchhaltung",
  },
  logbook: {
    check: "Hier passt etwas noch nicht",
    gapText:
      "Zwischen den Fahrten vom {{first}} und vom {{second}} fehlen {{km}} km ({{from}} bis {{to}} km).",
    overlapText:
      "Die Fahrten vom {{first}} und vom {{second}} enthalten beide die km von {{from}} bis {{to}}.",
    showMore: "{{count}} weitere anzeigen",
    chooseVehicle: "Wagen auswählen",
    noVehicles: "Noch kein Wagen eingetragen",
    periodFrom: "Zeitraum ab",
    periodTo: "Zeitraum bis",
    title: "Fahrtenbuch",
    titleShort: "Fahrtenbuch",
    description:
      "Jede Fahrt mit ihren Kilometerständen. Wähle einen Wagen, trag eine Fahrt ein oder öffne eine, um sie zu korrigieren.",
    success: "Fahrtenbuch geladen",
    show: "Fahrtenbuch anzeigen",
    emptyCar: "Für diesen Wagen ist noch keine Fahrt eingetragen.",
    empty: "Für diesen Wagen gibt es in diesem Zeitraum keine Fahrten.",
    noFindings: "Die Kilometerstände sind lückenlos.",
    chooseCar: "Wähle einen Wagen",
    orderText:
      "Auf dem Tacho kommt die Fahrt vom {{second}} nach der vom {{first}} (bei {{to}} km), dem Datum nach aber davor. Ein Datum oder ein Kilometerstand stimmt nicht.",
    enterMissing: "Fehlende Fahrt eintragen",
    nothingFound: "Keine Fahrt passt zu deiner Suche.",
    search: "Nach Ort, Kunde, Fahrer oder Datum suchen",
    driveCount: "Fahrten: {{count}}",
    lastReading: "Letzter Kilometerstand",
    noReading: "Noch nichts eingetragen",
    noFuel: "Keine Tankdaten eingetragen",
    noDriver: "Fahrer nicht eingetragen",
    cancelled: "Storniert",
    corrected: "korrigiert",
    downloadCsv: "Für Excel herunterladen",
    copyCsv: "Als Tabelle kopieren",
    copiedCsv: "Kopiert",
    copyFailed: "Das Kopieren hat nicht geklappt. Versuch es noch einmal.",
    firstReading: "erster Kilometerstand",
    gapFirst:
      "Zwischen dem ersten Kilometerstand ({{from}} km am {{first}}) und der Fahrt vom {{second}} fehlen {{km}} km.",
    askForCar: "Das können Inhaber, Admins und die Buchhaltung.",
    period: "Zeitraum",
  },
  trip: {
    routeHelp: "Von wo nach wo, zum Beispiel Berlin - München - Berlin.",
    chooseDate: "Datum wählen",
    noOrder: "Ohne Dienstreise",
    linkHelp:
      "Für eine dienstliche Fahrt kannst du eine Reise zum Wagen, Datum und Fahrer auswählen. Du kannst die Fahrt auch direkt in der Dienstreise starten.",
    orderIneligible:
      "Diese Dienstreise passt nicht zur Fahrt. Prüfe Wagen, Datum und Fahrer.",
    savedWithoutOrder:
      "Die Fahrt steht ohne Zuordnung zu einer Dienstreise im Fahrtenbuch.",
    title: "Fahrt eintragen",
    titleShort: "Fahrt eintragen",
    description:
      "Gib zuerst das Datum ein. Kennt das Fahrtenbuch den Kilometerstand für diesen Tag, steht er schon da.",
    success: "Fahrt gespeichert",
    submit: "Fahrt speichern",
    fuel: "Auf dieser Fahrt getankt",
    occasionHelp:
      "Wen du besucht hast oder wofür die Fahrt war, zum Beispiel: Müller GmbH, Reparatur.",
    readNone:
      "Für diesen Wagen ist noch keine Fahrt eingetragen. Lies beide Stände vom Tacho ab.",
    readFirst:
      "Vor diesem Tag ist keine Fahrt eingetragen. Die nächste beginnt bei {{km}} km ({{date}}), also endet diese spätestens dort. Trag ein, was der Tacho bei der Abfahrt zeigte.",
    readClash:
      "Die Stände davor und danach passen nicht zusammen: {{beforeKm}} km am {{before}}, aber {{afterKm}} km am {{after}}. Trag ein, was der Tacho zeigte, und korrigiere dann die falsche Fahrt.",
    readBefore: "Davor stand der Wagen bei {{km}} km ({{date}}).",
    readAfter: "Die nächste Fahrt beginnt bei {{km}} km ({{date}}).",
    distance: "Deine Fahrt: {{km}} km.",
    fitBefore: "Am {{date}} stand der Wagen schon bei {{km}} km",
    fitAfter: "Am {{date}} stand der Wagen erst bei {{km}} km",
    fitHelp:
      "Deine Fahrt passt so nicht zu diesem Tag. Prüf Datum und Kilometerstände oder übernimm den passenden Stand.",
    useStart: "Mit {{km}} km beginnen",
    useEnd: "Bei {{km}} km enden",
    saveAnyway: "Die Stände stimmen, so speichern",
    saveAnywayHelp:
      "Richtig zum Beispiel nach einem Tachotausch. Das Fahrtenbuch zeigt den Widerspruch weiter an.",
    openCar: "Wagen öffnen",
    endBelowStart: "Das liegt unter dem Beginn ({{km}} km). Prüf die Ziffern.",
    longDrive: "Das wären {{km}} km an einem Stück. Prüf die Ziffern.",
  },
  motorTax: {
    title: "Kfz-Steuer",
    titleShort: "Kfz-Steuer",
    description:
      "Jährliche Kfz-Steuer für dienstlich genutzte Firmenwagen, mit Anpassungen für Alter und Kraftstoff, dem Restbetrag nach Vorauszahlungen und den Vorauszahlungen fürs Folgejahr.",
    success: "Kfz-Steuer berechnet",
    submit: "Berechnen",
    noVehicles: "In diesem Jahr wurde kein Firmenwagen dienstlich genutzt.",
    missingBase:
      "Bei einigen Fahrzeugen fehlt der Jahresbetrag aus der Tariftabelle. Trag ihn beim jeweiligen Fahrzeug ein, bevor du die Erklärung abgibst.",
    incomplete:
      "Nicht mitgerechnet: {{names}}. Trag beim Wagen Kraftstoff, Erstzulassung und Beginn der dienstlichen Nutzung ein.",
  },
  draft: {
    title: "Entwurf zur Prüfung",
    notice:
      "Die Sätze und Regeln stammen aus dem Länderprofil und sind ein Entwurf. Lass sie von deiner Buchhaltung oder Steuerberatung prüfen, bevor du zahlst oder etwas einreichst.",
  },
  errors: {
    vehicleHasDrives:
      "Mit diesem Wagen stehen schon Fahrten im Fahrtenbuch. Der Wagen dieser Reise lässt sich nicht mehr ändern.",
    validation: {
      title: "Eingaben prüfen",
      description: "Einige Felder fehlen oder sind ungültig.",
    },
    network: {
      title: "Verbindungsproblem",
      description:
        "Die Anfrage hat den Server nicht erreicht. Versuch es erneut.",
    },
    unauthorized: {
      title: "Anmelden",
      description: "Melde dich an, um Dienstreisen zu bearbeiten.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Deine Rolle in diesem Unternehmen erlaubt das nicht.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Die Reise, das Fahrzeug oder das Unternehmen existiert nicht oder du hast keinen Zugriff darauf.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Bei uns ist etwas schiefgelaufen. Versuch es gleich noch einmal.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas Unerwartetes ist passiert.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichere oder verwirf zuerst deine Änderungen.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Der Datensatz wurde inzwischen geändert. Neu laden und erneut versuchen.",
    },
    notConfigured:
      "Für {{country}} sind noch keine Reisekostenregeln hinterlegt. Bitte deine Buchhaltung, sie im Länderprofil zu ergänzen.",
    notConfiguredCurrency:
      "Die Reisekostenregeln gelten nur für Bücher in {{currency}}.",
    motorTaxNotFiled:
      "In diesem Land reichen Unternehmen keine Kfz-Steuererklärung ein; die Behörde setzt die Steuer je Fahrzeug fest.",
    noEmployee:
      "In diesem Unternehmen fehlt dein Mitarbeitereintrag. Bitte die Personalabteilung, dein Benutzerkonto zu verknüpfen.",
    employeeInvalid:
      "Diese Person ist keine aktive Mitarbeiterin bzw. kein aktiver Mitarbeiter des Unternehmens.",
    notSelfService:
      "Nur Inhaber, Admins und die Buchhaltung buchen Reisen für andere.",
    returnBeforeDeparture: "Die Rückkehr muss nach der Abreise liegen.",
    foreignRateMissing:
      "Für diese Auslandsreise fehlt das Tagegeld. Trag den Satz für einen vollen Tag in {{country}} aus der amtlichen Tabelle ein.",
    vehicleRequired: "Wähle den Firmenwagen für diese Reise.",
    vehicleInvalid:
      "Dieser Wagen gehört nicht zur Firma oder passt nicht zur Reise.",
    wrongStatus:
      "Diese Reise hat den Status {{status}} und lässt sich so nicht ändern.",
    ownTrip: "Eigene Reisen genehmigt niemand selbst.",
    notApprover:
      "Über eine Reise entscheiden nur die vorgesetzte Person, ein Inhaber oder ein Admin.",
    accountInvalid:
      "Dieses Konto gibt es im Kontenplan des Unternehmens nicht.",
    odometerOrder: "Der Endstand darf nicht unter dem Anfangsstand liegen.",
    orderInvalid: "Diese Dienstreise gehört nicht zum Unternehmen.",
    driveCancelled: "Diese Fahrt ist schon storniert.",
    notYourDrive:
      "Ändern können die Fahrt nur der Fahrer, wer sie eingetragen hat, und die Buchhaltung.",
    nothingChanged: "Es ist noch nichts geändert. Ändere zuerst eine Angabe.",
    driveBefore:
      "Am {{date}} stand der Wagen schon bei {{km}} km. Prüf Datum und Anfangsstand oder bestätige, dass die Stände stimmen.",
    driveAfter:
      "Am {{date}} stand der Wagen erst bei {{km}} km. Prüf Datum und Endstand oder bestätige, dass die Stände stimmen.",
    firstOdometerRequired: "Trag ein, was der Tacho zeigt.",
    assetInvalid: "Diese Anlage gehört nicht zur Firma.",
    assetTaken: "Diese Anlage gehört schon zu einem anderen Wagen.",
    distanceRequired:
      "Gib die gefahrenen Kilometer ein. Davon hängt das Kilometergeld ab.",
  },
  drive: {
    title: "Fahrt",
    titleShort: "Fahrt",
    description:
      "Eine Fahrt im Fahrtenbuch mit ihren Kilometerständen, offenen Widersprüchen und jeder Änderung.",
    success: "Fahrt geladen",
    openOn: "Fahrt vom {{date}} öffnen",
    enteredBy: "Eingetragen von",
    enteredOn: "Eingetragen am",
    history: "Verlauf",
    enteredEvent: "Eingetragen von {{name}}",
    correctedEvent: "Korrigiert von {{name}}",
    cancelledEvent: "Storniert von {{name}}",
    because: "Grund: {{reason}}",
    nothing: "Nicht angegeben",
    unknownPerson: "einem gelöschten Konto",
    cancelledTitle: "Diese Fahrt ist storniert",
    cancelledHelp:
      "Sie bleibt für das Finanzamt im Fahrtenbuch stehen und zählt in keiner Summe mehr mit.",
  },
  driveUpdate: {
    title: "Fahrt korrigieren",
    titleShort: "Korrigieren",
    description:
      "Ändere, was falsch ist, und nenn den Grund. Die alten Angaben bleiben im Verlauf sichtbar.",
    success: "Fahrt korrigiert",
    submit: "Korrektur speichern",
    reason: "Warum änderst du die Fahrt?",
    reasonHelp:
      "Das will das Finanzamt sehen, zum Beispiel: Tippfehler beim Endstand.",
  },
  driveCancel: {
    title: "Fahrt stornieren",
    titleShort: "Stornieren",
    description:
      "Für eine Fahrt, die es nicht gab oder die doppelt drinsteht. Sie bleibt als storniert im Fahrtenbuch und zählt nicht mehr mit.",
    success: "Fahrt storniert",
    submit: "Fahrt stornieren",
    reason: "Warum stornierst du die Fahrt?",
    reasonHelp: "Zum Beispiel: doppelt eingetragen.",
  },
  payback: {
    column: "Geld zurück",
    you: "Du bekommst {{amount}} zurück",
    person: "{{name}} bekommt {{amount}} zurück",
    someone: "Für diese Reise gibt es {{amount}} zurück",
    nothing: "Für diese Reise gibt es bisher kein Geld zurück",
    giveBack: "{{amount}} vom Vorschuss gehen an die Firma zurück",
    cancelled: "Diese Reise findet nicht statt. Es wird nichts ausgezahlt.",
    day: "Verpflegung am {{day}}",
    hours: "{{hours}} Std. unterwegs",
    tooShort: "zu kurz für eine Pauschale",
    mealCut: "{{allowance}} minus {{cut}} für gestelltes Essen",
    perKm: "{{km}} km zu je {{rate}}",
    receiptOf: "Beleg vom {{day}}",
    companyPaid: "von der Firma bezahlt, zählt nicht mit",
    advance: "Vorschuss, schon ausgezahlt",
    sum: "Kommt zurück",
    owed: "Geht an die Firma zurück",
    waiting:
      "Gib Abreise und Rückkehr ein, dann siehst du hier, was es zurück gibt.",
    receiptsLater:
      "Hotel, Fahrkarten und Taxi kommen dazu. Die Belege fügst du auf der Seite der Reise hinzu.",
    receiptHint:
      "Hotel, Fahrkarte oder Taxi bezahlt? Füg den Beleg hinzu, dann zählt er mit.",
    basis:
      "Berechnet nach: {{basis}}. Lass die Sätze von deiner Buchhaltung prüfen, bevor ihr auszahlt.",
    distanceMissing:
      "Gib die Kilometer ein, dann kommt das Kilometergeld hier dazu.",
  },
  next: {
    draftTitle: "Ein Schritt fehlt noch: einreichen",
    draftHelp:
      "Öffne die Auslage und reich sie ein. Nach der Genehmigung wird das Geld ausgezahlt.",
    submitted: "Eingereicht. Wartet auf Genehmigung",
    approved: "Genehmigt. Als Nächstes wird ausgezahlt",
    paid: "Das Geld ist ausgezahlt",
  },
};
