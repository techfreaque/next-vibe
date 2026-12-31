import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "{{name}}: Sie sagen, was Sie brauchen. Die KI baut das Werkzeug.",
    description:
      "KI-Plattform für Rathäuser, Handwerksbetriebe, Kanzleien und Sicherheitsteams. Eigene Werkzeuge in eigenen Worten bauen, auf Ihrem Server oder auf unserem. Kein Preis pro Benutzer.",
    category: "Software für Unternehmen und Behörden",
  },
  nav: {
    label: "Hauptmenü",
    places: "So funktioniert es",
    control: "Für die IT",
    prices: "Preise",
    contact: "Anfragen",
    home: "Zur Startseite",
    toContent: "Zum Inhalt springen",
    signIn: "Anmelden",
  },
  hero: {
    title: "Sagen Sie, was Sie brauchen.\nDaraus wird Ihre Software.",
    text: "{{name}} ist die KI-Plattform für Rathäuser, Handwerksbetriebe, Kanzleien und Sicherheitsteams. Sie beschreiben einen Ablauf in eigenen Worten, die KI baut das Werkzeug dafür.",
    cta: "Ihr erstes Werkzeug besprechen",
    note: "Kein Preis pro Benutzer. Der Quellcode ist offen.",
  },
  ask: {
    caption: "Die KI bereitet vor. Sie geben frei.",
    sample: "Beispiel mit Musterdaten",
    message: "„{{task}}“ ist fertig. Setz den Auftrag auf erledigt.",
    confirmed: "Erledigt. Der Auftrag „{{task}}“ ist geschlossen.",
    denied: "Gut, ich ändere nichts. Der Auftrag bleibt offen.",
  },
  places: {
    title: "Im Browser, im Chat oder ganz von allein",
    text: "Aufgaben, Angebote, Verträge und Rechnungen bringt {{name}} schon mit. Was fehlt, beschreiben Sie. Jedes Werkzeug können Sie auf vier Wegen nutzen, hier am Beispiel der Aufgabenliste.",
    tabs: {
      browser: "Im Browser",
      chat: "Im Chat",
      schedule: "Nach Zeitplan",
      interface: "Für andere Programme",
    },
    notes: {
      browser: "Alle sehen denselben Stand: wer was macht und bis wann.",
      chat: "Sie fragen, die KI bedient das Werkzeug und zeigt das Ergebnis.",
      schedule: "Jeden Morgen um 7 Uhr, auch wenn niemand daran denkt.",
      interface:
        "Ihre anderen Programme rufen das Werkzeug direkt auf, mit eigener Anmeldung.",
    },
  },
  sample: {
    question: "Welche Aufträge sind noch offen?",
    answer:
      "Drei Aufträge sind offen. Am dringendsten ist „{{task}}“: Petra Lang kümmert sich darum, fällig am Mittwoch.",
    scheduleQuestion: "Was läuft bei uns automatisch?",
    scheduleAnswer:
      "Ein Werkzeug: „Offene Aufträge am Morgen“, jeden Tag um 7 Uhr. Heute lief es ohne Fehler.",
    schedule: "Offene Aufträge am Morgen",
  },
  cases: {
    pick: "Wählen Sie Ihren Bereich",
    say: "Sie sagen:",
    get: "Die KI baut:",
    toSecurity: "Zum Security Pack",
    groups: {
      office: {
        name: "Rathaus",
        hook: "Wer hat welchen Schlüssel?",
        sentence:
          "„Ich will wissen, wer welchen Schlüssel hat, wann er zurückkommt und wie viel Pfand wir dafür haben.“",
        tasks: {
          first: {
            title: "Heizung im Kindergarten entlüften",
            project: "Gebäude",
          },
          second: {
            title: "Schlagloch in der Bahnhofstraße füllen",
            project: "Straßen",
          },
          third: {
            title: "Lampe am Spielplatz tauschen",
            project: "Grünflächen",
          },
        },
        first: {
          title: "Aus dem Protokoll wird eine Aufgabenliste.",
          text: "Jeder Beschluss bekommt eine Frist und einen Namen. Vor der nächsten Sitzung sehen Sie, was noch offen ist.",
        },
        second: {
          title: "Am Montag ist das Postfach schon sortiert.",
          text: "Dringendes steht oben, zu jeder Anfrage liegt ein Entwurf bereit. Abgeschickt wird er von Ihnen.",
        },
      },
      trade: {
        name: "Handwerk",
        hook: "Der Tagesbericht von der Baustelle",
        sentence:
          "„Meine Leute sollen abends eintragen, wo sie waren, wie lange, was sie verbaut haben und was noch fehlt.“",
        tasks: {
          first: {
            title: "Wallbox bei Familie Berger anschließen",
            project: "Elektro",
          },
          second: {
            title: "Heizkörper in der Pension Huber tauschen",
            project: "Heizung",
          },
          third: {
            title: "Kabel für Autohaus Lindner bestellen",
            project: "Einkauf",
          },
        },
        first: {
          title: "Das Angebot entsteht noch auf der Baustelle.",
          text: "Foto und Sprachnachricht genügen für den Entwurf. Sie prüfen die Preise und schicken ihn ab.",
        },
        second: {
          title: "Die Stunden stehen gleich beim Auftrag.",
          text: "„Zwei Stunden Montage bei Familie Berger.“ Mehr müssen Ihre Leute nicht schreiben.",
        },
      },
      firm: {
        name: "Kanzlei",
        hook: "Neue Mandate, sauber erfasst",
        sentence:
          "„Bei jedem neuen Mandat brauche ich Mandant, Gegenseite, Rechtsgebiet und den Tag, an dem der Anspruch verjährt.“",
        tasks: {
          first: {
            title: "Klage für Autohaus Lindner einreichen",
            project: "Kaufrecht",
          },
          second: {
            title: "Akte im Fall Huber anfordern",
            project: "Baurecht",
          },
          third: {
            title: "Rechnung an Monika Berger schicken",
            project: "Abrechnung",
          },
        },
        first: {
          title: "Keine Kündigungsfrist geht unter.",
          text: "Bei jedem Vertrag steht, bis wann Sie kündigen müssen, wann er endet und was er im Monat kostet.",
        },
        second: {
          title: "Fragen an die eigenen Akten.",
          text: "Die KI sucht in Ihren Dokumenten und nennt die Stelle, an der es steht.",
        },
      },
      security: {
        name: "Sicherheitsteam",
        hook: "Jede Schwachstelle mit Frist",
        sentence:
          "„Zu jeder Schwachstelle: welches System, wie schwer, was genau, und bis wann sie behoben sein muss.“",
        tasks: {
          first: {
            title: "Offenen Port am Mailserver schließen",
            project: "Prüfbericht Januar",
          },
          second: {
            title: "Alte Administratorkonten sperren",
            project: "Prüfbericht Januar",
          },
          third: {
            title: "Rücksicherung der Datenbank testen",
            project: "Notfallplan",
          },
        },
        first: {
          title: "Keine Schwachstelle bleibt liegen.",
          text: "Sie sehen, was offen ist, wer daran arbeitet und was schon behoben wurde. Der Verlauf bleibt nachlesbar.",
        },
        second: {
          title: "Antworten, wo andere Modelle sich weigern.",
          text: "Für den Test Ihrer eigenen Systeme gibt es das Security Pack mit unzensierten Modellen.",
        },
      },
    },
  },
  tools: {
    tag: "Beispiel",
    save: "Speichern",
    note: "Probieren Sie es aus. Nach dem Neuladen ist Ihr Eintrag wieder weg.",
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
      until: "behoben bis {{date}}",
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
      due: "Behoben bis",
      levels: { high: "Hoch", medium: "Mittel", low: "Niedrig" },
      sample: { system: "Mailserver", what: "Port 8080 steht offen" },
    },
  },
  check: {
    title: "Die KI baut.\nDie Regeln machen Sie.",
    text: "Wenn eine KI Software schreibt, entsteht schnell Wildwuchs, den später niemand warten kann. {{name}} verhindert das.",
    steps: {
      build: {
        title: "Ein Aufbau für alle",
        text: "Jedes Werkzeug ist gleich aufgebaut. Wer eines kennt, findet sich in jedem zurecht.",
      },
      test: {
        title: "Automatisch geprüft",
        text: "Hält sich die KI nicht an die Regeln, bekommt sie den Fehler zurück und bessert nach.",
      },
      run: {
        title: "Erst dann in Betrieb",
        text: "Was die Prüfung nicht besteht, geht nicht an Ihre Leute.",
      },
    },
  },
  control: {
    title: "Die IT behält das letzte Wort",
    items: {
      rights: {
        title: "Rechte",
        text: "Für jedes Werkzeug ist festgelegt, wer es benutzen darf. Die KI hat nie mehr Rechte als der Mensch, für den sie arbeitet.",
      },
      budgets: {
        title: "Budgets",
        text: "Sie legen fest, wie viel pro Tag, Woche oder Monat verbraucht werden darf, für alle gemeinsam oder je Person.",
      },
      ask: {
        title: "Freigaben",
        text: "Sie legen fest, bei welchen Werkzeugen die KI vorher fragen muss, etwa bevor sie Daten ändert.",
      },
      models: {
        title: "Modelle",
        text: "Sie bestimmen, welche Modelle erlaubt sind, auf Wunsch nur solche mit Verarbeitung in der EU. Fragen an die KI gehen an den Anbieter des Modells.",
      },
      server: {
        title: "Server und Daten",
        text: "Unser Server steht in Deutschland. Oder Sie nehmen Ihren eigenen, mit Docker und PostgreSQL. Den Vertrag zur Auftragsverarbeitung erhalten Sie von uns.",
      },
      exit: {
        title: "Ausstieg",
        text: "Der Quellcode ist offen. Sie können alles auch ohne uns weiterbetreiben.",
      },
    },
  },
  security: {
    title: "Security Pack: nur für Sicherheitsteams",
    text: "Wer eigene Systeme prüft, braucht Antworten und keine Belehrung. Mit dem Security Pack kommen unzensierte Modelle dazu. Es ist ab Werk ausgeschaltet, und nur Ihre Administration kann es einschalten.",
    cta: "Security Pack anfragen",
  },
  prices: {
    title: "Was es kostet",
    net: "Es kommt keine Umsatzsteuer dazu (§ 19 UStG).",
    monthly: "{{price}} im Monat",
    once: "einmalig {{price}}",
    firstYear: "Erstes Jahr, ohne KI-Nutzung",
    setup: "Einrichtung, inklusive {{hours}} Stunden für Ihre Anpassungen",
    cloud: {
      name: "{{name}} Cloud",
      text: "Ihre eigene Installation auf unserem Server, unter ihrname.{{domain}}. Wir richten sie persönlich ein und melden uns, sobald sie bereit ist.",
      monthly: "Betrieb und Wartung",
      cta: "{{name}} Cloud bestellen",
    },
    server: {
      name: "{{name}} auf Ihrem Server",
      text: "Die Plattform und Ihre Daten liegen in Ihrem Haus. Wir richten sie ein und übernehmen die Wartung.",
      monthly: "Wartung durch uns",
      cta: "Angebot anfragen",
    },
    self: {
      name: "Alles in Eigenregie",
      text: "Mit next-vibe, dem offenen Kern von {{name}}.",
      label: "Sie richten ein und betreiben alles selbst",
      price: "kostenlos",
      cta: "Quellcode ansehen",
    },
    usage:
      "Die KI-Nutzung kommt dazu: nach Verbrauch, innerhalb Ihrer Budgets.",
    pay: "Sie zahlen per Überweisung auf Rechnung, mit Karte oder in Kryptowährung.",
    hour: "Ein einfaches Werkzeug ist oft in einer halben Stunde gebaut. Weitere Stunden kosten {{price}}, nur wenn Sie sie beauftragen.",
  },
  contact: {
    title: "Welcher Ablauf kostet Ihre Leute am meisten Zeit?",
    text: "Beschreiben Sie ihn in ein paar Sätzen. So geht es danach weiter:",
    steps: {
      first: "Ihre Beschreibung liest ein Mensch.",
      second: "Sie bekommen per E-Mail unsere Fragen oder gleich ein Angebot.",
      third:
        "Nach Ihrem Ja richten wir alles ein und bauen Ihr erstes Werkzeug.",
    },
    direct: "Lieber direkt per E-Mail:",
    hint: "Hilfreich für ein Angebot: wie viele Personen damit arbeiten und ob der Server bei Ihnen oder bei uns stehen soll.",
    fields: {
      message: "Was machen Ihre Leute heute noch von Hand?",
      name: "Ihr Name",
      email: "Ihre E-Mail-Adresse",
    },
    problems: {
      message: "Bitte beschreiben Sie den Ablauf in mindestens einem Satz.",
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
