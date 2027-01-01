import type { translations as enTranslations } from "../en";

/** Four fields: why they come, one day, one app the AI built for them. */
export const translations: typeof enTranslations = {
  title: "Kommt Ihnen das bekannt vor?",
  metaTitle: "{{name}} für Ihre Branche",
  metaDescription:
    "Handwerk, Rathaus, Büro und Sicherheitsteam: welche Apps den Tag leichter machen, und was die KI noch dazubaut.",
  pageTitle: "{{name}} für {{field}}",
  apps: "Diese Apps haben Sie jeden Tag offen",
  day: "Ein Tag damit",
  built: "Aus einem Satz wird Ihre App",
  duties: "Und was sagt das Steuerbüro?",
  enquiry: "Wir möchten {{name}} kennenlernen. Unser Bereich: {{field}}.",
  items: {
    trade: {
      name: "Handwerk",
      hook: "Der Zettel lag im Transporter.",
      text: "Auftrag, Material, Stunden, Rechnung: alles an einem Platz. Auch auf dem Handy, auch mit kalten Fingern.",
      day: {
        first: {
          time: "06:45",
          text: "Ihr Monteur sieht auf dem Handy, wo er heute hinmuss.",
        },
        second: {
          time: "09:30",
          text: "Das Kabel wird knapp. Die Nachbestellung liegt schon als Vorschlag da.",
        },
        third: {
          time: "13:10",
          text: "Die Kundin will doch zwei Wallboxen. Das Büro schickt gleich ein neues Angebot.",
        },
        fourth: {
          time: "16:50",
          text: "Aufgabe fertig, Stunden drin, Rechnung raus. Feierabend.",
        },
      },
      sentence:
        "Meine Leute sollen abends eintragen, wo sie waren, wie lange und was sie verbaut haben.",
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
      text: "Beschlüsse, Verträge, Schlüssel: Im Rathaus weiß das immer genau einer. Und der hat gerade Urlaub.",
      day: {
        first: {
          time: "07:30",
          text: "Der Wartungsvertrag für den Aufzug meldet sich, bevor die Frist vorbei ist.",
        },
        second: {
          time: "10:00",
          text: "Aus der Sitzung von gestern werden Aufgaben. Jede hat einen Namen und einen Termin.",
        },
        third: {
          time: "11:20",
          text: "Jemand fragt nach der Satzung. Name eintippen, Datei da.",
        },
        fourth: {
          time: "15:00",
          text: "Drei Urlaubsanträge, drei Freigaben. Der Flurfunk ist schneller, aber ungenauer.",
        },
      },
      sentence:
        "Ich will wissen, wer welchen Schlüssel hat und wann er zurückkommt.",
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
      text: "Für Kanzleien, Planungsbüros und alle, die mehr Akten haben als Regal.",
      day: {
        first: {
          time: "08:15",
          text: "„Welche Rechnungen sind offen?“ Die KI antwortet mit der Liste.",
        },
        second: {
          time: "10:30",
          text: "Der unterschriebene Vertrag hängt dort, wo ihn jeder sucht.",
        },
        third: {
          time: "14:00",
          text: "Die Softwarelizenz würde sich bald verlängern. Sie kündigen rechtzeitig.",
        },
        fourth: {
          time: "17:45",
          text: "Stunden eintragen, Licht aus.",
        },
      },
      sentence:
        "Bei jedem neuen Mandat brauche ich Mandant, Gegenseite und Rechtsgebiet.",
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
      text: "Jeder Befund bekommt eine Frist und jemanden, der sich kümmert. Nächstes Jahr ist er weg.",
      day: {
        first: {
          time: "08:00",
          text: "Der Prüfbericht ist da. Aus jedem Befund wird eine Aufgabe.",
        },
        second: {
          time: "11:00",
          text: "Die KI liest den Bericht mit und sagt, was zuerst dran ist.",
        },
        third: {
          time: "14:30",
          text: "Der Nachweis liegt bei den Dokumenten. Die Revision kann kommen.",
        },
        fourth: {
          time: "16:00",
          text: "Ein Kollege geht. Sie nehmen ihn aus dem Team, und sein Zugang endet.",
        },
      },
      sentence:
        "Zu jeder Schwachstelle: welches System, wie schwer und was genau.",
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
