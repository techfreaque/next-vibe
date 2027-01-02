import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    audio: "Audio",
    ai: "IA",
  },
  post: {
    title: "Estrai l'audio da un video",
    titleShort: "Estrai audio",
    dynamicTitle: "Estrai audio in {{format}}",
    description: "Salva il suono di un video come file audio. Gratis.",
    aiDescription:
      "Salva la traccia audio di un video come file audio. Una traccia AAC (.m4a) o MP3 (.mp3) viene copiata così com'è, senza perdita di qualità; ogni altro codec viene ricodificato in AAC .m4a a 192 kbps. Imposta format su mp3 se il file va poi in concat_audio (unisce solo MP3), oppure su m4a per avere sempre AAC. Passa inputVideoUrl: l'URL esatto di un video creato o caricato qui (o un link https pubblico; i file di altre persone vengono rifiutati). Se il video non ha una traccia audio, lo strumento lo dice chiaramente. Fino a 2 ore di audio e 500 MB di video. Gratis, senza IA. Restituisce audioUrl, durationSeconds, codec, sourceCodec e reencoded. Copia i percorsi dei file carattere per carattere da un imageUrl, videoUrl, audioUrl o fileUrl che ti è stato mostrato; non digitare né ricostruire mai un ID di file.",
    inputVideoUrl: {
      label: "Video",
      description:
        "Link al tuo video: una clip creata o caricata nelle tue chat o nello studio.",
      placeholder: "/api/it-IT/vibe/agent/chat/threads/files/...mp4",
    },
    format: {
      label: "Formato audio",
      description:
        "Mantieni la traccia originale oppure scrivi sempre MP3 o M4A (AAC).",
      options: {
        auto: "Originale (AAC o MP3)",
        mp3: "MP3",
        m4a: "M4A (AAC)",
      },
    },
    backButton: {
      label: "Indietro",
    },
    submitButton: {
      label: "Estrai audio",
      loadingText: "Estrazione...",
    },
    response: {
      audioUrl: "File audio",
      durationSeconds: "Durata in secondi",
      codec: "Codec",
      sourceCodec: "Codec di origine",
      reencoded: "Ricodificato",
    },
    errors: {
      validation_failed: {
        title: "Controlla il link del video",
        description: "Indica il link di un video creato o caricato qui.",
      },
      network_error: {
        title: "Errore di rete",
        description: "Impossibile raggiungere il server.",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi per estrarre l'audio.",
      },
      forbidden: {
        title: "Non consentito",
        description: "Non hai i permessi per usare questo strumento.",
      },
      not_found: {
        title: "Video non trovato",
        description: "Il video non esiste o non è tuo.",
      },
      server_error: {
        title: "Errore del server",
        description:
          "Qualcosa è andato storto durante l'estrazione dell'audio.",
      },
      unknown_error: {
        title: "Errore sconosciuto",
        description: "Non è stato possibile estrarre l'audio.",
      },
      unsaved_changes: {
        title: "Modifiche non salvate",
        description: "Salva prima le modifiche.",
      },
      conflict: {
        title: "Conflitto",
        description: "Un'altra richiesta l'ha modificato nello stesso momento.",
      },
      videoUnavailable:
        "Impossibile aprire il video. Usa la videoUrl esatta di una clip creata o caricata qui.",
      notVideo:
        "Questo file non è un video che lo strumento sa leggere. Usa un MP4 o un'altra clip video.",
      noAudioTrack:
        "Questo video non ha una traccia audio, quindi non c'è nulla da estrarre.",
      tooLong:
        "La traccia audio dura {{minutes}} minuti. Il limite è {{limit}} minuti.",
      tooLarge: "Il video supera i {{limit}} MB.",
      ffmpegMissing:
        "L'estrazione audio non è ancora configurata su questo server (manca ffmpeg).",
      extractFailed: "Non è stato possibile estrarre l'audio. Riprova.",
      storeFailed: "Non è stato possibile salvare il file audio. Riprova.",
    },
    success: {
      title: "Audio estratto",
      description: "Il tuo file audio è pronto.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    free: "Gratis",
    download: "Scarica",
    extracting: "Estrazione della traccia audio...",
    copied: "Traccia originale, nessuna perdita",
    reencoded: "Ricodificato da {{codec}}",
  },
};
