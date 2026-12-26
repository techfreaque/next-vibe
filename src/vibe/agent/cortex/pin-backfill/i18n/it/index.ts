import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { maintenance: "Manutenzione" },
  post: {
    title: "Fissa i file di regole salvati",
    titleShort: "Fissa le regole",
    description:
      "Fissa i file di regole salvati in Cortex prima che venissero fissati da soli, così le regole valgono in ogni conversazione. I file che qualcuno ha sbloccato o archiviato restano come sono. La prova conta soltanto.",
    container: {
      title: "File di regole",
      description: "Conta o fissa i file di regole non fissati",
    },
    fields: {
      dryRun: {
        label: "Prova",
        description: "Conta i file senza modificare nulla",
      },
      userId: {
        label: "ID account",
        description: "Solo questo account. Vuoto: tutti",
      },
    },
    response: {
      files: "File non fissati",
      users: "Account",
      filesOverLimit: "File oltre il limite del prompt",
      filesPinned: "File fissati",
    },
    success: { title: "Fatto", description: "File di regole controllati" },
  },
  errors: {
    server: {
      title: "Operazione non riuscita",
      description: "Non è stato possibile fissare i file di regole",
    },
  },
};
