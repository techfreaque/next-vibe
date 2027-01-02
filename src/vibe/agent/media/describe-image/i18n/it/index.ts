import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Immagine",
    vision: "Visione",
    ai: "IA",
  },
  post: {
    title: "Descrivere l'immagine",
    titleShort: "Descrivere l'immagine",
    dynamicTitle: "Descrivi: {{filename}}",
    description:
      "Scopri a parole che cosa mostra un'immagine. La guarda il modello di visione delle tue impostazioni.",
    aiDescription:
      "Descrivi un’immagine con il modello di visione selezionato nelle impostazioni. Copia i percorsi dei file carattere per carattere da un imageUrl, videoUrl, audioUrl o fileUrl che ti è stato mostrato; non digitare né ricostruire mai un ID di file. Accetta solo fileUrl e context: non esiste il campo model e una chiamata non può scegliere un altro modello.",
    fileUrl: {
      label: "Immagine URL",
      description:
        "URL o percorso obbligatorio dell'immagine. Copia esattamente il percorso dell'allegato, il percorso Cortex, imageUrl o l'URL HTTP(S) diretto dell'immagine (non una pagina web); non chiamare describe_image senza.",
    },
    context: {
      label: "Contesto",
      description: "contesto opzionale per guidare la descrizione",
      placeholder: "Descrivi questa immagine concentrandosi su...",
    },
    submitButton: {
      label: "Descrivere l'immagine",
      loadingText: "Descrittura...",
    },
    response: {
      text: "Designazione",
      model: "Modello usato",
      creditCost: "Crediti utilizzati",
    },
    errors: {
      validation_failed: {
        title: "Errore di convalida",
        description:
          "Carica l’immagine o fornisci un link diretto a un’immagine accessibile pubblicamente.",
      },
      network_error: {
        title: "Errore di rete",
        description: "Non è riuscito a connettersi al servizio di visione",
      },
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Si prega di firmare per utilizzare questa funzione",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Non hai il permesso di usare questa funzione",
      },
      not_found: {
        title: "Non trovato",
        description: "L'immagine non è stata trovata",
      },
      remoteDownloadTimedOut:
        "Il download dell’immagine è scaduto. Carica l’immagine o invia un altro link diretto al file originale.",
      server_error: {
        title: "Errore del server",
        description:
          "Un errore inaspettato si è verificato durante la descrizione dell'immagine",
      },
      unknown_error: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore sconosciuto",
      },
      unsaved_changes: {
        title: "Modifiche non salvate",
        description: "Si prega di salvare le modifiche prima di descrivere",
      },
      conflict: {
        title: "Conflitto",
        description: "Si è verificato un conflitto",
      },
      noVisionModel: "Nessun modello di visione dell'immagine è configurato",
      descriptionFailed: "Non descritto l'immagine: {{error}}",
      contentRefused:
        "{{model}} si è rifiutato di descrivere questa immagine. Questi modelli possono descriverla: {{models}}. Chiedi all'utente di sceglierne uno come modello per le immagini, poi riprova.",
      pickedModelUnavailable:
        "Il tuo modello per le immagini {{model}} qui al momento non è disponibile. Questi modelli descrivono le immagini: {{models}}. Scegline uno e riprova.",
      insufficientCredits:
        "Crediti insufficienti. Saldo: {{balance}}, minimo richiesto: {{minimum}}.",
      balanceCheckFailed: "Non è riuscito a controllare il saldo di credito",
      creditsFailed: "Non è riuscito a dedurre i crediti",
    },
    success: {
      title: "Immagine Descritto",
      description: "L'immagine è stata descritta con successo",
    },
  },
};
