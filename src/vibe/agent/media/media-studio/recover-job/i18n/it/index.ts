import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Recupera un lavoro multimediale",
  action: "Recupera",
  description:
    "Scarica un video, un brano o un suono che il fornitore ha finito quando avevamo già smesso di aspettare. Lo aggiunge gratis alla cronologia Studio dell'utente.",
  tags: {
    studio: "Media Studio",
  },
  fields: {
    generationId: {
      label: "ID della generazione Studio",
      description: "ID della generazione Studio fallita o bloccata.",
    },
    recovered: { label: "Recuperato" },
    url: { label: "File salvato" },
    bytes: { label: "Dimensione" },
    attempts: { label: "Risposte del fornitore" },
  },
  states: {
    ready: "finito, recuperato",
    running: "ancora in corso",
    failed: "fallito presso il fornitore",
    noRetriever: "nessuna API di recupero collegata",
  },
  result: {
    yes: "Sì",
    no: "No",
    noRoutes: "Questo modello non ha fornitori nel catalogo.",
  },
  success: {
    title: "Fornitore interrogato",
    description: "Qui sotto trovi la risposta del fornitore per questo lavoro.",
  },
  errors: {
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi con un account amministratore.",
    },
    forbidden: {
      title: "Solo per admin",
      description: "Solo gli admin possono recuperare lavori multimediali.",
    },
    server: {
      title: "Recupero non riuscito",
      description: "La causa è nei log del server.",
    },
    unknown: {
      title: "Recupero non riuscito",
      description: "La causa è nei log del server.",
    },
    validation: {
      title: "ID non valido",
      description: "Inserisci l'UUID di una generazione Studio.",
    },
    notFound: {
      title: "Generazione non trovata",
      description: "Nessuna generazione Studio ha questo ID.",
    },
    conflict: {
      title: "Già completata",
      description: "Questa generazione ha già il suo file.",
    },
    network: {
      title: "Errore di rete",
      description: "La richiesta non è arrivata al server. Riprova.",
    },
    unsaved: {
      title: "Modifiche non salvate",
      description: "Prima invia o annulla il modulo.",
    },
    alreadyCompleted: {
      description: "Questa generazione è già completata.",
    },
    noProviderJob: {
      description:
        "Questa generazione non ha un ID lavoro del fornitore, quindi non si può interrogarlo.",
    },
    unsupportedKind: {
      description:
        "Si possono recuperare solo generazioni video, musicali e sonore.",
    },
  },
};
