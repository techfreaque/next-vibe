import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { cloud: "Vibewerk Cloud" },
  enums: {
    status: {
      requested: "Wartet auf Bestätigung",
      awaitingPayment: "Wartet auf Zahlung",
      paid: "Bezahlt",
      settingUp: "Wird eingerichtet",
      ready: "Bereit",
      paused: "Pausiert",
      ended: "Beendet",
    },
    method: {
      transfer: "Überweisung auf Rechnung",
      card: "Karte",
      crypto: "Kryptowährung",
    },
    action: {
      confirm: "Bestätigen und Rechnung senden",
      start: "Einrichtung beginnen",
      ready: "An den Kunden übergeben",
      pause: "Pausieren",
      resume: "Fortsetzen",
      end: "Beenden",
    },
    task: {
      server: "Server und eigene Datenbank laufen",
      address: "Adresse und Zertifikat antworten",
      backup: "Erste Sicherung probeweise zurückgespielt",
      updates: "In die Liste für Updates und Überwachung eingetragen",
      admin: "Admin-Konto angelegt, Einladung an den Kunden verschickt",
      models: "Modelle und Budgets wie vereinbart eingestellt",
      contract: "Vertrag zur Auftragsverarbeitung verschickt",
      signIn: "Probeweise angemeldet und der KI eine Frage gestellt",
    },
    name: {
      free: "Dieser Name ist frei.",
      taken: "Dieser Name ist nicht verfügbar. Bitte wählen Sie einen anderen.",
      invalid:
        "3 bis 40 Zeichen: Kleinbuchstaben, Ziffern und Bindestriche, am Anfang und am Ende ein Buchstabe oder eine Ziffer.",
    },
  },
  fields: {
    instanceName: {
      label: "Name in der Adresse",
      description: "Der Teil vor .{{domain}}",
      placeholder: "ihrname",
    },
    companyName: { label: "Firma oder Behörde" },
    addressLine1: { label: "Straße und Hausnummer" },
    postalCode: { label: "Postleitzahl" },
    city: { label: "Ort" },
    country: { label: "Land" },
    vatNumber: {
      label: "USt-IdNr.",
      description: "Nur, wenn Sie eine haben.",
    },
    email: { label: "E-Mail-Adresse für Rechnungen" },
    paymentMethod: { label: "Wie möchten Sie bezahlen?" },
    search: { label: "Suche", placeholder: "Firma oder Adresse" },
    status: { label: "Stand" },
    page: { label: "Seite" },
    pageSize: { label: "Bestellungen pro Seite" },
    orderId: { label: "Bestellung" },
    action: { label: "Nächster Schritt" },
    assigneeUserId: { label: "Wer macht es" },
    checklist: { label: "Checkliste" },
    instanceDomain: {
      label: "Domain der Installation",
      description:
        "Ohne https://. Alle aus dieser Firma werden nach dem Anmelden dorthin geleitet.",
    },
    note: {
      label: "Interne Notiz",
      description: "Der Kunde sieht sie nicht.",
    },
    companyId: {
      label: "Verkaufende Firma",
      description: "Sie stellt die Rechnungen und bekommt das Geld.",
    },
  },
  response: {
    id: "Bestellung",
    name: "Name",
    open: "Bestellung möglich",
    methods: "Zahlungswege",
    setup: "Einrichtung",
    monthly: "Pro Monat",
    currency: "Währung",
    taxRate: "Steuersatz",
    tax: "Umsatzsteuer",
    total: "Summe",
    notice: "Hinweis zur Umsatzsteuer",
    paymentUrl: "Bezahlseite",
    message: "Hinweis",
    orders: "Bestellungen",
    count: "Anzahl der Bestellungen",
    address: "Adresse",
    invoice: "Erste Rechnung",
    createdAt: "Bestellt",
    paidAt: "Bezahlt",
    readyAt: "Übergeben",
    overdueSince: "Rechnung überfällig seit",
    actions: "Mögliche Schritte",
    advanced: "Bezahlte Bestellungen",
    expired: "Abgelaufene Bestellungen",
  },
  order: {
    title: "{{name}} Cloud bestellen",
    toolTitle: "Vibewerk Cloud bestellen",
    description:
      "Ihre eigene Installation auf unserem Server, von uns eingerichtet.",
    intro:
      "Ihre eigene Installation auf unserem Server. Wir richten sie persönlich ein und melden uns, sobald sie bereit ist.",
    steps: {
      address: "Ihre Adresse im Internet",
      company: "Wer bestellt?",
      pay: "Bezahlung",
    },
    ownDomain:
      "Lieber unter Ihrer eigenen Domain? Bestellen Sie hier mit einem Namen und sagen Sie uns Bescheid. Wir verbinden sie bei der Einrichtung.",
    summary: "Ihre Bestellung",
    setup: "Einrichtung, inklusive {{hours}} Stunden für Ihre Anpassungen",
    once: "einmalig",
    firstMonth: "Betrieb und Wartung, erster Monat",
    vat: "Umsatzsteuer {{rate}} %",
    vatOpen: "Die Umsatzsteuer richtet sich nach Land und USt-IdNr.",
    total: "Jetzt fällig",
    later:
      "Danach {{price}} im Monat, dazu die KI-Nutzung. Monatlich kündbar, zum Ende des Monats. Eine E-Mail genügt.",
    laterPlusVat:
      "Danach {{price}} netto im Monat, dazu die KI-Nutzung. Monatlich kündbar, zum Ende des Monats. Eine E-Mail genügt.",
    starts:
      "Der erste Monat beginnt, wenn Ihre Installation bereit ist, nicht heute.",
    methodHints: {
      transfer:
        "Wir prüfen Ihre Bestellung und schicken Ihnen die Rechnung. Die Einrichtung beginnt, wenn das Geld da ist.",
      card: "Sie bezahlen auf der nächsten Seite. Die Rechnung kommt per E-Mail.",
      crypto:
        "Sie bezahlen auf der nächsten Seite. Die Rechnung kommt per E-Mail.",
    },
    submitTransfer: "Zahlungspflichtig bestellen",
    submitOnline: "Bestellen und {{total}} bezahlen",
    submitting: "Bestellung wird gesendet…",
    closed: {
      title: "Hier können Sie bald bestellen.",
      text: "Schreiben Sie uns, dann schicken wir Ihnen ein Angebot.",
      action: "Angebot anfragen",
    },
    signIn: {
      title: "Zuerst Ihr Konto",
      text: "Darin sehen Sie, wie weit Ihre Installation ist. Später finden Sie dort auch Ihre Rechnungen und Ihre Adresse.",
      create: "Konto anlegen",
      existing: "Ich habe ein Konto",
    },
    done: {
      transferTitle: "Ihre Bestellung ist angekommen.",
      onlineTitle: "Ihre Bestellung ist gespeichert.",
      toPayment: "Zur Bezahlung",
      profile: "Stand im Profil ansehen",
      next: "So geht es weiter",
      check: "Wir prüfen Ihre Bestellung.",
      invoiceTransfer:
        "Sie bekommen die Rechnung per E-Mail an {{email}} und überweisen den Betrag.",
      pay: "Sie bezahlen online, jetzt oder später in Ihrem Profil.",
      invoiceOnline: "Sie bekommen die Rechnung per E-Mail an {{email}}.",
      setUp:
        "Ist Ihre Zahlung da, richten wir Ihre Installation ein und schreiben Ihnen, wenn sie bereit ist.",
    },
    success: {
      title: "Bestellung angekommen",
      description: "Die Bestellung ist gespeichert.",
    },
    invoiceNote:
      "Adresse: {{address}}. Der erste Monat beginnt an dem Tag, an dem wir Ihnen die Installation übergeben.",
  },
  check: {
    title: "Name und Summe prüfen",
    description:
      "Ob der Name frei ist und was die Bestellung mit Umsatzsteuer kostet.",
    success: { title: "Geprüft", description: "Name und Summe sind geprüft." },
  },
  mine: {
    title: "Ihr Vibewerk",
    description: "Der Stand Ihrer Installation und ihre Adresse.",
    empty: "Sie haben noch keine Installation.",
    order: "Vibewerk Cloud bestellen",
    open: "Ihr Vibewerk öffnen",
    ownAccounts:
      "Ihre Installation hat eigene Konten. Melden Sie sich dort mit den Zugangsdaten an, die Sie dafür bekommen haben.",
    due: "Jetzt offen: {{total}}",
    payCard: "Mit Karte bezahlen",
    payCrypto: "Mit Kryptowährung bezahlen",
    invoices: "Rechnungen",
    invoicePaid: "bezahlt",
    invoiceOpen: "offen",
    invoice: "Rechnung öffnen",
    success: {
      title: "Bezahlseite",
      description: "Die Bezahlseite ist bereit.",
    },
    states: {
      requested: "Wir prüfen Ihre Bestellung und schicken Ihnen die Rechnung.",
      awaitingPayment:
        "Wir beginnen mit der Einrichtung, sobald Ihre Zahlung da ist.",
      awaitingTransfer:
        "Die Rechnung ist per E-Mail zu Ihnen unterwegs. Wir beginnen mit der Einrichtung, sobald Ihre Überweisung da ist.",
      paid: "Ihre Zahlung ist da. Wir richten Ihre Installation persönlich ein und schreiben Ihnen, wenn sie bereit ist.",
      settingUp:
        "Wir richten Ihre Installation gerade ein und schreiben Ihnen, wenn sie bereit ist.",
      ready: "Ihre Installation ist bereit.",
      paused:
        "Ihre Installation ist pausiert. Ihre Daten bleiben erhalten. Antworten Sie auf unsere letzte E-Mail, dann klären wir das.",
      ended:
        "Diese Installation ist beendet. Schreiben Sie uns, wenn Sie Ihre Daten als Export brauchen.",
    },
  },
  list: {
    title: "Cloud-Bestellungen",
    description:
      "Bestellungen der Vibewerk Cloud, von der Zahlung bis zur Übergabe.",
    count: "{{shown}} von {{total}}",
    empty: "Noch keine Bestellungen",
    emptyHint:
      "Neue Bestellungen erscheinen hier, und Sie bekommen eine E-Mail.",
    overdue: "Rechnung überfällig seit {{date}}",
    success: {
      title: "Bestellungen",
      description: "Die Bestellungen sind geladen.",
    },
    all: "Alle",
    products: "Produkte anlegen",
  },
  detail: {
    title: "Cloud-Bestellung",
    updateTitle: "Cloud-Bestellung bearbeiten",
    description: "Stand, Person, Checkliste und Adresse einer Bestellung.",
    loading: "Bestellung wird geladen…",
    orderSection: "Bestellung",
    workSection: "Einrichtung",
    customerSection: "Kunde",
    save: "Speichern",
    company: "Firma öffnen",
    invoice: "Rechnung öffnen",
    take: "Ich mache es",
    mailFailed:
      "Die Bestellung ist gespeichert, aber die E-Mail an den Kunden ging nicht raus. Bitte schreiben Sie ihm selbst.",
    unassigned: "Noch niemand",
    confirmHint:
      "Prüfen Sie Firma und Adresse. Mit dem Bestätigen wird die Rechnung ausgestellt und an {{email}} geschickt.",
    readyHint:
      "Bei der Übergabe bekommt der Kunde die Adresse per E-Mail, und die Monatsrechnungen beginnen.",
    pauseHint:
      "Die Monatsrechnungen ruhen, und niemand wird mehr zur Installation geleitet. Halten Sie die Installation selbst auf dem Server an. Die Daten bleiben.",
    endHint:
      "Die Monatsrechnungen enden, und der Name wird wieder frei. Löschen Sie die Daten erst, wenn die zugesagte Zeit vorbei ist.",
    success: {
      title: "Gespeichert",
      description: "Die Bestellung ist auf dem neuesten Stand.",
    },
  },
  products: {
    monthlyName: "Betrieb und Wartung für einen Monat",
    title: "Cloud-Produkte anlegen",
    description:
      "Schreibt Einrichtung und Monatspreis so, wie sie auf der Seite stehen, in die Produkte der verkaufenden Firma.",
    submit: "Produkte anlegen",
    done: "Einrichtung und Monatspreis stehen in den Produkten. Die Bestellseite ist offen.",
    noOnline:
      "Überweisung funktioniert. Karte und Kryptowährung erscheinen auf der Bestellseite, sobald für diese Firma die Konten des Anbieters zugeordnet sind.",
    success: {
      title: "Produkte sind angelegt",
      description: "Die Preise kommen von der Seite.",
    },
  },
  run: {
    title: "Cloud-Zahlungen prüfen",
    description:
      "Führt bezahlte Bestellungen weiter, schreibt die E-Mails und beendet Bestellungen, die nie bezahlt wurden.",
    submit: "Jetzt prüfen",
    cronName: "Cloud-Zahlungen",
    success: {
      title: "Geprüft",
      description: "Die Bestellungen sind auf dem neuesten Stand.",
    },
  },
  mail: {
    regards: "Freundliche Grüße\n{{name}}",
    requested: {
      subject: "Ihre Bestellung für {{address}}",
      text: "vielen Dank für Ihre Bestellung. Wir prüfen sie und schicken Ihnen die Rechnung. Mit der Einrichtung beginnen wir, sobald das Geld da ist.",
    },
    paid: {
      subject: "Zahlung erhalten: Wir richten {{address}} ein",
      text: "Ihre Zahlung ist da. Wir richten jetzt Ihre Installation unter {{address}} ein. Das macht ein Mensch und kein Automat, deshalb ist sie nicht in ein paar Minuten fertig.",
      next: "Sie müssen nichts tun. Wir schreiben Ihnen, wenn sie bereit ist. An diesem Tag beginnt auch der erste Monat.",
      question:
        "Eine Angabe hilft uns: Welcher Ablauf kostet Ihre Leute am meisten Zeit? Antworten Sie einfach auf diese E-Mail.",
    },
    ready: {
      subject: "Ihr Vibewerk ist bereit: {{address}}",
      text: "Ihre Installation ist bereit. Das ist ihre Adresse:",
      button: "Ihr Vibewerk öffnen",
      accounts:
        "Sie hat eigene Konten. Den Zugang für Ihre erste Administration bekommen Sie in einer eigenen E-Mail von der Installation. Ihre Anmeldung bei {{domain}} gilt dort nicht.",
      hours:
        "In Ihrer Einrichtung sind {{hours}} Stunden für Ihre Anpassungen enthalten. Antworten Sie auf diese E-Mail und sagen Sie uns, was wir zuerst bauen sollen.",
      billing:
        "Der erste Monat beginnt heute. Die nächste Rechnung kommt am {{date}}.",
    },
    team: {
      requestedSubject: "Cloud-Bestellung zu bestätigen: {{company}}",
      paidSubject: "Cloud-Bestellung bezahlt, bitte einrichten: {{company}}",
      address: "Adresse",
      company: "Firma",
      place: "Anschrift",
      email: "E-Mail",
      method: "Bezahlung",
      vatNumber: "USt-IdNr.",
      confirm:
        "Prüf die Angaben und bestätige die Bestellung. Erst dann geht die Rechnung raus.",
      setUp:
        "Der Kunde weiß, dass ein Mensch einrichtet. Übernimm die Bestellung und geh die Checkliste durch.",
      button: "Bestellung öffnen",
    },
  },
  widget: {
    back: "Zurück",
    loading: "Wird geladen…",
    retry: "Noch einmal versuchen",
  },
  account: {
    login: "Anmelden",
    signup: "Konto anlegen",
    settings: "Ihr Profil",
    signIn: "Ihr Konto",
    signedInAs: "Angemeldet als {{email}}",
    signOut: "Abmelden",
    remove:
      "Sie möchten Ihr Konto löschen? Schreiben Sie uns, wir erledigen das.",
  },
  errors: {
    name: {
      taken: "Dieser Name ist nicht verfügbar. Bitte wählen Sie einen anderen.",
      invalid:
        "Bitte wählen Sie einen Namen mit 3 bis 40 Zeichen: Kleinbuchstaben, Ziffern und Bindestriche.",
    },
    closed: "Bestellen geht hier noch nicht. Bitte schreiben Sie uns.",
    openOrder:
      "Ihre Firma hat schon eine Bestellung. Den Stand sehen Sie in Ihrem Profil.",
    companyData: "Bitte geben Sie Name, Straße, Postleitzahl, Ort und Land an.",
    method:
      "Dieser Zahlungsweg geht gerade nicht. Bitte wählen Sie einen anderen.",
    limited:
      "Zu viele Bestellungen in kurzer Zeit. Bitte versuchen Sie es in {{seconds}} Sekunden noch einmal.",
    vat: "Die Umsatzsteuer für diesen Kunden ließ sich nicht bestimmen. Bitte schreiben Sie uns.",
    step: "Dieser Schritt passt nicht zum Stand der Bestellung. Bitte laden Sie sie neu.",
    domain:
      "Bitte geben Sie eine Domain wie kunde.{{domain}} an, ohne Pfad und ohne Port.",
    domainUsed: "Eine andere Firma benutzt diese Domain schon.",
    domainMissing: "Tragen Sie zuerst die Domain der Installation ein.",
    checklist: "Haken Sie zuerst jeden Punkt der Checkliste ab.",
    validation: {
      title: "Bitte prüfen Sie Ihre Angaben",
      description: "Etwas fehlt oder ist nicht gültig.",
    },
    network: {
      title: "Keine Verbindung",
      description:
        "Bitte prüfen Sie Ihre Verbindung und versuchen Sie es noch einmal.",
    },
    unauthorized: {
      title: "Bitte melden Sie sich an",
      description: "Melden Sie sich an, um weiterzumachen.",
    },
    forbidden: { title: "Nicht erlaubt", description: "Das dürfen Sie nicht." },
    notFound: {
      title: "Nicht gefunden",
      description: "Diese Bestellung gibt es nicht.",
    },
    server: {
      title: "Das hat nicht geklappt",
      description:
        "Bitte versuchen Sie es noch einmal. Passiert es wieder, schreiben Sie uns.",
    },
    unknown: {
      title: "Das hat nicht geklappt",
      description:
        "Bitte versuchen Sie es noch einmal. Passiert es wieder, schreiben Sie uns.",
    },
    unsaved: {
      title: "Nicht gespeichert",
      description: "Speichern oder verwerfen Sie zuerst Ihre Änderungen.",
    },
    conflict: {
      title: "Das geht gerade nicht",
      description:
        "Die Bestellung hat sich inzwischen geändert. Bitte laden Sie sie neu.",
    },
  },
};
