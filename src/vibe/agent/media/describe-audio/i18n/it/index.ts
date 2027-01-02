import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "Audio",
    analysis: "Analisi",
    ai: "AI",
  },
  post: {
    title: "Descrivi audio",
    titleShort: "Descrivi audio",
    dynamicTitle: "Ascolto: {{filename}}",
    description:
      "Scopri che cosa si dice o si suona in una registrazione e se l'audio è pulito.",
    aiDescription:
      "Fa ascoltare un file audio a un modello AI in grado di gestire il suono e restituisce una descrizione scritta: cosa viene detto, voci, musica, rumori, più un controllo qualità (suono ovattato o spento, distorsione, fruscio, artefatti, click, parole tagliate) con timestamp e un verdetto in una riga. Serve a controllare le clip di sintesi vocale prima di unirle con concat_audio. Passa fileUrl: l'audioUrl esatto di un file creato o caricato qui, oppure un link audio HTTP(S) diretto. Usa context per dire a cosa fare attenzione. Addebitato al prezzo per token del modello. Copia i percorsi dei file carattere per carattere da un imageUrl, videoUrl, audioUrl o fileUrl che ti è stato mostrato; non digitare né ricostruire mai un ID di file. Accetta solo fileUrl e context: non esiste il campo model e una chiamata non può scegliere un altro modello.",
    fileUrl: {
      label: "URL audio",
      description:
        "Il file audio: un audioUrl o il percorso di un allegato di questa chat, oppure un link diretto a un file audio. Una pagina con un player (Spotify, SoundCloud, YouTube) non è un file.",
    },
    context: {
      label: "A cosa fare attenzione",
      description:
        "Facoltativo: orienta il controllo, per esempio su un problema preciso",
      placeholder: "Controlla se la voce suona ovattata...",
    },
    submitButton: {
      label: "Descrivi audio",
      loadingText: "In ascolto...",
    },
    response: {
      text: "Descrizione",
      model: "Modello usato",
      creditCost: "Crediti usati",
    },
    errors: {
      authenticatedAudioLink:
        "Carica qui il file audio e usa il link del caricamento, oppure fornisci un link diretto all’audio che si apra senza accedere.",
      validation_failed: {
        title: "Controlla il link",
        description: "Indica un link audio valido",
      },
      network_error: {
        title: "Errore di rete",
        description: "Impossibile raggiungere il modello audio",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi per usare questo strumento",
      },
      forbidden: {
        title: "Non consentito",
        description: "Non hai i permessi per questo strumento",
      },
      not_found: {
        title: "Audio non trovato",
        description: "Il file audio non è stato trovato o non è tuo",
      },
      server_error: {
        title: "Errore del server",
        description: "Qualcosa è andato storto durante l'ascolto",
      },
      unknown_error: {
        title: "Errore sconosciuto",
        description: "Non è stato possibile descrivere l'audio",
      },
      unsaved_changes: {
        title: "Modifiche non salvate",
        description: "Prima salva le modifiche",
      },
      conflict: {
        title: "Conflitto",
        description:
          "Un'altra richiesta ha modificato questo dato nello stesso momento",
      },
      noVisionModel:
        "Per questo account non è configurato nessun modello audio",
      audioPayloadTooLarge:
        "Il file audio è troppo grande per {{model}}. Carica un file più piccolo o usa un estratto più breve.",
      descriptionFailed: "Non è stato possibile descrivere l'audio: {{error}}",
      contentRefused:
        "{{model}} si è rifiutato di descrivere questo audio. Questi modelli possono descriverlo: {{models}}. Chiedi all'utente di sceglierne uno come modello audio, poi riprova.",
      pickedModelUnavailable:
        "Il tuo modello per l'audio {{model}} qui al momento non è disponibile. Questi modelli descrivono l'audio: {{models}}. Scegline uno e riprova.",
      insufficientCredits:
        "Crediti insufficienti. Saldo: {{balance}}, necessari: {{minimum}}",
      balanceCheckFailed: "Non è stato possibile verificare il saldo crediti",
      creditsFailed: "Non è stato possibile addebitare i crediti",
    },
    success: {
      title: "Audio descritto",
      description: "Ecco cosa ha sentito il modello",
    },
  },
};
