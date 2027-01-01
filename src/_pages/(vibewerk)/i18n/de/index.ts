import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "{{name}}: Software für den ganzen Betrieb. Was fehlt, baut die KI.",
    description:
      "{{count}} Apps für Rechnungen, Lager, Kasse, Projekte und Personal. Fehlt eine, beschreiben Sie sie in einem Satz und die KI baut sie dazu. Ein Preis für alle im Betrieb.",
    category: "Software für Unternehmen und Behörden",
  },
  nav: {
    label: "Hauptmenü",
    apps: "Apps",
    industries: "Branchen",
    prices: "Preise",
    contact: "Anfragen",
    home: "Zur Startseite",
    toContent: "Zum Inhalt springen",
    signIn: "Anmelden",
    account: "Ihr Konto",
  },
  hero: {
    title: "Baustellen haben Sie genug.\nIhre Software ist\u00a0keine.",
    text: "{{count}} Apps für alles, was nach der Arbeit noch Arbeit ist. Fehlt Ihnen eine, sagen Sie es in einem Satz. Die KI baut sie dazu.",
    price:
      "{{price}} im Monat für den ganzen Betrieb, dazu einmalig {{setup}} zum Start",
  },
  /** The free place in the wall. */
  place: {
    name: "Ihre App",
    example: "Ich will wissen, wer gerade welchen Anhänger hat.",
    examples: "Zum Beispiel:",
  },
  questions: {
    title: "Sieben Uhr.\nDie ersten Fragen sind schon da.",
    label: "Fragen",
    open: "Mehr zur App {{app}}",
  },
  sample: {
    note: "Beispiel mit Musterdaten",
    scheduleQuestion: "Was läuft bei uns automatisch?",
    scheduleAnswer:
      "Eines: „Offene Aufgaben am Morgen“, jeden Tag um 7 Uhr. Zuletzt lief es ohne Fehler.",
    schedule: "Offene Aufgaben am Morgen",
    invoiceQuestion: "Welche Rechnungen sind noch offen?",
    invoiceAnswer:
      "Drei Rechnungen sind offen. Überfällig ist nur eine: {{invoice}}, {{customer}}, {{amount}}.",
  },
  yours: {
    title: "Fehlt was?\nSagen Sie es einfach.",
    text: "Kein Pflichtenheft, kein Projekt. Ein Satz genügt. Was die KI baut, sieht aus wie der Rest und hält sich an dieselben Rechte.",
    pick: "Wählen Sie Ihren Bereich",
    say: "Sie sagen",
    asksBack: "Die KI fragt nach",
    get: "Die KI baut",
    checked:
      "Jede App ist gleich aufgebaut. Bevor Sie sie bekommen, sucht ein Automat nach Fehlern. Findet er einen, bessert die KI nach.",
  },
  talk: {
    title: "Die KI fragt vorher.\nSie sagen, wo.",
    label: "Wege zur KI",
    tabs: {
      ask: "Freigeben",
      chat: "Fragen",
      schedule: "Nach Plan",
      interface: "Andere Programme",
    },
    notes: {
      ask: "Die KI schreibt, Sie lesen. Erst dann geht es raus. Probieren Sie es aus.",
      chat: "Sie fragen, die KI sieht nach und antwortet.",
      schedule: "Jeden Morgen um 7 Uhr, auch wenn niemand daran denkt.",
      interface:
        "Ihre übrigen Programme rufen jede App direkt auf, mit eigener Anmeldung.",
    },
    message:
      "{{customer}} hat noch nicht bezahlt. Schick eine freundliche Erinnerung.",
    confirmed:
      "Die Erinnerung an {{customer}} ist raus, mit der Rechnung im Anhang.",
    again: "Noch einmal",
    reminder:
      "Guten Tag,\n\nunsere Rechnung {{invoice}} über {{amount}} war am {{due}} fällig. Sicher ist sie nur untergegangen. Bitte überweisen Sie den Betrag bis {{until}}.\n\nFreundliche Grüße\n{{company}}",
    denied: "Gut, ich schicke nichts.",
  },
  tools: {
    tag: "Beispiel",
    save: "Speichern",
    note: "Probieren Sie es aus. Nach dem Neuladen ist Ihr Eintrag wieder weg.",
    added: "Gespeichert. Ihr Eintrag steht jetzt in der Liste.",
    pickDay: "Tag wählen",
    saved: "Gespeichert.",
    failed: "Das hat nicht geklappt.",
    keys: {
      list: "Ausgegebene Schlüssel",
      until: "zurück bis {{date}}",
      paid: "{{amount}} Pfand",
      entries: {
        first: { key: "Rathaus, Seiteneingang" },
        second: { key: "Jugendraum", holder: "Musikverein" },
      },
      title: "Schlüssel ausgeben",
      key: "Schlüssel",
      holder: "Ausgegeben an",
      back: "Zurück bis",
      deposit: "Pfand in Euro",
      sample: { key: "Turnhalle, Haupteingang", holder: "Sportverein" },
    },
    siteReport: {
      list: "Berichte dieser Woche",
      worked: "{{hours}} Stunden",
      missing: "fehlt noch: {{what}}",
      entries: {
        first: {
          site: "Pension Huber, Heizung",
          material: "3 Heizkörper",
          open: "ein Thermostat",
        },
        second: {
          site: "Autohaus Lindner, Werkstatt",
          material: "8 LED-Leuchten",
          open: "Abnahme",
        },
      },
      title: "Tagesbericht",
      site: "Baustelle",
      hours: "Stunden",
      material: "Verbautes Material",
      open: "Was noch fehlt",
      sample: {
        site: "Familie Berger, Wallbox",
        material: "12 m Kabel",
        open: "die Abdeckung",
      },
    },
    matter: {
      list: "Laufende Mandate",
      against: "gegen {{name}}",
      expires: "verjährt am {{date}}",
      entries: { first: { area: "Baurecht" }, second: { area: "Mietrecht" } },
      title: "Neues Mandat",
      client: "Mandant",
      opponent: "Gegenseite",
      area: "Rechtsgebiet",
      limitation: "Verjährung am",
      sample: { area: "Kaufrecht" },
    },
    weakness: {
      list: "Offene Schwachstellen",
      until: "zu beheben bis {{date}}",
      entries: {
        first: {
          system: "Verzeichnisdienst",
          what: "Alte Administratorkonten",
        },
        second: { system: "Webserver", what: "Zertifikat läuft ab" },
      },
      title: "Schwachstelle erfassen",
      system: "System",
      severity: "Schweregrad",
      what: "Beschreibung",
      due: "Zu beheben bis",
      levels: { high: "Hoch", medium: "Mittel", low: "Niedrig" },
      sample: { system: "Mailserver", what: "Port 8080 steht offen" },
    },
  },
  control: {
    title: "Ihre Daten. Ihr Server.\nIhr letztes Wort.",
    items: {
      server: {
        title: "Server",
        text: "Bei uns bekommt jeder Betrieb seine eigene Installation. Oder Sie nehmen Ihren Server, mit Docker und PostgreSQL.",
      },
      rights: {
        title: "Rechte",
        text: "Sie legen fest, wer was darf. Die KI darf nie mehr als der Mensch, für den sie arbeitet.",
      },
      ask: {
        title: "Freigaben",
        text: "Sie bestimmen, wo die KI erst fragen muss.",
      },
      budgets: {
        title: "Budgets",
        text: "Eine Grenze pro Tag, Woche oder Monat. Dieselbe für alle oder eine eigene je Person.",
      },
      models: {
        title: "Modelle",
        text: "Sie wählen, welche erlaubt sind. Der Anbieter bekommt die Frage und was die KI dafür liest.",
      },
      exit: {
        title: "Ausstieg",
        text: "Der Quellcode ist offen. Es läuft auch ohne uns weiter.",
      },
    },
    contract:
      "Bevor wir Daten von Ihnen bekommen, schließen wir mit Ihnen einen Vertrag zur Auftragsverarbeitung.",
  },
  prices: {
    metaTitle: "Preise von {{name}}",
    title: "{{price}} im Monat.\nFür alle zusammen.",
    text: "Drei Leute oder dreißig, eine App oder alle {{count}}: Der Preis bleibt gleich.",
    once: "Dazu einmalig {{price}} für die Einrichtung, mit {{hours}} Stunden für Ihre Wünsche. Die KI zahlen Sie nach Verbrauch.",
    all: "Alle Preise",
    perMonth: "im Monat",
    cloud: {
      name: "Auf unserem Server",
      text: "Ihre eigene Installation unter ihrname.{{domain}}. Wir richten sie persönlich ein und halten sie am Laufen.",
      cta: "{{name}} bestellen",
    },
    server: {
      name: "Auf Ihrem Server",
      text: "Alles läuft bei Ihnen im Haus, wir richten ein und warten. Nur was die KI für eine Antwort braucht, geht an den Anbieter des Modells.",
      cta: "Anfragen",
      enquiry: "Wir möchten {{name}} auf unserem eigenen Server nutzen.",
    },
    self: {
      name: "In Eigenregie",
      text: "Mit next-vibe, der offenen Software hinter {{name}}. Sie richten ein, Sie betreiben, Sie sind der Chef.",
      cta: "Quellcode ansehen",
    },
    setup: "Einrichtung, einmalig",
    firstYear: "Erstes Jahr, ohne KI",
    detailsTitle: "Das Kleingedruckte, großgedruckt",
    details: {
      setup: {
        title: "Was ist bei der Einrichtung dabei?",
        text: "{{hours}} Stunden Arbeit an dem, was Ihnen fehlt. Eine einfache App ist oft in einer halben Stunde gebaut.",
      },
      hour: {
        title: "Und wenn die Stunden nicht reichen?",
        text: "Jede weitere kostet {{price}}. Nur, wenn Sie sie beauftragen.",
      },
      usage: {
        title: "Was kostet die KI?",
        text: "Sie zahlen, was Sie verbrauchen, höchstens bis zu dem Budget, das Sie festlegen.",
      },
      pay: {
        title: "Wie zahlen Sie?",
        text: "Per Überweisung auf Rechnung, mit Karte oder in Kryptowährung.",
      },
      net: {
        title: "Kommt die Umsatzsteuer noch dazu?",
        text: "Nein. Nach § 19 UStG berechnen wir keine.",
      },
    },
  },
  security: {
    title: "Security Pack",
    text: "Wer eigene Systeme prüft, braucht Antworten und keine Belehrung. Dafür gibt es unzensierte Modelle. Jeder muss sie für sich freischalten. Wer das darf, legen Ihre Administratoren fest.",
    cta: "Security Pack anfragen",
    enquiry:
      "Wir möchten das Security Pack nutzen, um unsere Systeme zu testen.",
  },
  contact: {
    title: "Und was fehlt Ihnen?",
    text: "Beschreiben Sie es in ein paar Sätzen. So geht es danach weiter:",
    steps: {
      first: "Ihre Beschreibung liest ein Mensch.",
      second: "Sie bekommen per E-Mail unsere Fragen oder gleich ein Angebot.",
      third: "Nach Ihrem Ja richten wir alles ein und bauen Ihre erste App.",
    },
    direct: "Lieber direkt per E-Mail:",
    arrived: "Ihr Satz ist da. Jetzt fehlen nur noch Name und E-Mail-Adresse.",
    hint: "Hilfreich für ein Angebot: wie viele Personen damit arbeiten und ob der Server bei Ihnen oder bei uns stehen soll.",
    fields: {
      message: "Worum geht es?",
      name: "Ihr Name",
      email: "Ihre E-Mail-Adresse",
    },
    problems: {
      message:
        "Bitte beschreiben Sie in mindestens einem Satz, was Ihnen fehlt.",
      name: "Bitte geben Sie Ihren Namen an.",
      email:
        "Bitte geben Sie eine gültige E-Mail-Adresse an, damit wir antworten können.",
    },
    send: "Anfrage senden",
    failed:
      "Ihre Anfrage kam nicht an. Bitte versuchen Sie es noch einmal oder schreiben Sie an die Adresse im Impressum.",
    sent: {
      title: "Ihre Anfrage ist angekommen.",
      text: "Ein Mensch liest sie und antwortet Ihnen per E-Mail.",
    },
  },
  footer: {
    imprint: "Impressum",
    privacy: "Datenschutz",
    source: "Quellcode",
    language: "Sprache",
  },
  imprint: {
    title: "Impressum",
    description: "Anbieterkennzeichnung von {{name}}.",
    provider: "Anbieter",
    contact: "Kontakt",
    responsible: "Verantwortlich für den Inhalt",
    vat: "Umsatzsteuer",
    vatText: "Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.",
    relation: "{{name}} und unbottled.ai haben denselben Betreiber.",
  },
  privacy: {
    title: "Datenschutz",
    description: "Welche Daten diese Website verarbeitet und warum.",
    draft: "Entwurf. Dieser Text wird vor der Veröffentlichung geprüft.",
    controller: {
      title: "Verantwortlich",
    },
    visit: {
      title: "Wenn Sie die Seite besuchen",
      text: "Unser Server verarbeitet Ihre IP-Adresse, um Ihnen die Seite zu schicken und Angriffe abzuwehren. Er setzt ein Cookie mit einer zufälligen Browser-ID und merkt sich, über welche Seite Sie gekommen sind. Analysedienste Dritter setzen wir nicht ein. Rechtsgrundlage ist unser berechtigtes Interesse an einer sicheren Website (Art. 6 Abs. 1 lit. f DSGVO).",
    },
    form: {
      title: "Wenn Sie uns schreiben",
      text: "Wir speichern Ihren Namen, Ihre E-Mail-Adresse und Ihre Nachricht, um Ihnen zu antworten und ein Angebot zu erstellen (Art. 6 Abs. 1 lit. b DSGVO).",
    },
    hosting: {
      title: "Wo die Daten liegen",
      text: "Unsere Server mieten wir bei Hostinger in Rechenzentren in Deutschland. Unser Mailserver steht in der Schweiz, für die ein Angemessenheitsbeschluss der EU gilt.",
    },
    rights: {
      title: "Ihre Rechte",
      text: "Sie können Auskunft, Berichtigung, Löschung, Einschränkung und Übertragung Ihrer Daten verlangen und der Verarbeitung widersprechen. Beschweren können Sie sich beim Bayerischen Landesamt für Datenschutzaufsicht in Ansbach.",
    },
  },
};
