import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  cleanup: {
    tag: "Manutenzione",
    post: {
      title: "Pulizia dei blocchi di idempotenza",
      titleShort: "Pulizia blocchi",
      description:
        "Elimina a piccoli lotti i blocchi di idempotenza più vecchi di 24 ore",
      container: {
        title: "Esito della pulizia",
        description: "Blocchi scaduti eliminati in questa esecuzione",
      },
      response: {
        deleted: "Blocchi eliminati",
        batches: "Lotti",
        retentionHours: "Conservazione (ore)",
      },
      success: {
        title: "Blocchi ripuliti",
        description: "I blocchi di idempotenza scaduti sono stati eliminati",
      },
    },
    errors: {
      server: {
        title: "Pulizia non riuscita",
        description:
          "Non è stato possibile eliminare i blocchi di idempotenza scaduti. La prossima esecuzione riprova.",
      },
    },
    name: "Pulizia dei blocchi di idempotenza",
    description: "Eliminazione oraria dei blocchi di idempotenza scaduti",
  },
};
