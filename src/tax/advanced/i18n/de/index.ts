import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    tax: "Steuern",
    vat: "Umsatzsteuer",
    advances: "Steuervorauszahlungen",
  },
  kind: {
    MOVABLE: "Bewegliches Wirtschaftsgut (Maschine, Fahrzeug, Ausstattung)",
    IMMOVABLE: "Gebäude oder Grundstück",
  },
  frequency: {
    NONE: "Keine Vorauszahlungen",
    QUARTERLY: "Vierteljährlich",
    MONTHLY: "Monatlich",
  },
  fields: {
    companyId: "Unternehmen",
    taxYear: "Steuerjahr",
    baseYear: "Bemessungsjahr",
    baseYearHelp:
      "Jahr des letzten Steuerbescheids, auf dem die Vorauszahlungen beruhen. Meist das Vorjahr.",
    baseTax: "Steuer des Bemessungsjahres",
    baseTaxHelp:
      "Festgesetzte Einkommen- oder Körperschaftsteuer des Bemessungsjahres, vor Anrechnung der Vorauszahlungen.",
    taxableSupplies: "Steuerpflichtige Umsätze",
    exemptSupplies: "Steuerfreie Umsätze ohne Vorsteuerabzug",
    provisionalPercent: "Unterjährig angewandter Schlüssel (%)",
    provisionalPercentHelp:
      "Der Abzugsanteil aus Ihren Voranmeldungen dieses Jahres, meist der endgültige Wert des Vorjahres.",
    mixedInputVat: "Vorsteuer auf gemischt genutzte Kosten",
    kind: "Art des Wirtschaftsguts",
    acquisitionYear: "Jahr der ersten Verwendung",
    initialInputVat: "Vorsteuer aus dem Kauf",
    initialDeductionPercent: "Abzugsanteil beim Kauf (%)",
    adjustmentYear: "Zu prüfendes Jahr",
    currentDeductionPercent: "Abzugsanteil in diesem Jahr (%)",
    profileId: "Länderregeln",
    legalBasis: "Rechtsgrundlage",
    currency: "Währung",
    frequency: "Zahlungsrhythmus",
    upliftPercent: "Erhöhung (%)",
    annualAdvance: "Vorauszahlungen im Jahr",
    instalments: "Zahlungsplan",
    number: "Nr.",
    dueDate: "Fällig",
    amount: "Betrag",
    rawPercent: "Genauer Anteil (%)",
    finalPercent: "Endgültiger Schlüssel (%)",
    provisionalDeduction: "Unterjährig abgezogen",
    finalDeduction: "Für das Jahr abziehbar",
    adjustment: "Korrektur",
    periodYears: "Berichtigungszeitraum (Jahre)",
    yearNumber: "Jahr im Zeitraum",
    annualShare: "Vorsteuer pro Jahr",
    changePoints: "Änderung (Prozentpunkte)",
    calculatedAdjustment: "Rechnerische Korrektur",
    belowMateriality: "Unter der Bagatellgrenze",
    remainingYears: "Noch zu prüfende Jahre",
    year: "Jahr",
  },
  advances: {
    title: "Plan der Steuervorauszahlungen",
    titleShort: "Vorauszahlungen",
    description:
      "Zeigt aus der Steuer des Vorjahres, wie oft, wie viel und bis wann Sie Vorauszahlungen leisten.",
    success: "Zahlungsplan berechnet",
    calculate: "Zahlungsplan berechnen",
    noAdvances:
      "Keine Vorauszahlungen fällig: Die Steuer bleibt unter der Grenze für Vorauszahlungen.",
  },
  coefficient: {
    title: "Vorsteuerschlüssel",
    titleShort: "Vorsteuerschlüssel",
    description:
      "Teilt die Vorsteuer auf Kosten, die steuerpflichtigen und steuerfreien Umsätzen dienen, und zeigt die Korrektur zum Jahresende.",
    success: "Schlüssel berechnet",
    calculate: "Schlüssel berechnen",
    deductMore:
      "In der letzten Anmeldung des Jahres {{amount}} Vorsteuer zusätzlich abziehen.",
    payBack:
      "In der letzten Anmeldung des Jahres {{amount}} Vorsteuer zurückzahlen.",
    noChange: "Keine Korrektur zum Jahresende nötig.",
  },
  capitalGoods: {
    asset: "Anlagegut",
    assetHelp: "Das Jahr der Inbetriebnahme kommt aus dem Anlagenregister.",
    openAsset: "Anlagegut öffnen",
    removeAsset: "Auswahl aufheben",
    title: "Vorsteuerberichtigung für Investitionsgüter",
    titleShort: "Vorsteuerberichtigung",
    description:
      "Prüft, ob die Vorsteuer aus Maschine, Fahrzeug oder Gebäude berichtigt werden muss, weil sich die steuerpflichtige Nutzung geändert hat.",
    success: "Berichtigung berechnet",
    calculate: "Berichtigung berechnen",
    outsidePeriod:
      "{{year}} liegt außerhalb des Berichtigungszeitraums. Für dieses Jahr keine Berichtigung.",
    belowMateriality:
      "Die Berichtigung von {{amount}} liegt unter der Bagatellgrenze und wird nicht gebucht.",
    deductMore: "Für {{year}} {{amount}} Vorsteuer zusätzlich abziehen.",
    payBack: "Für {{year}} {{amount}} Vorsteuer zurückzahlen.",
    noChange: "Nutzung unverändert. Für {{year}} keine Berichtigung.",
  },
  draft: {
    title: "Entwurf für Ihre Steuerberatung",
    notice:
      "Diese Zahlen folgen Regelentwürfen für Ihr Land. Lassen Sie sie von Ihrer Steuerberatung prüfen, bevor Sie anmelden oder zahlen.",
  },
  errors: {
    assetNotFound:
      "Das Anlagegut wurde im Anlagenregister dieses Unternehmens nicht gefunden.",
    assetFirstUseRequired:
      "Erfasse die Inbetriebnahme, um das Anlagegut in dieser Berechnung zu verwenden.",
    firstUseYearRequired:
      "Gib das Jahr der Inbetriebnahme ein oder wähle ein Anlagegut.",
    validation: {
      title: "Ungültige Eingabe",
      description: "Prüfen Sie die Felder und versuchen Sie es erneut.",
    },
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Melden Sie sich an, um die Steuerberechnungen zu nutzen.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Sie haben keinen Zugriff auf die Steuerberechnungen dieses Unternehmens.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Das Unternehmen wurde nicht gefunden.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Die Daten haben sich inzwischen geändert. Neu laden und erneut versuchen.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Der Server ist nicht erreichbar. Versuchen Sie es erneut.",
    },
    server: {
      title: "Serverfehler",
      description: "Die Berechnung ist unerwartet fehlgeschlagen.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Ein unerwarteter Fehler ist aufgetreten.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description:
        "Speichern oder verwerfen Sie Ihre Änderungen vor dem Verlassen.",
    },
    notConfigured:
      "Diese Steuerberechnungen sind für das Land dieses Unternehmens noch nicht eingerichtet.",
    notConfiguredCurrency:
      "Diese Steuerberechnungen gelten nur für Unternehmen, die in {{currency}} buchen.",
    noSupplies:
      "Geben Sie steuerpflichtige oder steuerfreie Umsätze über null ein.",
    baseYearAfterTaxYear: "Das Bemessungsjahr muss vor dem Steuerjahr liegen.",
  },
};
