import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Proponi modifiche",
    titleShort: "Proposta",
    description:
      "Mostra all'utente quali file vuoi modificare, spostare o eliminare, prima di farlo. Serve per eliminare o spostare file che l'utente non ha nominato, o per modificarne più di cinque. Dopo la conferma, fai le modifiche con i soliti strumenti.",
    dynamicTitle: "Approvato: {{count}} file",
    plannedTitle: "Modifica {{count}} file",
    status: { loading: "In attesa...", done: "Approvato" },
    tags: { cortex: "Cortex" },
    fields: {
      changes: {
        label: "File",
        description:
          "Ogni file che vuoi modificare, spostare o eliminare, con il percorso completo e in poche parole cosa gli succede. I file nuovi non hanno bisogno di approvazione.",
      },
    },
    submitButton: { label: "Approva", loadingText: "Salvataggio..." },
    response: {
      approved: { content: "File approvati" },
      note: {
        content: "Nota",
        text: "L'utente ha approvato questi file. Fai le modifiche adesso.",
      },
    },
    action: { change: "Modifica", delete: "Elimina", move: "Sposta" },
    notConfirmed:
      "Solo l'utente può approvare questo elenco. Non è stato modificato nulla. Se questo compito ti è stato dato da un altro assistente, concludi con l'elenco dei file e delle modifiche, così può proporlo nella chat dell'utente.",
    errors: {
      validation: {
        title: "Controlla l'elenco",
        description: "L'elenco dei file manca o non è valido.",
      },
      network: {
        title: "Offline",
        description: "Il server non è raggiungibile.",
      },
      unauthorized: {
        title: "Accesso non effettuato",
        description: "Prima accedi.",
      },
      forbidden: {
        title: "Non consentito",
        description: "Qui non si può fare.",
      },
      notFound: { title: "Non trovato", description: "Il file non esiste." },
      server: {
        title: "Errore del server",
        description: "Qualcosa è andato storto. Riprova.",
      },
      unknown: { title: "Errore", description: "Qualcosa è andato storto." },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Prima salvale o scartale.",
      },
      conflict: {
        title: "Conflitto",
        description: "Nel frattempo i file sono cambiati.",
      },
    },
    success: {
      title: "Approvato",
      description: "L'assistente può fare queste modifiche.",
    },
  },
};
