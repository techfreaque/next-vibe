import type { translations as enTranslations } from "../en";

/** Four fields: why they come, and one day there. */
export const translations: typeof enTranslations = {
  apps: "Diese Apps passen dazu",
  open: "Selbst ausprobieren",
  know: "Gut zu wissen",
  duties: "Steuerberatung und Umzug",
  enquiry: "Wir möchten {{name}} kennenlernen. Unser Bereich: {{field}}.",
  /** Takes the place of a fact below where a country has its own rules. */
  country: {
    DE: {
      trade: {
        first: {
          title: "Sie arbeiten für andere Baufirmen?",
          text: "Schuldet Ihr Auftraggeber die Umsatzsteuer (§ 13b), wählen Sie das in der Rechnung aus. Den Pflichthinweis setzt das Programm dazu. Abschläge zieht die Schlussrechnung wieder ab.",
        },
        second: {
          title: "Die E-Rechnung wird jetzt Pflicht",
          text: "Seit 1. Januar 2027 müssen Betriebe mit mehr als 800.000 € Vorjahresumsatz ihren Geschäftskunden E-Rechnungen schicken, alle anderen ab 2028. {{name}} schreibt ZUGFeRD und XRechnung.",
        },
        missing: {
          title: "Das geht noch nicht",
          text: "Kataloge im Format DATANORM 4 und 5 liest das Programm ein, GAEB-Dateien noch nicht. Auch ein Aufmaß gibt es noch nicht. Brauchen Sie eins davon, schreiben Sie es in die Anfrage.",
        },
      },
      townHall: {
        first: {
          title: "XRechnungen Ihrer Lieferanten",
          text: "Sie lesen sie als Datei ein oder direkt aus dem Anhang einer E-Mail. Der Rechnungsbetrag steht dann schon da.",
        },
      },
      office: {
        missing: {
          title: "Das geht noch nicht",
          text: "Gebühren nach RVG oder HOAI rechnet das Programm nicht aus, und das Anwaltspostfach beA ist nicht angebunden.",
        },
      },
    },
    AT: {
      trade: {
        second: {
          title: "Rechnungen, die ein Programm lesen kann",
          text: "Im PDF jeder Rechnung stecken ihre Daten. Das Programm Ihres Kunden liest sie, ohne dass jemand tippt. Pflicht ist die E-Rechnung in Österreich nur, wenn Sie für den Bund arbeiten.",
        },
      },
    },
    SK: {
      trade: {
        second: {
          title: "Die E-Rechnung ist jetzt Pflicht",
          text: "Ab dem {{from}} müssen sich Mehrwertsteuerzahler in der Slowakei E-Rechnungen schicken. {{name}} schreibt die Datei. Zustellen muss sie noch ein zertifizierter Dienst.",
        },
      },
    },
  },
  items: {
    trade: {
      name: "Handwerk",
      /** Leads from the example on the start page to this page. */
      more: "Mehr fürs Handwerk",
      pageTitle: "{{name}} fürs Handwerk",
      hook: "Der Zettel lag im Transporter.",
      text: "Angebot, Auftrag, Stunden, Material, Rechnung: ein Vorgang, vom Büro bis auf die Baustelle.",
      things: {
        first: {
          title: "Erst das Angebot",
          text: "Autohaus Lindner bekommt es per E-Mail und sagt dort zu. Aus dem Angebot wird der Auftrag, ohne Abtippen.",
        },
        second: {
          title: "Dann die Stunden",
          text: "Mehmet und Tim tragen sie bei Autohaus Lindner am Handy ein. Nicht berechnete Stunden bleiben sichtbar, bis sie auf einer Rechnung stehen.",
        },
        third: {
          title: "Am Ende die Rechnung",
          text: "Die Rechnung an Autohaus Lindner entsteht aus dem Auftrag oder aus den Stunden. Kommt das Geld, ordnen Sie es hier zu.",
        },
      },
      know: {
        first: {
          title: "Sie arbeiten für andere Baufirmen?",
          text: "Schuldet Ihr Auftraggeber die Umsatzsteuer, wählen Sie das in der Rechnung aus. Den Pflichthinweis setzt das Programm dazu. Abschläge zieht die Schlussrechnung wieder ab.",
        },
        second: {
          title: "Rechnungen, die ein Programm lesen kann",
          text: "Im PDF jeder Rechnung stecken ihre Daten. Das Programm Ihres Kunden liest sie, ohne dass jemand tippt. Ob Sie E-Rechnungen schicken müssen, hängt von Ihrem Land ab.",
        },
        missing: {
          title: "Das geht noch nicht",
          text: "Ausschreibungsdateien liest das Programm noch nicht ein. Auch ein Aufmaß gibt es noch nicht. Brauchen Sie eins davon, schreiben Sie es in die Anfrage.",
        },
      },
    },
    townHall: {
      name: "Rathaus",
      /** Leads from the example on the start page to this page. */
      more: "Mehr fürs Rathaus",
      pageTitle: "{{name}} fürs Rathaus",
      hook: "Wer hat eigentlich den Schlüssel?",
      text: "Beschlüsse, Verträge, Schlüssel: Im Rathaus weiß das immer genau einer. Und der hat gerade Urlaub.",
      things: {
        first: {
          title: "Der Rat beschließt eine neue Lampe",
          text: "Am Spielplatz ist es dunkel. Aus dem Beschluss wird eine Aufgabe mit Namen und Termin, und zur nächsten Sitzung wissen Sie, ob die Lampe hängt.",
        },
        second: {
          title: "Sabine Koller will in den Urlaub",
          text: "Antrag stellen, freigeben, fertig. Die Lampe ist vorher fällig. Wer sonst noch fehlt, steht in derselben Liste.",
        },
        third: {
          title: "Die Lampe hängt, die Rechnung ist da",
          text: "Licht & Leitung bekommt sein Geld, sobald die Rechnung freigegeben ist. Bis dahin steht sie hier, mit Betrag und Termin.",
        },
      },
      know: {
        first: {
          title: "E-Rechnungen Ihrer Lieferanten",
          text: "Sie lesen sie als Datei ein oder direkt aus dem Anhang einer E-Mail. Der Rechnungsbetrag steht dann schon da.",
        },
        second: {
          title: "Wo die Daten liegen",
          text: "Auf einem eigenen System bei uns in Deutschland oder auf Ihrem Server im Haus. Bevor wir Daten bekommen, schließen wir einen Vertrag zur Auftragsverarbeitung.",
        },
        missing: {
          title: "Das geht noch nicht",
          text: "Eine Verbindung zu Ihrem Haushalts- und Kassenverfahren gibt es nicht, ein Modul für Vergaben auch nicht.",
        },
      },
    },
    office: {
      name: "Büro",
      /** Leads from the example on the start page to this page. */
      more: "Mehr fürs Büro",
      pageTitle: "{{name}} fürs Büro",
      hook: "Steht im Vertrag. Nur in welchem?",
      text: "Für Planungsbüros, Agenturen, Kanzleien und alle, bei denen die Regale nicht mehr reichen.",
      things: {
        first: {
          title: "Steht im Vertrag. Und der steht hier.",
          text: "Telefon, Kopierer, Datenbank: eine Liste mit Partner, Kosten und Frist. Kein Ordner, kein Kollege, den Sie erst fragen müssen.",
        },
        second: {
          title: "Bis wann kommen wir da raus?",
          text: "Sie fragen, wann Sie das Telefon kündigen können. Die KI sieht in der Liste nach und zeigt, woher die Antwort kommt.",
        },
        third: {
          title: "Die Frist meldet sich von selbst",
          text: "Bevor sich der Telefonvertrag verlängert, bekommen Sie eine Nachricht. Auch wenn gerade keiner daran denkt.",
        },
      },
      know: {
        first: {
          title: "Was die KI zu sehen bekommt",
          text: "Der Anbieter des Modells bekommt Ihre Frage und was die KI dafür liest. Welche Modelle erlaubt sind, legen Sie fest. Alles andere läuft auch ohne KI.",
        },
        second: {
          title: "Abrechnen nach Stunden",
          text: "Den Stundensatz legen Sie je Projekt fest, für einzelne Stunden auch anders. Aus den offenen Stunden wird der Rechnungsentwurf.",
        },
        missing: {
          title: "Das geht noch nicht",
          text: "Gesetzliche Gebühren für Anwälte oder Architekten rechnet das Programm nicht aus, und ein Gerichtspostfach ist nicht angebunden.",
        },
      },
    },
    security: {
      name: "IT-Sicherheit",
      /** Leads from the example on the start page to this page. */
      more: "Mehr für die IT-Sicherheit",
      pageTitle: "{{name}} für die IT-Sicherheit",
      hook: "Der Prüfbericht liegt in der Schublade.",
      text: "Hier wird aus jedem Befund eine Aufgabe, mit Frist und Namen. So bleibt keiner bis zur nächsten Prüfung liegen.",
      things: {
        first: {
          title: "Ein Befund bekommt einen Namen",
          text: "Im Prüfbericht stehen alte Administratorkonten. Emre Kaya soll sie sperren. Der Termin steht dabei, und jeder sieht, wie weit es ist.",
        },
        second: {
          title: "Um sieben sieht die KI nach",
          text: "Jeden Morgen geht sie durch, was offen ist. Sind die Konten noch nicht gesperrt, stehen sie mit auf der Liste.",
        },
        third: {
          title: "Dann erinnert sie Emre Kaya",
          text: "Die E-Mail ist geschrieben und wartet auf Ihr Ja. Wofür die KI erst fragen muss, legen Sie fest. Probieren Sie es aus.",
        },
      },
      know: {
        first: {
          title: "Auf Wunsch in Ihrem Haus",
          text: "Das System läuft auf Ihrem eigenen Server oder auf einem, den wir nur für Sie betreiben. Der Quellcode liegt offen. Ihr Team kann ihn lesen, bevor es ihn einsetzt.",
        },
        second: {
          title: "Jemand verlässt das Team",
          text: "Sie entfernen den Zugang, und damit endet auch der Zugriff auf alle Daten.",
        },
        missing: {
          title: "Das geht noch nicht",
          text: "Ergebnisse aus Prüfprogrammen liest das System nicht von selbst ein. Schreiben Sie uns, aus welchem, dann bauen wir den Import.",
        },
      },
    },
  },
  own: {
    trade: {
      title: "Ein Tag auf der Baustelle.",
      text: "Wer wohin fährt, steht am Freitag fest. Wie lange es gedauert hat, steht am Abend da.",
      office: "Im Büro",
      plan: {
        when: "Am Freitag",
        title: "Die Woche steht.",
        text: "Ist jemand doppelt verplant oder im Urlaub, steht das in Rot da. Dann hat noch keiner umsonst gewartet.",
      },
      start: {
        title: "{{name}} weiß, wohin.",
        text: "Auf dem Handy steht seine Woche. Heute: {{customer}}, bis {{until}}.",
      },
      end: {
        title: "Feierabend eintragen.",
        text: "Anfang, Ende, Pause. Dass das {{hours}} Stunden sind, rechnet das Programm aus.",
      },
      pause: {
        title: "Pause vergessen?",
        text: "Nach mehr als {{hours}} Stunden Arbeit sind {{minutes}} Minuten Pause vorgeschrieben. Fehlt sie, sagt es das Programm.",
      },
      open: {
        title: "Keine Stunde geht verloren.",
        text: "Was noch auf keiner Rechnung steht, bleibt in der Liste.",
      },
    },
    office: {
      title: "Jeder Vertrag hat\neinen letzten Tag.",
      text: "Wer ihn verpasst, zahlt weiter. Das Programm rechnet ihn aus und meldet sich vorher.",
      by: "Kündigen bis {{date}}",
    },
    security: {
      title: "Wer hat was getan,\nund wann?",
      text: "Bei der nächsten Prüfung fragt das jemand. Am Befund steht jeder Schritt mit Name, Tag und Uhrzeit. Auch jeder, den die KI gemacht hat.",
      progress:
        "Drei von fünf Konten sind gesperrt. Zwei braucht die Buchhaltung noch, bis Ende der Woche.",
      check:
        "Zwei Konten sind noch offen. Die Erinnerung ist geschrieben und wartet auf ein Ja.",
    },
    townHall: {
      title: "Vom Beschluss\nbis zur Lampe.",
      text: "Am Spielplatz ist es dunkel. Der Rat stimmt ab. Und dann?",
      order: {
        title: "Die Lampe ist bestellt",
        text: "Preis, Menge und Liefertag stehen in der Bestellung. Wer fragt, wann sie kommt, sieht nach.",
      },
      after: "Und in der nächsten Sitzung sagen Sie nur: Sie brennt.",
    },
  },
};
