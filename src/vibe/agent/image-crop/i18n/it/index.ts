import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Immagine",
    crop: "Ritaglia",
    ai: "IA",
  },
  post: {
    title: "Ritaglia immagine",
    titleShort: "Ritaglia immagine",
    dynamicTitle: "Ritaglia a {{ratio}}",
    description:
      "Ritaglia e ridimensiona un'immagine, senza IA. Gratis. Passa inputMediaUrl: l'imageUrl esatto di un'immagine creata qui o caricata da questo utente (i link esterni vengono rifiutati). Passaggi facoltativi, in quest'ordine: 1) ritagliare un riquadro con x, y (angolo in alto a sinistra, predefinito 0), cropWidth e cropHeight in pixel dell'originale. 2) aspectRatio come L:A (es. 9:16) e/o targetWidth/targetHeight (fino a 8192). fit decide come si ottiene la nuova forma: crop (predefinito) taglia i bordi in modo uniforme e tiene il centro, pad fa stare tutta l'immagine e riempie il resto con background (#rrggbb, #rrggbbaa o transparent), stretch scala larghezza e altezza separatamente. Un solo lato di destinazione mantiene la forma. format webp (predefinito) o png. Restituisce imageUrl, width, height, sourceWidth e sourceHeight. Copia il percorso carattere per carattere da un imageUrl o fileUrl che ti è stato mostrato; non digitare né ricostruire mai un ID di file.",
    inputMediaUrl: {
      label: "Immagine",
      description:
        "Link a una delle tue immagini: creata o caricata nelle tue chat o nello studio.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    x: {
      label: "Sinistra (x)",
      description: "Pixel dal bordo sinistro al riquadro. Predefinito 0.",
    },
    y: {
      label: "Alto (y)",
      description: "Pixel dal bordo superiore al riquadro. Predefinito 0.",
    },
    cropWidth: {
      label: "Larghezza riquadro",
      description: "Larghezza del riquadro in pixel dell'originale.",
    },
    cropHeight: {
      label: "Altezza riquadro",
      description: "Altezza del riquadro in pixel dell'originale.",
    },
    aspectRatio: {
      label: "Proporzioni",
      description:
        "Nuova forma come larghezza:altezza, per esempio 9:16 o 4:5.",
      placeholder: "9:16",
    },
    fit: {
      label: "Adattamento",
      description:
        "Come ottenere la nuova forma: tagliare i bordi, aggiungere bande o stirare.",
      options: {
        crop: "Taglia i bordi (centro intatto)",
        pad: "Aggiungi bande",
        stretch: "Stira",
      },
    },
    targetWidth: {
      label: "Larghezza finale",
      description:
        "Larghezza esatta in pixel. Da sola, l'altezza segue la forma.",
    },
    targetHeight: {
      label: "Altezza finale",
      description:
        "Altezza esatta in pixel. Da sola, la larghezza segue la forma.",
    },
    background: {
      label: "Colore delle bande",
      description:
        "Riempie le bande con fit pad: #rrggbb, #rrggbbaa o transparent.",
      placeholder: "#000000",
    },
    format: {
      label: "Formato file",
      description:
        "Il PNG conserva ogni pixel. I file WebP sono molto più leggeri.",
      options: {
        png: "PNG",
        webp: "WebP",
      },
    },
    backButton: {
      label: "Indietro",
    },
    submitButton: {
      label: "Ritaglia immagine",
      loadingText: "Ritaglio in corso...",
    },
    response: {
      imageUrl: "Immagine ritagliata",
      width: "Larghezza in pixel",
      height: "Altezza in pixel",
      sourceWidth: "Larghezza originale",
      sourceHeight: "Altezza originale",
    },
    errors: {
      validation_failed: {
        title: "Controlla i dati",
        description:
          "Aggiungi un link immagine. Le misure sono pixel interi, le proporzioni si scrivono come 9:16.",
      },
      network_error: {
        title: "Errore di rete",
        description: "Impossibile raggiungere il server.",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi per ritagliare immagini.",
      },
      forbidden: {
        title: "Non consentito",
        description: "Non hai i permessi per questo strumento.",
      },
      not_found: {
        title: "Immagine non trovata",
        description: "L'immagine non esiste o non è tua.",
      },
      server_error: {
        title: "Errore del server",
        description: "Qualcosa è andato storto durante il ritaglio.",
      },
      unknown_error: {
        title: "Errore sconosciuto",
        description: "Non è stato possibile ritagliare l'immagine.",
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
        "Impossibile aprire l'immagine. Usa l'imageUrl esatto di un'immagine creata o caricata qui.",
      imageNotStoredHere:
        "Impossibile aprire l’immagine: in questa chat non c’è nessun file con quell’ID. Le tue immagini salvate qui, dalla più recente:\n{{files}}\nCopia esattamente uno di questi percorsi.",
      notAnImage:
        "Questo file non è un'immagine PNG, JPEG, WebP, GIF o AVIF, oppure supera {{megapixels}} megapixel.",
      fileTooLarge: "L'immagine supera {{limit}} MB.",
      badRatio:
        "{{ratio}} non è una proporzione. Scrivila come larghezza:altezza, per esempio 9:16.",
      boxIncomplete:
        "Un riquadro richiede cropWidth e cropHeight (x e y valgono 0 di default).",
      boxOutside:
        "Il riquadro esce dall'immagine. L'immagine è {{width}} x {{height}} pixel: x + cropWidth e y + cropHeight devono restare dentro.",
      ratioConflict:
        "targetWidth e targetHeight danno una forma diversa da aspectRatio. Invia solo uno dei due o valori coerenti.",
      tooLarge:
        "Il risultato supererebbe {{limit}} pixel su un lato. L'immagine è {{width}} x {{height}} pixel.",
      cropFailed: "Non è stato possibile ritagliare l'immagine. Riprova.",
      storeFailed:
        "Non è stato possibile salvare l'immagine ritagliata. Riprova.",
    },
    success: {
      title: "Immagine ritagliata",
      description: "La tua immagine ritagliata è pronta.",
    },
  },
  widget: {
    size: "{{width}} x {{height}} px",
    from: "da {{width}} x {{height}} px",
    free: "Gratis",
    download: "Scarica",
    open: "Apri a dimensione piena",
    cropping: "Sto ritagliando la tua immagine...",
  },
};
