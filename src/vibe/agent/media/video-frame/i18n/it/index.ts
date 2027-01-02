import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    frame: "Fotogramma",
    image: "Immagine",
  },
  post: {
    title: "Salva un fotogramma del video",
    titleShort: "Fotogramma",
    dynamicTitleAt: "Fotogramma a {{timestamp}}",
    dynamicTitleFirst: "Primo fotogramma",
    description:
      "Salva un fotogramma di un video come immagine, per esempio per iniziare la clip successiva. Gratis.",
    aiDescription:
      "Salva un fotogramma di un video come immagine: l'ultimo (predefinito), il primo o quello a un istante preciso. L'ultimo fotogramma fa da fotogramma iniziale del prossimo clip generate_video, così i clip si concatenano in una scena più lunga. Passa videoUrl: la videoUrl esatta di un clip creato qui o caricato da questo utente (oppure un link https pubblico; i file altrui vengono rifiutati). Facoltativi position (last, first, timestamp), timestamp (secondi o m:ss, es. 14.9 o 0:14.9) e format (webp predefinito, jpeg, png senza perdita). Gratis, senza IA. Restituisce imageUrl (usabile come frameReferences [{url, role: first}] in generate_video), timestampSeconds, videoDurationSeconds, width e height. Copia i percorsi dei file carattere per carattere da un imageUrl, videoUrl, audioUrl o fileUrl che ti è stato mostrato; non digitare né ricostruire mai un ID di file.",
    videoUrl: {
      label: "Video",
      description:
        "Link al tuo video: un clip creato o caricato nelle tue chat o nello studio.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp4",
    },
    position: {
      label: "Fotogramma",
      description:
        "L'ultimo fotogramma apre il clip successivo. Il primo mostra l'inizio. Istante prende il fotogramma al tempo indicato.",
      options: {
        last: "Ultimo fotogramma",
        first: "Primo fotogramma",
        timestamp: "A un istante preciso",
      },
    },
    timestamp: {
      label: "Istante",
      description: "Secondi o minuti:secondi, es. 14,9 o 0:14,9.",
      placeholder: "0:14.9",
    },
    format: {
      label: "Formato immagine",
      description:
        "WebP è leggero. PNG conserva ogni pixel. Il JPEG si apre ovunque.",
      options: {
        webp: "WebP (più leggero)",
        png: "PNG (senza perdita)",
        jpeg: "JPEG",
      },
    },
    backButton: {
      label: "Indietro",
    },
    submitButton: {
      label: "Salva fotogramma",
      loadingText: "Salvataggio...",
    },
    response: {
      imageUrl: "Fotogramma",
      timestampSeconds: "Preso a (secondi)",
      videoDurationSeconds: "Durata video (secondi)",
      width: "Larghezza",
      height: "Altezza",
    },
    errors: {
      validation_failed: {
        title: "Controlla i dati",
        description: "Indica un link al video e un istante valido.",
      },
      network_error: {
        title: "Errore di rete",
        description: "Impossibile raggiungere il server.",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi per salvare i fotogrammi.",
      },
      forbidden: {
        title: "Non consentito",
        description: "Non hai il permesso di usare questo strumento.",
      },
      not_found: {
        title: "Video non trovato",
        description: "Il video non esiste o non è tuo.",
      },
      server_error: {
        title: "Errore del server",
        description: "Qualcosa è andato storto durante il salvataggio.",
      },
      unknown_error: {
        title: "Errore sconosciuto",
        description: "Il fotogramma non è stato salvato.",
      },
      unsaved_changes: {
        title: "Modifiche non salvate",
        description: "Salva prima le modifiche.",
      },
      conflict: {
        title: "Conflitto",
        description:
          "Un'altra richiesta ha cambiato questo nello stesso momento.",
      },
      videoUnavailable:
        "Impossibile aprire il video. Usa la videoUrl esatta di un clip creato o caricato qui.",
      notVideo:
        "Questo file non è un video leggibile da questo strumento. Usa un clip MP4.",
      badTimestamp:
        "{{timestamp}} non è un istante valido. Usa secondi o minuti:secondi, es. 14,9 o 0:14,9.",
      timestampMissing:
        "Indica un istante, es. 0:14,9, oppure scegli il primo o l'ultimo fotogramma.",
      pastEnd:
        "{{timestamp}} è oltre la fine del video. Il video dura {{duration}}.",
      tooLarge: "Il video supera i {{limit}} MB.",
      ffmpegMissing:
        "L'esportazione dei fotogrammi non è ancora attiva su questo server (manca ffmpeg).",
      extractFailed:
        "Impossibile leggere il fotogramma da questo video. Riprova.",
      storeFailed: "Il fotogramma non è stato salvato. Riprova.",
    },
    success: {
      title: "Fotogramma salvato",
      description: "Il fotogramma è salvato come immagine.",
    },
  },
  widget: {
    saveFrame: "Salva fotogramma",
    saveFrameHint:
      "Salva l'ultimo fotogramma, il primo o quello a un istante preciso come immagine",
    takenAt: "A {{timestamp}} su {{duration}}",
    size: "{{width}} x {{height}}",
    free: "Gratis",
    download: "Scarica",
    extracting: "Lettura del fotogramma...",
    useAsStart: "Inizia un nuovo clip da qui",
  },
};
