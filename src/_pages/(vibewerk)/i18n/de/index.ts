import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "{{name}}: Software für den ganzen Betrieb. Was fehlt, baut die KI.",
    description:
      "{{count}} Apps für Rechnungen, Einkauf, Lager, Projekte und Personal. Fehlt eine, beschreiben Sie sie in einem Satz und die KI baut sie dazu. Ein Preis für alle im Betrieb.",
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
    language: "Sprache wählen",
    account: "Ihr Konto",
  },
  hero: {
    title: "Ein Programm\nfür den ganzen Betrieb.",
    text: "Rechnungen, Lager, Einkauf und Stunden in einem. Für Handwerk, Büro und Rathaus. Fehlt Ihnen etwas, sagen Sie es, und die KI baut es dazu.",
    action: "Angebot anfragen",
    price: "Ein Preis für alle, nicht pro Mitarbeiter",
  },
  day: {
    title: "Das bleibt sonst liegen.",
    label: "Momente aus einem Arbeitstag",
    letter: "So kann sie raus:",
    approve: "Passt, raus damit",
    moments: {
      remind: {
        title: "Praxis Dr. Vogel hat nicht bezahlt.",
        text: "Die KI schreibt die Erinnerung. Sie lesen kurz drüber und geben sie frei.",
      },
      stock: {
        title: "Das Kabel wird knapp.",
        text: "Sie sehen, was noch da ist, was reserviert ist und was schon bestellt ist.",
      },
      tasks: {
        title: "Wer fährt zu Monika Berger?",
        text: "Jede Aufgabe hat einen Namen, einen Termin und die Stunden dazu.",
      },
    },
  },
  jobs: {
    title: "Was Sie damit erledigen",
    names: {
      money: "Geld",
      customers: "Kunden",
      stock: "Lager und Einkauf",
      people: "Leute",
      projects: "Projekte",
    },
    all: "Alle {{count}} Apps ansehen",
  },
  trust: {
    title: "Darauf können Sie\nsich verlassen.",
    promises: {
      data: {
        title: "Ihre Daten gehören Ihnen.",
        text: "Jeder Betrieb bekommt sein eigenes System. Auf unserem Server in Deutschland oder auf Ihrem.",
      },
      ask: {
        title: "Das letzte Wort haben Sie.",
        text: "Wo sie fragen muss, legen Sie fest. Sie sieht nie mehr als der Mensch, für den sie arbeitet.",
      },
      leave: {
        title: "Sie hängen nicht an uns.",
        text: "Der Quellcode ist offen. Mit Ihrer Datenbank läuft alles auch ohne uns weiter.",
      },
    },
    who: {
      title: "Wer dahintersteht",
      text: "{{name}} wird betrieben von {{operator}}. Ihre Anfrage liest auch unsere KI-Assistentin Thea. Die Antwort kommt per E-Mail.",
      imprint: "Name und Anschrift",
      source: "Quellcode ansehen",
    },
  },
  /** The free place in the wall. */
  place: {
    name: "Ihre App",
    example: "Ich will wissen, wer gerade welchen Anhänger hat.",
    examples: "Zum Beispiel:",
    empty: "Schreiben Sie kurz, was Ihnen fehlt.",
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
      "Jede App wird vor der Übergabe automatisch geprüft. Findet die Prüfung einen Fehler, bessert die KI nach.",
  },
  talk: {
    title: "Die KI macht die Arbeit.\nSie geben sie frei.",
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
        "Ihr Onlineshop kann Aufträge selbst anlegen. Niemand tippt sie ab. Die Verbindung bauen wir in Ihren Einrichtungsstunden.",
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
  duties: {
    title: "E-Rechnung? Ja.\nDATEV? Noch nicht.",
    items: {
      eInvoice: {
        title: "E-Rechnung",
        state: "Ja",
        text: "Ihre Rechnungen gehen als ZUGFeRD-PDF raus oder als XRechnung. Rechnungen Ihrer Lieferanten lesen Sie in beiden Formaten ein, auch aus dem Anhang einer E-Mail. Den Versand über Peppol gibt es noch nicht.",
      },
      datev: {
        title: "DATEV",
        state: "Noch nicht",
        text: "Die Konten nach SKR03 oder SKR04 sind da, die DATEV-Schnittstelle fehlt noch. Ihr Steuerbüro bekommt das Buchungsjournal als CSV-Datei.",
      },
      elster: {
        title: "ELSTER",
        state: "Zum Teil",
        text: "{{name}} rechnet die Umsatzsteuer-Voranmeldung mit ihren Kennzahlen aus. In ELSTER geben Sie sie selbst ab.",
      },
      gobd: {
        title: "GoBD",
        state: "Zum Teil",
        text: "Rechnungsnummern laufen ohne Lücke. Eine ausgestellte Rechnung ändert niemand mehr, sie wird storniert. Ein Prüfzertifikat und eine fertige Verfahrensdokumentation haben wir nicht.",
      },
      till: {
        title: "Kasse mit TSE",
        state: "Noch nicht",
        text: "Die Kasse hat noch keine TSE. In Deutschland dürfen Sie damit deshalb noch nicht kassieren. Angebote und Rechnungen betrifft das nicht.",
      },
      move: {
        title: "Umzug Ihrer Daten",
        state: "Ja",
        text: "Kunden, Lieferanten und Artikel kommen aus lexoffice, sevdesk oder einer Excel-Liste. Sie sehen jede Zeile, bevor etwas gespeichert wird, und können den Import zurücknehmen. Auch Kontostände und Kontoauszüge lesen Sie als Datei ein.",
      },
    },
  },
  wish: {
    title: "Fehlt etwas?\nSagen Sie es in einem Satz.",
    label: "Beispiele aus vier Berufen",
    builds: "Daraus baut die KI",
    own: "Ihren Satz schreiben",
  },
  cost: {
    title: "Ein Preis.\nEgal, wie viele Sie\u00a0sind.",
    monthly: "im Monat, netto, auf unserem Server",
    setup: "einmalig, netto, für den Start. Dafür bekommen Sie:",
    includes: {
      install: "Ihr eigenes System, fertig eingerichtet",
      access: "Zugänge und Rechte für Ihre Leute",
      hours:
        "{{hours}} Stunden für Ihre Wünsche, etwa den Umzug Ihrer Daten oder die erste eigene App",
    },
    usage: "Die KI zahlen Sie nach Verbrauch, höchstens bis zu Ihrem Budget.",
    all: "Alle Preise",
    compare: {
      title: "{{people}} Leute, pro Monat",
      ours: "{{name}}, auf unserem Server",
      source: "Preisliste",
      note: "Listenpreise vom {{date}}, netto, bei jährlicher Zahlung, ohne Einrichtung und KI. Odoo kostet im ersten Jahr {{first}}. Beide können manches, was {{name}} nicht kann, und umgekehrt.",
    },
  },
  prices: {
    metaTitle: "Preise von {{name}}",
    title: "{{price}} im Monat.\nFür alle zusammen.",
    text: "Drei Leute oder dreißig, eine App oder alle {{count}}: Der Preis bleibt gleich.",
    once: "Dazu einmalig {{price}} für die Einrichtung, mit {{hours}} Stunden für Ihre Wünsche. Die KI zahlen Sie nach Verbrauch. Alle Preise sind netto.",
    all: "Alle Preise",
    perMonth: "im Monat",
    perMonthNet: "im Monat, netto",
    cloud: {
      name: "Auf unserem Server",
      text: "Ihre eigene Installation unter ihrname.{{domain}}. Wir richten sie persönlich ein und halten sie am Laufen.",
      cta: "Angebot anfragen",
      enquiry: "Wir möchten {{name}} auf Ihrem Server nutzen.",
    },
    server: {
      name: "Auf Ihrem Server",
      text: "Alles läuft bei Ihnen im Haus, wir richten ein und warten. Nur was die KI für eine Antwort braucht, geht an den Anbieter des Modells.",
      cta: "Anfragen",
      enquiry: "Wir möchten {{name}} auf unserem eigenen Server nutzen.",
    },
    self: {
      name: "In Eigenregie",
      text: "Mit next-vibe, der offenen Software hinter {{name}}. Einrichten und betreiben müssen Sie sie selbst.",
      cta: "Quellcode ansehen",
    },
    setup: "Einrichtung, einmalig",
    firstYear: "Erstes Jahr, ohne KI",
    detailsTitle: "Noch Fragen zum Preis?",
    details: {
      setup: {
        title: "Was ist bei der Einrichtung dabei?",
        text: "{{hours}} Stunden für das, was Ihnen fehlt: eigene Apps, der Import Ihrer Daten, die Verbindung zu anderen Programmen.",
      },
      hour: {
        title: "Und wenn die Stunden nicht reichen?",
        text: "Jede weitere kostet {{price}} netto. Nur, wenn Sie sie beauftragen.",
      },
      usage: {
        title: "Was kostet die KI?",
        text: "Sie zahlen, was Sie verbrauchen, höchstens bis zu dem Budget, das Sie festlegen.",
      },
      pay: {
        title: "Wie zahlen Sie?",
        text: "Per Überweisung auf Rechnung, mit Karte oder in Kryptowährung.",
      },
      who: {
        title: "Wer kann Kunde werden?",
        text: "Unternehmen und Behörden. An Privatleute verkaufen wir nicht.",
      },
    },
  },
  security: {
    title: "Security Pack",
    text: "Wer eigene Systeme prüft, braucht Antworten und keine Belehrung. Dafür gibt es unzensierte Modelle. Ihre Administratoren bestimmen, wer sie nutzen darf. Danach schaltet sie jeder für sich frei.",
    cta: "Security Pack anfragen",
    enquiry:
      "Wir möchten das Security Pack nutzen, um unsere Systeme zu testen.",
  },
  contact: {
    title: "Und was fehlt Ihnen?",
    text: "Beschreiben Sie es in ein paar Sätzen. So geht es danach weiter:",
    steps: {
      first: "Wir lesen, was Ihnen fehlt.",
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
      text: "Wir lesen sie und antworten Ihnen per E-Mail.",
    },
  },
  footer: {
    imprint: "Impressum",
    privacy: "Datenschutz",
    source: "Quellcode",
  },
  imprint: {
    title: "Impressum",
    description: "Anbieterkennzeichnung von {{name}}.",
    provider: "Anbieter",
    contact: "Kontakt",
    responsible: "Verantwortlich für den Inhalt",
    relation: "{{name}} und unbottled.ai haben denselben Betreiber.",
  },
  privacy: {
    title: "Datenschutz",
    description: "Welche Daten diese Website verarbeitet und warum.",
    controller: {
      title: "Verantwortlich",
    },
    visit: {
      title: "Wenn Sie die Seite besuchen",
      text: "Beim ersten Besuch legt unser Server einen Eintrag an: eine zufällige Browser-ID, Ihre IP-Adresse und das Land dazu, Browser, Gerät und Sprache und die Seite, von der Sie kommen. Damit schützen wir die Website vor Angriffen und das Formular vor Missbrauch und sehen, wie Besucher zu uns finden. Das ist unser berechtigtes Interesse (Art. 6 Abs. 1 lit. f DSGVO). Analysedienste Dritter setzen wir nicht ein.",
    },
    cookies: {
      title: "Cookies",
      text: "Zwei Cookies enthalten die Browser-ID und bleiben bis zu zehn Jahre. Eines schützt Formulare vor gefälschten Anfragen und läuft nach einem Tag ab. Weitere merken sich Sprache und Land. Werbe-Cookies gibt es hier nicht.",
    },
    form: {
      title: "Wenn Sie uns schreiben",
      text: "Wir speichern Ihren Namen, Ihre E-Mail-Adresse, Ihre Nachricht, den Zeitpunkt und die Seite, auf der Sie das Formular abgeschickt haben. Wir brauchen das, um Ihnen zu antworten und ein Angebot zu erstellen (Art. 6 Abs. 1 lit. b DSGVO).",
    },
    readers: {
      title: "Wer Ihre Anfrage liest",
      text: "Ihre Anfrage liegt in unserer Datenbank und geht per E-Mail an zwei Postfächer auf unserem Mailserver. Eines gehört dem Betreiber, das andere unserer KI-Assistentin Thea. Liest Thea mit, geht der Inhalt an den Anbieter ihres Sprachmodells in den USA, Anthropic oder OpenAI.",
    },
    hosting: {
      title: "Wo die Daten liegen",
      text: "Unsere Server mieten wir bei Hostinger in Rechenzentren in Deutschland. Unser Mailserver steht bei hosttech in der Schweiz, für die ein Angemessenheitsbeschluss der EU gilt.",
    },
    storage: {
      title: "Wie lange wir speichern",
      text: "Fehlerprotokolle löschen wir nach 180 Tagen. Besuchereinträge löschen wir, wenn zwölf Monate lang kein Besuch mehr kam. Ihre Anfrage löschen wir, sobald Sie uns darum bitten.",
    },
    rights: {
      title: "Ihre Rechte",
      text: "Sie können Auskunft, Berichtigung, Löschung, Einschränkung und Übertragung Ihrer Daten verlangen und der Verarbeitung widersprechen. Beschweren können Sie sich beim Bayerischen Landesamt für Datenschutzaufsicht in Ansbach.",
    },
  },
};
