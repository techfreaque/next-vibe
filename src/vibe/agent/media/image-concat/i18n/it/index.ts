import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Immagine",
    concat: "Unisci",
    ai: "IA",
  },
  post: {
    title: "Unisci immagini",
    titleShort: "Unisci immagini",
    dynamicTitle: "Unisci {{count}} immagini",
    description:
      "Metti più immagini in una sola: affiancate, in colonna o a griglia. Gratis.",
    aiDescription:
      "Unisce da 2 a 12 immagini in una sola, nell'ordine dato: affiancate (layout horizontal, predefinito), impilate (vertical) o in righe e colonne (grid, columns facoltativo). Le immagini vengono portate all'altezza (horizontal, grid) o alla larghezza (vertical) della più piccola; nulla viene tagliato. Facoltativi: gap in pixel (0-400) e background come #rrggbb, #rrggbbaa o transparent (predefinito #000000). format webp (predefinito), jpeg o png. Passa imageUrls: i valori esatti di imageUrl di immagini create qui o caricate da questo utente (o un link https pubblico; i file altrui vengono rifiutati). Senza IA, gratis. Il risultato funziona come unico inputMediaUrl per generate_image. Restituisce imageUrl, width, height e imageCount. Copia i percorsi dei file carattere per carattere da un imageUrl, videoUrl, audioUrl o fileUrl che ti è stato mostrato; non digitare né ricostruire mai un ID di file.",
    imageUrls: {
      label: "Immagini in ordine",
      description:
        "Un link immagine per riga, la prima a sinistra o in alto. Solo le tue immagini: file creati o caricati nelle tue chat o nello studio. Va bene anche un link https pubblico.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    layout: {
      label: "Disposizione",
      description:
        "Affiancate, impilate o a griglia. Tutte le immagini prendono la stessa altezza (impilate: la stessa larghezza).",
      options: {
        horizontal: "Affiancate",
        vertical: "Impilate",
        grid: "Griglia",
      },
    },
    columns: {
      label: "Colonne della griglia",
      description:
        "Immagini per riga nella griglia. Vuoto: il più quadrata possibile (4 immagini = 2 x 2).",
    },
    gap: {
      label: "Spazio (px)",
      description: "Spazio tra le immagini, da 0 a 400 pixel.",
    },
    background: {
      label: "Sfondo",
      description:
        "Usa #rgb, #rrggbb, #rrggbbaa o transparent per gli spazi e le celle vuote.",
      placeholder: "#000000",
    },
    format: {
      label: "Formato file",
      description:
        "Il PNG conserva ogni pixel. I file WebP sono molto più leggeri. Il JPEG si apre ovunque.",
      options: {
        png: "PNG",
        webp: "WebP",
        jpeg: "JPEG",
      },
    },
    backButton: {
      label: "Indietro",
    },
    submitButton: {
      label: "Unisci immagini",
      loadingText: "Unione in corso...",
    },
    response: {
      imageUrl: "Immagine unita",
      width: "Larghezza in pixel",
      height: "Altezza in pixel",
      imageCount: "Immagini unite",
    },
    errors: {
      validation_failed: {
        title: "Controlla le immagini",
        description:
          "Indica da 2 a 12 link di immagini e disposizione, spazio e sfondo validi.",
      },
      network_error: {
        title: "Errore di rete",
        description: "Impossibile raggiungere il server.",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi per unire immagini.",
      },
      forbidden: {
        title: "Non consentito",
        description: "Non hai i permessi per questo strumento.",
      },
      not_found: {
        title: "Immagine non trovata",
        description: "Una delle immagini non esiste o non è tua.",
      },
      server_error: {
        title: "Errore del server",
        description: "Qualcosa è andato storto durante l'unione.",
      },
      unknown_error: {
        title: "Errore sconosciuto",
        description: "Non è stato possibile unire le immagini.",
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
      imageUnavailable:
        "Impossibile aprire l'immagine {{position}}. Usa l'imageUrl esatto di un'immagine creata o caricata qui.",
      notAnImage:
        "L'immagine {{position}} non è PNG, JPEG, WebP, GIF o AVIF, oppure supera {{megapixels}} megapixel.",
      fileTooLarge: "L'immagine {{position}} supera {{limit}} MB.",
      tooLarge:
        "Con questo spazio l'immagine unita diventa troppo grande. Riduci lo spazio o il numero di immagini.",
      combineFailed: "Non è stato possibile unire le immagini. Riprova.",
      storeFailed: "Non è stato possibile salvare l'immagine unita. Riprova.",
    },
    success: {
      title: "Immagini unite",
      description: "Le tue immagini ora sono un unico file.",
    },
  },
  widget: {
    images: "{{count}} immagini",
    size: "{{width}} x {{height}} px",
    free: "Gratis",
    download: "Scarica",
    open: "Apri a dimensione piena",
    combining: "Sto unendo le tue immagini...",
  },
};
