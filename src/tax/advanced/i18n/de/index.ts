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
      "Der Abzugsanteil, den du dieses Jahr in deinen Voranmeldungen angesetzt hast. Meist ist es der endgültige Wert des Vorjahres.",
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
      "Sieh anhand der Steuer des Vorjahres, wie oft, wie viel und bis wann du vorauszahlen musst.",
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
      "Zieh in der letzten Anmeldung des Jahres zusätzlich {{amount}} Vorsteuer ab.",
    payBack:
      "Zahl in der letzten Anmeldung des Jahres {{amount}} Vorsteuer zurück.",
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
    deductMore: "Zieh für {{year}} zusätzlich {{amount}} Vorsteuer ab.",
    payBack: "Zahl für {{year}} {{amount}} Vorsteuer zurück.",
    noChange: "Nutzung unverändert. Für {{year}} keine Berichtigung.",
  },
  draft: {
    title: "Entwurf für deine Steuerberatung",
    notice:
      "Die Zahlen beruhen auf vorläufigen Regeln für dein Land. Lass sie von deiner Steuerberatung prüfen, bevor du die Meldung einreichst oder zahlst.",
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
      description: "Prüfe die Felder und versuch es erneut.",
    },
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Melde dich an, um die Steuerberechnungen zu nutzen.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Du hast keinen Zugriff auf die Steuerberechnungen dieses Unternehmens.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Das Unternehmen wurde nicht gefunden.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Die Daten haben sich inzwischen geändert. Lade sie neu und versuch es erneut.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Der Server ist nicht erreichbar. Versuch es erneut.",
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
        "Speichere oder verwirf deine Änderungen, bevor du die Seite verlässt.",
    },
    notConfigured:
      "Diese Steuerberechnungen sind für das Land dieses Unternehmens noch nicht eingerichtet.",
    notConfiguredCurrency:
      "Diese Steuerberechnungen gelten nur für Unternehmen, die in {{currency}} buchen.",
    noSupplies: "Gib steuerpflichtige oder steuerfreie Umsätze über null ein.",
    baseYearAfterTaxYear: "Das Bemessungsjahr muss vor dem Steuerjahr liegen.",
  },
};
