import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    concat: "Unione",
    ai: "AI",
  },
  post: {
    title: "Unisci clip video",
    titleShort: "Unisci video",
    dynamicTitle: "Unisci {{count}} clip",
    description:
      "Unisci le tue clip in un solo video, con transizioni se vuoi. Gratis.",
    aiDescription:
      "Unisce da 1 a 20 clip video in un unico file MP4 nell'ordine indicato, oppure ricodifica una singola clip per ridurne le dimensioni. Passa videoUrls: i valori videoUrl esatti di clip create qui o caricate da questo utente (oppure un link https pubblico; i file di altre persone vengono rifiutati). Le clip MP4 compatibili vengono unite senza perdita di qualità; clip diverse, transizioni o richieste di ricodifica vengono codificate in H.264 CFR + AAC stereo 48 kHz con faststart. I parametri facoltativi transition (none predefinito, crossfade, fadeToBlack) e transitionDuration (da 0,1 a 5 secondi, 0,5 predefinito) aggiungono transizioni video e audio fluide tra le clip e avviano la ricodifica. I parametri facoltativi quality (compact per immagini fisse o file più leggeri, balanced predefinito, high), crf (0-51) e fps (5-60) avviano la ricodifica. Massimo 30 minuti in totale. Gratis. Restituisce videoUrl, durationSeconds, clipCount e reencoded. Copia i percorsi dei file carattere per carattere da un imageUrl, videoUrl, audioUrl o fileUrl che ti è stato mostrato; non digitare né ricostruire mai un ID di file.",
    videoUrls: {
      label: "Clip in ordine di riproduzione",
      description:
        "Un link video per riga, la prima clip in alto. Le tue clip delle chat o dello studio, oppure link https pubblici.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp4",
    },
    reencode: {
      label: "Ricodifica il video",
      description:
        "Rigenera i riferimenti temporali e crea un MP4 in H.264. Le clip singole vengono sempre ricodificate.",
    },
    quality: {
      label: "Profilo qualità",
      description:
        "Facoltativo. compact punta a file leggeri per video con immagine fissa o voce fuori campo (10 fps, profilo immagine fissa, audio 128k). balanced (predefinito) è adatto a clip generiche (audio 128k). high mantiene il massimo dettaglio (audio 192k). Impostando un profilo si ricodifica il video.",
      options: {
        compact: "Compatto (file più piccolo, per immagini fisse)",
        balanced: "Bilanciato (video generico, predefinito)",
        high: "Alto (dettaglio massimo, audio 192k)",
      },
    },
    crf: {
      label: "Qualità video (CRF)",
      description:
        "Valore facoltativo da 0 (senza perdita) a 51 (file minimo). Usa il valore del profilo predefinito (30 per compact, 23 per balanced, 18 per high). Impostando un valore si ricodifica il video.",
    },
    fps: {
      label: "Fotogrammi al secondo (FPS)",
      description:
        "Frequenza costante facoltativa da 5 a 60. Usa la frequenza della prima clip (o 10 fps con compact). Impostando un valore si ricodifica il video.",
    },
    transition: {
      label: "Transizione tra le clip",
      description:
        "Facoltativo. none (predefinito) taglia direttamente da una clip all'altra. crossfade sfuma una clip nella successiva. fadeToBlack sfuma al nero e riapre. Qualsiasi transizione ricodifica il video.",
      options: {
        none: "Nessuna (taglio netto, predefinito)",
        crossfade: "Dissolvenza incrociata (Crossfade)",
        fadeToBlack: "Dissolvenza al nero",
      },
    },
    transitionDuration: {
      label: "Durata transizione (secondi)",
      description:
        "Durata facoltativa di ogni transizione da 0,1 a 5 secondi (0,5 predefinito). Viene ridotta automaticamente per clip molto brevi affinché le transizioni non si sovrappongano.",
    },
    backButton: {
      label: "Indietro",
    },
    submitButton: {
      label: "Unisci clip",
      loadingText: "Unione in corso...",
    },
    response: {
      videoUrl: "File unito",
      durationSeconds: "Durata in secondi",
      clipCount: "Clip unite",
      reencoded: "Ricodificato",
    },
    errors: {
      validation_failed: {
        title: "Controlla le clip",
        description: "Indica da 1 a 20 link di clip.",
      },
      network_error: {
        title: "Errore di rete",
        description: "Impossibile raggiungere il server.",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi per unire clip video.",
      },
      forbidden: {
        title: "Non consentito",
        description: "Non hai i permessi per questo strumento.",
      },
      not_found: {
        title: "Clip non trovata",
        description: "Una delle clip non esiste o non è tua.",
      },
      server_error: {
        title: "Errore del server",
        description: "Qualcosa è andato storto durante l'unione delle clip.",
      },
      unknown_error: {
        title: "Errore sconosciuto",
        description: "Non è stato possibile unire le clip.",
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
      clipUnavailable:
        "Impossibile aprire la clip {{position}}. Usa la videoUrl esatta di una clip creata o caricata qui.",
      notVideo:
        "La clip {{position}} non è un file video che questo strumento sa leggere. Usa clip MP4.",
      stillImage:
        "La clip {{position}} è un'immagine fissa, non un video. Trasforma prima ogni immagine in una clip con image_audio_to_video, poi unisci le clip.",
      tooLong:
        "Il video unito durerebbe {{minutes}} minuti. Il limite è {{limit}} minuti.",
      tooLarge:
        "Le clip superano in totale {{limit}} MB. Unisci meno clip alla volta.",
      ffmpegMissing:
        "L'unione video non è ancora configurata su questo server (manca ffmpeg).",
      joinFailed:
        "Non è stato possibile unire le clip. Riprova o unisci meno clip.",
      storeFailed: "Non è stato possibile salvare il video unito. Riprova.",
    },
    success: {
      title: "Video unito",
      description: "Le tue clip ora sono un unico video.",
    },
  },
  widget: {
    clips: "{{count}} clip",
    duration: "{{minutes}}:{{seconds}}",
    free: "Gratis",
    download: "Scarica",
    joining: "Sto unendo le tue clip...",
    copied: "Unito senza ricodifica",
    reencoded: "Ricodificato in H.264 + AAC",
  },
};
