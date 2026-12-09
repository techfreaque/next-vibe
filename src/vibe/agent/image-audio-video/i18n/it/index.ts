import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    audio: "Audio",
    ai: "AI",
  },
  post: {
    title: "Immagine + audio in video",
    titleShort: "Immagine + audio",
    description:
      "Trasforma un'immagine e un file audio in un video MP4: l'immagine resta sullo schermo per tutta la durata dell'audio. Nessun modello video, nessun costo: i file vengono solo combinati. Perfetto per capitoli di audiolibri, podcast o canzoni con copertina. Passa imageUrl e audioUrl: gli URL esatti di un'immagine e di un file audio creati qui o caricati da questo utente (file di altre persone e link esterni vengono rifiutati). Il video è in H.264 + AAC e dura quanto l'audio (massimo 2 ore); le immagini grandi vengono ridotte a 1920 px. Gratis. Restituisce videoUrl, durationSeconds, width e height.",
    imageUrl: {
      label: "Immagine",
      description:
        "Link dell'immagine da mostrare. Solo immagini tue: create o caricate nelle tue chat o nello studio.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    audioUrl: {
      label: "Audio",
      description:
        "Link della traccia audio. Il video dura esattamente quanto questo audio.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
    },
    backButton: {
      label: "Indietro",
    },
    submitButton: {
      label: "Crea video",
      loadingText: "Creazione del video...",
    },
    response: {
      videoUrl: "Video",
      durationSeconds: "Durata in secondi",
      width: "Larghezza",
      height: "Altezza",
    },
    errors: {
      validation_failed: {
        title: "Controlla i file",
        description: "Indica un link immagine e un link audio.",
      },
      network_error: {
        title: "Errore di rete",
        description: "Impossibile raggiungere il server.",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi per creare un video.",
      },
      forbidden: {
        title: "Non consentito",
        description: "Non hai i permessi per questo strumento.",
      },
      not_found: {
        title: "File non trovato",
        description: "L'immagine o l'audio non esiste o non è tuo.",
      },
      server_error: {
        title: "Errore del server",
        description: "Qualcosa è andato storto durante la creazione del video.",
      },
      unknown_error: {
        title: "Errore sconosciuto",
        description: "Non è stato possibile creare il video.",
      },
      unsaved_changes: {
        title: "Modifiche non salvate",
        description: "Prima salva le modifiche.",
      },
      conflict: {
        title: "Conflitto",
        description:
          "Un'altra richiesta ha modificato questo dato nello stesso momento.",
      },
      imageUnavailable:
        "Impossibile aprire l'immagine. Usa l'URL esatto di un'immagine creata o caricata qui.",
      audioUnavailable:
        "Impossibile aprire l'audio. Usa l'URL esatto di un file audio creato o caricato qui.",
      notImage:
        "Il file immagine non è un'immagine fissa. Usa PNG, JPEG o WebP.",
      notAudio:
        "Il file audio non ha una traccia che questo strumento sa leggere.",
      imageTooLarge: "L'immagine supera {{limit}} MB.",
      audioTooLarge: "L'audio supera {{limit}} MB.",
      tooLong: "L'audio dura {{minutes}} minuti. Il limite è {{limit}} minuti.",
      ffmpegMissing:
        "La creazione video non è ancora configurata su questo server (manca ffmpeg).",
      muxFailed: "Non è stato possibile creare il video. Riprova.",
      storeFailed: "Non è stato possibile salvare il video. Riprova.",
    },
    success: {
      title: "Video pronto",
      description: "Immagine e audio ora sono un unico video.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    size: "{{width}} x {{height}}",
    free: "Gratis",
    download: "Scarica",
    working: "Sto creando il tuo video...",
  },
};
