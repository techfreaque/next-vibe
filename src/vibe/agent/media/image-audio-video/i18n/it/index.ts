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
      "Trasforma un'immagine e una registrazione in un video, per una canzone, un podcast o un audiolibro. Gratis.",
    aiDescription:
      "Trasforma un'immagine e un file audio in un video MP4: l'immagine resta sullo schermo per tutta la durata dell'audio. Nessun modello video, nessun costo: i file vengono solo combinati. Perfetto per capitoli di audiolibri, podcast o canzoni con copertina. Passa imageUrl e audioUrl: gli URL esatti di un'immagine e di un file audio creati qui o caricati da questo utente (o un link https pubblico; i file di altre persone vengono rifiutati). Usa per impostazione predefinita il profilo compatto per immagini fisse (10 fps costanti, fotogrammi chiave chiusi ogni 5 s, AAC stereo 48 kHz a 128 kbps, faststart) per file leggeri e fluidi su mobile. I parametri facoltativi quality (compact, balanced, high), crf (0-51) e fps (5-60) regolano dimensione e nitidezza. Massimo 2 ore; le immagini grandi vengono ridotte a 1920 px. Gratis. Restituisce videoUrl, durationSeconds, width e height. Copia i percorsi dei file carattere per carattere da un imageUrl, videoUrl, audioUrl o fileUrl che ti è stato mostrato; non digitare né ricostruire mai un ID di file.",
    imageUrl: {
      label: "Immagine",
      description:
        "Link dell'immagine da mostrare. Solo immagini tue: create o caricate nelle tue chat o nello studio. Va bene anche un link https pubblico.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    audioUrl: {
      label: "Audio",
      description:
        "Link della traccia audio. Il video dura esattamente quanto questo audio. Va bene anche un link https pubblico.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
    },
    quality: {
      label: "Profilo qualità",
      description:
        "Facoltativo. compact (predefinito) crea file leggeri per immagini fisse (10 fps, audio 128k). balanced usa 12 fps e audio 160k. high usa 25 fps e audio 192k.",
      options: {
        compact: "Compatto (file più piccolo, predefinito)",
        balanced: "Bilanciato (immagine più nitida, audio 160k)",
        high: "Alto (25 fps, audio 192k)",
      },
    },
    crf: {
      label: "Qualità video (CRF)",
      description:
        "Valore facoltativo da 0 (senza perdita) a 51 (file minimo). Usa il valore del profilo predefinito (30 per compact, 26 per balanced, 22 per high).",
    },
    fps: {
      label: "Fotogrammi al secondo (FPS)",
      description:
        "Frequenza costante facoltativa da 5 a 60. Usa il valore del profilo predefinito (10 per compact, 12 per balanced, 25 per high).",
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
