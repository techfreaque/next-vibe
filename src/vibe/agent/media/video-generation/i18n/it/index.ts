import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    generation: "Generazione",
    ai: "IA",
  },
  post: {
    capabilities: {
      textOnly: "Solo testo",
      startFrame: "Immagine iniziale",
      startEndFrame: "Immagine iniziale e finale",
      startFrameRequired: "Serve un'immagine iniziale",
      guideImages: "Immagini guida",
      sourceVideo: "Modifica un video",
      audio: "Traccia audio",
      maxSeconds: "Fino a {{seconds}} s",
      uncensored: "Senza censura",
      open: "Moderazione leggera",
      mainstream: "Moderato",
      removeFrames: "Togli le immagini",
      textOnlyWithImage:
        "{{model}} accetta solo testo. Togli l'immagine o scegli un modello che accetta un'immagine iniziale.",
      noEndFrameWithImage:
        "{{model}} non accetta un'immagine finale. Toglila o scegli un modello con immagine iniziale e finale.",
    },
    title: "Generare video",
    titleShort: "Generare video",
    dynamicTitle: "Video: {{prompt}}",
    description:
      'Usa l’id esatto restituito da models (modelType=video). Ometti model per usare il modello predefinito salvato. Generare un video da un prompt dei testi. Utilizzare lo strumento dei modelli (modelType =video) per vedere tutti i modelli video con le loro capacità: supportedDurations (valida clip lunghezze in secondi), supportedAspectRatios, supportedFrameImages (first_frame / last_frame = supporto immagine-video). Passare frameReferences per guidare il video: il ruolo "primo" indica la cornice di apertura e il ruolo "ultimo" pin il frame di chiusura. sia MUST essere URL immagine (solo sui modelli con supporto last_frame); ruolo "riferimento" (o nessun ruolo) alimenta un\'immagine guida, audio o video asset. Passare negativePrompt sui modelli che lo supportano. Restituisce videoUrl. Copia i percorsi dei file carattere per carattere da un imageUrl, videoUrl, audioUrl o fileUrl che ti è stato mostrato; non digitare né ricostruire mai un ID di file.',
    form: {
      title: "Generazione di video",
      description: "Inserire un prompt per generare un video",
    },
    prompt: {
      label: "Prompt",
      description: "Descrivi il video che vuoi generare",
      placeholder:
        "Un colpo cinematografico di un lago di montagna al tramonto...",
    },
    model: {
      label: "Modello",
      description:
        "Video model id. Lascia vuoto per impostazione utente. Utilizzare lo strumento dei modelli (modelType =video) per sfogliare i modelli e le loro capacità.",
    },
    duration: {
      label: "Durata",
      description: "Lunghezza della clip video generata",
      short: "Breve (~5s)",
      medium: "Mezzo (~10s)",
      long: "Lungo (~15s)",
    },
    aspectRatio: {
      label: "Aspect Ratio",
      description:
        'Rapporto d\'aspetto del video. Lascia vuoto per il predefinito salvato nello Studio; "auto" non ne invia nessuno e decide il modello.',
    },
    resolution: {
      label: "Risoluzione",
      description: "Risoluzione video in uscita",
    },
    frameReferences: {
      label: "Referenze dei frame",
      description:
        "Ogni riferimento ha il formato { url, role }. Indica URL diretti di file multimediali, percorsi di allegati della chat o percorsi caricati in Cortex, non link di pagine web. Copia l’URL o il percorso completo alla lettera: un semplice nome di file non è un link. Usa l’URL di un’immagine con 'first' per il fotogramma iniziale o 'last' per quello finale. Controlla supportedFrameImages del modello scelto in models (modelType=video). Usa 'reference' o ometti il ruolo per fornire un’immagine, un file audio o un video di riferimento. Per audio e video, inputs deve includere rispettivamente 'audio' o 'video'.",
      placeholder: "https://example.com/first-frame.jpg",
    },
    negativePrompt: {
      label: "Prompt negativo",
      description:
        "Cosa escludere dal video. Solo inviato a modelli che accettano negative_prompt o negativePrompt. ignorato altrimenti.",
      placeholder: "sfocato, di bassa qualità, distorto...",
    },

    download: "Scarica",
    generatingNote: "La generazione di video può richiedere 1-3 minuti",
    backButton: {
      label: "Indietro",
    },
    submitButton: {
      text: "Generare video",
      label: "Generare video",
      loadingText: "Generando...",
    },
    response: {
      videoUrl: "Video generato URL",
      creditCost: "Crediti utilizzati",
      durationSeconds: "Durata in pochi secondi",
      jobId: "Lavoro asincastro ID",
    },
    errors: {
      promptTooLong:
        "{{model}} accetta prompt fino a {{limit}} caratteri. Il tuo ne ha {{length}}. Accorcialo o scegli un modello con un limite più alto.",
      referenceNotImage:
        "Il link di {{host}} apre una pagina web, non un file immagine. Usa un link diretto all'immagine (tasto destro, copia indirizzo immagine) o carica l'immagine.",
      referenceUnreachable:
        "Il link dell'immagine su {{host}} non si carica (HTTP {{status}}). Controlla il link o carica l'immagine. Non ti è stato addebitato nulla.",
      modelDiscontinued:
        "{{model}} è stato ritirato dal fornitore e non genera più. Scegli un altro modello video. Non ti è stato addebitato nulla.",
      referenceStagingFailed:
        "Il fornitore video non è riuscito a ricevere l'immagine di partenza. Riprova o scegli un altro modello video. Non ti è stato addebitato nulla.",
      referenceUnavailable:
        "L'immagine di ingresso non è disponibile. E 'stato cancellato, o appartiene a una chat che non si può aprire. Utilizzare un'immagine da questa chat o caricarlo di nuovo.",
      validation_failed: {
        title: "Errore di convalida",
        description: "Controllare il prompt e le impostazioni",
      },
      network_error: {
        title: "Errore di rete",
        description:
          "Non è riuscito a connettersi al servizio di generazione video",
      },
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Registrati per generare video",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Non hai il permesso di usare questa funzione",
      },
      not_found: {
        title: "Non trovato",
        description: "Il modello richiesto non è stato trovato",
      },
      server_error: {
        title: "Errore del server",
        description:
          "Un errore inaspettato si è verificato durante la generazione di video",
      },
      unknown_error: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore sconosciuto",
      },
      unsaved_changes: {
        title: "Modifiche non salvate",
        description: "Si prega di salvare le modifiche prima di generare",
      },
      conflict: {
        title: "Conflitto",
        description:
          "Un conflitto si è verificato durante la generazione di video",
      },
      notAVideoModel:
        "Il modello selezionato non supporta la generazione video. Seleziona un modello video.",
      notConfigured:
        "{{label}} non è configurato. Aggiungi {{envKey}} al tuo file.env. Ottieni la tua chiave a {{url}}",
      providerUnsupported: "{{label}} non è ancora supportato",
      pickedModelUnavailable:
        "{{model}} al momento non può creare video: nessun fornitore lo offre. Modelli che possono farlo: {{models}}. Scegline uno e riprova.",
      modelUnavailable:
        "Questo modello è temporaneamente non disponibile. Scegli un altro modello.",
      insufficientCredits:
        "Crediti insufficienti. Saldo: {{balance}}, minimo richiesto: {{minimum}}.",
      balanceCheckFailed: "Non è riuscito a controllare il saldo di credito",
      unsupportedDuration:
        "Il modello {{model}} non supporta la durata {{duration}}. Durata supportata: {{supported}}",
      unsupportedAspectRatio:
        "Il modello {{model}} non supporta il rapporto di aspetto {{aspectRatio}}. Rapporti supportati: {{supported}}",
      unsupportedResolution:
        "Il modello {{model}} non supporta la risoluzione {{resolution}}. Risoluzione supportata: {{supported}}",
      generationFailed: "La generazione video non è riuscita: {{error}}",
      providerError: "Errore del fornitore di video: {{error}}",
      noVideoUrl: "Nessun video URL restituito dal fornitore",
      generationFailedUnknown:
        "La generazione di video è fallita e il fornitore non ha dato ragione",
      providerErrorUnknown:
        "Il fornitore di video non è riuscito senza un messaggio di errore",
      nonJsonResponse:
        "Il fornitore di video ha restituito una risposta non JSON (HTTP {{status}}): {{body}}",
      providerHttpError:
        "Il fornitore di video ha restituito HTTP {{status}}: {{body}}",
      jobFailedStatus: "Il lavoro video si è concluso con lo stato: {{status}}",
      requestAborted: "La generazione di video è stata abortita",
      requestTimedOut: "Timed out in attesa di generazione video",
      providerPolicyRefused:
        "Il fornitore video ha rifiutato la richiesta in base alle sue regole sui contenuti. Non è stato addebitato alcun credito.",
      providerPolicyRefusedTool:
        "Il fornitore video ha rifiutato la richiesta in base alle sue regole sui contenuti. Non è stato addebitato alcun credito. Spiega il motivo del rifiuto. Prima di riprovare, aspetta che la persona indichi cosa cambiare.",
      contentRejected:
        "Il filtro dei contenuti del fornitore di video ha rifiutato questo prompt: {{error}}. Questo modello rifiuterà di nuovo lo stesso prompt, quindi non inviarlo invariato. Modelli meno filtrati: {{models}}. Proponine uno all'utente o riformula il prompt. Non ti è stato addebitato nulla.",
      contentRejectedNoAlternative:
        "Il filtro dei contenuti del fornitore di video ha rifiutato questo prompt: {{error}}. Questo modello rifiuterà di nuovo lo stesso prompt, quindi non inviarlo invariato. Riformula il prompt. Non ti è stato addebitato nulla.",
      providerAccountUnavailable:
        "Questo modello al momento non è disponibile per un problema da parte nostra. Scegli un altro modello o riprova più tardi. Non ti è stato addebitato nessun credito.",
      providerOutage:
        "Il fornitore di video è scaricato o sovraccaricato in questo momento: {{error}}. E' un'estrazione, non un rifiuto. Riprova tra un minuto o scegli un altro modello. Non sei stato accusato.",
      consentRequired:
        "Il fornitore di video desidera una conferma del consenso per i volti reali nell'ingresso: {{error}}. Utilizzare un'immagine senza la faccia di una persona reale, o scegliere un altro modello video. Non sei stato accusato.",
      storageFailed:
        "Il video è stato generato ma non poteva essere salvato. Non sei stato accusato. Riprova.",
      creditsFailed:
        "Non è riuscito a dedurre i crediti per la generazione video",
      referenceImagesUnsupported:
        "{{model}} accetta una sola immagine e la usa come fotogramma iniziale. Inviane una sola o scegli un modello video che ne gestisce di più. Non ti è stato addebitato nulla.",
      audioReferenceUnsupported:
        "{{model}} non accetta file audio di riferimento. Controlla inputs in models (modelType=video) e scegli un modello che accetta 'audio' oppure rimuovi il file audio. Non ti è stato addebitato nulla.",
      videoReferenceUnsupported:
        "{{model}} non accetta video di riferimento. Controlla inputs in models (modelType=video) e scegli un modello che accetta 'video' oppure rimuovi il video di riferimento. Non ti è stato addebitato nulla.",
      imageRequiredForModel:
        "{{model}} anima un'immagine. Aggiungi un'immagine iniziale, poi genera di nuovo.",
      inputMediaRequired:
        "Questo modello richiede un'immagine di input URL. Incolla un link di immagine per animarlo.",
      imageInputUnsupported:
        "Il modello video {{model}} ha rifiutato l'immagine. Scegli un modello che accetta un'immagine iniziale (il parametro model di generate_video indica cosa accetta ogni modello) oppure togli l'immagine.",
      modelTextOnly:
        "{{model}} accetta solo testo, nessuna immagine iniziale. Modelli che accettano un'immagine iniziale: {{models}}. Togli l'immagine o scegline uno. Non ti è stato addebitato nulla.",
      modelNoEndFrame:
        "{{model}} accetta un'immagine iniziale, ma non una finale. Modelli con immagine iniziale e finale: {{models}}. Togli l'immagine finale o scegline uno. Non ti è stato addebitato nulla.",
    },
    success: {
      title: "Video Generato",
      description: "Il tuo video è stato generato con successo",
    },
  },
};
