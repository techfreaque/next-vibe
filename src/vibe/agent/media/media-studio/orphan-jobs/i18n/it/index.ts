import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Manutenzione",
  },
  post: {
    title: "Pulitore orfani di Studio",
    titleShort: "Orfani di Studio",
    description:
      "Chiude video, brani e suoni di Studio rimasti «in corso» dopo il crash del processo server. Prima chiede al fornitore: un lavoro finito viene consegnato gratis, uno morto finisce come fallito. Non addebita mai nulla.",
    container: {
      title: "Pulitore orfani di Studio",
      description: "Vedi o chiudi le esecuzioni di Studio bloccate",
    },
    fields: {
      thresholdMinutes: {
        label: "Soglia (min)",
        description:
          "Solo righe più vecchie; mai sotto il polling attivo più lungo",
      },
      providerRunningCapMinutes: {
        label: "Limite di verifica audio (min)",
        description:
          "Continua a controllare musica ed effetti sonori fino a questa età se il fornitore li segnala ancora in corso.",
      },
      batchSize: {
        label: "Righe max",
        description: "Numero massimo di righe chiuse per esecuzione",
      },
      dryRun: {
        label: "Prova",
        description: "Elenca solo le righe bloccate, senza modifiche",
      },
    },
    response: {
      candidates: "Righe bloccate",
      recovered: "Recuperate gratis",
      waiting: "In attesa di conferma dal fornitore",
      failed: "Segnate come fallite",
      generationIds: "ID generazione",
      executionTimeMs: "Tempo di esecuzione (ms)",
    },
    success: {
      title: "Passata completata",
      description: "Esecuzioni di Studio bloccate chiuse",
    },
  },
  errors: {
    server: {
      title: "Errore della passata",
      description: "La passata di pulizia di Studio non è riuscita",
    },
  },
  task: {
    name: "Pulitore orfani di Studio",
    description:
      "Ogni minuto: completa i media delle chat il cui processo è terminato e chiude le esecuzioni di Studio bloccate",
  },
};
