import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  upload: {
    title: "Carica file",
    description: "Metti un file del tuo dispositivo in una cartella.",
    folder: "Cartella",
    file: "File",
    tooLarge: "Più grande del consentito",
  },
  post: {
    title: "Scrivere File",
    titleShort: "Scrivere File",
    description:
      "Salva un file in /documents/ o /memories/. Indica percorso e contenuto.",
    dynamicTitle: "Salvato: {{path}}",
    plannedTitle: "Salva {{path}}",
    status: {
      loading: "Scrivere...",
      done: "Salvataggio",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Sentiero",
        description:
          "Dove salvare. Utilizzare la radice del locale (ad esempio /dokumente/ per DE, /dokumenty/ per PL). Esempio: /documents/notes/ideas.md. Usa i trattini al posto di % e _.",
      },
      content: {
        label: "Contenuti",
        description: "Cosa scrivere (markdown)",
      },
      createParents: {
        label: "Crea cartelle",
        description: "Rendere le cartelle mancanti lungo il percorso",
      },
    },
    submitButton: {
      label: "Salva",
      loadingText: "Salvare...",
    },
    response: {
      path: { content: "Sentiero" },
      size: { text: "Dimensione" },
      created: { text: "Nuovo file" },
      updated: { text: "Aggiornato" },
      updatedAt: { content: "Aggiornato" },
      revisionId: { content: "Revisione" },
      diff: { content: "Modifiche" },
      pinned: { text: "Fissato" },
      pinFits: { text: "Sta nel prompt" },
      note: { content: "Nota sul file fissato" },
      downloadUrl: { content: "Link per scaricare" },
      content: { content: "Contenuti" },
    },
    errors: {
      invalidFilePath:
        "Usa un percorso breve con cartelle che hanno un nome. Evita punti consecutivi e caratteri di controllo.",
      pathWildcards: "Sostituisci i caratteri % nel percorso con trattini.",
      pathNeedsFileName:
        "Aggiungi al percorso della cartella un nome di file, ad esempio note.md.",
      skillNotFound:
        "Nessuna skill ha questo nome di file. Crea prima la skill con skill-create, poi scrivi il suo file.",
      outsideWritableRoots:
        "Questo percorso è fuori dalle cartelle Cortex scrivibili. Scrivi in {{documentsRoot}} o {{memoriesRoot}}.",
      readOnlyMount:
        "Questa cartella Cortex è di sola lettura. Scrivi invece in {{documentsRoot}} o {{memoriesRoot}}.",
      validation: {
        title: "Bad Input",
        description: "Controllare il percorso e il contenuto",
      },
      network: {
        title: "Offline",
        description: "Non riesco a raggiungere il server",
      },
      unauthorized: {
        title: "Non è stato registrato",
        description: "Accedi per primo",
      },
      forbidden: {
        title: "Leggere solo",
        description: "Questo percorso è solo in lettura",
      },
      notFound: {
        title: "Cartella mancante",
        description: "La cartella principale non esiste",
      },
      server: { title: "Errore del server", description: "Qualcosa di rotto" },
      unknown: { title: "Errore", description: "Qualcosa è andato storto" },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Salvare o scartare prima",
      },
      conflict: {
        title: "Gia'.",
        description: "C'e' gia' qualcosa.",
      },
    },
    success: {
      title: "Salvataggio",
      description: "File salvato",
    },
  },
};
