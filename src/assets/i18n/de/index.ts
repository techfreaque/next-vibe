import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  list: {
    empty: "Noch keine Anlagen",
    emptyHint: "Erfassen Sie einen Kauf, dann entsteht der Abschreibungsplan.",
    title: "Anlagenverzeichnis",
    description: "Firmenanlagen finden und ihre Abschreibungspläne einsehen.",
  },
  detail: {
    title: "Anlagenstammdaten",
    description:
      "Sehen Sie Stammdaten, den voraussichtlichen Buchwert und den Stand der Steuerprüfung.",
  },
  create: {
    title: "Anlage hinzufügen",
    description:
      "Halten Sie fest, was Ihr Unternehmen gekauft hat und jahrelang nutzt: Preis, Ort, Person und später die Abschreibung.",
    submit: "Anlage hinzufügen",
    next: "Die Anlage steht in Ihrer Liste. Der Kauf ist noch nicht gebucht.",
    book: "Kauf buchen",
  },
  edit: {
    title: "Anlage bearbeiten",
    description:
      "Anschaffungsdaten können Sie bis zur Inbetriebnahme korrigieren. Name, Standort und Zuständigkeit bleiben im Betrieb änderbar.",
    submit: "Speichern",
  },
  commission: {
    title: "Anlage in Betrieb nehmen",
    description:
      "Legen Sie Abschreibungsbeginn, Nutzungsdauer und Restwert fest. Die Inbetriebnahme schreibt diese Angaben fest.",
  },
  retire: {
    title: "Anlagenabgang erfassen",
    description:
      "Erfassen Sie Abgangstag und Grund. Die Abschreibung läuft bis einschließlich Vortag.",
  },
  fields: {
    companyId: "Unternehmen",
    id: "Anlagen-ID",
    inventoryNumber: "Inventarnummer",
    name: "Anlagenname",
    acquisitionCost: "Kaufpreis netto",
    currency: "Währung",
    acquiredOn: "Gekauft am",
    location: "Standort",
    responsiblePerson: "Zuständige Person",
    status: "Status",
    commissionedOn: "Inbetriebnahmedatum",
    depreciationStartOn: "Beginn der Abschreibung",
    usefulLifeMonths: "Nutzungsdauer in Monaten",
    residualValue: "Restwert",
    retiredOn: "Abgangsdatum",
    retirementReason: "Abgangsgrund",
    revision: "Datensatzversion",
    search: "Nach Anlagenname oder Inventarnummer suchen",
    page: "Seite",
    pageSize: "Anlagen pro Seite",
    total: "Passende Anlagen",
    depreciableBase: "Abschreibungsbasis",
    terminalNetBookValue: "Buchwert am Planende",
    periodStart: "Erster Abschreibungstag",
    periodEnd: "Letzter Abschreibungstag",
    fiscalYearStartOn: "Beginn des Geschäftsjahres",
    depreciation: "Abschreibung",
    accumulatedDepreciation: "Kumulierte Abschreibung",
    netBookValue: "Nettobuchwert",
    countryProfile: "Länderprofil",
    taxVerification: "Prüfung der steuerlichen Abschreibung",
  },
  status: {
    acquired: "Angeschafft",
    commissioned: "In Betrieb",
    retired: "Abgegangen",
  },
  tax: {
    needsVerification: "Slowakische Steuerbehandlung muss geprüft werden",
    unavailable: "Für dieses Länderprofil liegt kein geprüfter Steuerplan vor",
  },
  book: {
    title: "Abschreibungsplan für die Buchhaltung",
    policy:
      "Lineare Abschreibung nach Kalendertagen ab dem gewählten Beginn. Die Monatsbeträge ergeben sich aus dem kumulierten, auf vier Nachkommastellen gerundeten Betrag.",
    awaiting: "Der Abschreibungsplan erscheint nach der Inbetriebnahme.",
  },
  format: {
    date: "Datum im Format JJJJ-MM-TT eingeben.",
    amount: "Verwenden Sie einen Punkt und höchstens vier Nachkommastellen.",
    currency: "Geben Sie einen dreistelligen Währungscode ein, etwa EUR.",
  },
  feedback: {
    done: "Gespeichert",
    loaded: "Anlagendaten geladen",
    empty: "Keine passenden Anlagen gefunden.",
    pickCompany: "Wählen Sie ein Unternehmen, um seine Anlagen zu sehen.",
    missing: "Die Anlage wurde in diesem Unternehmen nicht gefunden.",
    duplicate: "Dieses Unternehmen verwendet die Inventarnummer bereits.",
    stale:
      "Die Anlage wurde geändert. Öffnen Sie sie vor dem Speichern erneut.",
    state: "Der aktuelle Anlagenstatus lässt diese Aktion nicht zu.",
    frozen:
      "Anschaffungskosten, Währung und Anschaffungsdatum sind nach der Inbetriebnahme gesperrt.",
    commissionDate:
      "Die Inbetriebnahme darf frühestens am Anschaffungstag erfolgen. Die Abschreibung darf frühestens am Tag der Inbetriebnahme beginnen.",
    residual: "Der Restwert darf die Anschaffungskosten nicht überschreiten.",
    lowValueExpensed:
      "Diese Anlage wurde als geringwertiges Wirtschaftsgut sofort abgeschrieben. Sie bleibt im Verzeichnis, wird aber nicht mehr planmäßig abgeschrieben.",
    retireDate:
      "Der Abgang darf frühestens am Tag der Inbetriebnahme erfolgen.",
    fiscal:
      "Legen Sie zuerst einen gültigen Startmonat für das Geschäftsjahr fest.",
    validation: "Prüfen Sie die Anlagendaten.",
    signIn: "Melden Sie sich an, um das Anlagenverzeichnis zu öffnen.",
    forbidden: "Ihre Rolle im Unternehmen erlaubt diese Aktion nicht.",
    error: "Das Anlagenverzeichnis konnte die Anfrage nicht abschließen.",
    network: "Prüfen Sie die Verbindung und versuchen Sie es erneut.",
    unsaved: "Sie haben ungespeicherte Änderungen.",
  },
  navigation: {
    previous: "Vorherige Seite",
    next: "Nächste Seite",
  },
};
