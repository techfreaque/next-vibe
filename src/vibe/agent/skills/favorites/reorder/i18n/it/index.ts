import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    favorites: "Preferiti",
  },
  post: {
    title: "Riordina preferiti",
    titleShort: "Riordina",
    description: "Aggiorna l'ordine delle tue configurazioni preferite",
    positions: {
      label: "Posizione",
    },
    errors: {
      validation: {
        title: "Ordine non valido",
        description: "Controlla l'ordine impostato e riprova",
      },
      network: {
        title: "Errore di connessione",
        description: "Impossibile salvare il nuovo ordine. Riprova",
      },
      unauthorized: {
        title: "Accedi per continuare",
        description: "Accedi per riordinare i tuoi preferiti",
      },
      forbidden: {
        title: "Deniego di autorizzazioni",
        description: "Non hai il permesso di riordinare i preferiti",
      },
      notFound: {
        title: "Preferiti Non Trovato",
        description:
          "Non siamo riusciti a trovare i tuoi preferiti per riordinare",
      },
      server: {
        title: "Qualcosa di strano",
        description: "Non siamo riusciti a salvare il nuovo ordine. Riprova",
      },
      unknown: {
        title: "Errore inaspettato",
        description: "Si è verificato un errore imprevisto. Riprova",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "I tuoi cambiamenti non sono ancora stati salvati",
      },
      conflict: {
        title: "Ordine Conflitto",
        description: "L'ordine è cambiato. Ricarica la pagina e riprova",
      },
    },
    success: {
      title: "Ordine salvato",
      description: "I tuoi preferiti sono stati riordinati con successo",
    },
  },
};
