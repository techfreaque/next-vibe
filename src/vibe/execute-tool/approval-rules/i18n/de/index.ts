import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Immer erst fragen",
  description:
    "Wähle die Werkzeuge, die die KI nur benutzt, wenn ein Mensch zustimmt. Niemand kann das für sich abschalten.",
  how: "Die KI zeigt, was sie vorhat, und wartet auf ein Ja oder Nein. Arbeitet sie im Hintergrund, wartet die Anfrage in ihrem Chat und die Person bekommt eine Benachrichtigung.",
  schedules:
    "Ein Werkzeug, das jemand ohne die KI eingeplant hat, läuft pünktlich und fragt nicht.",
  add: {
    title: "Weiteres Werkzeug hinzufügen",
    label: "Werkzeug",
    search: "Werkzeuge suchen",
    placeholder: "Werkzeug wählen",
  },
  list: {
    otherAsks: "{{app}}. Die KI fragt vor jeder Ausführung.",
    title: "Welche Werkzeuge fragen erst?",
    hint: "Eingeschaltet wartet ein Werkzeug bei allen auf ein Ja. Jede Änderung gilt sofort.",
    asks: "{{tool}} fragt immer erst",
    empty: "Noch kein Werkzeug auf der Liste",
    everyone: "Alle",
    who: "Wer gefragt wird, bevor {{tool}} läuft",
    gone: "Dieses Werkzeug gibt es nicht mehr",
  },
  save: {
    title: "Werkzeug speichern, das immer fragt",
    description:
      "Lass ein Werkzeug immer erst fragen, bei allen oder bei einzelnen Rollen, oder nimm es von der Liste.",
    tool: "Name des Werkzeugs",
    asks: "Ob es immer erst fragt",
    roles: "Wer gefragt wird. Leer heißt alle.",
  },
  saved: "Gespeichert. Gilt ab dem nächsten Werkzeugaufruf.",
  refused:
    "{{tool}} läuft hier nur, wenn ein Mensch zustimmt, und an dieser Stelle kann niemand antworten. Starte es aus einem Chat, dort erscheint die Anfrage.",
  refusedUnwatched:
    "{{tool}} braucht das Ja eines Menschen. Diesen Lauf sieht gerade niemand, deshalb wurde es nicht ausgeführt. Rufe es in einem Chat auf, dort erscheint die Anfrage. Für einen Zeitplan oder Hintergrundlauf kann ein Mensch es vorher erlauben, indem er es bei den erlaubten Tools des Laufs einträgt. Eine KI kann das nicht.",
  unread:
    "Die Liste der Werkzeuge, die immer erst fragen, war nicht lesbar. {{tool}} wurde deshalb nicht ausgeführt. Versuch es gleich noch einmal.",
  errors: {
    unknownTool: "Ein Werkzeug namens {{tool}} gibt es nicht.",
    adminsOnly: "Das können nur Administratoren ändern.",
    failed: "Das hat nicht geklappt. Versuch es noch einmal.",
    invalid: "Wähle ein Werkzeug aus der Liste.",
  },
  tools: {
    messenger_send_POST: {
      name: "E-Mail oder Nachricht senden",
      asks: "Die KI fragt, bevor sie beim Empfänger ankommt.",
    },
    "support-ticket-admin-reply": {
      name: "Auf eine Support-Anfrage antworten",
      asks: "Die KI fragt, bevor der Kunde die Antwort bekommt.",
    },
    "outreach-send-batch": {
      name: "Mails an mehrere Kontakte senden",
      asks: "Die KI fragt, bevor die Mails rausgehen.",
    },
    "x-post": {
      name: "Auf X posten",
      asks: "Die KI fragt, bevor jemand den Beitrag lesen kann.",
    },
    "skill-publish": {
      name: "Fähigkeit für alle veröffentlichen",
      asks: "Die KI fragt, bevor andere sie sehen und nutzen können.",
    },
    "invoice-refund": {
      name: "Rechnung erstatten",
      asks: "Die KI fragt, bevor Geld zurückgeht.",
    },
    "payment-batch-approve": {
      name: "Zahlungen freigeben",
      asks: "Die KI fragt, bevor eine Liste mit Zahlungen freigegeben wird.",
    },
    "user-delete": {
      name: "Konto löschen",
      asks: "Die KI fragt, bevor das Konto einer Person weg ist.",
    },
    "cortex-delete": {
      name: "Dateien löschen",
      asks: "Die KI fragt, bevor etwas in den Papierkorb geht.",
    },
    "cortex-exec": {
      name: "Befehle auf einem Server ausführen",
      asks: "Die KI fragt, bevor sie auf einem verbundenen Rechner etwas tut.",
    },
  },
};
