import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Immer erst fragen",
  description:
    "Wähle die Werkzeuge, die die KI nur benutzt, wenn ein Mensch zustimmt. Niemand kann das für sich abschalten.",
  how: "Die KI zeigt, was sie vorhat, und wartet auf ein Ja oder Nein. Arbeitet sie im Hintergrund, wartet die Anfrage in ihrem Chat und die Person bekommt eine Benachrichtigung.",
  schedules:
    "Ein Werkzeug, das jemand ohne die KI eingeplant hat, läuft pünktlich und fragt nicht.",
  add: {
    title: "Werkzeug hinzufügen",
    label: "Werkzeug",
    search: "Werkzeuge suchen",
    placeholder: "Werkzeug wählen",
  },
  list: {
    title: "Diese Werkzeuge fragen immer",
    empty: "Noch kein Werkzeug auf der Liste",
    emptyHint:
      "Jeder entscheidet im eigenen Chat, welche Werkzeuge erst fragen. Füge oben ein Werkzeug hinzu, dann fragt es bei allen.",
    everyone: "Alle",
    who: "Wer gefragt wird, bevor {{tool}} läuft",
    remove: "{{tool}} von der Liste nehmen",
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
  unread:
    "Die Liste der Werkzeuge, die immer erst fragen, war nicht lesbar. {{tool}} wurde deshalb nicht ausgeführt. Versuch es gleich noch einmal.",
  errors: {
    unknownTool: "Ein Werkzeug namens {{tool}} gibt es nicht.",
    adminsOnly: "Das können nur Administratoren ändern.",
    failed: "Das hat nicht geklappt. Versuch es noch einmal.",
    invalid: "Wähle ein Werkzeug aus der Liste.",
  },
};
