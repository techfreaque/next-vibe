import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Fai scadere i pagamenti in sospeso",
    titleShort: "Scadenza in sospeso",
    description:
      "Segna come scaduti i checkout rimasti non pagati troppo a lungo, così elenchi pagamenti e funnel mostrano numeri reali.",
    tag: "Pagamenti",
    container: {
      title: "Fai scadere i pagamenti in sospeso",
      description:
        "I checkout ancora in sospeso dopo la soglia non sono mai stati pagati",
    },
    fields: {
      olderThanHours: {
        label: "Più vecchi di (ore)",
        description:
          "Scadono i checkout in sospeso aperti più di queste ore fa",
      },
      dryRun: {
        label: "Prova",
        description: "Conta soltanto, non cambia nulla",
      },
    },
    response: {
      expiredCount: "Checkout scaduti",
      dryRun: "Prova",
    },
    errors: {
      unauthorized: {
        title: "Non autorizzato",
        description: "Accedi come admin per eseguirlo",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Solo gli admin possono far scadere i pagamenti",
      },
      server: {
        title: "Errore del server",
        description: "Impossibile far scadere i pagamenti in sospeso",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Qualcosa è andato storto",
      },
      validation: {
        title: "Dati non validi",
        description: "Controlla il numero di ore",
      },
    },
    success: {
      title: "Pagamenti in sospeso scaduti",
      description: "I checkout vecchi sono segnati come scaduti",
    },
  },
  task: {
    name: "Fai scadere i pagamenti in sospeso",
    description: "Ogni ora: i checkout ancora in sospeso dopo 24 ore scadono",
  },
};
