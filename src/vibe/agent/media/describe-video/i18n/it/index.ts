import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    vision: "Visione",
    ai: "IA",
  },
  post: {
    title: "Descrivere il video",
    titleShort: "Descrivere il video",
    dynamicTitle: "Descrivi: {{filename}}",
    description:
      "Scopri a parole che cosa succede in un video. Lo guarda il modello di visione delle tue impostazioni.",
    aiDescription:
      "Descrivi un video con il modello di visione selezionato nelle impostazioni. Copia i percorsi dei file carattere per carattere da un imageUrl, videoUrl, audioUrl o fileUrl che ti è stato mostrato; non digitare né ricostruire mai un ID di file. Accetta solo fileUrl e context: non esiste il campo model e una chiamata non può scegliere un altro modello.",
    fileUrl: {
      label: "Video di URL",
      description:
        "Il file video: un videoUrl o il percorso di un allegato di questa chat, oppure un link diretto a un file MP4 o WebM. Una pagina che mostra un video (TikTok, YouTube, un post) non è un file.",
    },
    context: {
      label: "Contesto",
      description: "contesto opzionale per guidare la descrizione",
      placeholder: "Descrivi questo video incentrato su...",
    },
    submitButton: {
      label: "Descrivere il video",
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
        description: "Si prega di fornire un video valido URL",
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
        description: "Il video non è stato trovato",
      },
      server_error: {
        title: "Errore del server",
        description:
          "Un errore inaspettato si è verificato durante la descrizione video",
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
      noVisionModel: "Nessun modello di visione video è configurato",
      inlineVideoSizeLimit:
        "Il video è troppo grande per essere inviato al modello di visione.",
      descriptionFailed: "Impossibile descrivere il video: {{error}}",
      contentRefused:
        "{{model}} si è rifiutato di descrivere questo video. Questi modelli possono descriverlo: {{models}}. Chiedi all'utente di sceglierne uno come modello video, poi riprova.",
      pickedModelUnavailable:
        "Il tuo modello per i video {{model}} qui al momento non è disponibile. Questi modelli descrivono i video: {{models}}. Scegline uno e riprova.",
      insufficientCredits:
        "Crediti insufficienti. Saldo: {{balance}}, minimo richiesto: {{minimum}}.",
      balanceCheckFailed: "Impossibile verificare il saldo dei crediti",
      unplayableVideo:
        "Questo file non ha immagini video riproducibili (solo audio o un video senza fotogrammi), quindi non si può descrivere. Invia un MP4 o WebM con riprese vere.",
      stillImageNotVideo:
        "Questo file è un'immagine fissa, non un video. Per le immagini usa describe_image.",
      webPageNotVideo:
        "Questo link ha restituito una pagina web, non un file video. Passa un URL diretto MP4 o WebM oppure chiedi all'utente di caricare il video.",
      creditsFailed: "Impossibile scalare i crediti",
    },
    success: {
      title: "Video Descritto",
      description: "Il video è stato descritto con successo",
    },
  },
};
