import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Apri i prossimi periodi",
    titleShort: "Periodi successivi",
    description:
      "Apre il periodo contabile successivo prima che finisca quello in corso, così a cambio d'anno nessuna registrazione viene rifiutata.",
    tag: "Periodo",
    submit: "Apri ora",
    fields: {
      dryRun: {
        label: "Prova",
        description: "Mostra solo cosa verrebbe aperto",
      },
    },
    response: {
      company: "Azienda",
      period: "Periodo",
      startDate: "Dal",
      endDate: "Al",
      failedCount: "Aziende con errore",
      dryRun: "Prova",
      none: "Ogni azienda ha già il periodo successivo o non è ancora il momento.",
    },
    errors: {
      unauthorized: {
        title: "Accesso mancante",
        description: "Accedi come amministratore per eseguirlo",
      },
      forbidden: {
        title: "Non consentito",
        description: "Solo gli amministratori possono eseguirlo",
      },
      server: {
        title: "Errore del server",
        description: "Impossibile aprire i periodi successivi",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Qualcosa è andato storto",
      },
    },
    success: {
      title: "Periodi controllati",
      description: "I prossimi periodi sono aperti",
    },
  },
  task: {
    name: "Apertura dei periodi contabili in arrivo",
    description:
      "Ogni giorno: apre il periodo contabile successivo prima che finisca quello in corso",
  },
};
