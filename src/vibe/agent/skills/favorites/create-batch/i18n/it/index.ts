import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    favorites: "Preferiti",
  },
  post: {
    title: "Aggiungi preferiti",
    titleShort: "Aggiungi",
    description: "Aggiungi più preferiti con una sola richiesta",
    favorites: {
      label: "Preferiti",
      description:
        "Una voce per preferito: ID dello skill o skill__variante e scelta dei modelli facoltativa",
    },
    errors: {
      validation: {
        title: "Richiesta non valida",
        description: "Controlla i preferiti e riprova",
      },
      network: {
        title: "Errore di connessione",
        description: "I tuoi preferiti non sono stati aggiunti. Riprova",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi per aggiungere preferiti",
      },
      forbidden: {
        title: "Permesso negato",
        description: "Non puoi aggiungere questi preferiti",
      },
      notFound: {
        title: "Skill non trovato",
        description: "Uno di questi skill non esiste più",
      },
      server: {
        title: "Qualcosa è andato storto",
        description: "I tuoi preferiti non sono stati aggiunti. Riprova",
      },
      unknown: {
        title: "Errore imprevisto",
        description: "È successo qualcosa di imprevisto. Riprova",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Le tue modifiche non sono ancora salvate",
      },
      conflict: {
        title: "Già aggiunti",
        description: "Questi preferiti sono cambiati. Ricarica e riprova",
      },
    },
    widget: {
      submit: "Aggiungi preferiti",
      summary: "{{created}} aggiunti, {{failed}} non aggiunti",
      created: "Aggiunti",
      failed: "Non aggiunti",
    },
    success: {
      title: "Preferiti aggiunti",
      description: "I tuoi preferiti sono pronti nel selettore",
    },
  },
};
