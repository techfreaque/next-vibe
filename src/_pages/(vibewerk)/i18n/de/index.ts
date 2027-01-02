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
    account: "Ihr Konto",
  },
  hero: {
    title: "Mit leerem Schreibtisch\nnach Hause.",
    text: "Rechnungen, Stunden, Lager, Personal: Vibewerk ist ein Programm für den ganzen Betrieb. Nehmen Sie einen Zettel.",
    action: "Angebot anfragen",
    price: "Ein Preis für alle, nicht pro Mitarbeiter",
  },
  /** An evening at the sample company. Each note opens the real app. */
  desk: {
    sample:
      "Ein Abend bei Elektro Weidner, 12 Leute. Beispiel mit Musterdaten.",
    left: "Noch {{count}} Zettel.",
    lastOne: "Noch ein Zettel.",
    clear: "Der Tisch ist leer.",
    again: "Zettel wieder hinlegen",
    back: "Zettel zurücklegen",
    yours: "Und was liegt bei Ihnen?",
    notes: {
      reminder: {
        text: "Praxis Dr. Vogel hat nicht bezahlt.",
        done: "Die Erinnerung ist raus.",
      },
      payment: {
        text: "Pension Huber hat bezahlt. Nur welche Rechnung?",
        done: "Bank und Rechnung stimmen überein.",
      },
      cable: {
        text: "Das Kabel reicht nicht mehr.",
        done: "Der Bestellentwurf liegt bereit.",
      },
      leave: {
        text: "Lena möchte Urlaub.",
        done: "Lenas Urlaub ist genehmigt.",
      },
    },
  },
  wall: {
    title: "{{count}} Apps sind schon da.\nDie nächste ist Ihre.",
    text: "Alle sind im Preis enthalten. Was Sie nicht brauchen, schalten Sie ab.",
    yours: { name: "Ihre App", question: "Was fehlt Ihnen noch?" },
  },
  day: {
    letter: "So kann sie raus:",
    approve: "Passt, senden",
    decline: "Nein, nicht senden",
  },
  jobs: {
    names: {
      money: "Geld",
      customers: "Kunden",
      stock: "Lager und Einkauf",
      people: "Leute",
      projects: "Projekte und Büro",
    },
    all: "Alle {{count}} Apps ansehen",
  },
  trust: {
    title: "Alles bleibt\nin Ihrer Hand.",
    promises: {
      data: {
        title: "Ihre Daten gehören Ihnen.",
        text: "Jeder Betrieb hat seinen eigenen Server mit eigener Datenbank. Wir stellen ihn in Deutschland bereit, oder Sie nehmen Ihren.",
      },
      ask: {
        title: "Das letzte Wort haben Sie.",
        text: "Sie legen fest, wofür die KI Ihr Ja braucht. Was ein Mitarbeiter nicht sehen darf, zeigt ihm auch die KI nicht.",
      },
      leave: {
        title: "Sie können jeden Monat wechseln.",
        text: "Sie kündigen zum Ende des Monats und bekommen auf Wunsch alles mit: die Datenbank und alle Dateien. Wir bewahren sie danach noch 90 Tage auf.",
      },
    },
    who: {
      title: "Wer dahintersteht",
      text: "{{name}} ist ein kleiner Softwarebetrieb in {{place}}, {{country}}. Ihre Anfrage lesen der Inhaber und unsere KI-Assistentin Thea. Die Antwort kommt per E-Mail.",
      without:
        "Und wenn es uns einmal nicht mehr gibt? Dann läuft Ihr Programm weiter. Der Quellcode ist offen, Ihr Betrieb hat seinen eigenen Server, und die Daten gehören Ihnen. Jeder IT-Betrieb kann übernehmen.",
      imprint: "Zum Impressum",
      technology: "Technik im Detail",
    },
  },
  sample: {
    note: "Beispiel mit Musterdaten",
    scheduleQuestion: "Was erledigst du jeden Tag, ohne dass jemand fragt?",
    scheduleAnswer:
      "Jeden Morgen um 7 Uhr gehe ich Ihre offenen Aufgaben durch. Heute Morgen hat alles geklappt.",
    schedule: "Offene Aufgaben am Morgen",
    contractQuestion: "Bis wann können wir das Telefon kündigen?",
    contractAnswer: "Bis zum {{date}}. Danach verlängert sich der Vertrag.",
    invoiceQuestion: "Welche Rechnungen sind noch offen?",
    invoiceAnswer:
      "Drei Rechnungen sind offen. Überfällig ist nur eine: {{invoice}}, {{customer}}, {{amount}}.",
  },
  yours: {
    say: "Sie sagen",
    asksBack: "Die KI fragt nach",
    get: "Die KI baut",
  },
  talk: {
    message:
      "{{customer}} hat noch nicht bezahlt. Schick eine freundliche Erinnerung.",
    confirmed:
      "Die Erinnerung an {{customer}} ist raus, mit der Rechnung im Anhang.",
    again: "Noch einmal",
    reminder:
      "Guten Tag,\n\nunsere Rechnung {{invoice}} über {{amount}} war am {{due}} fällig. Sicher ist sie nur untergegangen. Bitte überweisen Sie den Betrag bis {{until}}.\n\nFreundliche Grüße\n{{company}}",
    denied: "Gut, ich schicke nichts.",
    finding: {
      message: "Erinnere {{name}} an die Administratorkonten.",
      letter:
        "Hallo {{name}},\n\naus dem Prüfbericht ist noch offen: {{task}}. Die Frist endet am {{due}}. Schaffst du das bis dahin?",
      confirmed: "Die Erinnerung an {{name}} ist raus.",
    },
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
      sample: { key: "Turnhalle", holder: "Sportverein" },
    },
    siteReport: {
      list: "Berichte dieser Woche",
      worked: "{{hours}} Stunden",
      missing: "fehlt noch: {{what}}",
      entries: {
        first: {
          site: "Pension Huber",
          material: "3 Heizkörper",
          open: "ein Thermostat",
        },
        second: {
          site: "Autohaus Lindner",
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
        site: "Familie Berger",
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
      sample: { system: "Mailserver", what: "Offener Port" },
    },
  },
  /** For the one who runs the servers. */
  technology: {
    metaTitle: "Technik hinter {{name}}",
    title: "Für Ihre IT.",
    text: "Was läuft wo, was verlässt das Haus, und wie kommen Sie wieder heraus.",
    source: "Den Quellcode auf GitHub lesen",
    items: {
      server: {
        title: "Server",
        text: "Jeder Betrieb bekommt seinen eigenen Server mit eigener Datenbank. Dort läuft das Programm in Docker mit PostgreSQL. Den Server stellen wir in Deutschland bereit, oder Sie nehmen Ihren.",
      },
      models: {
        title: "Was an die KI geht",
        text: "Die Modelle laufen bei ihren Anbietern. Ein Anbieter bekommt die Frage und was die KI dafür liest. Sie wählen, welche Modelle erlaubt sind.",
      },
      rights: {
        title: "Rechte",
        text: "Sie legen fest, wer was darf. Die KI hat nie mehr Rechte als der Mitarbeiter, der sie fragt.",
      },
      ask: {
        title: "Freigaben",
        text: "Für jede Aktion bestimmen Sie, ob die KI erst fragen muss.",
      },
      budgets: {
        title: "Budgets",
        text: "Eine Grenze pro Tag, Woche oder Monat. Dieselbe für alle oder eine eigene je Person.",
      },
      export: {
        title: "Andere Programme",
        text: "Was im Programm geht, geht auch über die Schnittstelle. Ihr Onlineshop kann zum Beispiel Aufträge anlegen. Die Verbindung bauen wir in Ihren Einrichtungsstunden.",
      },
      exit: {
        title: "Ausstieg",
        text: "Sie bekommen die Datenbank und alle Dateien. Der Quellcode liegt offen (GPL-3.0 für den Kern, MIT für den Rest) und heißt dort next-vibe. Mit beidem betreiben Sie das System ohne uns weiter.",
      },
      contract: {
        title: "Auftragsverarbeitung",
        text: "Bevor wir Daten von Ihnen bekommen, schließen wir mit Ihnen einen Vertrag zur Auftragsverarbeitung.",
      },
    },
  },
  duties: {
    title: "E-Rechnung, Steuer\nund Umzug.",
    /** Under the title: which country the answers are for. */
    country: {
      own: "So ist der Stand für: {{country}}.",
      general:
        "{{country}}: Eigene Steuerregeln haben wir dafür noch nicht. Das geht heute schon.",
      other:
        "{{country}}: Eigene Steuerregeln haben wir dafür noch nicht. Unten steht der Stand für: {{shown}}.",
      open: "Wählen Sie oben Ihr Land, dann sehen Sie, was dort geht.",
      list: "Eigene Regeln gibt es für: {{countries}}.",
    },
    items: {
      eInvoice: {
        DE: {
          title: "E-Rechnung",
          state: "Ja",
          text: "Ihre Rechnungen gehen als ZUGFeRD-PDF raus oder als XRechnung. Rechnungen Ihrer Lieferanten lesen Sie in beiden Formaten ein, auch aus dem Anhang einer E-Mail. Den Versand über Peppol gibt es noch nicht.",
        },
        AT: {
          title: "E-Rechnung",
          state: "Ja",
          text: "Ihre Rechnungen gehen als PDF raus, in dem die Rechnungsdaten schon stecken (ZUGFeRD), oder als Peppol-Datei. Auch E-Rechnungen Ihrer Lieferanten lesen Sie ein, sogar aus dem Anhang einer E-Mail. Weitergeben müssen Sie die Dateien selbst: Den Versand über Peppol gibt es noch nicht.",
        },
        SK: {
          title: "eFaktúra",
          state: "Zum Teil",
          text: "Ab dem {{from}} müssen sich Mehrwertsteuerzahler in der Slowakei E-Rechnungen schicken. {{name}} schreibt die Datei dafür und liest die ein, die Sie bekommen. Zustellen kann es sie nicht: Dafür brauchen Sie noch einen zertifizierten Zustelldienst.",
        },
        XX: {
          title: "E-Rechnung",
          state: "Zum Teil",
          text: "Ihre Rechnungen gehen als PDF raus, in dem die Rechnungsdaten schon stecken (Factur-X), oder als Peppol-Datei. An staatliche Plattformen wie KSeF in Polen oder SdI in Italien meldet {{name}} nichts. Verlangt Ihr Land das, schreiben Sie es in die Anfrage.",
        },
      },
      books: {
        DE_HGB: {
          title: "DATEV",
          state: "Ja",
          text: "Die Konten nach SKR03 oder SKR04 sind da. Ihr Steuerbüro bekommt Buchungen, Kunden, Lieferanten und Belege als Dateien im DATEV-Format. Die Abschlussbuchungen importieren Sie danach wieder. Prüfen Sie die erste Übergabe zusammen mit Ihrem Steuerbüro.",
        },
        AT_UGB: {
          title: "Buchhaltung",
          state: "Zum Teil",
          text: "Ein österreichischer Kontenplan ist da, Bilanz und GuV folgen der Gliederung des UGB. Ihre Steuerberatung bekommt die Buchungen als CSV-Datei. Einen Export im BMD-Format gibt es nicht. Gehen Sie den ersten Jahresabschluss gemeinsam durch.",
        },
        SK_MUJ: {
          title: "Buchhaltung",
          state: "Ja",
          text: "Der slowakische Kontenplan ist da, mit Jahresabschluss und den Aufstellungen für kleine Betriebe. Eingangsrechnungen kommen aus einem POHODA-Export. Gehen Sie den ersten Abschluss zusammen mit Ihrer Buchhalterin oder Ihrem Buchhalter durch.",
        },
        IFRS: {
          title: "Buchhaltung",
          state: "Zum Teil",
          text: "Sie beginnen mit einem allgemeinen Kontenplan und passen ihn an Ihr Land an. Bilanz und GuV entstehen daraus, Ihre Steuerberatung bekommt sie als CSV-Datei. Den amtlichen Kontenplan Ihres Landes gibt es noch nicht.",
        },
      },
      vat: {
        DE_USTVA: {
          title: "ELSTER",
          state: "Ja",
          text: "{{name}} rechnet die Umsatzsteuer-Voranmeldung mit ihren Kennzahlen aus. Dazu bekommen Sie eine Datei, die Sie in Mein ELSTER hochladen. Abschicken müssen Sie dort selbst. Für die Jahreserklärung bekommen Sie die Zahlen zum Eintragen.",
        },
        AT_UVA: {
          title: "UVA",
          state: "Zum Teil",
          text: "{{name}} rechnet die Zahlen für das Formular U30 aus, mit ihren Kennzahlen. In FinanzOnline tragen Sie sie selbst ein: Eine Datei zum Hochladen gibt es noch nicht.",
        },
        SK_DPH: {
          title: "Mehrwertsteuer (DPH)",
          state: "Ja",
          text: "{{name}} rechnet die Zeilen der Mehrwertsteuererklärung aus, und Sie übertragen sie ins Formular. Die Kontrollmeldung bekommen Sie als Datei, geprüft gegen das amtliche Schema. Hochladen müssen Sie sie beim Finanzamt selbst.",
        },
        GENERIC: {
          title: "Umsatzsteuer",
          state: "Zum Teil",
          text: "Die Steuersätze Ihres Landes tragen Sie ein. {{name}} rechnet zusammen, was Sie eingenommen und was Sie bezahlt haben, für jeden Satz und jeden Zeitraum. Ins Formular Ihres Finanzamts übertragen Sie die Zahlen selbst. Eine Sales Tax nach Bundesstaat und Stadt wie in den USA rechnet es nicht aus.",
        },
      },
      audit: {
        GDPDU: {
          title: "GoBD",
          state: "Zum Teil",
          text: "Rechnungen werden fortlaufend nummeriert. Eine ausgestellte Rechnung ändert niemand mehr, sie wird storniert. Für die Betriebsprüfung exportieren Sie ein ganzes Jahr als Dateien, dazu gibt es einen Entwurf der Verfahrensdokumentation. Ein Prüfzertifikat haben wir nicht.",
        },
        NONE: {
          title: "Betriebsprüfung",
          state: "Zum Teil",
          text: "Rechnungen werden fortlaufend nummeriert. Eine ausgestellte Rechnung ändert niemand mehr, sie wird storniert. Für eine Prüfung geben Sie die Buchungen als CSV-Datei und die Belege als PDF weiter. Einen Export im Format Ihres Finanzamts gibt es noch nicht, ein Prüfzertifikat auch nicht.",
        },
      },
      people: {
        RATES: {
          title: "Löhne und Reisen",
          state: "Zum Teil",
          text: "Die Löhne rechnet Ihr Lohnbüro aus, Sie lesen das Ergebnis ein. Für Dienstreisen kennt {{name}} das Tagegeld und das Kilometergeld Ihres Landes. Lassen Sie die Sätze einmal von Ihrer Steuerberatung prüfen.",
        },
        NO_RATES: {
          title: "Löhne und Reisen",
          state: "Zum Teil",
          text: "Die Löhne rechnet Ihr Lohnbüro aus, Sie lesen das Ergebnis ein. Bei Dienstreisen tragen Sie die tatsächlichen Kosten ein: Die Tagegelder Ihres Landes gibt es noch nicht.",
        },
      },
      move: {
        DE: {
          title: "Umzug Ihrer Daten",
          state: "Ja",
          text: "Kunden, Lieferanten und Artikel kommen aus lexoffice, sevdesk oder einer Excel-Liste. Sie sehen jede Zeile, bevor etwas gespeichert wird, und können den Import zurücknehmen. Auch Kontostände und Kontoauszüge lesen Sie als Datei ein.",
        },
        AT: {
          title: "Umzug Ihrer Daten",
          state: "Ja",
          text: "Kunden, Lieferanten und Artikel kommen aus sevdesk oder einer Excel-Liste. Sie sehen jede Zeile, bevor etwas gespeichert wird, und können den Import zurücknehmen. Auch Kontostände und Kontoauszüge lesen Sie als Datei ein.",
        },
        SK: {
          title: "Umzug Ihrer Daten",
          state: "Ja",
          text: "Kunden, Lieferanten und Artikel kommen aus einer Excel-Liste, Eingangsrechnungen aus POHODA. Sie sehen jede Zeile, bevor etwas gespeichert wird. Auch Kontostände und Kontoauszüge lesen Sie als Datei ein.",
        },
        XX: {
          title: "Umzug Ihrer Daten",
          state: "Ja",
          text: "Kunden, Lieferanten und Artikel kommen aus einer Excel- oder CSV-Liste, egal aus welchem Programm. Sie sehen jede Zeile, bevor etwas gespeichert wird, und können den Import zurücknehmen. Auch Kontostände und Kontoauszüge lesen Sie als Datei ein.",
        },
      },
    },
    /** Goes on behind the text about wages and travel. */
    holidays: {
      KNOWN:
        "Die gesetzlichen Feiertage Ihres Landes kennt das Programm und zieht dafür keinen Urlaub ab.",
      NONE: "Die Feiertage Ihres Landes kennt das Programm noch nicht, Sie tragen sie selbst ein.",
    },
  },
  wish: {
    title: "Fehlt etwas?\nSagen Sie es in einem Satz.",
    label: "Beispiele aus vier Berufen",
    builds: "Das baut die KI daraus",
    own: "Eigenen Wunsch beschreiben",
    how: "Die KI baut die App, und Sie probieren sie aus. Die Zeit dafür geht von den {{hours}} Stunden ab, die in der Einrichtung enthalten sind. Jede weitere kostet {{price}} und fällt nur an, wenn Sie sie beauftragen.",
  },
  cost: {
    title: "Ein Preis.\nEgal, wie viele Sie\u00a0sind.",
    monthly: "im Monat, netto, auf unserem Server",
    term: "Monatlich kündbar",
    setup: "einmalig, netto, für den Start. Dafür bekommen Sie:",
    includes: {
      install: "Ihr eigenes System, fertig eingerichtet",
      access: "Zugänge und Rechte für Ihre Leute",
      hours:
        "{{hours}} Stunden für Ihre Wünsche, etwa den Umzug Ihrer Daten oder die erste eigene App",
    },
    firstYear: "Im ersten Jahr zusammen {{total}}, ohne KI.",
    yourServer: "Auf Ihrem eigenen Server sind es {{price}} im Monat.",
    usage: "Die KI zahlen Sie nach Verbrauch, höchstens bis zu Ihrem Budget.",
    all: "Alle Preise",
    perHead: {
      title: "Pro Kopf im Monat",
      people: "{{people}} Leute",
      note: "Der Betrieb zahlt immer {{price}}. Dazu kommt, was die KI verbraucht.",
    },
  },
  prices: {
    metaTitle: "Preise von {{name}}",
    title: "{{price}} im Monat.\nFür alle zusammen.",
    text: "Drei Leute oder dreißig, eine App oder alle {{count}}: Der Preis bleibt gleich.",
    start: "{{price}} zum Start.\nDafür bekommen Sie:",
    perMonthNet: "im Monat, netto",
    cloud: {
      name: "Auf unserem Server",
      text: "Ein eigener Server nur für Ihren Betrieb. Wir richten ihn persönlich ein. Betrieb, Updates und Wartung sind im Preis enthalten.",
      cta: "Angebot anfragen",
      enquiry: "Wir möchten {{name}} auf Ihrem Server nutzen.",
    },
    server: {
      name: "Auf Ihrem Server",
      text: "Alles läuft bei Ihnen im Haus, wir richten ein und warten. Nur was die KI für eine Antwort braucht, geht an den Anbieter des Modells.",
      cta: "Angebot anfragen",
      enquiry: "Wir möchten {{name}} auf unserem eigenen Server nutzen.",
    },
    self: {
      text: "Sie haben eigene Leute für die IT? Dann können Sie die offene Software hinter {{name}} auch kostenlos selbst einrichten und betreiben.",
      cta: "Mehr zur Technik",
    },
    setup: "Einrichtung, einmalig",
    firstYear: "Erstes Jahr, ohne KI",
    safety: {
      title: "Was ist, wenn …",
      items: {
        backup: {
          title: "der Server ausfällt?",
          text: "Steht er bei uns, bringen wir ihn wieder in Gang. Das gehört zum Preis. Ihre Daten holen wir aus der Sicherung: Wie oft und wohin gesichert wird, steht im Angebot. Bevor Sie anfangen, spielen wir eine zur Probe zurück.",
        },
        help: {
          title: "etwas nicht funktioniert?",
          text: "Dann schreiben Sie uns eine E-Mail, und wir kümmern uns darum. Eine Telefonhotline haben wir nicht.",
        },
        leave: {
          title: "Sie aufhören wollen?",
          text: "Sie können jeden Monat kündigen, immer zum Ende des Monats. Eine E-Mail genügt. Auf Wunsch bekommen Sie alles mit: die Datenbank und alle Dateien. Wir bewahren Ihre Daten nach dem Ende noch 90 Tage auf, dann löschen wir sie.",
        },
        gone: {
          title: "es {{name}} nicht mehr gibt?",
          text: "Der Quellcode ist offen, und die Daten gehören Ihnen. Jeder IT-Betrieb kann das Programm für Sie weiterbetreiben.",
        },
      },
    },
    detailsTitle: "Noch Fragen zum Preis?",
    details: {
      hour: {
        title: "Und wenn die {{hours}} Stunden nicht reichen?",
        text: "Jede weitere kostet {{price}} netto. Nur, wenn Sie sie beauftragen.",
      },
      usage: {
        title: "Was kostet die KI?",
        text: "Sie zahlen, was Sie verbrauchen, höchstens bis zu dem Budget, das Sie festlegen.",
      },
      pay: {
        title: "Wie bezahle ich?",
        text: "Jeden Monat auf Rechnung, per Überweisung oder mit Karte. Der erste Monat beginnt an dem Tag, an dem Ihr System bereit ist.",
      },
      who: {
        title: "Wer kann Kunde werden?",
        text: "Unternehmen und Behörden. An Privatleute verkaufen wir nicht.",
      },
    },
  },
  contact: {
    title: "Erzählen Sie uns\nvon Ihrem Betrieb.",
    text: "Name und E-Mail-Adresse genügen. So geht es danach weiter:",
    steps: {
      first: "Wir lesen Ihre Anfrage.",
      second: "Sie bekommen per E-Mail unsere Fragen oder gleich ein Angebot.",
      third:
        "Nach Ihrem Ja richten wir alles ein und lassen die KI Ihre erste App bauen.",
    },
    direct: "Lieber direkt per E-Mail:",
    arrived: "Ihr Satz ist da. Jetzt fehlen nur noch Name und E-Mail-Adresse.",
    hint: "Hilft uns beim Angebot: wie viele Leute damit arbeiten und was Ihnen heute die meiste Zeit nimmt.",
    reads: "Auch unsere KI-Assistentin Thea liest Ihre Anfrage.",
    plain: "Ich interessiere mich für {{name}}. Bitte melden Sie sich.",
    fields: {
      message: "Was soll das Programm für Sie erledigen? (freiwillig)",
      name: "Ihr Name",
      email: "Ihre E-Mail-Adresse",
    },
    problems: {
      message: "Der Text ist zu lang. Bitte kürzen Sie ihn.",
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
    technology: "Technik",
  },
  missing: {
    metaTitle: "Seite nicht gefunden",
    title: "Diese Seite\ngibt es nicht.",
    text: "Vielleicht ist sie umgezogen. Alle Apps und die Preise finden Sie hier:",
  },
  imprint: {
    title: "Impressum",
    description: "Wer {{name}} betreibt und wie Sie uns erreichen.",
    provider: "Anbieter",
    contact: "Kontakt",
    responsible: "Verantwortlich für den Inhalt",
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
      text: "Unsere Server mieten wir bei Hostinger in Rechenzentren in Deutschland. Unser Mailserver steht bei hosttech in der Schweiz, für die ein Angemessenheitsbeschluss der EU gilt. E-Mails an Adressen bei Microsoft und der Telekom verschicken wir über Amazon SES in Schweden.",
    },
    storage: {
      title: "Wie lange wir speichern",
      text: "Fehlerprotokolle löschen wir nach 180 Tagen. Ihren Besuchereintrag löschen wir, wenn Sie uns nie geschrieben haben und zwölf Monate lang nicht mehr hier waren. Ihre Anfrage löschen wir nicht automatisch, sondern sobald Sie uns darum bitten.",
    },
    rights: {
      title: "Ihre Rechte",
      text: "Sie können Auskunft, Berichtigung, Löschung, Einschränkung und Übertragung Ihrer Daten verlangen und der Verarbeitung widersprechen. Beschweren können Sie sich beim Bayerischen Landesamt für Datenschutzaufsicht in Ansbach.",
    },
  },
};
