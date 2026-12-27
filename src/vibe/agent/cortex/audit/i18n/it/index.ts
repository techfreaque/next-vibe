import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Controlla tutti i file",
    titleShort: "Controlla file",
    description:
      "Controlla ogni file di una cartella o di tutto Cortex. Il server consegna il testo dei file a gruppi, conserva un risultato per file e tiene il conto. Rimanda i tuoi risultati per ricevere il gruppo successivo, finché non resta nulla.",
    tags: { cortex: "Cortex" },
    status: { loading: "Controllo...", done: "Controllato" },
    fields: {
      path: {
        label: "Cartella",
        description:
          "Cartella da controllare. / comprende ricordi, documenti, skill, preferiti e attività. Lascia vuoto per riprendere il controllo in corso.",
      },
      findings: {
        label: "Esiti",
        description:
          'Una voce per ogni file controllato. status: "finding" con quello che hai trovato, oppure "clean" se non c\'è nulla da segnalare.',
      },
      findingsFrom: {
        label: "Esiti dal numero",
        description: "Rileggi gli esiti salvati da questa posizione.",
      },
      restart: {
        label: "Ricomincia",
        description: "Scarta gli esiti precedenti e ricontrolla tutto.",
      },
    },
    state: {
      complete: "Tutti i {{total}} file sono controllati.",
      open: "{{done}} file su {{total}} controllati. Ancora da fare: {{open}}.",
    },
    view: {
      complete: "Tutti i {{total}} file sono controllati",
      open: "{{done}} file controllati su {{total}}",
      findings: "Da segnalare",
      findingsOfStep: "Trovato in questo passaggio",
      noFindings: "Nulla da segnalare.",
      notChecked: "Non controllati",
      more: "e altri {{count}}",
    },
    rejected: {
      empty:
        'Un risultato ha bisogno di un testo. Se non c\'è nulla da segnalare, invia status "clean".',
      partly: "Letto solo in parte. Leggi prima il resto.",
      changed: "Il file è cambiato dopo la lettura. Rileggilo.",
      unread: "Non ancora letto in questa chat.",
      missing: "In questa cartella non c'è questo file.",
      unreadable: "Il file non si è potuto leggere.",
    },
    next: {
      check:
        'Controlla i file qui sotto, poi chiama {{call}}: una voce per ogni file, status "finding" con il tuo testo, oppure status "clean" se non c\'è nulla da segnalare. La risposta porta i file successivi. Un file con page.next continua nella chiamata successiva; invia il suo risultato quando lo hai per intero.',
      owed: 'Hai già il testo di questi file. Manca solo questo: {{call}}, una voce per ogni file, status "finding" con il tuo testo, oppure status "clean" se non c\'è nulla da segnalare. Se non hai più un testo davanti, rileggilo con {{read}}.',
      complete:
        "Tutti i file sono controllati. Ora rispondi all'utente: cosa hai trovato e cosa ne consegue. L'utente può aprire il controllo nella chat e vedere ogni punto.",
      unreadable:
        "I file rimasti non si possono leggere. Di' all'utente quali sono e rispondi con quello che hai.",
    },
    response: {
      filesDone: { content: "Controllati" },
      filesTotal: { content: "File" },
      complete: { text: "Tutto controllato" },
      note: { content: "Stato" },
      next: { content: "Passo successivo" },
      content: { content: "Testo" },
      file: { content: "File" },
      read: { text: "Letto" },
      reason: { content: "Motivo" },
      finding: { content: "Esito" },
    },
    errors: {
      onlyInChat: "I file si possono controllare solo in una chat.",
      notCounted:
        "Questa cartella non viene contata. Scegli /, /memories, /documents, /skills, /favorites o /tasks.",
      validation: {
        title: "Richiesta non valida",
        description: "Controlla la cartella e gli esiti",
      },
      network: {
        title: "Nessuna connessione",
        description:
          "Gli esiti non sono stati salvati. Controlla la connessione.",
      },
      unauthorized: {
        title: "Accedi prima",
        description: "Accedi per controllare i tuoi file",
      },
      forbidden: {
        title: "Non consentito",
        description: "Non puoi controllare questi file",
      },
      notFound: {
        title: "Non trovata",
        description: "Questa cartella non esiste",
      },
      server: {
        title: "Non salvato",
        description: "Il server non è riuscito a salvare gli esiti",
      },
      unknown: {
        title: "Non salvato",
        description: "Si è verificato un errore imprevisto",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Salva o scarta prima le modifiche",
      },
      conflict: { title: "Conflitto", description: "Riprova" },
    },
    success: {
      title: "Salvato",
      description: "Gli esiti restano in questa chat",
    },
  },
};
