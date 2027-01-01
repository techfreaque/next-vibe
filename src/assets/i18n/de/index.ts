import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    acquisitionCostByCurrency: "Kaufpreis der Anlagen ohne USt.",
  },
  list: {
    empty: "Noch keine Anlagen",
    emptyHint: "Erfasse einen Kauf, um den Abschreibungsplan zu erstellen.",
    title: "Anlagen",
    description:
      "Finde, was du für deinen Betrieb gekauft hast und länger nutzt.",
  },
  detail: {
    title: "Angaben zur Anlage",
    description:
      "Hier siehst du den Kaufpreis, den geplanten Wert und die Angaben zur Nutzung.",
  },
  create: {
    title: "Kauf erfassen",
    description:
      "Trag ein, was du gekauft hast und länger in deinem Betrieb nutzt.",
    submit: "Kauf erfassen",
    book: "Kauf in der Buchhaltung erfassen",
  },
  edit: {
    title: "Anlage bearbeiten",
    description:
      "Bis zur Inbetriebnahme kannst du die Anschaffungsdaten korrigieren. Namen, Standort und Zuständigkeit kannst du auch später ändern.",
    submit: "Speichern",
  },
  commission: {
    title: "Nutzung und Wert planen",
    description:
      "Lege fest, ab wann und wie lange du die Anlage nutzt. Daraus ergibt sich der geplante Wert.",
  },
  retire: {
    title: "Ende der Nutzung festhalten",
    description:
      "Trag ein, wann und warum du die Anlage aus deiner Nutzung genommen hast.",
  },
  fields: {
    companyId: "Unternehmen",
    id: "Anlagen-ID",
    inventoryNumber: "Inventarnummer",
    name: "Name",
    acquisitionCost: "Kaufpreis ohne Umsatzsteuer",
    currency: "Währung",
    acquiredOn: "Gekauft am",
    location: "Standort",
    responsiblePerson: "Zuständige Person",
    status: "Status",
    commissionedOn: "Genutzt ab",
    depreciationStartOn: "Wertverlust einrechnen ab",
    usefulLifeMonths: "Geplante Nutzung in Monaten",
    residualValue: "Wert nach Ende der Nutzung",
    retiredOn: "Ende der Nutzung am",
    retirementReason: "Warum endet die Nutzung?",
    revision: "Datensatzversion",
    search: "Nach Name oder Inventarnummer suchen",
    page: "Seite",
    pageSize: "Anlagen pro Seite",
    total: "Passende Anlagen",
    depreciableBase: "Betrag, der durch Nutzung an Wert verliert",
    terminalNetBookValue: "Wert in der Buchhaltung am Planende",
    periodStart: "Von",
    periodEnd: "Bis",
    fiscalYearStartOn: "Beginn des Geschäftsjahres",
    depreciation: "Abschreibung · Wertverlust",
    accumulatedDepreciation: "Wertverlust insgesamt",
    netBookValue: "Buchwert · verbleibender Wert",
    countryProfile: "Land",
    taxVerification: "Wertverlust für die Steuer prüfen",
  },
  status: {
    acquired: "Gekauft",
    commissioned: "In Nutzung",
    retired: "Nutzung beendet",
  },
  tax: {
    needsVerification: "Slowakische Steuerbehandlung muss geprüft werden",
    unavailable: "Für dieses Land liegt kein geprüfter Steuerplan vor",
  },
  book: {
    title: "Geplanter Wert in deiner Buchhaltung",
    policy:
      "Abschreibung bedeutet hier: Der erfasste Wert sinkt jeden Tag um den gleichen Anteil. Die Monatssummen sind auf vier Nachkommastellen gerundet.",
    awaiting:
      "Gib an, ab wann und wie lange du die Anlage nutzt, um ihren künftigen Wert zu sehen.",
  },
  format: {
    date: "Datum im Format JJJJ-MM-TT eingeben.",
    amount: "Verwende einen Punkt und höchstens vier Nachkommastellen.",
    currency:
      "Gib einen Währungscode aus drei Buchstaben ein, zum Beispiel EUR.",
  },
  feedback: {
    done: "Gespeichert",
    loaded: "Anlagendaten geladen",
    empty: "Keine passenden Anlagen gefunden.",
    pickCompany: "Wähle ein Unternehmen, um seine Anlagen zu sehen.",
    missing: "Die Anlage wurde in diesem Unternehmen nicht gefunden.",
    duplicate: "Dieses Unternehmen verwendet die Inventarnummer bereits.",
    stale: "Die Anlage wurde geändert. Öffne sie erneut, bevor du speicherst.",
    state: "Der aktuelle Anlagenstatus lässt diese Aktion nicht zu.",
    frozen:
      "Anschaffungskosten, Währung und Anschaffungsdatum sind nach der Inbetriebnahme gesperrt.",
    commissionDate:
      "Beginne die Nutzung frühestens am Kaufdatum. Rechne den Wertverlust frühestens ab dem ersten Nutzungstag ein.",
    residual:
      "Der Wert nach Ende der Nutzung darf die Anschaffungskosten nicht überschreiten.",
    lowValueExpensed:
      "Diese Anlage wurde als geringwertiges Wirtschaftsgut sofort abgeschrieben. Sie bleibt im Verzeichnis, wird aber nicht mehr planmäßig abgeschrieben.",
    retireDate:
      "Wähle für das Ende der Nutzung frühestens den ersten Nutzungstag.",
    fiscal: "Lege zuerst einen gültigen Startmonat für das Geschäftsjahr fest.",
    validation: "Prüfe die Anlagendaten.",
    signIn: "Melde dich an, um die Anlagen zu öffnen.",
    forbidden: "Deine Rolle im Unternehmen erlaubt diese Aktion nicht.",
    error: "Das hat bei den Anlagen nicht geklappt. Versuch es noch einmal.",
    network: "Prüfe die Verbindung und versuch es erneut.",
    unsaved: "Du hast Änderungen, die noch nicht gespeichert sind.",
  },
  workflow: {
    bookDepreciation: "Wertverlust in der Buchhaltung erfassen",
    options: "Weitere Angaben",
    view: "Anlage ansehen",
    amountError:
      "Gib einen Preis über null mit höchstens vier Nachkommastellen ein.",
    purchaseSaved: "{{name}} für {{amount}} gespeichert",
    purchaseNext:
      "Gib an, wie lange du die Anlage nutzt. Dann siehst du ihren künftigen Wert. Der Kauf ist noch nicht in deiner Buchhaltung erfasst.",
    plan: "Künftigen Wert planen",
    durationHelp:
      "Wie lange wirst du die Anlage nutzen? Gib Monate ein, zum Beispiel 36 für drei Jahre.",
    showValue: "Speichern und Wert sehen",
    planSaved: "Wertplan gespeichert",
    planNext:
      "Die Anlage ist jetzt in Nutzung. In der Anlage findest du den ganzen Wertverlauf.",
    yearEnd: "Voraussichtlicher Buchwert am {{date}}",
    yearEndHelp:
      "Das ist der Wert in deiner Buchhaltung nach geplantem Wertverlust durch Nutzung. Der Verkaufspreis kann abweichen.",
    recordSale: "Verkauf festhalten",
    sold: "Verkauft",
    endSaved: "Ende der Nutzung gespeichert",
    endNext: "Du kannst den Vorgang getrennt in deiner Buchhaltung erfassen.",
    bookSale: "Verkauf in der Buchhaltung erfassen",
    purchaseDetails: "Angaben zum Kauf",
    monthByMonth: "Wert nach Monaten",
    useFrom: "In Nutzung ab {{date}}",
  },
  navigation: {
    previous: "Vorherige Seite",
    next: "Nächste Seite",
  },
};
