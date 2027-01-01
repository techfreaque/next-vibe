import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Cosa ha fatto l'ultimo riordino della memoria",
    titleShort: "Ultimo riordino della memoria",
    description:
      "Cosa ha letto e cambiato l'IA nei tuoi ricordi l'ultima volta. Puoi annullare tutto.",
    tags: { cortex: "Cortex" },
    status: { loading: "Caricamento...", done: "Caricato" },
    response: { last: { content: "Ultima esecuzione" } },
    none: "Nessun riordino della memoria ha ancora letto qualcosa.",
    errors: {
      validation: {
        title: "Errore di validazione",
        description:
          "Non è stato possibile caricare l'ultimo riordino della memoria.",
      },
      network: {
        title: "Errore di rete",
        description:
          "Non è stato possibile caricare l'ultimo riordino della memoria.",
      },
      unauthorized: {
        title: "Non autorizzato",
        description:
          "Non è stato possibile caricare l'ultimo riordino della memoria.",
      },
      forbidden: {
        title: "Vietato",
        description:
          "Non è stato possibile caricare l'ultimo riordino della memoria.",
      },
      notFound: {
        title: "Non trovato",
        description:
          "Non è stato possibile caricare l'ultimo riordino della memoria.",
      },
      server: {
        title: "Errore del server",
        description:
          "Non è stato possibile caricare l'ultimo riordino della memoria.",
      },
      unknown: {
        title: "Errore sconosciuto",
        description:
          "Non è stato possibile caricare l'ultimo riordino della memoria.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description:
          "Non è stato possibile caricare l'ultimo riordino della memoria.",
      },
      conflict: {
        title: "Conflitto",
        description:
          "Non è stato possibile caricare l'ultimo riordino della memoria.",
      },
    },
    success: {
      title: "Caricato",
      description:
        "Cosa ha letto e cambiato l'IA nei tuoi ricordi l'ultima volta. Puoi annullare tutto.",
    },
  },
  post: {
    title: "Riordina i ricordi",
    titleShort: "Riordino della memoria",
    description:
      "Legge le novità nelle chat e nei file della persona e aggiorna i suoi ricordi. Gira come attività programmata.",
    favoriteId: "Preferito con il modello",
    subFolderId: "Cartella per le chat del riordino",
    text: "Cosa ha raccontato",
    creditCost: "Crediti spesi",
    memoryRun: "Cosa ha letto e cambiato",
    failed: "Il riordino della memoria non è arrivato alla fine.",
    taskOnly:
      "Un riordino della memoria parte solo dalla sua attività: all'ora prevista o quando la avvii tu.",
    done: "Riordino della memoria finito",
  },
};
