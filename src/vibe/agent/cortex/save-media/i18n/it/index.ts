import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Conserva media in Cortex",
    titleShort: "Conserva in Cortex",
    description:
      "Conserva per sempre un'immagine, un video o una registrazione, anche se elimini la chat.",
    aiDescription:
      "Conserva per sempre un file generato o caricato. /gens/ e /uploads/ sono raccolte automatiche legate alle chat: se elimini una chat, spariscono anche i suoi media. Questo strumento salva una copia indipendente del file e scrive un file Cortex che la mostra (cartella predefinita /documents/media/). Eliminare la chat in seguito non tocca la copia. Passa source: un percorso /gens/ o /uploads/ preso da cortex-list, oppure l'URL esatto del file salvato (imageUrl, audioUrl, videoUrl) di un file creato o caricato qui. path facoltativo: dove va il file Cortex, sotto /documents/ o /memories/, con estensione .md. title facoltativo. Non disponibile nelle chat in incognito. Restituisce path, link (da mettere in una nota per indicare il file; vale anche se lo sposti o lo rinomini) e mediaUrl (usa mediaUrl come input per gli altri strumenti media). Copia i percorsi dei file carattere per carattere da un imageUrl, videoUrl, audioUrl o fileUrl che ti è stato mostrato; non digitare né ricostruire mai un ID di file. Usa il percorso Cortex per eliminare la copia. Per verificarla prima, usa cortex-preview con change=delete.",
    dynamicTitle: "Salvato in {{path}}",
    status: {
      loading: "Salvataggio...",
      done: "Salvato",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      source: {
        label: "File da conservare",
        description:
          "Un percorso /gens/ o /uploads/, oppure l'URL salvato di uno dei tuoi file",
        placeholder: "/gens/images/2026-12/red-fox-...md",
      },
      path: {
        label: "Salva come",
        description:
          "File Cortex sotto /documents/ o /memories/. Vuoto: /documents/media/<name>.md",
        placeholder: "/documents/media/red-fox.md",
      },
      title: {
        label: "Titolo",
        description:
          "Intestazione del file Cortex. Vuoto: il prompt o il nome del file",
      },
    },
    submitButton: {
      label: "Conserva in Cortex",
      loadingText: "Salvataggio...",
    },
    response: {
      path: { content: "Percorso Cortex" },
      link: { content: "Link per le note" },
      mediaUrl: { content: "URL multimediale" },
      mimeType: { content: "Tipo" },
      size: { text: "Dimensione" },
    },
    errors: {
      validation: {
        title: "Controlla i dati",
        description:
          "Indica un percorso /gens/ o /uploads/, oppure l'URL di un file salvato",
      },
      network: { title: "Offline", description: "Server non raggiungibile" },
      unauthorized: {
        title: "Non hai effettuato l'accesso",
        description: "Accedi prima",
      },
      forbidden: {
        title: "Non consentito",
        description: "Questo file non si può salvare nel tuo Cortex",
      },
      notFound: {
        title: "File non trovato",
        description: "Il file non esiste o non è tuo",
      },
      server: {
        title: "Errore del server",
        description: "Salvataggio non riuscito",
      },
      unknown: { title: "Errore", description: "Qualcosa è andato storto" },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Prima salva o annulla",
      },
      conflict: {
        title: "Nome già usato",
        description: "Esiste già un file Cortex con questo percorso",
      },
      sourceNotFound:
        "File non trovato. Usa un percorso /gens/ o /uploads/ preso da cortex-list, oppure l'URL esatto di un file che hai creato o caricato.",
      incognito:
        "I media in incognito non vengono mai salvati nel tuo account. Apri il file in una chat normale per conservarlo.",
      tooLarge: "Il file supera {{limit}} MB.",
      destinationNotWritable:
        "Salva il file sotto /documents/ o /memories/, per esempio /documents/media/name.md.",
      destinationExists:
        "{{path}} esiste già. Scegli un altro percorso o lascia il campo vuoto.",
      storeFailed: "Non è stato possibile salvare la copia. Riprova.",
    },
    success: {
      title: "Conservato in Cortex",
      description: "Il file resta anche se elimini la sua chat",
    },
    widget: {
      deleteHint:
        "Usa il percorso Cortex per eliminare la copia. Per verificarla prima, usa cortex-preview con change=delete.",
      keptHint:
        "Questa copia è tua: eliminare la chat da cui proviene non la cancella.",
      open: "Apri in Cortex",
    },
  },
};
