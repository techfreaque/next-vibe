import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Information",
  get: {
    title: "Leggi il contenuto di un URL",
    titleShort: "Leggi URL",
    description:
      "Leggi una pagina web come testo semplice o salva un file dal web nei tuoi documenti.",
    aiDescription:
      "Leggi il contenuto in Markdown o scarica il file originale tramite GET da un indirizzo HTTP o HTTPS noto (non accetta method, headers o body). Per trovare una pagina, usa prima web-search e inserisci qui l’URL del risultato. Il filtro facoltativo si applica al contenuto della pagina scelta. Per scaricare un file di dati dopo aver eseguito l’accesso (CSV, JSON, GeoJSON, XLSX, ZIP, PDF, fino a 50 MB), passa saveTo con un percorso Cortex come /documents/data/ (mantiene il nome del file) o /documents/data/shops.csv: il file grezzo viene salvato senza modifiche. Link di download: mostra sempre ogni link come link markdown [nome file](url), mai tra backtick o in un blocco di codice. Il link funziona nel browser con la sessione dell'utente (cookie), con un clic o in una nuova scheda; non è pensato per strumenti fetch o altre sessioni.",
    form: {
      title: "Parametri dell’URL",
      description: "Indica l’URL del contenuto",
    },
    fields: {
      url: {
        title: "URL",
        description:
          "L'URL completo, che inizia con http:// o https://. Il link di un file di questa chat inizia con /api/: copialo così com'è, senza aggiungere un dominio. Gli indirizzi privati e locali (come localhost o IP di rete locale) non sono raggiungibili. Per eseguire un’azione in questa app, cerca lo strumento adatto con tool-help.",
        placeholder: "https://example.com",
      },
      query: {
        title: "Filtro della pagina (facoltativo)",
        description:
          "Filtro regex applicato dopo il recupero di url (richiede url; per cercare sul web senza un URL, usa web-search). Restituisce solo i paragrafi che corrispondono al pattern, ordinati per numero di corrispondenze fino al limite di caratteri. Lascia vuoto per ricevere la pagina completa (troncata al centro se lunga). Sintassi: qualsiasi regex JS - 'authentication', '(login|signup)', 'class\\s+\\w+'. Una regex non valida ricade sulla ricerca letterale.",
        placeholder: "autenticazione",
      },
      saveTo: {
        title: "Salva come file (facoltativo)",
        description:
          "Percorso Cortex in cui salvare il file grezzo invece di leggerlo come testo, ad es. /documents/data/ o /documents/data/shops.csv. Fino a 50 MB. Per salvare i file devi accedere. Per leggere una pagina senza accedere, ometti saveTo.",
        placeholder: "/documents/data/",
      },
    },
    saveTo: {
      saved: "Salvato {{path}} ({{size}} byte, {{mimeType}}).",
      savedToChat: "File salvato ({{size}} byte, {{mimeType}}): {{url}}.",
      processHint: "Elaboralo con {{processor}}.",
      processUrlHint: "Passa questo URL a {{processor}} in files.",
    },
    response: {
      message: {
        title: "Messaggio",
        description: "Messaggio di stato sull'operazione fetch",
      },
      content: {
        title: "Contenuti",
        description: "Il contenuto estratto in formato markdown",
      },
      truncated: {
        title: "Truncated",
        description:
          "Se il contenuto è stato troncato a causa della dimensione",
      },
      truncatedNote: {
        title: "Nota di Trucco",
        description: "Dettagli sulla tronca e come ottenere più contenuti",
      },
      url: {
        title: "Visualizza l'originale",
        description: "La URL che è stata catturata",
      },
      statusCode: {
        title: "Codice di stato",
        description: "Codice di stato HTTP della risposta",
      },
      timeElapsed: {
        title: "Tempo trascorso (ms)",
        description:
          "Il tempo necessario per recuperare il contenuto in millisecondi",
      },
      savedPath: {
        title: "Salvato in",
        description: "Percorso Cortex del file salvato",
      },
      downloadUrl: {
        title: "Scarica il file",
        description: "Link al file salvato",
      },
      savedBytes: {
        title: "Dimensione (byte)",
        description: "Dimensione del file salvato",
      },
      savedMimeType: {
        title: "Tipo di file",
        description: "Tipo di contenuto del file salvato",
      },
    },
    errors: {
      mediaTooLarge:
        "Questo indirizzo è un file ({{mimeType}}) di {{size}} MB, non una pagina. Qui non si aprono file oltre {{limit}} MB. Usa un estratto più breve o una versione più leggera.",
      saveTo: {
        needsAccount:
          "Per salvare file serve un account gratuito. Registrati e poi chiedi di nuovo.",
        notWritable:
          "Salva i file sotto /documents/, per esempio /documents/data/ o /documents/data/shops.csv.",
        tooLargeMedia:
          "Il file supera {{limit}} MB, il massimo che si può salvare qui. Audio e video fino a {{mediaLimit}} MB non vanno salvati: passa questo link direttamente a {{tools}}.",
        tooLarge:
          "Il file supera {{limit}} MB, il massimo che si può salvare qui. Lo stesso indirizzo fallirà di nuovo: usa un estratto più piccolo o un link di download filtrato, oppure scarica tu il file dal suo indirizzo.",
        notPublic: "Si possono scaricare solo indirizzi http(s) pubblici.",
        robots:
          "Il file robots.txt del sito blocca il download automatico di questo file. Usa una fonte pubblica che consenta l’accesso automatizzato oppure allega una copia che puoi condividere.",
        httpStatus:
          "Il sito ha risposto HTTP {{status}} per questo file. Controlla il link o usa un'altra fonte.",
        empty:
          "Il sito ha restituito un file vuoto. Controlla il link per il download o usa un'altra fonte.",
        failed:
          "Non è stato possibile scaricare il file. Controlla il link o riprova più tardi.",
        storeFailed:
          "Il file è stato scaricato ma non è stato possibile salvarlo. Riprova.",
      },
      ownApiUrl:
        "Questo URL corrisponde a un endpoint dell’API di questa app. Usa {{tool}} per trovare lo strumento adatto all’azione che vuoi eseguire e richiamalo con i parametri indicati.",
      ownInstanceUrl:
        "Questa pagina fa parte dell'app e mostra dati dell'account, quindi non si può recuperare come una pagina web. Trova lo strumento adatto con {{tool}} (cortex-read per i file). Le pagine pubbliche dell'app, come guida, documentazione, prezzi e blog, si leggono dal loro URL senza parametri.",
      privateCortexFile:
        "Questo link apre un file privato di Cortex. Per leggerlo, usa {{tool}} con il percorso {{path}}.",
      privateStorageFile:
        "A questo link non c'è nessuno dei tuoi file, quindi non si può scaricare. Non costruire né indovinare un link: copialo tale e quale da questa chat o dal risultato di uno strumento. Per un documento di Cortex, indica il suo percorso in {{reader}}.",
      privateStorageFileNoTools:
        "A questo link non c'è nessuno dei tuoi file, quindi non si può scaricare. Non costruire né indovinare un link. Lavora con ciò che l'utente ha condiviso in questa chat.",
      ownStorageFileUnreadable:
        "Il file è salvato, ma in questo momento non si riesce a leggerlo. Riprova tra poco.",
      privateThread:
        "Questo link apre una chat. Usa {{tool}} con l’ID della chat per leggere i messaggi a cui il tuo account ha accesso.",
      validation: {
        title: "Errore di convalida",
        description: "La URL non è valida o manca",
      },
      internal: {
        title: "Errore di arresto",
        description:
          "Si è verificato un errore durante l'acquisizione della URL",
        // Dedicated key: `title` doubles as the generic errorTypes label, so the
        // detail placeholder lives here instead of leaking into those labels.
        detail: "Errore di arresto: {{message}}",
      },
      hostedRestricted:
        "Il servizio ospitato apre solo pagine pubbliche. Se hai l’autorizzazione, apri la pagina nel browser della [tua istanza]({{url}}).",
      hostedBrowserHint:
        "Prova ad aprire la pagina nel browser della [tua istanza]({{url}}).",
      robotsDisallowed:
        "Il file robots.txt del sito blocca l’accesso automatizzato a questo URL. Usa una fonte pubblica che consenta l’accesso automatizzato oppure allega una copia che puoi condividere.",
      robotsUnavailable:
        "Non è stato possibile leggere il file robots.txt del sito, quindi la pagina non è stata richiesta. Riprova più tardi o scegli un’altra fonte pubblica.",
      robotsConnectionReset:
        "Il sito ha interrotto la connessione prima che si potesse leggere il suo robots.txt, quindi la pagina non è stata richiesta. È così che alcuni siti respingono i lettori automatici, e riprovare difficilmente aiuta. Usa un’altra fonte pubblica.",
      directFileOverReadCap:
        "Questo indirizzo è un file di oltre {{limit}} MB, troppo grande per essere letto come pagina. Rileggerlo fallirà allo stesso modo: usa saveTo con un percorso Cortex per scaricarlo (fino a {{saveLimit}} MB).",
      directUnsupportedContent:
        "Questo URL restituisce un file che il lettore di pagine non può elaborare. Indica un percorso Cortex in saveTo per scaricarlo.",
      scraperUnavailable:
        "Il servizio non è riuscito a caricare la pagina. Riprova più tardi o usa un’altra fonte.",
      target: {
        emptyBody:
          "Questo URL ha restituito una risposta vuota. Usa un link che apra direttamente la pagina che vuoi leggere.",
        noContent:
          "Questo indirizzo non restituisce contenuti (HTTP 204). Usa il link diretto alla pagina che vuoi leggere.",
        httpStatus:
          "Il sito ha restituito il codice HTTP {{status}}. Riprova più tardi o usa un’altra fonte.",
        network: {
          timeout:
            "Il sito non ha risposto in tempo. Riprova più tardi o usa un’altra fonte.",
          dns: "A questo indirizzo non è stato trovato nessun sito. Non tirare a indovinare: cerca il sito o controlla come è scritto il link.",
          tls: "Impossibile stabilire una connessione sicura con il sito. Controlla il link o usa un’altra fonte.",
          reset:
            "La connessione al sito è stata interrotta. Riprova più tardi o usa un’altra fonte.",
        },
        badRequest:
          "Il sito ha rifiutato la richiesta (HTTP 400). Controlla il link e i suoi parametri.",
        browserVerification:
          "Il sito blocca i lettori automatici con una verifica, quindi questa pagina non si può leggere. Ripetere la richiesta non serve. Usa invece un risultato di ricerca o un’altra fonte pubblica.",
        authenticationRequired:
          "Il sito richiede l’accesso (HTTP 401). Ripetere la richiesta non serve. Usa invece un link pubblico, un risultato di ricerca o un’altra fonte.",
        accessDenied:
          "Il sito ha negato l’accesso (HTTP 403). Ripetere la richiesta non serve. Usa invece un risultato di ricerca o un’altra fonte pubblica.",
        notFound:
          "A questo indirizzo il sito non ha nessuna pagina (HTTP 404). Non tirare a indovinare: cerca la pagina o usa un link dai risultati di ricerca.",
        methodNotAllowed:
          "Il sito ha rifiutato la richiesta GET (HTTP 405). Usa un link che apre il contenuto direttamente nel browser.",
      },
      notConfigured: {
        title:
          "La chiave {{label}} API non è configurata. Aggiungi {{envKey}} = <your-key> al tuo file.env. Ottieni la tua chiave a {{url}}",
        description: "Impostare {{label}} per recuperare le pagine web",
      },
      timeout: {
        title: "Tempo libero",
        description: "Il fetch URL è in tempo",
        detail:
          "E' stato arrestato {{url}}. La pagina può essere troppo lenta o non disponibile.",
      },
    },
    success: {
      title: "Risparmio di successo",
      description: "Il contenuto di URL è stato recuperato con successo",
      detail: "Preso {{url}}",
      mediaFile:
        "Questo indirizzo è un file ({{mimeType}}), non una pagina. Passalo a {{tool}} per vedere o ascoltare il contenuto.",
    },
  },
  tags: {
    scraping: "Scraping",
    web: "Web",
    content: "Contenuti",
  },
  cleanup: {
    post: {
      title: "URL Pulizie di Cache",
      titleShort: "URL Pulizie di Cache",
      description: "Eliminare i file di cache URL stale più vecchi di 7 giorni",
      container: {
        title: "Risultati di pulizia",
        description: "Riepilogo dei file cancellati della cache",
      },
      response: {
        deletedCount: "File eliminati",
        totalScanned: "Totale scannerizzato",
        retentionDays: "Giorni di detenzione",
      },
      success: {
        title: "Cache Cleaned",
        description: "I file di cache Stale URL sono stati rimossi",
      },
    },
    errors: {
      server: {
        title: "Errore di pulizia",
        description:
          "Si è verificato un errore durante la pulizia della cache URL",
      },
    },
    name: "Pulizia della cache degli URL",
    description:
      "Elimina ogni settimana i file obsoleti dalla cache degli URL.",
  },
};
