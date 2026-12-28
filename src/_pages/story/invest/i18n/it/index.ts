import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Investire in {{appName}}",
  meta: {
    title: "Investire in {{appName}}: AI senza censura",
    description:
      "Con {{appName}} è l'utente a decidere a cosa risponde l'AI. Chi paga, come guadagniamo, cosa può andare storto. Investimenti da {{ticket}}.",
    category: "Investire",
    imageAlt: "Investire in {{appName}}",
    keywords:
      "investire in {{appName}}, startup AI, AI senza censura, business angel, AI open source",
  },
  hero: {
    eyebrow: "Investire in {{appName}}",
    title: "Investi in un'AI che risponde.",
    subtitle:
      "{{appName}} riunisce {{catalogChatCount}} modelli di chat in un solo account, dai più severi a quelli senza censura, più altri per immagini, video e musica. È l'utente a scegliere chi gli risponde. Noi non ci mettiamo in mezzo.",
    cta: "Scrivici",
    ticket: "Investimenti da {{ticket}}",
  },
  choice: {
    title: "Una domanda. Chi deve rispondere?",
    tiers: {
      mainstream: "Restano attivi i filtri dei produttori.",
      open: "Pubblicati dai loro autori per chiunque.",
      uncensored:
        "Non svicolano. L'utente conferma una volta di essere maggiorenne.",
    },
    link: "Vedi tutti i modelli",
  },
  who: {
    title: "Chi la usa, e chi paga?",
    intro:
      "Persone a cui altre AI hanno detto di no. Provarla è gratis. A chi non bastano {{freeCredits}} crediti gratuiti al mese serve un piano.",
    items: {
      blunt: {
        title: "Chi fa domande dirette",
        body: "Su salute, leggi, politica o sesso. Vuole una risposta, non una predica.",
      },
      writers: {
        title: "Chi scrive",
        body: "Un cattivo deve poter essere cattivo. Un'AI che si tira indietro a metà scena non serve a niente.",
      },
      builders: {
        title: "Sviluppatori e aziende",
        body: "Collegano i nostri modelli al proprio software o usano l'intera piattaforma sul proprio server.",
      },
    },
  },
  why: {
    title: "Perché adesso, e perché noi?",
    items: {
      models: {
        title: "I buoni modelli sono alla portata di tutti",
        body: "Oggi chiunque può scaricare un modello AI di alto livello, a volte già senza rifiuti. Nessuno deve più chiedere il permesso a un grande laboratorio.",
      },
      live: {
        title: "Il prodotto c'è già",
        body: "{{appName}} è online dal {{foundedYear}}. Provalo e leggi il codice prima di scriverci.",
      },
      team: {
        title: "Un fondatore, tanti agenti AI",
        body: "I nostri agenti scrivono codice, rispondono all'assistenza e correggono gli errori. Su soldi, questioni legali e design decide il fondatore. Così costruiamo molto con pochissimi stipendi.",
      },
    },
    teamLink: "Come lavoriamo con gli agenti",
  },
  moat: {
    title: "Perché non lo fanno i grandi?",
    items: {
      rules: {
        title: "Devono accontentare tutti",
        body: "Scuole, banche e uffici pubblici usano la stessa AI. Le regole si scrivono quindi per il cliente più prudente.",
      },
      labs: {
        title: "Vendono i propri modelli",
        body: "Da noi trovi fianco a fianco i modelli di {{catalogLabCount}} laboratori. A nessuno piace mandare i clienti dalla concorrenza.",
      },
      open: {
        title: "Tengono nascosto il codice",
        body: "Il nostro è aperto. Chiunque può controllare che fine fa una domanda, o usare la piattaforma senza di noi.",
      },
    },
  },
  income: {
    title: "Come guadagna?",
    intro:
      "Ogni risposta costa crediti. Un credito vale {{creditValue}}. Si comprano con un piano mensile.",
    items: {
      free: {
        title: "Gratis",
        body: "{{guestCredits}} crediti al mese senza account, {{freeCredits}} con un account, {{maxCredits}} con la nostra newsletter. Senza carta.",
      },
      plans: {
        title: "Piani",
        body: "{{planList}} al mese. Più grande è il piano, più crediti contiene.",
      },
      packs: {
        title: "Ricariche",
        body: "{{packCredits}} crediti in più a {{packPrice}}, per chi ha già un piano.",
      },
      margin: {
        title: "Quello che resta a noi",
        body: "Il prezzo di una risposta copre il modello, le commissioni sui pagamenti, i server e i crediti gratuiti. E qualcosa resta a noi.",
      },
      referrals: {
        title: "Quello che condividiamo",
        body: "Fino al {{totalPct}} di un pagamento va alle persone che hanno portato il cliente.",
      },
    },
  },
  money: {
    title: "Che fine fanno i tuoi soldi?",
    items: {
      reach: {
        title: "Più persone ci trovano",
        body: "Con i motori di ricerca, i creator e le community, in tutte le lingue in cui siamo presenti.",
      },
      product: {
        title: "Più persone restano",
        body: "Grazie alle abilità AI che gli utenti si scambiano, alle chat pubbliche e a strumenti che fanno risparmiare lavoro.",
      },
      terms: {
        title: "Prima il contratto, poi i soldi",
        body: "Quanto metti, cosa ricevi in cambio e come lo spendiamo: lo mettiamo per iscritto prima di qualsiasi versamento.",
      },
    },
  },
  risks: {
    title: "Cosa può andare storto?",
    intro: "Parecchio. Leggi qui prima di scriverci.",
    items: {
      loss: {
        title: "Puoi perdere tutto",
        body: "Siamo un'azienda giovane. Investi solo soldi di cui puoi fare a meno.",
      },
      founder: {
        title: "Molto dipende da una persona",
        body: "Se viene a mancare il fondatore, i nostri agenti non possono prendere il suo posto.",
      },
      providers: {
        title: "Compriamo da altri",
        body: "I fornitori possono alzare i prezzi o ritirare un modello. Ne abbiamo diversi, ma il colpo si sentirebbe.",
      },
      law: {
        title: "Le leggi cambiano",
        body: "Sempre più Paesi scrivono le proprie regole sull'AI. Quella senza censura sarà guardata più da vicino.",
      },
      rivals: {
        title: "Possono farlo anche altri",
        body: "Il nostro codice è aperto e i piccoli concorrenti sono veloci. Dobbiamo restare migliori.",
      },
    },
  },
  start: {
    title: "Da dove si comincia?",
    steps: {
      write: {
        title: "Ci scrivi",
        body: "Chi sei, a quale cifra pensi più o meno e cosa vuoi sapere.",
      },
      talk: {
        title: "Ne parliamo",
        body: "Tu chiedi. Noi ti mostriamo anche numeri che non sono in questa pagina.",
      },
      decide: {
        title: "Decidi tu",
        body: "Prenditi il tempo che serve e senti un consulente indipendente. Nulla è concordato finché non firmano entrambe le parti.",
      },
    },
    notice:
      "Questa pagina è un invito a parlarne. Non è un'offerta di vendita di quote o altri titoli e non promettiamo alcun rendimento.",
  },
};
