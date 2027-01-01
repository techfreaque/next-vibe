import type { translations as enTranslations } from "../en";

/** Four fields: why they come, one day, one app the AI built for them. */
export const translations: typeof enTranslations = {
  title: "Wo hakt es bei Ihnen?",
  metaTitle: "{{name}} für Ihre Branche",
  metaDescription:
    "Handwerk, Rathaus, Büro und Sicherheitsteam: welche Apps den Tag leichter machen, und was die KI noch dazubaut.",
  pageTitle: "{{name}} für {{field}}",
  apps: "Diese Apps passen dazu",
  know: "Gut zu wissen",
  built: "Aus einem Satz wird Ihre App",
  duties: "Steuerbüro und Umzug",
  enquiry: "Wir möchten {{name}} kennenlernen. Unser Bereich: {{field}}.",
  items: {
    trade: {
      name: "Handwerk",
      hook: "Der Zettel lag im Transporter.",
      help: "Ihre Leute tragen ihre Stunden auf dem Handy ein. Im Büro tippt niemand mehr Zettel ab.",
      text: "Auftrag, Material, Stunden, Rechnung: alles an einem Platz. Auch auf dem Handy, auch mit kalten Fingern.",
      things: {
        first: {
          title: "Stunden kommen von der Baustelle",
          text: "Ihre Leute tragen sie auf dem Handy ein. Aus den offenen Stunden wird der Rechnungsentwurf.",
        },
        second: {
          title: "Der Transporter ist auch ein Lager",
          text: "Sie sehen, was im Wagen liegt. Wird etwas knapp, steht es hier mit Menge, Lieferant und Preis.",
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
          text: "GAEB-Dateien und die Kataloge vom Großhandel (DATANORM) liest das Programm noch nicht ein. Brauchen Sie das, schreiben Sie es in die Anfrage.",
        },
      },
      sentence:
        "Meine Leute sollen abends eintragen, wo sie waren, wie lange und was sie verbaut haben.",
      quote:
        "„Meine Leute sollen abends eintragen, wo sie waren und wie lange.“",
      question: "Sollen sie auch melden, was noch fehlt?",
      reply: "Ja, dann bestelle ich es gleich.",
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
          text: "Antrag stellen, freigeben, fertig. Wer wen vertreten muss, sehen Sie vorher.",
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
      reply: "Ja, in Euro.",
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
      text: "Für Kanzleien, Planungsbüros und alle, die mehr Akten haben als Regal.",
      things: {
        first: {
          title: "Jede Akte hat ein nächstes Datum",
          text: "Wer macht was, und bis wann? Das steht bei der Aufgabe und nicht im Kopf einer Kollegin.",
        },
        second: {
          title: "Fragen statt suchen",
          text: "Sie schreiben, was Sie wissen wollen. Die KI sieht nach und zeigt, woher die Antwort kommt.",
        },
      },
      know: {
        first: {
          title: "KI und Schweigepflicht",
          text: "Der Anbieter des Modells bekommt Ihre Frage und was die KI dafür liest. Welche Modelle erlaubt sind, legen Sie fest. Alles andere läuft auch ohne KI.",
        },
        second: {
          title: "Abrechnen nach Stunden",
          text: "Jede Stunde kann ihren eigenen Satz haben. Aus den offenen Stunden wird der Rechnungsentwurf.",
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
      name: "Sicherheitsteam",
      hook: "Der Prüfbericht liegt in der Schublade.",
      help: "Aus jedem Befund wird eine Aufgabe mit Frist und Namen.",
      text: "Jeder Befund bekommt eine Frist und jemanden, der sich kümmert. Nächstes Jahr ist er weg.",
      things: {
        first: {
          title: "Aus jedem Befund wird eine Aufgabe",
          text: "Mit einem Namen, einer Frist und einem Stand. So liegt der Bericht nächstes Jahr nicht noch einmal da.",
        },
        second: {
          title: "Die KI fragt, bevor sie etwas tut",
          text: "Sie legen fest, wo sie ein Ja braucht. Mehr Rechte als der Mensch, für den sie arbeitet, hat sie nie.",
        },
      },
      know: {
        first: {
          title: "Alles auf Ihrem Server",
          text: "Das System läuft bei Ihnen im Haus, der Quellcode liegt offen. Ihr Team kann ihn lesen, bevor es ihn einsetzt.",
        },
        second: {
          title: "Jemand verlässt das Team",
          text: "Sie nehmen ihn heraus, und sein Zugang zu Ihrem Unternehmen endet.",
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
