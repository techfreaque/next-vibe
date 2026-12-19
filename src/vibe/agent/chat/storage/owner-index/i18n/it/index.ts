import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Manutenzione",
  },
  post: {
    title: "Completa l'indice dei proprietari dei file",
    titleShort: "Indice proprietari",
    description:
      "Esamina tutti i file salvati e registra a quale account o ospite appartiene ciascuno. Così l'eliminazione di un account trova i suoi file senza scansionare tutto lo spazio. Una prova conta solo i file senza voce.",
    container: {
      title: "Indice proprietari dei file",
      description: "Conta o scrivi le voci mancanti",
    },
    fields: {
      dryRun: {
        label: "Prova",
        description:
          "Conta i file senza proprietario registrato, senza scrivere nulla",
      },
    },
    response: {
      namespacesScanned: "Cartelle esaminate",
      filesScanned: "File esaminati",
      ownedFiles: "File con proprietario",
      missingRows: "Voci mancanti",
      rowsWritten: "Voci scritte",
      scanComplete: "Scansione completa",
      executionTimeMs: "Tempo di esecuzione (ms)",
    },
    success: {
      title: "Indice completato",
      description: "Scansione dell'indice proprietari terminata",
    },
  },
  errors: {
    failed: "Indice proprietari non riuscito: {{error}}",
    server: {
      title: "Errore indice",
      description: "Impossibile completare l'indice dei proprietari",
    },
  },
};
