import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Controlla tutti i file",
    titleShort: "Controlla file",
    description: "Controlla ogni file di una cartella o di tutto Cortex. Il server elenca i file, conserva un esito per ciascuno e tiene il conto. Leggi il file per intero, invia l'esito e ripeti finché non resta nulla.",
    tags: { cortex: "Cortex" },
    status: { loading: "Controllo...", done: "Controllato" },
    fields: {
      path: { label: "Cartella", description: "Cartella da controllare. / comprende ricordi, documenti, competenze, preferiti e attività." },
      findings: { label: "Esiti", description: "Una voce per ogni file letto per intero: percorso ed esito." },
      findingsFrom: { label: "Esiti dal numero", description: "Rileggi gli esiti salvati da questa posizione." },
      restart: { label: "Ricomincia", description: "Scarta gli esiti precedenti e ricontrolla tutto." },
    },
    state: { complete: "Tutti i {{total}} file sono controllati.", open: "{{done}} file su {{total}} controllati. Ancora da fare: {{open}}." },
    rejected: { partly: "Letto solo in parte. Leggi prima il resto.", changed: "Il file è cambiato dopo la lettura. Rileggilo.", unread: "Non ancora letto in questa chat.", missing: "In questa cartella non c'è questo file." },
    response: {
      filesDone: { content: "Controllati" },
      filesTotal: { content: "File" },
      complete: { text: "Tutto controllato" },
      note: { content: "Stato" },
      file: { content: "File" },
      read: { text: "Letto" },
      reason: { content: "Motivo" },
      finding: { content: "Esito" },
    },
    errors: {
      onlyInChat: "I file si possono controllare solo in una chat.",
      notCounted: "Questa cartella non viene contata. Scegli /, /memories, /documents, /skills, /favorites o /tasks.",
      validation: { title: "Richiesta non valida", description: "Controlla la cartella e gli esiti" },
      network: { title: "Nessuna connessione", description: "Gli esiti non sono stati salvati. Controlla la connessione." },
      unauthorized: { title: "Accedi prima", description: "Accedi per controllare i tuoi file" },
      forbidden: { title: "Non consentito", description: "Non puoi controllare questi file" },
      notFound: { title: "Non trovata", description: "Questa cartella non esiste" },
      server: { title: "Non salvato", description: "Il server non è riuscito a salvare gli esiti" },
      unknown: { title: "Non salvato", description: "Si è verificato un errore imprevisto" },
      unsavedChanges: { title: "Modifiche non salvate", description: "Salva o scarta prima le modifiche" },
      conflict: { title: "Conflitto", description: "Riprova" },
    },
    success: { title: "Salvato", description: "Gli esiti restano in questa chat" },
  },
};
