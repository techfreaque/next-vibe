import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Manutenzione",
  },
  post: {
    title: "Reapertore di corsa Stale",
    titleShort: "Esecuzioni bloccate",
    description:
      "Frees chat thread bloccato in 'streaming' dopo il processo di scrittura la risposta è morta. Mantiene la risposta parziale, segna l'interruzione e avvia qualsiasi messaggio in coda. Le corse dal vivo su qualsiasi nodo non sono mai toccate.",
    container: {
      title: "Reapertore di corsa Stale",
      description: "Anteprima o sblocco dei thread bloccati",
    },
    fields: {
      localThresholdMinutes: {
        label: "Soglia locale (min)",
        description:
          "Ripristina una corsa locale una volta che il suo proprietario non ha inviato un battito cardiaco per questo lungo",
      },
      remoteThresholdMinutes: {
        label: "Soglia remota (min)",
        description:
          "Ripristinare una corsa loop su un'altra istanza una volta che nulla è arrivato per questo lungo",
      },
      batchSize: {
        label: "Filati max",
        description: "Limite superiore di fili liberati per corsa",
      },
      dryRun: {
        label: "Simulazione",
        description: "Elenca i thread bloccati senza modificare nulla",
      },
    },
    response: {
      candidates: "Thread bloccati trovati",
      reaped: "Thread liberati",
      lost: "Asciutto: tornato in vita",
      failed: "Non riuscito",
      queuedStarted: "I messaggi queued sono iniziati",
      threadIds: "ID filettati",
      executionTimeMs: "Tempo di esecuzione (ms)",
    },
    success: {
      title: "Nuoto fatto",
      description: "Fili di bloccaggio liberati",
    },
  },
  interrupted: {
    content:
      "Questa risposta si è interrotta prima della fine. Il testo già scritto è salvato. Riprova per continuare.",
    notStarted:
      "Il tuo messaggio è salvato, ma la risposta non è mai partita. Riprova per avviarla.",
  },
  errors: {
    failed: "Stale run spazzata fallita: {{error}}",
    server: {
      title: "Errore del sudore",
      description: "La spazzata di corsa stale non è riuscita",
    },
  },
  task: {
    name: "Sblocco delle esecuzioni interrotte",
    description:
      "Ogni 5 minuti sblocca le conversazioni rimaste in streaming dopo l’interruzione del processo che stava rispondendo.",
  },
};
