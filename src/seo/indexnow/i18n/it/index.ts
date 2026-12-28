import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Invio IndexNow",
    titleShort: "IndexNow",
    description:
      "Segnala a Bing, Yandex, Seznam, Naver e Yep ogni URL nuovo o modificato della sitemap. Solo in produzione, salta gli URL già inviati.",
    tag: "SEO",
    fields: {
      force: {
        label: "Reinvia tutto",
        description:
          "Invia di nuovo ogni URL della sitemap, non solo quelli nuovi o modificati.",
      },
      dryRun: {
        label: "Prova",
        description: "Conta gli URL in attesa senza inviarli.",
      },
    },
    response: {
      status: "Stato",
      host: "Host",
      totalUrls: "URL della sitemap",
      pendingUrls: "URL in attesa",
      submittedUrls: "URL inviati",
      requests: "Richieste inviate",
    },
    errors: {
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi come admin per inviare URL.",
      },
      forbidden: {
        title: "Solo admin",
        description: "Solo gli admin possono inviare URL a IndexNow.",
      },
      server: {
        title: "Invio non riuscito",
        description:
          "IndexNow ha rifiutato l'invio o la sitemap non è stata generata. Controlla il log del server.",
      },
      unknown: {
        title: "Errore imprevisto",
        description: "Qualcosa è andato storto durante l'invio degli URL.",
      },
      validation: {
        title: "Dati non validi",
        description: "Controlla le opzioni.",
      },
      keyUnreachable: {
        title: "File della chiave irraggiungibile",
        description:
          "Il file della chiave IndexNow nella root del sito non ha risposto 200 con la chiave, quindi non è stato inviato nulla. Controlla il log del server.",
      },
      network: {
        title: "IndexNow non raggiungibile",
        description:
          "L'API IndexNow non ha risposto. La prossima esecuzione reinvia gli URL in attesa.",
      },
    },
    success: { title: "Fatto", description: "Esecuzione IndexNow completata." },
  },
  widget: {
    intro:
      "Controlla quali pagine della sitemap devono ancora essere inviate a IndexNow.",
    url: "URL della pagina",
    urlHelp:
      "Lascia vuoto il campo per controllare tutta la sitemap. Puoi anche inserire un URL completo o un percorso come /en-GLOBAL/story.",
    checkUrl: "Controlla questa pagina",
    checkSitemap: "Controlla gli URL in attesa",
    working: "Controllo della sitemap…",
    submissionOptions: "Opzioni di invio",
    clearUrl:
      "Cancella l’URL della pagina per inviare gli aggiornamenti della sitemap.",
    submitHelp: "Solo il sito in produzione può avvisare i motori di ricerca.",
    submit: "Invia gli URL nuovi e modificati",
    cancel: "Annulla",
    indexingNote:
      "IndexNow indica che un URL è stato inviato. Ogni motore di ricerca decide se indicizzarlo.",
    checkedUrl: "Pagina controllata",
    inSitemap: "Nella sitemap, in attesa di invio",
    alreadySent: "Questa versione è stata inviata a IndexNow",
    outsideSitemap: "Questa pagina non è presente nella sitemap",
  },
  enums: {
    status: {
      submitted: "Inviato",
      unchanged: "Niente di nuovo",
      dryRun: "Sitemap controllata",
      notProduction: "Saltato (non produzione)",
    },
  },
  task: {
    description:
      "Ogni 15 minuti: invia a IndexNow gli URL nuovi o modificati della sitemap (Bing, Yandex e partner).",
  },
};
