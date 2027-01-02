import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "Audio",
    trim: "Taglio",
    ai: "IA",
  },
  post: {
    title: "Taglia audio",
    titleShort: "Taglia audio",
    dynamicTitle: "Taglia da {{start}} a {{end}}",
    description:
      "Taglia una registrazione alla parte che ti serve o convertila in MP3. Gratis.",
    aiDescription:
      "Taglia un file audio su un intervallo con startMs ed endMs (millisecondi dall'inizio; 90 s = 90000). I file AAC (.m4a) e MP3 vengono tagliati copiando il flusso, senza perdita di qualità e con precisione di un frame audio (circa 25 ms); altri codec, reencode=true o un cambio di formato ricodificano con precisione al campione in AAC .m4a o MP3 a 192 kbps. Imposta format su mp3 se il risultato va in concat_audio (unisce solo MP3). Passa inputAudioUrl: l'audioUrl esatto di un file creato o caricato qui (o un link https pubblico; i file di altre persone vengono rifiutati). Va bene anche un video: viene tagliata la sua traccia audio. Per tagliare la traccia, indica startMs (0 predefinito), endMs (fine del file) o entrambi. Per convertire l’intera traccia, scegli mp3 o m4a in format e lascia vuoti entrambi i tempi. Massimo 2 ore. Gratis, senza IA. Restituisce audioUrl, durationSeconds, durationMs, trimmedStartMs, trimmedEndMs, codec e reencoded. Copia i percorsi dei file carattere per carattere da un imageUrl, videoUrl, audioUrl o fileUrl che ti è stato mostrato; non digitare né ricostruire mai un ID di file.",
    inputAudioUrl: {
      label: "Audio",
      description:
        "Link al tuo file audio: voce, musica o una traccia audio dalle tue chat o dallo studio.",
      placeholder: "/api/it-IT/vibe/agent/chat/threads/files/...mp3",
    },
    startMs: {
      label: "Inizio (ms)",
      description:
        "Inizio in millisecondi (es. 12500 per 12,5 s). Lascia vuoto per partire da 0.",
    },
    endMs: {
      label: "Fine (ms)",
      description:
        "Fine in millisecondi (es. 95000 per 1:35). Lascia vuoto per arrivare alla fine.",
    },
    format: {
      label: "Formato audio",
      description:
        "Mantieni il codec originale oppure scrivi sempre MP3 o M4A (AAC).",
      options: {
        auto: "Originale (AAC o MP3)",
        mp3: "MP3",
        m4a: "M4A (AAC)",
      },
    },
    reencode: {
      label: "Taglio preciso al campione",
      description:
        "Ricodifica perché il taglio cada esattamente sul millisecondo e non sul frame audio più vicino.",
    },
    backButton: {
      label: "Indietro",
    },
    submitButton: {
      label: "Taglia audio",
      loadingText: "Taglio in corso...",
    },
    response: {
      audioUrl: "Audio tagliato",
      durationSeconds: "Durata in secondi",
      durationMs: "Durata in millisecondi",
      trimmedStartMs: "Inizio (ms)",
      trimmedEndMs: "Fine (ms)",
      codec: "Codec",
      reencoded: "Ricodificato",
    },
    errors: {
      validation_failed: {
        title: "Controlla l'intervallo",
        description: "Indica un link audio e valori startMs / endMs validi.",
      },
      network_error: {
        title: "Errore di rete",
        description: "Impossibile raggiungere il server.",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi per tagliare l'audio.",
      },
      forbidden: {
        title: "Non consentito",
        description: "Non hai i permessi per usare questo strumento.",
      },
      not_found: {
        title: "Audio non trovato",
        description: "Il file audio non esiste o non è tuo.",
      },
      server_error: {
        title: "Errore del server",
        description: "Qualcosa è andato storto durante il taglio.",
      },
      unknown_error: {
        title: "Errore sconosciuto",
        description: "Non è stato possibile tagliare l'audio.",
      },
      unsaved_changes: {
        title: "Modifiche non salvate",
        description: "Salva prima le modifiche.",
      },
      conflict: {
        title: "Conflitto",
        description: "Un'altra richiesta l'ha modificato nello stesso momento.",
      },
      audioUnavailable:
        "Impossibile aprire il file audio. Usa l'audioUrl esatto di un file creato o caricato qui.",
      notAudio:
        "Questo file non contiene audio leggibile dallo strumento. Usa MP3, M4A, WAV o un video con audio.",
      boundsMissing:
        "Indica startMs o endMs per ritagliare un tratto. Per convertire l’intera traccia, imposta format su mp3 o m4a.",
      endBeforeStart: "endMs deve essere maggiore di startMs.",
      startPastEnd:
        "L'inizio {{start}} cade alla fine dell'audio o dopo ({{duration}}).",
      endPastEnd: "La fine {{end}} supera la fine dell'audio ({{duration}}).",
      tooLong:
        "L'audio tagliato durerebbe {{minutes}} minuti. Il limite è {{limit}} minuti.",
      tooLarge: "Il file supera i {{limit}} MB.",
      ffmpegMissing:
        "Il taglio audio non è ancora configurato su questo server (manca ffmpeg).",
      trimFailed: "Non è stato possibile tagliare l'audio. Riprova.",
      storeFailed: "Non è stato possibile salvare l'audio tagliato. Riprova.",
    },
    success: {
      title: "Audio tagliato",
      description: "Il tuo audio tagliato è pronto.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    range: "{{start}} - {{end}}",
    free: "Gratis",
    download: "Scarica",
    trimming: "Sto tagliando il tuo audio...",
    copied: "Copia del flusso, nessuna perdita",
    reencoded: "Ricodificato al campione",
  },
};
