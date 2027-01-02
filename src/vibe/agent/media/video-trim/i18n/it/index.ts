import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    trim: "Taglia",
    ai: "IA",
  },
  post: {
    title: "Taglia video",
    titleShort: "Taglia video",
    dynamicTitle: "Taglia {{start}} - {{end}}",
    description: "Taglia un video alla parte che ti serve. Gratis.",
    aiDescription:
      "Taglia una clip video con precisione al millisecondo tramite startMs e endMs. Usa la copia diretta solo quando entrambi i tagli cadono sui keyframe di un MP4 H.264 senza B-frame; altrimenti ricodifica al fotogramma esatto in CFR H.264 + AAC stereo 48 kHz con faststart. Passa inputVideoUrl di un tuo video. Max 30 minuti. Gratis, senza IA. Copia i percorsi dei file carattere per carattere da un imageUrl, videoUrl, audioUrl o fileUrl che ti è stato mostrato; non digitare né ricostruire mai un ID di file.",
    inputVideoUrl: {
      label: "Video",
      description:
        "Link del tuo video: una clip creata o caricata nelle chat o nello studio.",
      placeholder: "/api/it-IT/vibe/agent/chat/threads/files/...mp4",
    },
    startMs: {
      label: "Inizio (ms)",
      description:
        "Istante iniziale in millisecondi (es. 1250 per 1,25 s). Lascia vuoto per iniziare da 0 ms.",
    },
    endMs: {
      label: "Fine (ms)",
      description:
        "Istante finale in millisecondi (es. 4500 per 4,5 s). Lascia vuoto per arrivare fino alla fine.",
    },
    reencode: {
      label: "Forza ricodifica",
      description:
        "Ricodifica sempre al fotogramma esatto in H.264 + AAC anche sui keyframe.",
    },
    backButton: {
      label: "Indietro",
    },
    submitButton: {
      label: "Taglia video",
      loadingText: "Taglio in corso...",
    },
    response: {
      videoUrl: "Video tagliato",
      durationSeconds: "Durata in secondi",
      durationMs: "Durata in millisecondi",
      trimmedStartMs: "Inizio (ms)",
      trimmedEndMs: "Fine (ms)",
      width: "Larghezza",
      height: "Altezza",
      reencoded: "Ricodificato",
    },
    errors: {
      validation_failed: {
        title: "Controlla l'intervallo di taglio",
        description: "Inserisci un link video e valori startMs / endMs validi.",
      },
      network_error: {
        title: "Errore di rete",
        description: "Impossibile raggiungere il server.",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi per tagliare i video.",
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
        description: "Qualcosa è andato storto durante il taglio del video.",
      },
      unknown_error: {
        title: "Errore sconosciuto",
        description: "Impossibile tagliare il video.",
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
        "Impossibile aprire il video. Usa la videoUrl esatta di una clip creata o caricata qui.",
      notVideo: "Questo file non è un video leggibile. Usa una clip MP4.",
      boundsMissing:
        "Specifica almeno startMs o endMs per definire l'intervallo di taglio.",
      endBeforeStart: "endMs deve essere maggiore di startMs.",
      startPastEnd:
        "L'inizio {{start}} è alla fine o oltre la fine del video ({{duration}}).",
      endPastEnd: "La fine {{end}} supera la durata del video ({{duration}}).",
      tooLong:
        "La clip tagliata durerebbe {{minutes}} minuti. Il limite è {{limit}} minuti.",
      tooLarge: "Il video supera {{limit}} MB.",
      ffmpegMissing:
        "Il taglio video non è ancora configurato su questo server (manca ffmpeg).",
      trimFailed: "Impossibile tagliare il video. Riprova.",
      storeFailed: "Impossibile salvare il video tagliato. Riprova.",
    },
    success: {
      title: "Video tagliato",
      description: "La tua clip tagliata è pronta.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    range: "{{start}} - {{end}}",
    free: "Gratis",
    download: "Scarica",
    trimming: "Taglio del video in corso...",
    copied: "Copia diretta esatta",
    reencoded: "Ricodifica al fotogramma",
  },
};
