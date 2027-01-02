import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "Audio",
    concat: "Unione",
    ai: "IA",
  },
  post: {
    title: "Unisci clip audio",
    titleShort: "Unisci audio",
    dynamicTitle: "Unisci {{count}} clip",
    description:
      "Unisci più clip MP3 in un solo file, per un audiolibro o una storia lunga. Gratis.",
    aiDescription:
      "Unisce da 2 a 50 clip MP3 in un unico file MP3, nell'ordine indicato. Utile per trasformare più parti di sintesi vocale in un audiolibro o in una storia. Passa audioUrls: i valori audioUrl esatti di clip create qui o caricate da questo utente (o un link https pubblico; i file di altri vengono rifiutati). Tutte le clip devono avere la stessa frequenza di campionamento e lo stesso numero di canali, come succede sempre con la stessa voce. Gratis. Restituisce audioUrl, durationSeconds e clipCount. Copia i percorsi dei file carattere per carattere da un imageUrl, videoUrl, audioUrl o fileUrl che ti è stato mostrato; non digitare né ricostruire mai un ID di file.",
    form: {
      title: "Unisci audio",
      description: "Incolla i link delle clip in ordine di riproduzione",
    },
    audioUrls: {
      label: "Clip in ordine di riproduzione",
      description:
        "Un link MP3 per riga, la prima clip in alto. Solo le tue clip: file creati o caricati nelle tue chat o nello studio. Va bene anche un link https pubblico.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
    },
    backButton: {
      label: "Indietro",
    },
    submitButton: {
      label: "Unisci le clip",
      loadingText: "Unione in corso...",
    },
    response: {
      audioUrl: "File unito",
      durationSeconds: "Durata in secondi",
      clipCount: "Clip unite",
    },
    errors: {
      validation_failed: {
        title: "Controlla le clip",
        description: "Indica da 2 a 50 link di clip.",
      },
      network_error: {
        title: "Errore di rete",
        description: "Impossibile raggiungere il server.",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi per unire clip audio.",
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
        description: "Qualcosa è andato storto durante l'unione.",
      },
      unknown_error: {
        title: "Errore sconosciuto",
        description: "Non è stato possibile unire le clip.",
      },
      unsaved_changes: {
        title: "Modifiche non salvate",
        description: "Salva prima le modifiche.",
      },
      conflict: {
        title: "Conflitto",
        description:
          "Un'altra richiesta ha modificato questo dato nello stesso momento.",
      },
      clipUnavailable:
        "Impossibile aprire la clip {{position}}. Usa l'audioUrl esatto di una clip creata o caricata qui.",
      notMp3:
        "La clip {{position}} non è un file MP3. Si possono unire solo clip MP3.",
      formatMismatch:
        "La clip {{position}} è {{found}}, la clip 1 è {{expected}}. Unisci solo clip nello stesso formato, per esempio della stessa voce.",
      tooLong:
        "Il file unito durerebbe {{minutes}} minuti. Il limite è {{limit}} minuti.",
      tooLarge:
        "Le clip superano in totale {{limit}} MB. Uniscine meno alla volta.",
      storeFailed: "Non è stato possibile salvare il file unito. Riprova.",
    },
    success: {
      title: "Audio unito",
      description: "Le tue clip ora sono un unico file.",
    },
  },
  widget: {
    format: "{{rate}} Hz, {{channels}}",
    mono: "mono",
    stereo: "stereo",
    clips: "{{count}} clip",
    duration: "{{minutes}}:{{seconds}}",
    free: "Gratis",
    download: "Scarica",
    joining: "Sto unendo le tue clip...",
  },
};
