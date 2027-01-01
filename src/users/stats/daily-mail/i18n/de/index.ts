import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Tägliche Mail zu Anmeldungen",
  titleShort: "Anmelde-Mail",
  description:
    "Zeigt die neuen Konten eines Tages nach Quelle und Land und kann sie dem Team mailen. Läuft jede Nacht von selbst.",
  day: {
    label: "Tag (UTC)",
    description: "Leer heißt gestern.",
  },
  send: {
    label: "Mail senden",
    description: "Ohne das siehst du nur die Zahlen.",
  },
  submit: "Tag anzeigen",
  sent: "Mail gesendet",
  notSent: "Keine Mail gesendet",
  subject: "{{accounts}} am {{day}}, am Tag davor {{before}}",
  subjectAutomated:
    "{{accounts}} am {{day}}, davon {{automated}} durch Programme, am Tag davor {{before}}",
  accounts: {
    one: "{{count}} neues Konto",
    many: "{{count}} neue Konten",
  },
  compare: "am Tag davor {{before}}, in der Woche davor {{average}} pro Tag",
  figures: {
    accounts: "Neue Konten",
    automated: "Von Programmen angelegt",
    verified: "E-Mail bestätigt",
  },
  sources: "Nach Quelle, ohne die Programme",
  countries: "Nach Land, ohne die Programme",
  columns: {
    name: "Name",
    before: "Tag davor",
    average: "Pro Tag in der Woche davor",
  },
  others: "{{count}} weitere",
  open: "Bericht zu Anmeldungen öffnen",
  success: {
    title: "Tag geladen",
    description: "Die Zahlen dieses Tages sind da.",
  },
  errors: {
    failed: {
      title: "Das hat nicht geklappt",
      description: "Die Ursache steht im Serverprotokoll.",
    },
  },
};
