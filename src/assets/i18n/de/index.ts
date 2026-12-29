import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  list: {
    empty: "Noch keine Anlagen",
    emptyHint: "Erfasse einen Kauf, um den Abschreibungsplan zu erstellen.",
    title: "Anlagenverzeichnis",
    description: "Firmenanlagen finden und ihre Abschreibungspläne einsehen.",
  },
  detail: {
    title: "Anlagenstammdaten",
    description:
      "Hier siehst du die Stammdaten, den voraussichtlichen Buchwert und den Stand der Steuerprüfung.",
  },
  create: {
    title: "Anlage hinzufügen",
    description:
      "Erfasse, was dein Unternehmen gekauft hat und über mehrere Jahre nutzt. Gib den Preis, den Standort und die zuständige Person an. Die Abschreibung folgt später.",
    submit: "Anlage hinzufügen",
    next: "Die Anlage steht in deiner Liste. Der Kauf ist noch nicht gebucht.",
    book: "Kauf buchen",
  },
  edit: {
    title: "Anlage bearbeiten",
    description:
      "Bis zur Inbetriebnahme kannst du die Anschaffungsdaten korrigieren. Namen, Standort und Zuständigkeit kannst du auch später ändern.",
    submit: "Speichern",
  },
  commission: {
    title: "Anlage in Betrieb nehmen",
    description:
      "Lege Abschreibungsbeginn, Nutzungsdauer und Restwert fest. Mit der Inbetriebnahme werden diese Angaben verbindlich.",
  },
  retire: {
    title: "Anlagenabgang erfassen",
    description:
      "Erfasse das Datum und den Grund für den Abgang. Die Abschreibung läuft bis zum Tag davor.",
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
      "Die Inbetriebnahme darf frühestens am Anschaffungstag erfolgen. Die Abschreibung darf frühestens am Tag der Inbetriebnahme beginnen.",
    residual: "Der Restwert darf die Anschaffungskosten nicht überschreiten.",
    lowValueExpensed:
      "Diese Anlage wurde als geringwertiges Wirtschaftsgut sofort abgeschrieben. Sie bleibt im Verzeichnis, wird aber nicht mehr planmäßig abgeschrieben.",
    retireDate:
      "Der Abgang darf frühestens am Tag der Inbetriebnahme erfolgen.",
    fiscal: "Lege zuerst einen gültigen Startmonat für das Geschäftsjahr fest.",
    validation: "Prüfe die Anlagendaten.",
    signIn: "Melde dich an, um das Anlagenverzeichnis zu öffnen.",
    forbidden: "Deine Rolle im Unternehmen erlaubt diese Aktion nicht.",
    error: "Das Anlagenverzeichnis konnte die Anfrage nicht abschließen.",
    network: "Prüfe die Verbindung und versuch es erneut.",
    unsaved: "Du hast Änderungen, die noch nicht gespeichert sind.",
  },
  navigation: {
    previous: "Vorherige Seite",
    next: "Nächste Seite",
  },
};
