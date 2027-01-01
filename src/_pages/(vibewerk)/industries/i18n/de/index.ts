import type { translations as enTranslations } from "../en";

/** Four fields: why they come, one day, one app the AI built for them. */
export const translations: typeof enTranslations = {
  title: "Wo hakt es bei Ihnen?",
  metaTitle: "{{name}} für Ihre Branche",
  metaDescription:
    "Handwerk, Rathaus, Büro und IT-Sicherheit: welche Apps den Tag leichter machen, und was die KI noch dazubaut.",
  pageTitle: "{{name}} für {{field}}",
  apps: "Diese Apps passen dazu",
  know: "Gut zu wissen",
  notYet: "Geht noch nicht:",
  built: "Ein Satz, eine Rückfrage, Ihre App",
  duties: "Steuerbüro und Umzug",
  enquiry: "Wir möchten {{name}} kennenlernen. Unser Bereich: {{field}}.",
  items: {
    trade: {
      name: "Handwerk",
      hook: "Der Zettel lag im Transporter.",
      help: "Ihre Leute tragen ihre Stunden auf dem Handy ein. Im Büro tippt niemand mehr Zettel ab.",
      text: "Angebot, Auftrag, Stunden, Material, Rechnung: ein Vorgang, vom Büro bis auf die Baustelle.",
      things: {
        first: {
          title: "Erst das Angebot",
          text: "Autohaus Lindner bekommt es per E-Mail und sagt dort zu. Aus dem Angebot wird der Auftrag, ohne Abtippen.",
        },
        second: {
          title: "Dann die Stunden",
          text: "Mehmet und Tim tragen sie bei Autohaus Lindner am Handy ein. Was noch nicht berechnet ist, bleibt stehen.",
        },
        third: {
          title: "Am Ende die Rechnung",
          text: "Die für Autohaus Lindner entsteht aus dem Auftrag oder aus den Stunden. Kommt das Geld, ordnen Sie es hier zu.",
        },
      },
      know: {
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
          text: "GAEB-Dateien und die Kataloge vom Großhandel (DATANORM) liest das Programm nicht ein. Ein Aufmaß und eine Plantafel für die Woche gibt es auch nicht. Brauchen Sie etwas davon, schreiben Sie es in die Anfrage.",
        },
      },
      sentence:
        "Meine Leute sollen abends eintragen, wo sie waren, wie lange und was sie verbaut haben.",
      quote:
        "„Meine Leute sollen abends eintragen, wo sie waren und wie lange.“",
      question: "Sollen sie auch melden, was noch fehlt?",
      reply: "Ja, dann kann ich es gleich bestellen.",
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
    },
    townHall: {
      name: "Rathaus",
      hook: "Wer hat eigentlich den Schlüssel?",
      help: "Schlüssel, Verträge und Aufgaben stehen an einer Stelle, mit Namen und Frist.",
      text: "Beschlüsse, Verträge, Schlüssel: Im Rathaus weiß das immer genau einer. Und der hat gerade Urlaub.",
      things: {
        first: {
          title: "Aus Beschlüssen werden Aufgaben",
          text: "Jede hat einen Namen und einen Termin. In der nächsten Sitzung wissen Sie, was erledigt ist.",
        },
        second: {
          title: "Urlaub ohne Umlaufmappe",
          text: "Antrag stellen, freigeben, fertig. Sie sehen gleich, wer in der Zeit noch fehlt.",
        },
        third: {
          title: "Rechnungen gehen nicht unter",
          text: "Jede steht hier mit Lieferant, Betrag und Termin. Bezahlt wird erst, was freigegeben ist.",
        },
      },
      know: {
        first: {
          title: "XRechnungen Ihrer Lieferanten",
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
      sentence:
        "Ich will wissen, wer welchen Schlüssel hat und wann er zurückkommt.",
      quote: "„Ich will wissen, wer welchen Schlüssel hat.“",
      question: "Soll ich auch das Pfand festhalten?",
      reply: "Ja, mit Betrag.",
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
    },
    office: {
      name: "Büro",
      hook: "Steht im Vertrag. Nur in welchem?",
      help: "Jeder Vertrag steht in einer Liste, mit Partner und Frist. Sie fragen, die KI sieht nach.",
      text: "Für Kanzleien, Planungsbüros und alle, bei denen die Regale nicht mehr reichen.",
      things: {
        first: {
          title: "Zu jeder Akte der nächste Schritt",
          text: "Wer macht was, und bis wann? Das steht bei der Aufgabe und nicht im Kopf einer Kollegin.",
        },
        second: {
          title: "Fragen statt suchen",
          text: "Sie schreiben, was Sie wissen wollen. Die KI sieht nach und zeigt, woher die Antwort kommt.",
        },
        third: {
          title: "Der Monat geht ans Steuerbüro",
          text: "Ein Download im DATEV-Format, mit Buchungen und Belegen. Was noch fehlt, sehen Sie vorher.",
        },
      },
      know: {
        first: {
          title: "KI und Schweigepflicht",
          text: "Der Anbieter des Modells bekommt Ihre Frage und was die KI dafür liest. Welche Modelle erlaubt sind, legen Sie fest. Alles andere läuft auch ohne KI.",
        },
        second: {
          title: "Abrechnen nach Stunden",
          text: "Den Stundensatz legen Sie je Projekt fest, für einzelne Stunden auch anders. Aus den offenen Stunden wird der Rechnungsentwurf.",
        },
        missing: {
          title: "Das geht noch nicht",
          text: "Gebühren nach RVG oder HOAI rechnet das Programm nicht aus, und das Anwaltspostfach beA ist nicht angebunden.",
        },
      },
      sentence:
        "Bei jedem neuen Mandat brauche ich Mandant, Gegenseite und Rechtsgebiet.",
      quote: "„Bei jedem Mandat brauche ich Gegenseite und Verjährung.“",
      question: "Soll ich auch festhalten, wann der Anspruch verjährt?",
      reply: "Ja, unbedingt.",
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
    },
    security: {
      name: "IT-Sicherheit",
      hook: "Der Prüfbericht liegt in der Schublade.",
      help: "Aus jedem Befund wird eine Aufgabe mit Frist und Namen.",
      text: "Hier wird aus jedem Befund eine Aufgabe, mit Frist und Namen. So bleibt keiner bis zur nächsten Prüfung liegen.",
      things: {
        first: {
          title: "Aus jedem Befund wird eine Aufgabe",
          text: "Wer macht es, bis wann, und wie weit ist es? Das steht in einer Zeile.",
        },
        second: {
          title: "Jeden Morgen wissen, was offen ist",
          text: "Die KI geht die offenen Aufgaben um 7 Uhr durch. Niemand muss daran denken.",
        },
        third: {
          title: "Die KI fragt, bevor sie etwas tut",
          text: "Sie legen fest, wofür sie ein Ja braucht. Hier wartet eine E-Mail auf Ihre Freigabe. Probieren Sie es aus.",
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
      sentence:
        "Zu jeder Schwachstelle: welches System, wie schwer und was genau.",
      quote: "„Zu jeder Schwachstelle: welches System, wie schwer, bis wann.“",
      question: "Soll ich zu jeder auch eine Frist eintragen?",
      reply: "Ja, sonst bleibt sie liegen.",
      tasks: {
        first: {
          title: "Offenen Port am Mailserver schließen",
          project: "Prüfbericht",
        },
        second: {
          title: "Alte Administratorkonten sperren",
          project: "Prüfbericht",
        },
        third: {
          title: "Rücksicherung der Datenbank testen",
          project: "Notfallplan",
        },
      },
    },
  },
};
