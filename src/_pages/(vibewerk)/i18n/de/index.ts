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
    /** The same on a phone, where the whole menu shares one line: 9 letters at most. */
    contactShort: "Anfragen",
    home: "Zur Startseite",
    toContent: "Zum Inhalt springen",
    account: "Ihr Konto",
  },
  hero: {
    title: "Mit leerem Schreibtisch\nnach Hause.",
    text: "Vibewerk ist ein Programm für den ganzen Betrieb: Rechnungen, Stunden, Lager, Personal. Nehmen Sie einen Zettel.",
    action: "Angebot anfragen",
    price: "Ein Preis für alle, nicht pro Mitarbeiter",
  },
  /** An evening at the sample company. Each note opens the real app. */
  desk: {
    left: "Noch {{count}} Zettel.",
    lastOne: "Noch ein Zettel.",
    clear: "Der Tisch ist leer.",
    evening: "Schönen Feierabend.",
    again: "Zettel wieder hinlegen",
    back: "Zettel zurücklegen",
    /** The button that ends a finished job, and the note with it. */
    away: "Zettel weglegen",
    yours: "Und was liegt bei Ihnen?",
    write: "Hier draufschreiben.",
    send: "Angebot dafür holen",
    /** What lies on the desk of each company, the easiest first. */
    companies: {
      /** The evening on the start page. It is the trade company too. */
      start: {
        sample:
          "Ein Abend bei Elektro Weidner, 12 Leute. Beispiel mit Musterdaten.",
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
            done: "Bestellentwurf liegt bereit. Morgen nur noch absenden.",
          },
          leave: {
            text: "Lena möchte Urlaub.",
            done: "Lena weiß Bescheid.",
          },
        },
      },
      trade: {
        sample:
          "Ein Abend bei Elektro Weidner, 12 Leute. Beispiel mit Musterdaten.",
        notes: {
          signOff: {
            text: "Hotel Krone hat das Flurlicht abgenommen.",
            done: "Die Abnahme ist abgehakt.",
          },
          extra: {
            text: "Frau Berger will noch eine zweite Wallbox.",
            done: "Der Nachtrag ist raus.",
          },
          hours: {
            text: "15 Stunden stehen auf keiner Rechnung.",
            done: "Der Rechnungsentwurf liegt bereit.",
          },
          quoteToInvoice: {
            text: "Lindners Ladesäulen laufen. Die Rechnung fehlt noch.",
            done: "Die Rechnung ist raus.",
          },
        },
      },
      townHall: {
        sample:
          "Ein Abend in der Gemeinde Musterdorf, 12 Leute. Beispiel mit Musterdaten.",
        notes: {
          quoteToInvoice: {
            text: "Der Musikverein hat gefeiert. Die Rechnung fehlt noch.",
            done: "Die Rechnung ist raus.",
          },
          payment: {
            text: "Pension Huber hat überwiesen. Nur wofür?",
            done: "Bank und Rechnung stimmen überein.",
          },
          cable: {
            text: "Das Streusalz reicht nicht mehr.",
            done: "Bestellentwurf liegt bereit. Morgen nur noch absenden.",
          },
          key: {
            text: "Der Musikverein hat noch den Hallenschlüssel.",
            done: "Der Schlüssel hängt wieder am Brett.",
          },
        },
      },
      office: {
        sample:
          "Ein Abend im Planungsbüro Falkenberg, 12 Leute. Beispiel mit Musterdaten.",
        notes: {
          reminder: {
            text: "Praxis Dr. Vogel hat nicht bezahlt.",
            done: "Die Erinnerung ist raus.",
          },
          quoteToInvoice: {
            text: "Die Vermessung ist fertig. Die Rechnung fehlt noch.",
            done: "Die Rechnung ist raus.",
          },
          cable: {
            text: "Das Kopierpapier geht aus.",
            done: "Bestellentwurf liegt bereit. Morgen nur noch absenden.",
          },
          cancel: {
            text: "Kündigt niemand, läuft der Telefonvertrag ein Jahr weiter.",
            done: "Kündigung vermerkt. Der Brief muss noch raus.",
          },
        },
      },
      security: {
        sample:
          "Ein Abend bei Wolf IT-Sicherheit, 12 Leute. Beispiel mit Musterdaten.",
        notes: {
          quoteToInvoice: {
            text: "Der Test bei Autohaus Lindner ist fertig. Die Rechnung fehlt.",
            done: "Die Rechnung ist raus.",
          },
          payment: {
            text: "Pension Huber hat bezahlt. Nur welche Rechnung?",
            done: "Bank und Rechnung stimmen überein.",
          },
          cable: {
            text: "Das Netzwerkkabel wird knapp.",
            done: "Bestellentwurf liegt bereit. Morgen nur noch absenden.",
          },
          finding: {
            text: "Die alten Admin-Konten sind noch nicht gesperrt.",
            done: "Die Erinnerung an Emre Kaya ist raus.",
          },
        },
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
      "Überfällig ist eine: {{invoice}}, {{customer}}, {{amount}}. Die anderen haben noch Zeit.",
  },
  yours: {
    get: "Die KI baut",
  },
  talk: {
    message:
      "{{customer}} hat noch nicht bezahlt. Schick eine freundliche Erinnerung.",
    confirmed:
      "Die Erinnerung an {{customer}} ist raus, mit der Rechnung im Anhang.",
    again: "Noch einmal",
    reminder:
      "Guten Tag,\n\nunsere Rechnung {{invoice}} über {{amount}} war am {{due}} fällig. Sicher ist sie nur untergegangen. Bitte überweisen Sie den Betrag bis zum {{until}}.\n\nFreundliche Grüße\n{{company}}",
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
      deposit: "Pfand",
      sample: { key: "Turnhalle", holder: "Sportverein" },
    },
    siteReport: {
      list: "Berichte dieser Woche",
      worked: "{{hours}} Stunden",
      missing: "fehlt noch: {{what}}",
      entries: {
        first: {
          site: "Pension Huber",
          material: "6 Steckdosen",
          open: "zwei Rahmen",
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
    calls: {
      list: "Offene Rückrufe",
      returns: "{{name}} ruft zurück",
      until: "bis {{date}}",
      entries: {
        first: { about: "Frage zur Rechnung" },
        second: { about: "Will einen Termin verschieben" },
      },
      title: "Anruf notieren",
      caller: "Wer dran war",
      about: "Worum es ging",
      who: "Wer zurückruft",
      due: "Zurückrufen bis",
      sample: { about: "Möchte ein Angebot" },
    },
    snags: {
      list: "Offen bis zur Abnahme",
      until: "bis {{date}}",
      entries: {
        first: { room: "Küche", what: "Blende am Schalter" },
        second: { room: "Keller", what: "Beschriftung im Verteiler" },
      },
      title: "Mangel notieren",
      room: "Raum",
      what: "Was fehlt",
      who: "Wer es macht",
      due: "Fertig bis",
      sample: { room: "Flur oben", what: "Rauchmelder" },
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
    text: "Was wo läuft, was das Haus verlässt und wie Sie wieder von uns wegkommen.",
    source: "Den Quellcode auf GitHub lesen",
    drawing: {
      server: "Ihr Server",
      stays: {
        database: "Die Datenbank mit allen Buchungen und Kunden",
        files: "Alle Dateien und Belege",
        access: "Zugänge, Rechte und Freigaben",
      },
      asks: "Nur wenn Sie die KI nutzen",
      provider: "Anbieter der KI",
      gets: "Er bekommt für eine Antwort:",
      leaves: {
        question: "Ihre Frage",
        read: "Was die KI dafür in Ihren Apps liest",
      },
    },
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
    title: "{{country}}: was geht, und was noch nicht.",
    general: "Steuer, E-Rechnung\nund Umzug.",
    states: { full: "Geht", partly: "Zum Teil" },
    /** Under the title: which country the answers are for. */
    country: {
      own: "So ist der Stand für: {{country}}.",
      general:
        "Steuerregeln nur für Ihr Land haben wir noch nicht. Das geht heute schon.",
      other:
        "{{country}}: Eigene Steuerregeln haben wir dafür noch nicht. Unten steht der Stand für: {{shown}}.",
      open: "Wählen Sie oben Ihr Land, dann sehen Sie, was dort geht.",
      list: "Eigene Regeln gibt es für: {{countries}}.",
    },
    items: {
      eInvoice: {
        DE: {
          title: "E-Rechnung",
          text: "Sie schreiben und lesen ZUGFeRD und XRechnung. Nur den Versand über Peppol gibt es noch nicht.",
        },
        AT: {
          title: "E-Rechnung",
          text: "Sie schreiben und lesen ZUGFeRD und Peppol-Dateien. Verschicken müssen Sie die Dateien noch selbst.",
        },
        SK: {
          title: "eFaktúra",
          text: "Ab dem {{from}} ist sie in der Slowakei Pflicht. {{name}} schreibt und liest die Datei. Zustellen muss sie ein zertifizierter Dienst.",
        },
        XX: {
          title: "E-Rechnung",
          text: "Sie schreiben und lesen Factur-X und Peppol-Dateien. Verlangt Ihr Land eine staatliche Plattform, melden Sie die Rechnung dort selbst.",
        },
        PL: {
          title: "E-Rechnung",
          text: "Sie schreiben und lesen Factur-X und Peppol-Dateien. An KSeF meldet {{name}} noch nichts.",
        },
        IT: {
          title: "E-Rechnung",
          text: "Sie schreiben und lesen Factur-X und Peppol-Dateien. An das SdI meldet {{name}} noch nichts.",
        },
        GLOBAL: {
          title: "E-Rechnung",
          text: "Sie schreiben und lesen Factur-X und Peppol-Dateien. Verschicken müssen Sie die Dateien noch selbst.",
        },
      },
      books: {
        DE_HGB: {
          title: "DATEV",
          text: "Ihr Steuerbüro bekommt Buchungen und Belege im DATEV-Format, nach SKR03 oder SKR04. Was es zum Jahresabschluss bucht, lesen Sie wieder ein.",
        },
        AT_UGB: {
          title: "Buchhaltung",
          text: "Kontenplan, Bilanz und GuV folgen dem UGB. Ihre Steuerberatung bekommt die Buchungen als CSV-Datei, nicht im BMD-Format.",
        },
        SK_MUJ: {
          title: "Buchhaltung",
          text: "Kontenplan und Jahresabschluss für kleine slowakische Betriebe sind da. Gehen Sie den ersten Abschluss mit Ihrer Buchhaltung durch.",
        },
        IFRS: {
          title: "Buchhaltung",
          text: "Sie beginnen mit einem allgemeinen Kontenplan und passen ihn an. Den amtlichen Ihres Landes gibt es noch nicht.",
        },
        GLOBAL: {
          title: "Buchhaltung",
          text: "Sie beginnen mit einem allgemeinen Kontenplan und passen ihn an. Einen landesüblichen gibt es für: {{countries}}.",
        },
      },
      vat: {
        DE_USTVA: {
          title: "ELSTER",
          text: "{{name}} rechnet die Voranmeldung aus und gibt Ihnen die Datei für Mein ELSTER. Abschicken müssen Sie sie dort selbst.",
        },
        AT_UVA: {
          title: "UVA",
          text: "{{name}} rechnet jede Kennzahl für das Formular U30 aus. In FinanzOnline tragen Sie sie selbst ein.",
        },
        SK_DPH: {
          title: "Mehrwertsteuer (DPH)",
          text: "{{name}} rechnet die Steuererklärung Zeile für Zeile aus. Die Kontrollmeldung kommt als Datei. Einreichen müssen Sie beides selbst.",
        },
        GENERIC: {
          title: "Umsatzsteuer",
          text: "Sie tragen Ihre Steuersätze ein, {{name}} rechnet die Steuer zusammen. Ins Formular übertragen Sie die Zahlen selbst.",
        },
      },
      audit: {
        GDPDU: {
          title: "GoBD",
          text: "Eine ausgestellte Rechnung ändert niemand mehr. Für die Betriebsprüfung exportieren Sie ein ganzes Jahr. Ein Prüfzertifikat haben wir nicht.",
        },
        NONE: {
          title: "Betriebsprüfung",
          text: "Eine ausgestellte Rechnung ändert niemand mehr. Für eine Prüfung geben Sie die Buchungen als CSV weiter, nicht im Format Ihres Finanzamts.",
        },
      },
      people: {
        RATES: {
          title: "Löhne und Reisen",
          text: "Die Löhne rechnet Ihr Lohnbüro aus, Sie lesen sie ein. Tagegeld und Kilometergeld Ihres Landes kennt {{name}}.",
        },
        NO_RATES: {
          title: "Löhne und Reisen",
          text: "Die Löhne rechnet Ihr Lohnbüro aus, Sie lesen sie ein. Auf Reisen zählt, was Sie wirklich bezahlt haben.",
        },
      },
      move: {
        DE: {
          title: "Umzug Ihrer Daten",
          text: "Kunden, Lieferanten und Artikel kommen aus lexoffice, sevdesk oder Excel. Sie sehen jede Zeile, bevor etwas gespeichert wird.",
        },
        AT: {
          title: "Umzug Ihrer Daten",
          text: "Kunden, Lieferanten und Artikel kommen aus sevdesk oder Excel. Sie sehen jede Zeile, bevor etwas gespeichert wird.",
        },
        SK: {
          title: "Umzug Ihrer Daten",
          text: "Kunden und Artikel kommen aus Excel, Eingangsrechnungen aus POHODA. Sie sehen jede Zeile, bevor etwas gespeichert wird.",
        },
        XX: {
          title: "Umzug Ihrer Daten",
          text: "Kunden, Lieferanten und Artikel kommen aus einer Excel- oder CSV-Liste. Sie sehen jede Zeile, bevor etwas gespeichert wird.",
        },
      },
    },
    /** Goes on behind the text about wages and travel. */
    holidays: {
      KNOWN: "Die Feiertage sind auch drin.",
      NONE: "Die Feiertage tragen Sie selbst ein.",
    },
  },
  wish: {
    /** What people ask for. Each part in brackets becomes a field, in this order. */
    examples: {
      siteReport: {
        sentence:
          "Meine Leute sollen abends eintragen, [wo sie waren], [wie lange] und [was sie verbaut haben].",
        question: "Sollen sie auch melden, was noch fehlt?",
      },
      snags: {
        sentence:
          "Vor der Abnahme will ich jeden Mangel auf einer Liste: [welcher Raum], [was fehlt] und [wer es macht].",
        question: "Soll bei jedem auch ein Termin stehen?",
      },
      keys: {
        sentence:
          "Ich will wissen, [welcher Schlüssel] weg ist, [wer ihn hat] und [wann er zurückkommt].",
        question: "Soll ich auch das Pfand festhalten?",
      },
      calls: {
        sentence:
          "Bei jedem Anruf will ich wissen, [wer dran war], [worum es ging] und [wer zurückruft].",
        question: "Soll ich auch eintragen, bis wann?",
      },
      weakness: {
        sentence:
          "Zu jeder Schwachstelle will ich wissen: [welches System], [wie schwer] und [was genau].",
        question: "Soll ich zu jeder auch eine Frist eintragen?",
      },
    },
    title: "Ein Satz.\nEine App mehr.",
    text: "Schreiben Sie auf, was fehlt. Die KI baut die App, und Sie probieren sie aus.",
    asks: "Die KI fragt nach",
    yes: "Ja",
    no: "Nein",
    added: "Das Feld ist dabei.",
    left: "Gut, dann ohne.",
    sample: "Vorbereitetes Beispiel",
    own: "Eigenen Satz schreiben",
    how: "{{hours}} Stunden dafür stecken schon in der Einrichtung. Danach kostet die Stunde {{price}}, und nur, wenn Sie sie bestellen.",
  },
  job: {
    title: "Einmal eintippen genügt.",
    text: "Autohaus Lindner sagt Ja zum Angebot. Daraus wird der Auftrag, aus dem Auftrag die Rechnung. Ist das Geld da, laden Sie die Datei Ihrer Bank hoch, und das Programm weiß, wofür es war.",
    label: "Ein Auftrag vom Angebot bis zum Geld",
    steps: {
      quote: "Angebot",
      order: "Auftrag",
      invoice: "Rechnung",
      bank: "Geld",
    },
    /** Where the sale stands, above each of the four screens. */
    state: {
      accepted: "Angenommen",
      toInvoice: "Geliefert, Rechnung fehlt",
      invoiced: "Geliefert und berechnet",
      noInvoice: "Noch nicht geschrieben",
      sent: "{{number}} ist raus",
      noMoney: "Erst kommt die Rechnung",
      arrived: "Das Geld ist da. Zuordnen?",
      matched: "Bezahlt und zugeordnet",
    },
    open: "Die Rechnung selbst schreiben",
    openBank: "Das Geld selbst zuordnen",
    see: "Die Rechnung ansehen",
    sent: "Die Rechnung ist raus.",
    next: "Auf der Seite ansehen",
  },
  cost: {
    amount: "im Monat.\nFür alle zusammen.",
    text: "Dazu einmalig {{setup}} für die Einrichtung. Die KI zahlen Sie nach Verbrauch: {{people}} Leute brauchen zum Beispiel {{low}} bis {{high}} im Monat, nie mehr als Ihr Budget. Preise netto. Kündigen können Sie jeden Monat, zum Monatsende.",
    ai: "Dazu die KI nach Verbrauch, nie mehr als Ihr Budget. {{people}} Leute brauchen zum Beispiel {{low}} bis {{high}} im Monat.",
    term: "Monatlich kündbar",
    exit: {
      server: {
        title: "Ihr eigener Server",
        text: "Ihr Betrieb hat seinen eigenen Server mit eigener Datenbank. Die Daten gehören Ihnen.",
      },
      word: {
        title: "Sie haben das letzte Wort",
        text: "Sie legen fest, wofür die KI Ihr Ja braucht. Was ein Mitarbeiter nicht sehen darf, zeigt ihm auch die KI nicht.",
      },
      source: {
        title: "Der Quellcode ist offen",
        text: "Gibt es uns einmal nicht mehr, läuft Ihr Programm weiter. Jeder IT-Betrieb kann es übernehmen.",
      },
    },
    includes: {
      install: {
        title: "Ihr eigenes System",
        text: "Fertig eingerichtet, auf unserem Server oder auf Ihrem.",
      },
      access: {
        title: "Zugänge für Ihre Leute",
        text: "Jeder bekommt seinen Zugang und sieht, was er sehen darf.",
      },
      hours: {
        title: "{{hours}} Stunden für Ihre Wünsche",
        text: "Etwa für den Umzug Ihrer Daten oder die erste eigene App. Danach kostet die Stunde {{price}} netto, und nur, wenn Sie sie bestellen.",
      },
    },
    all: "Alle Preise",
  },
  prices: {
    metaTitle: "Preise von {{name}}",
    text: "Drei Leute oder dreißig, eine App oder alle {{count}}: Der Preis bleibt gleich.",
    start: "{{price}} zum Start.\nDafür bekommen Sie:",
    terms: "Netto, auf unserem Server. Kündbar jeden Monat, zum Monatsende.",
    perMonthNet: "im Monat, netto",
    cloud: {
      name: "Auf unserem Server",
      text: "Ein eigener Server nur für Ihren Betrieb. Wir richten ihn persönlich ein. Betrieb, Updates und Wartung sind im Preis enthalten.",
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
      usage: {
        title: "Was kostet die KI?",
        text: "Ein Beispiel: {{people}} Leute stellen ihr an {{days}} Arbeitstagen je {{questions}} Fragen. Das kostet mit {{small}} rund {{low}} im Monat, mit {{large}} rund {{high}}, netto. Mehr als das Budget, das Sie festlegen, wird es nie.",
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
    /** What the page was about decides what it asks at the end. */
    about: {
      desk: {
        title: "Was liegt bei Ihnen noch?",
        text: "Ein Satz genügt. Wir antworten spätestens am nächsten Werktag.",
      },
      prices: {
        title: "Was brauchen Sie?",
        text: "Ein Satz genügt. Wir antworten spätestens am nächsten Werktag.",
      },
      technology: {
        title: "Ist noch etwas offen?",
        text: "Fragen Sie uns, oder geben Sie die Seite erst Ihrer IT. Wir antworten spätestens am nächsten Werktag.",
      },
    },
    direct: "Lieber direkt per E-Mail:",
    reads: "Ihre Anfrage lesen der Inhaber und unsere KI-Assistentin Thea.",
    plain: "Ich interessiere mich für {{name}}. Bitte melden Sie sich.",
    fields: {
      message: "Ihr Satz (freiwillig)",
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
      text: "Wir antworten spätestens am nächsten Werktag, per E-Mail.",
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
