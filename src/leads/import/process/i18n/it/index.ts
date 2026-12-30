import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  import: {
    process: {
      tag: "Processo di importazione",
      post: {
        title: "Process Importa lavori",
        titleShort: "Importazione dei processi",
        description: "Processi in attesa di CSV",
        container: {
          title: "Configurazione dei processi di importazione",
          description: "Configurare i parametri del processo di importazione",
        },
        fields: {
          maxJobsPerRun: {
            label: "Max posti di lavoro per eseguire",
            description:
              "Numero massimo di posti di lavoro da elaborare per ogni esecuzione",
          },
          maxRetriesPerJob: {
            label: "Max Retries per lavoro",
            description: "Numero massimo di ripetizioni per lavoro",
          },
          dryRun: {
            label: "Correre a secco",
            description: "Correre senza apportare modifiche",
          },
          selfTaskId: {
            label: "Compito di auto ID",
            description:
              "Compito interno ID per autopulizia dopo l'elaborazione",
          },
        },
        response: {
          jobsProcessed: "Lavori elaborati",
          totalRowsProcessed: "Totale righe processate",
          successfulImports: "Importazioni di successo",
          failedImports: "Importazioni fallite",
        },
        errors: {
          unauthorized: {
            title: "Autenticazione richiesta",
            description: "Accedi per continuare",
          },
          forbidden: {
            title: "Accesso negato",
            description: "Accesso non consentito",
          },
          server: {
            title: "Errore del server",
            description:
              "Si è verificato un errore durante l'elaborazione delle importazioni",
          },
          unknown: {
            title: "Errore sconosciuto",
            description: "Si è verificato un errore sconosciuto",
          },
          validation: {
            title: "Errore di convalida",
            description: "Parametri della richiesta non validi",
          },
        },
        success: {
          title: "Elaborazione delle importazioni Completa",
          description: "Importa i lavori trattati con successo",
        },
      },
    },
  },
};
