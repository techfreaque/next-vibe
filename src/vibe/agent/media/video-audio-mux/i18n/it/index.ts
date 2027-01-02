import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    audio: "Audio",
    ai: "IA",
  },
  post: {
    title: "Video + Audio",
    titleShort: "Video + Audio",
    description:
      "Aggiungi musica o una voce a un video, o sostituiscine l'audio. Gratis.",
    aiDescription:
      "Combina una clip video e una traccia audio in un unico MP4 (H.264 + AAC stereo 48 kHz con faststart). Utile per aggiungere musica o voce a clip mute oppure sostituire o mixare l'audio esistente. Passa inputVideoUrl e audioUrl dei tuoi file. Opzioni: audioMode (replace/mix), audioVolume (0-4), videoAudioVolume (0-4), audioFit (trim/loop). Max 30 minuti. Gratis, senza IA. Copia i percorsi dei file carattere per carattere da un imageUrl, videoUrl, audioUrl o fileUrl che ti è stato mostrato; non digitare né ricostruire mai un ID di file.",
    inputVideoUrl: {
      label: "Video",
      description:
        "Link alla tua clip video: un file creato o caricato nelle chat o nello studio.",
      placeholder: "/api/it-IT/vibe/agent/chat/threads/files/...mp4",
    },
    audioUrl: {
      label: "Audio",
      description:
        "Link alla tua traccia audio (musica, voce o effetto sonoro).",
      placeholder: "/api/it-IT/vibe/agent/chat/threads/files/...mp3",
    },
    audioMode: {
      label: "Modalità audio",
      description:
        "Sostituisci rimuove l'audio esistente del video. Mixa unisce il nuovo audio con quello originale.",
      options: {
        replace: "Sostituisci audio video (predefinito)",
        mix: "Mixa con audio video esistente",
      },
    },
    audioFit: {
      label: "Adatta audio al video",
      description:
        "Taglia accorcia l'audio più lungo (o aggiunge silenzio). Ripeti in loop ripete l'audio breve fino alla fine del video.",
      options: {
        trim: "Taglia / riempi alla durata video (predefinito)",
        loop: "Ripeti audio per tutto il video",
      },
    },
    audioVolume: {
      label: "Volume audio aggiunto",
      description:
        "Moltiplicatore volume per la traccia aggiunta (0 a 4, predefinito 1.0, es. 0.3 per musica di sottofondo).",
    },
    videoAudioVolume: {
      label: "Volume audio video originale",
      description:
        "Moltiplicatore volume per l'audio originale durante il mixaggio (0 a 4, predefinito 1.0).",
    },
    backButton: {
      label: "Indietro",
    },
    submitButton: {
      label: "Combina video e audio",
      loadingText: "Combinazione...",
    },
    response: {
      videoUrl: "Video combinato",
      durationSeconds: "Durata in secondi",
      width: "Larghezza",
      height: "Altezza",
      appliedAudioMode: "Modalità audio",
      mixedExistingAudio: "Mixato con audio esistente",
      reencodedVideo: "Video ricodificato",
    },
    errors: {
      validation_failed: {
        title: "Controlla i file",
        description: "Inserisci un link video, un link audio e opzioni valide.",
      },
      network_error: {
        title: "Errore di rete",
        description: "Impossibile raggiungere il server.",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi per combinare video e audio.",
      },
      forbidden: {
        title: "Non consentito",
        description: "Non hai il permesso di usare questo strumento.",
      },
      not_found: {
        title: "File non trovato",
        description: "Il video o l'audio non esiste o non è tuo.",
      },
      server_error: {
        title: "Errore del server",
        description: "Qualcosa è andato storto durante la combinazione.",
      },
      unknown_error: {
        title: "Errore sconosciuto",
        description: "Impossibile combinare video e audio.",
      },
      unsaved_changes: {
        title: "Modifiche non salvate",
        description: "Salva prima le modifiche.",
      },
      conflict: {
        title: "Conflitto",
        description:
          "Un'altra richiesta ha modificato questo elemento nello stesso momento.",
      },
      videoUnavailable:
        "Impossibile aprire il video. Usa l'URL esatto di un video creato o caricato qui.",
      audioUnavailable:
        "Impossibile aprire l'audio. Usa l'URL esatto di un file audio creato o caricato qui.",
      notVideo: "Il file video non è un video leggibile. Usa una clip MP4.",
      notAudio: "Il file audio non ha una traccia sonora leggibile.",
      videoTooLarge: "Il video supera {{limit}} MB.",
      audioTooLarge: "L'audio supera {{limit}} MB.",
      tooLong:
        "Il video dura {{minutes}} minuti. Il limite è {{limit}} minuti.",
      ffmpegMissing:
        "Il muxing video non è ancora configurato su questo server (manca ffmpeg).",
      muxFailed: "Impossibile combinare video e audio. Riprova.",
      storeFailed: "Impossibile salvare il video combinato. Riprova.",
    },
    success: {
      title: "Video pronto",
      description: "Video e audio sono ora combinati.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    size: "{{width}} x {{height}}",
    free: "Gratis",
    download: "Scarica",
    working: "Combinazione video e audio...",
    replaced: "Traccia audio aggiunta (AAC)",
    mixed: "Mixato con audio originale (AAC)",
  },
};
