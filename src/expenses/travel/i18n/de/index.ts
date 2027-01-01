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
    vehicleAssetId: "Firmenwagen",
    distanceKm: "Strecke (km)",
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
    expenseReport: "Spesenabrechnung",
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
    assetId: "Fahrzeug aus dem Anlagenverzeichnis",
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
    travelOrderId: "Dienstreiseauftrag",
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
      "Nach der Reise klickst du auf „Abrechnen“. Die Beträge kommen in eine Spesenabrechnung und werden darüber ausgezahlt.",
    approvers: "Kann genehmigen",
    decidedBy: "Entschieden von",
    decidedOn: "Entschieden am",
    approvedBy: "Genehmigt von {{name}} am {{date}}",
    rejectedBy: "Abgelehnt von {{name}} am {{date}}",
    addReceipt: "Beleg hinzufügen",
    receiptTitle: "Beleg für {{destination}}",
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
    money: "Kosten",
    openTraveller: "Mitarbeiter öffnen",
    back: "Zurück",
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
      "Gib Reiseziel und Zeitraum an. Die Verpflegungs- und Kilometerpauschale werden nach den Regeln deines Landes geschätzt.",
    success: "Reise beantragt",
    submit: "Genehmigung anfordern",
    more: "Gestellte Mahlzeiten und Vorschuss",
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
      "Trag die tatsächliche Rückkehr, die gefahrenen km und die Mahlzeiten ein. Daraus entsteht die Spesenabrechnung mit Verpflegungs- und Kilometerpauschale. Hänge dort die Hotel- und Fahrkartenbelege an.",
    success: "Reise abgerechnet",
    submit: "Reise abrechnen",
    openReport: "Spesenabrechnung öffnen",
    meals: "Mahlzeiten, die du nicht selbst bezahlt hast",
    accounts: "Konten für die Buchhaltung",
  },
  vehicle: {
    title: "Firmenwagen erfassen",
    titleShort: "Firmenwagen",
    description:
      "Ergänze Kennzeichen, Motor und Erstzulassung im Anlagenverzeichnis. Fahrtenbuch und Kfz-Steuer verwenden diese Angaben.",
    success: "Fahrzeug gespeichert",
    submit: "Fahrzeug speichern",
  },
  logbook: {
    check: "Kilometerstand prüfen",
    gapText: "Zwischen {{from}} und {{to}} km ist keine Fahrt eingetragen.",
    overlapText:
      "Die Kilometer von {{from}} bis {{to}} stehen in zwei Fahrten.",
    showMore: "{{count}} weitere anzeigen",
    chooseVehicle: "Firmenwagen auswählen",
    noVehicles: "Erfasse zuerst einen Firmenwagen.",
    periodFrom: "Zeitraum ab",
    periodTo: "Zeitraum bis",
    title: "Fahrtenbuch",
    titleShort: "Fahrtenbuch",
    description:
      "Jede Fahrt eines Firmenwagens mit Kilometerständen, dienstlichem Anteil und Tankdaten.",
    success: "Fahrtenbuch geladen",
    show: "Fahrtenbuch anzeigen",
    empty: "Für dieses Fahrzeug sind noch keine Fahrten erfasst.",
    noFindings: "Die Kilometerstände sind lückenlos.",
    chooseCar: "Wähle einen Firmenwagen, um seine Fahrten zu sehen.",
  },
  trip: {
    routeHelp: "Von wo nach wo, zum Beispiel Berlin - München - Berlin.",
    odometerHelp:
      "Eingesetzt ist der höchste Stand bisher. Ändere ihn, wenn du eine ältere Fahrt nachträgst.",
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
      "Eine Zeile pro Fahrt: Datum, Strecke, Kilometerstände und Tankdaten. Der Anfangsstand muss dem Endstand der letzten Fahrt entsprechen.",
    success: "Fahrt eingetragen",
    submit: "Fahrt eintragen",
    fuel: "Auf dieser Fahrt getankt",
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
      "Dieses Fahrzeug steht nicht im Anlagenverzeichnis des Unternehmens.",
    wrongStatus:
      "Diese Reise hat den Status {{status}} und lässt sich so nicht ändern.",
    ownTrip: "Eigene Reisen genehmigt niemand selbst.",
    notApprover:
      "Über eine Reise entscheiden nur die vorgesetzte Person, ein Inhaber oder ein Admin.",
    accountInvalid:
      "Dieses Konto gibt es im Kontenplan des Unternehmens nicht.",
    odometerOrder: "Der Endstand darf nicht unter dem Anfangsstand liegen.",
    vehicleNotRegistered:
      "Erfasse zuerst Kennzeichen, Motor und Erstzulassung des Fahrzeugs.",
    orderInvalid: "Dieser Dienstreiseauftrag gehört nicht zum Unternehmen.",
  },
};
