import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    category: "Modelli IA",
    title: "Quale modello IA per ogni attività? Guida | {{appName}}",
    description:
      "Scegli il modello IA giusto per la tua attività su {{appName}}: animare una foto, modificare immagini, scrivere narrativa senza censura, roleplay, programmare o creare audio, con prezzi in crediti aggiornati.",
    imageAlt: "Guida ai modelli IA per attività su {{appName}}",
    keywords:
      "quale modello IA usare, animare foto IA, immagine a video IA, scrittura IA senza censura, modello IA codice, {{appName}}",
  },
  breadcrumb: {
    models: "Modelli",
    guide: "Quale modello per cosa",
  },
  hero: {
    title: "Quale modello per cosa",
    subtitle:
      "Parti dall'attività che vuoi svolgere, non da un elenco infinito di nomi. Ogni scelta qui sotto arriva dal nostro catalogo attivo con i costi in crediti aggiornati e un link diretto.",
  },
  tip: {
    title: "Come confrontare i modelli",
    body: "La chat ospitata e le installazioni autonome collegate a un provider remoto usano la memoria del provider. Prova prima un compito tipico con un modello meno costoso. Se esegui i modelli in locale, scegli versioni che lascino memoria per il contesto e confronta qualità e velocità sullo stesso compito.",
  },
  roles: {
    budget: "Più economico per provare",
    flagship: "Qualità superiore",
    uncensored: "Senza censura",
    open: "Pesi aperti",
    voice: "Voce",
  },
  actions: {
    tryModel: "Usa questo modello",
    details: "Dettagli e prezzo",
    browseAll: "Esplora tutti i {{count}} modelli",
    compareModels: "Confronta i modelli fianco a fianco",
  },
  tasks: {
    animatePhoto: {
      title: "Animare una foto in video",
      summary:
        "Carica una foto come fotogramma iniziale, descrivi il movimento della camera o del soggetto e genera un breve clip.",
      how: "Apri Video Studio, carica la foto come primo fotogramma e scegli un modello immagine-a-video qui sotto, oppure allega la foto in chat e chiedi all'assistente di animarla.",
      cta: "Apri Video Studio",
    },
    editImage: {
      title: "Modificare o trasformare un'immagine",
      summary:
        "Cambia luce, vestiti, sfondo o stile di una foto esistente mantenendo riconoscibile il soggetto.",
      how: "Apri Image Studio in modalità Modifica con un modello che accetta immagini in ingresso, oppure allega la foto in chat e descrivi la modifica.",
      cta: "Apri Modifica Immagine",
    },
    uncensoredWriting: {
      title: "Narrativa senza censura e temi sensibili",
      summary:
        "Storie, satira, dibattito politico e temi maturi senza i blocchi dei modelli mainstream.",
      how: "Scegli un modello di chat senza censura o abliterato qui sotto (i modelli senza censura richiedono una conferma 18+ una sola volta).",
      cta: "Sfoglia le skill di scrittura",
    },
    roleplay: {
      title: "Roleplay e personaggi personalizzati",
      summary:
        "Mantieni il personaggio coerente in conversazioni lunghe, con tono stabile, memoria e modelli senza censura opzionali.",
      how: "Parti subito con uno dei modelli per roleplay qui sotto oppure scegli un personaggio pronto nella pagina Skill.",
      cta: "Esplora le skill personaggi",
    },
    coding: {
      title: "Programmare, fare debug e revisione",
      summary:
        "Scrivi patch, individua bug, riorganizza moduli e analizza basi di codice nuove.",
      how: "Usa un modello veloce per modifiche rapide e passa a un modello più avanzato per il debug su più file.",
      cta: "Vedi tutti i modelli di chat",
    },
    everydayResearch: {
      title: "Ricerca, analisi e domande quotidiane",
      summary:
        "Riassumi documenti, confronta opzioni, scrivi email e ragiona su problemi in più passaggi.",
      how: "Usa un modello economico per bozze e domande rapide; scegli un modello di ragionamento quando conta la massima precisione.",
      cta: "Vedi tutti i modelli di chat",
    },
    musicVoice: {
      title: "Generare musica e voce parlata",
      summary:
        "Crea basi originali, brani musicali o voci naturali a partire dal testo.",
      how: "Apri Music Studio o Speech Studio, controlla il costo in crediti per clip e genera direttamente dal browser.",
      cta: "Apri Music Studio",
    },
  },
};
