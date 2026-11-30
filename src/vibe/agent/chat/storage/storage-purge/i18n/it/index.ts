import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Manutenzione",
  },
  post: {
    title: "Pulizia archivio",
    titleShort: "Pulizia archivio",
    description:
      "Elimina i file salvati di account cancellati e di visitatori ospiti scaduti. Elabora la coda di pulizia e non fa nulla se è vuota.",
    container: {
      title: "Pulizia archivio",
      description: "Anteprima o esecuzione della coda di pulizia",
    },
    fields: {
      dryRun: {
        label: "Prova",
        description: "Conta i file interessati senza eliminarli",
      },
    },
    response: {
      pendingJobs: "Lavori in attesa",
      completedJobs: "Lavori completati",
      namespacesScanned: "Spazi analizzati",
      filesMatched: "File interessati",
      bytesMatched: "Byte interessati",
      filesDeleted: "File eliminati",
      bytesDeleted: "Byte eliminati",
      failed: "Falliti",
      scanComplete: "Scansione completa",
      executionTimeMs: "Tempo di esecuzione (ms)",
    },
    success: {
      title: "Pulizia fatta",
      description: "Pulizia archivio terminata",
    },
  },
  errors: {
    failed: "Pulizia archivio non riuscita: {{error}}",
    server: {
      title: "Errore di pulizia",
      description: "Pulizia archivio non riuscita",
    },
  },
  task: {
    name: "Pulizia archivio",
    description:
      "Eliminazione oraria dei file salvati di account cancellati e ospiti scaduti",
  },
};
