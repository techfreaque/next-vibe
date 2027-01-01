import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Email giornaliera sulle iscrizioni",
  titleShort: "Email iscrizioni",
  description:
    "Mostra i nuovi account di un giorno per fonte e paese e può inviarli al team. Parte da solo ogni notte.",
  day: {
    label: "Giorno (UTC)",
    description: "Vuoto significa ieri.",
  },
  send: {
    label: "Invia l'email",
    description: "Senza, vedi solo i numeri.",
  },
  submit: "Mostra il giorno",
  sent: "Email inviata",
  notSent: "Nessuna email inviata",
  subject: "{{accounts}} il {{day}}, {{before}} il giorno prima",
  subjectAutomated:
    "{{accounts}} il {{day}}, di cui {{automated}} creati da programmi, {{before}} il giorno prima",
  accounts: {
    one: "{{count}} nuovo account",
    many: "{{count}} nuovi account",
  },
  compare:
    "{{before}} il giorno prima, {{average}} al giorno nella settimana prima",
  figures: {
    accounts: "Nuovi account",
    automated: "Creati da programmi",
    verified: "Email confermata",
  },
  sources: "Per fonte, senza i programmi",
  countries: "Per paese, senza i programmi",
  columns: {
    name: "Nome",
    before: "Giorno prima",
    average: "Al giorno nella settimana prima",
  },
  others: "Altri {{count}}",
  open: "Apri il report iscrizioni",
  success: {
    title: "Giorno caricato",
    description: "I numeri di quel giorno sono pronti.",
  },
  errors: {
    failed: {
      title: "Non ha funzionato",
      description: "Trovi la causa nei log del server.",
    },
  },
};
