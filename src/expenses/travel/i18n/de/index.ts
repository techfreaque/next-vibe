import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    travel: "Dienstreisen",
    fleet: "Firmenwagen",
    tax: "Steuern",
  },
  enums: {
    status: {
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
    employeeIdHelp: "Leer lassen, wenn Sie die Reise für sich selbst buchen.",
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
    mileage: "Kilometerpauschale",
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
    title: "Dienstreisen",
    titleShort: "Reisen",
    description:
      "Alle Dienstreisen mit Genehmigung, Verpflegungspauschale, Kilometerpauschale und Abrechnung.",
    success: "Reisen geladen",
    empty: "Noch keine Dienstreisen.",
  },
  get: {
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
    title: "Dienstreise beantragen",
    titleShort: "Neue Reise",
    description:
      "Wohin und wann? Verpflegungs- und Kilometerpauschale werden nach Ihren Länderregeln vorab berechnet.",
    success: "Reise beantragt",
    submit: "Genehmigung anfordern",
    more: "Gestellte Mahlzeiten und Vorschuss",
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
      "Tragen Sie die tatsächliche Rückkehr, die gefahrenen km und die Mahlzeiten ein. Daraus entsteht die Spesenabrechnung mit Verpflegungs- und Kilometerpauschale; Hotel- und Ticketbelege fügen Sie dort hinzu.",
    success: "Reise abgerechnet",
    submit: "Reise abrechnen",
    openReport: "Spesenabrechnung öffnen",
    meals: "Mahlzeiten, die Sie nicht selbst bezahlt haben",
    accounts: "Konten für die Buchhaltung",
  },
  vehicle: {
    title: "Firmenwagen erfassen",
    titleShort: "Firmenwagen",
    description:
      "Ergänzen Sie Kennzeichen, Motor und Erstzulassung zu einem Fahrzeug im Anlagenverzeichnis. Fahrtenbuch und Kfz-Steuer greifen darauf zurück.",
    success: "Fahrzeug gespeichert",
    submit: "Fahrzeug speichern",
  },
  logbook: {
    title: "Fahrtenbuch",
    titleShort: "Fahrtenbuch",
    description:
      "Jede Fahrt eines Firmenwagens mit Kilometerständen, dienstlichem Anteil und Tankdaten.",
    success: "Fahrtenbuch geladen",
    show: "Fahrtenbuch anzeigen",
    empty: "Für dieses Fahrzeug sind noch keine Fahrten erfasst.",
    noFindings: "Die Kilometerstände sind lückenlos.",
    chooseCar: "Wählen Sie einen Firmenwagen, um seine Fahrten zu sehen.",
  },
  trip: {
    title: "Fahrt eintragen",
    titleShort: "Fahrt eintragen",
    description:
      "Eine Zeile pro Fahrt: Datum, Strecke, Kilometerstände und Tankdaten. Der Anfangsstand muss dem Endstand der letzten Fahrt entsprechen.",
    success: "Fahrt eingetragen",
    submit: "Fahrt eintragen",
    finding:
      "Kilometerstand prüfen: {{km}} km passen nicht zur vorherigen Fahrt.",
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
      "Bei einigen Fahrzeugen fehlt noch der Jahresbetrag aus der Tariftabelle. Tragen Sie ihn vor der Abgabe am Fahrzeug nach.",
  },
  draft: {
    title: "Entwurf zur Prüfung",
    notice:
      "Sätze und Regeln sind ein Entwurf aus dem Länderprofil. Ihre Buchhaltung oder Steuerberatung prüft sie, bevor etwas gezahlt oder eingereicht wird.",
  },
  errors: {
    validation: {
      title: "Eingaben prüfen",
      description: "Einige Felder fehlen oder sind ungültig.",
    },
    network: {
      title: "Verbindungsproblem",
      description:
        "Die Anfrage hat den Server nicht erreicht. Bitte erneut versuchen.",
    },
    unauthorized: {
      title: "Bitte anmelden",
      description: "Melden Sie sich an, um Dienstreisen zu bearbeiten.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Ihre Rolle in diesem Unternehmen erlaubt das nicht.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Diese Reise, dieses Fahrzeug oder dieses Unternehmen gibt es nicht oder gehört nicht zu Ihrem Zugang.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Bei uns ist etwas schiefgelaufen. Bitte gleich noch einmal versuchen.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas Unerwartetes ist passiert.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichern oder verwerfen Sie zuerst Ihre Änderungen.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Der Datensatz wurde inzwischen geändert. Neu laden und erneut versuchen.",
    },
    notConfigured:
      "Für {{country}} sind noch keine Reisekostenregeln hinterlegt. Bitten Sie Ihre Buchhaltung, sie im Länderprofil zu ergänzen.",
    notConfiguredCurrency:
      "Die Reisekostenregeln gelten nur für Bücher in {{currency}}.",
    motorTaxNotFiled:
      "In diesem Land reichen Unternehmen keine Kfz-Steuererklärung ein; die Behörde setzt die Steuer je Fahrzeug fest.",
    noEmployee:
      "Für Sie gibt es in diesem Unternehmen keinen Mitarbeiterdatensatz. Bitten Sie die Personalabteilung, Ihr Login zu verknüpfen.",
    employeeInvalid:
      "Diese Person ist keine aktive Mitarbeiterin bzw. kein aktiver Mitarbeiter des Unternehmens.",
    notSelfService:
      "Nur Inhaber, Admins und die Buchhaltung buchen Reisen für andere.",
    returnBeforeDeparture: "Die Rückkehr muss nach der Abreise liegen.",
    foreignRateMissing:
      "Das ist eine Auslandsreise. Tragen Sie das Tagegeld für einen vollen Tag in {{country}} laut amtlicher Tabelle ein.",
    vehicleRequired: "Wählen Sie den Firmenwagen für diese Reise.",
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
      "Erfassen Sie zuerst das Fahrzeug (Kennzeichen, Motor, Erstzulassung).",
    orderInvalid: "Dieser Dienstreiseauftrag gehört nicht zum Unternehmen.",
  },
};
