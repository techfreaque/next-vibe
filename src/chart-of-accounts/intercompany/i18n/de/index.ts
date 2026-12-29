import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    intercompany: "Konzernintern",
  },
  fields: {
    companyId: "Firma",
    partnerCompanyId: "Partnerfirma",
    partnerCompanyIdHint: "Eine andere Firma desselben Eigentümers.",
    receivableAccountId: "Forderung an Partner",
    receivableAccountIdHint:
      "Aktivkonto für das, was die Partnerfirma dieser Firma schuldet.",
    payableAccountId: "Verbindlichkeit an Partner",
    payableAccountIdHint:
      "Passivkonto für das, was diese Firma der Partnerfirma schuldet. Darf dasselbe Verrechnungskonto sein.",
    currency: "Währung",
    date: "Datum",
    datePlaceholder: "JJJJ-MM-TT",
    amount: "Betrag",
    description: "Buchungstext",
    offsetAccountId: "Gegenkonto (diese Firma)",
    partnerOffsetAccountId: "Gegenkonto (Partner)",
    transactionId: "Konzernbuchung",
    from: "Von",
    asOf: "Stichtag",
  },
  links: {
    title: "Konzernpartner",
    titleShort: "Konzernpartner",
    description:
      "Ordne jeder anderen Firma desselben Eigentümers ein Forderungs- und ein Verbindlichkeitskonto zu. Buchungen zwischen zwei Firmen brauchen die Zuordnung auf beiden Seiten.",
    success: "Partner geladen",
    partners: "Partnerfirmen",
    show: "Partner anzeigen",
    empty: "Keine weitere Firma dieses Eigentümers",
    emptyHint:
      "Konzernbuchungen brauchen mindestens zwei Firmen desselben Eigentümers, in denen du Mitglied bist.",
    state: "Stand",
    notMapped: "Nicht zugeordnet",
    ready: "Bereit",
    partnerMissing: "Partnerseite fehlt",
    edit: "Konten zuordnen",
  },
  linkSave: {
    title: "Konzernpartner zuordnen",
    titleShort: "Partnerzuordnung",
    description:
      "Wähle die Konten im Kontenplan dieser Firma, auf denen der Saldo mit der Partnerfirma steht.",
    success: "Zuordnung gespeichert",
    submit: "Zuordnung speichern",
  },
  post: {
    title: "Konzernbuchung",
    titleShort: "Neue Konzernbuchung",
    description:
      "Bucht beide Firmen in einem Schritt: diese Firma erhält eine Forderung, die Partnerfirma eine Verbindlichkeit. Entweder werden beide Buchungen gebucht oder keine.",
    success: "Beide Firmen gebucht",
    submit: "Beide Firmen buchen",
    companyHint: "Die Firma, die berechnet oder Geld leiht.",
    partnerHint: "Die Firma, die den Betrag schuldet.",
    amountHint: "Positiver Betrag in der Buchungswährung.",
    currencyHint: "Leer heißt Währung dieser Firma.",
    descriptionHint: "Steht auf beiden Buchungen.",
    offsetHint: "Erlös-, Bank- oder anderes Konto dieser Firma.",
    partnerOffsetHint: "Aufwands-, Bank- oder anderes Konto der Partnerfirma.",
    companyEntry: "Buchung in dieser Firma",
    partnerEntry: "Buchung in der Partnerfirma",
    entryDescription: "Konzern {{partner}}: {{text}}",
    sectionCompanies: "Firmen",
    sectionAmount: "Betrag",
    sectionAccounts: "Gegenkonten",
  },
  list: {
    title: "Konzernbuchungen",
    titleShort: "Konzernbuchungen",
    description:
      "Alle gespiegelten Buchungen dieser Firma mit ihren Partnern, die neuesten zuerst.",
    success: "Buchungen geladen",
    transactions: "Buchungen",
    show: "Buchungen anzeigen",
    empty: "Noch keine Konzernbuchungen",
    emptyHint: "Leg eine über „Neue Konzernbuchung“ an.",
    direction: {
      receivable: "Forderung",
      payable: "Verbindlichkeit",
    },
    directionLabel: "Seite",
    entry: "Buchungssatz",
    reversed: "Storniert",
    otherCompany: "Andere Firma",
  },
  reverse: {
    title: "Konzernbuchung stornieren",
    titleShort: "Stornieren",
    description:
      "Storniert beide Buchungssätze einer gespiegelten Buchung in einem Schritt.",
    success: "Beide Buchungen storniert",
    submit: "Beide Buchungen stornieren",
    dateHint:
      "Leer heißt heute. Muss in beiden Firmen in einer offenen Periode liegen.",
    entryDescription: "Storno: {{text}}",
    which: "Buchung",
    choose: "Buchung wählen",
    noneTitle: "Nichts zu stornieren",
    noneBody:
      "Diese Firma hat keine offene Buchung mit einem anderen deiner Unternehmen.",
  },
  elimination: {
    title: "Konzernverrechnung eliminieren",
    titleShort: "Eliminierung",
    description:
      "Für die Konsolidierung: prüft, ob jedes Firmenpaar denselben Saldo sieht, und listet die Zeilen, die konzerninterne Salden, Erlöse und Aufwände herausrechnen.",
    success: "Eliminierung bereit",
    show: "Eliminierung anzeigen",
    companyHint:
      "Eine beliebige Firma der Gruppe. Alle Firmen desselben Eigentümers, die du öffnen darfst, sind dabei.",
    fromHint:
      "Beginn des Zeitraums für Erlöse und Aufwände. Leer heißt 1. Januar.",
    asOfHint: "Stichtag der Salden. Leer heißt heute.",
    companies: "Firmen",
    hiddenCompanies: "Firmen ohne Zugriff",
    pairs: "Salden je Firmenpaar",
    balanceLines: "Salden eliminieren",
    resultLines: "Erlöse und Aufwände eliminieren",
    openDifferences: "Offene Differenzen",
    noLines: "Nichts zu eliminieren",
    noLinesHint: "Keine konzerninternen Beträge in diesem Zeitraum.",
    debit: "Soll",
    credit: "Haben",
    account: "Konto",
    differences: "{{count}} Firmenpaare stimmen nicht überein",
    allMatched: "Alle Firmenpaare stimmen überein",
    scope: "{{count}} Firmen, {{from}} bis {{asOf}}",
    hidden:
      "Nicht enthaltene Firmen dieses Eigentümers, in denen du kein Mitglied bist: {{count}}",
    noPairs: "Keine zugeordneten Firmenpaare",
    noPairsHint: "Ordne zuerst die Konzernpartner zu.",
    pair: "Firmen",
    companyView: "Erste Firma",
    partnerView: "Zweite Firma",
    difference: "Differenz",
    status: {
      matched: "Stimmt",
      mismatch: "Differenz",
      linkMissing: "Eine Seite nicht zugeordnet",
      currency: "Unterschiedliche Währungen",
    },
  },
  errors: {
    validation: {
      title: "Eingabe prüfen",
      description: "Einige Felder fehlen oder sind ungültig.",
    },
    network: {
      title: "Verbindungsproblem",
      description:
        "Die Anfrage hat den Server nicht erreicht. Versuch es erneut.",
    },
    unauthorized: {
      title: "Anmeldung nötig",
      description: "Melde dich an, um Konzernbuchungen zu nutzen.",
    },
    forbidden: {
      title: "Nicht erlaubt",
      description: "Du bist kein Mitglied dieser Firma.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Diese Konzernbuchung gibt es nicht.",
    },
    server: {
      title: "Konzernbuchung fehlgeschlagen",
      description:
        "Die Anfrage konnte nicht abgeschlossen werden. Versuch es erneut.",
    },
    unknown: {
      title: "Etwas ist schiefgelaufen",
      description:
        "Ein unerwarteter Fehler ist aufgetreten. Versuch es erneut.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichere oder verwirf zuerst deine Änderungen.",
    },
    conflict: {
      title: "Inzwischen geändert",
      description:
        "Jemand anderes hat das geändert. Lade neu und versuch es erneut.",
    },
    partnerNotInGroup:
      "Die Partnerfirma muss eine andere Firma desselben Eigentümers sein, in der du Mitglied bist.",
    accountNotInCompany:
      "Beide Konten müssen aktive, bebuchbare Konten dieser Firma sein.",
    receivableNotAsset: "Das Forderungskonto muss ein Aktivkonto sein.",
    payableNotBalance:
      "Das Verbindlichkeitskonto muss ein Passiv- oder Aktivkonto sein.",
    bookBoth:
      "Du brauchst in beiden Firmen Inhaber-, Admin- oder Buchhaltungsrechte.",
    linkMissing: "Ordne zuerst die Konzernkonten in {{company}} zu.",
    offsetNotInCompany:
      "Das Gegenkonto muss ein aktives, bebuchbares Konto von {{company}} sein.",
    noOpenPeriod: "{{company}} hat für {{date}} keine offene Periode.",
    noOpenPeriodPlain:
      "Für {{date}} fehlt in einer der Firmen eine offene Periode.",
    postFailed:
      "Die Buchungen konnten nicht gebucht werden. Prüfe die Konten und den Wechselkurs.",
    alreadyReversed: "Diese Buchung ist bereits storniert.",
    fromAfterAsOf: "Der Beginn darf nicht nach dem Stichtag liegen.",
  },
};
