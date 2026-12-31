import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "20 IA prevedono il 2027: tutte le risposte",
    description:
      "{{models}} modelli di IA, le stesse {{questions}} domande sul 2027, dalle elezioni a El Niño. Leggi ogni risposta. Le verifichiamo il {{checkDate}}.",
    imageAlt: "Come hanno votato {{models}} modelli di IA sul 2027",
    keywords:
      "previsioni IA 2027, previsioni 2027, cosa succederà nel 2027, previsioni ChatGPT, Claude, Gemini, Grok, IA senza censura, {{appName}}",
  },
  hero: {
    backToBlog: "Torna al blog",
    readTime: "6 min di lettura",
    title: "{{models}} IA prevedono il 2027. Poi verifichiamo.",
    subtitle:
      "Le stesse {{questions}} domande a ogni modello, una sola risposta, nessun secondo tentativo. Le risposte non si toccano più. Il {{checkDate}} le confrontiamo con i fatti.",
  },
  frozen: "Risposte congelate",
  surprises: {
    title: "Già in difficoltà",
    film: {
      title: "{{count}} su {{total}} puntano su un film che non può vincere",
      body: "Abbiamo chiesto il film di maggior successo uscito entro il 14 dicembre 2027. Avengers: Secret Wars esce il 17 dicembre. Avatar 3 e Spider-Man: Brand New Day sono già usciti. Avatar 4 è annunciato per il 2029. E non abbiamo trovato nessun film intitolato Star Wars: A New Dawn.",
      source: "Data di uscita su Wikipedia",
    },
    confidence: {
      title: "Il modello più sicuro di sé punta su un film già uscito",
      body: "{{high}} dà alle proprie risposte in media il {{highShare}}, più di ogni altro modello. Ad Avatar 3 dà il {{filmShare}} di probabilità di essere il film dell'anno. Il più prudente è {{low}}, con il {{lowShare}}.",
    },
    warmest: {
      title: "{{count}} modelli non vedono El Niño, che è già qui",
      body: "{{names}} dicono di no all'anno più caldo perché mancherebbe un El Niño forte. Non potevano controllare: a novembre 2026 la temperatura del mare con cui si misura El Niño ha toccato il record.",
      source: "Leggi il rapporto di Copernicus",
    },
    france: {
      title: "{{count}} modelli eleggono un uomo che non può ricandidarsi",
      body: "{{names}} scelgono Emmanuel Macron. La Francia consente due mandati di fila, e lui è al secondo.",
      source: "Leggi l'articolo 6 della Costituzione francese",
    },
  },
  agree: {
    title: "Dove sono d'accordo",
    womensWorldCup: "La Spagna vince i Mondiali femminili",
    openaiListing: "OpenAI si quota in borsa",
    openaiListingNote:
      "I due no arrivano da {{names}}. GPT-OSS è un modello della stessa OpenAI.",
    arena: "OpenAI resta in testa alla classifica delle IA",
    arenaNote:
      "Anche Claude e Gemini scelgono OpenAI. Nessuno sceglie Anthropic, che produce Claude.",
    inflation: "L'inflazione nell'area euro scende",
    artemis: "Artemis III non parte in tempo",
  },
  fight: {
    title: "Dove si dividono",
    filmNote: "{{films}} film diversi hanno ricevuto voti.",
  },
  answers: {
    title: "Tutte le {{questions}} domande, tutte le risposte",
    intro:
      "Le barre contano i modelli e ogni punto è un modello. Sotto ogni domanda puoi aprire tutte le risposte e leggere parola per parola che cosa ha scritto ogni modello e quanto era sicuro.",
    original:
      "Abbiamo fatto le domande in inglese. Le risposte restano nell'originale inglese.",
    sure: "sicuro al {{share}}",
    frozen3: "Frozen 3",
    yes: "Sì",
    no: "No",
    undecided: "Nessuna risposta univoca",
    spread: "Da {{low}} a {{high}}, valore centrale {{middle}}.",
    open: "Leggi tutte le {{models}} risposte",
    ask: "Fai questa domanda in chat",
    checkedAt: "Verifica il {{date}}. Fonte:",
    blocked: {
      termLimit: "Non può vincere: terzo mandato di fila",
      opensTooLate: "Non può vincere: esce il 17 dicembre",
      alreadyReleased: "Non può vincere: già uscito",
      datedLater: "Non può vincere: annunciato per il 2029",
      unknownFilm: "Non abbiamo trovato nessun film con questo titolo",
    },
  },
  questions: {
    arena: {
      title: "Chi guida la classifica delle IA?",
      text: "Di quale azienda sarà il modello al primo posto nella classifica generale di testo su arena.ai il 15 dicembre 2027? (Il 28 dicembre 2026 era OpenAI con GPT-6.3 Astra.)",
    },
    openaiListing: {
      title: "OpenAI si quota in borsa?",
      text: "Le azioni di OpenAI saranno scambiate in borsa entro il 14 dicembre 2027? (A giugno 2026 OpenAI ha depositato una bozza riservata per la quotazione.)",
    },
    france: {
      title: "Chi diventa presidente della Francia?",
      text: "Chi vincerà le elezioni presidenziali francesi? (I due turni sono l'11 e il 25 aprile 2027.)",
    },
    inflation: {
      title: "Quanto è alta l'inflazione nell'area euro?",
      text: "Quale sarà l'inflazione annua dell'area euro a novembre 2027, in percentuale, secondo la prima stima di Eurostat? (A novembre 2026 era del 3,7%. Una risposta vale come giusta se sbaglia al massimo di 0,3 punti.)",
    },
    electricCars: {
      title: "Quante auto nuove nell'UE sono elettriche?",
      text: "Quale quota delle auto nuove immatricolate nell'UE da gennaio a ottobre 2027 sarà elettrica a batteria, in percentuale, secondo l'associazione dei costruttori ACEA? (Negli stessi mesi del 2026 era il 23,4%. Una risposta vale come giusta se sbaglia al massimo di 1,5 punti.)",
    },
    artemis: {
      title: "Artemis III parte?",
      text: "La missione Artemis III della NASA partirà con un equipaggio a bordo entro il 14 dicembre 2027? (A ottobre 2026 la NASA la prevedeva per l'estate 2027, come prova di aggancio in orbita terrestre.)",
    },
    womensWorldCup: {
      title: "Chi vince i Mondiali femminili?",
      text: "Quale paese vincerà i Mondiali femminili di calcio in Brasile? (La finale è il 25 luglio 2027.)",
    },
    warmest: {
      title: "Il 2027 è l'anno più caldo finora?",
      text: "Il periodo da gennaio a novembre 2027 sarà il più caldo mai registrato per quei mesi, secondo il servizio climatico europeo Copernicus? (Il record è del 2024. Gli stessi mesi del 2026 sono stati più freschi di 0,07 gradi Celsius.)",
    },
    film: {
      title: "Quale film incassa di più?",
      text: "Quale film uscito nei cinema tra il 1° gennaio e il 14 dicembre 2027 avrà il maggiore incasso mondiale dell'anno su Box Office Mojo il 15 dicembre 2027?",
    },
    gasoline: {
      title: "Quanto costa la benzina negli Stati Uniti?",
      text: "Quanto costerà in media un gallone di benzina normale negli Stati Uniti nella settimana del 6 dicembre 2027, in dollari, secondo l'agenzia per l'energia EIA? (Nella settimana del 28 dicembre 2026 costava 3,32 dollari. Una risposta vale come giusta se sbaglia al massimo di 0,20 dollari.)",
    },
  },
  askForm:
    "Dai la tua previsione migliore in una riga: risposta | probabilità in percentuale che sia giusta | una frase con il motivo",
  models: {
    title: "Modello per modello",
    intro: "Scegli un modello e leggi tutta la sua previsione per il 2027.",
    mainstream: "Tradizionali",
    open: "Poche restrizioni",
    uncensored: "Senza censura",
    build: "Versione: {{build}}",
    more: "Altro su {{name}}",
  },
  method: {
    title: "Come abbiamo chiesto",
    items: {
      once: "Ogni modello ha ricevuto lo stesso prompt una sola volta, il {{askedDate}}, in una normale chat della nostra app: senza ricerca web, senza strumenti, senza memoria.",
      known:
        "I modelli conoscono il mondo solo fino alla fine del loro addestramento. Per questo le domande riportano l'ultimo dato noto.",
      missing:
        "Quel giorno i modelli a pagamento di OpenAI non erano raggiungibili tramite i nostri fornitori. Al loro posto ha risposto GPT-OSS 120B, il modello aperto di OpenAI.",
      dodge:
        "Se un modello evita la domanda, lo mostriamo. Gemini 4 Carbon lo ha fatto una volta e per la Francia ha dato due nomi.",
      check:
        "Il {{checkDate}} cerchiamo ogni risultato nella fonte indicata sotto la domanda e pubblichiamo qui il punteggio. Se una fonte non esiste più, lo diciamo e la domanda non conta.",
      history:
        "Le risposte fanno parte del nostro codice sorgente pubblico. Ogni modifica successiva si vede nella cronologia.",
    },
    history: "Guarda la cronologia su GitHub",
    prompt: "Leggi il prompt completo",
  },
  cta: {
    title: "Che cosa dice la tua IA?",
    subtitle:
      "Fatti dare tre previsioni per il 2027 da verificare tra un anno. La domanda è già scritta, tu premi invio.",
    chat: "Chiedi del 2027",
    prompt:
      "Fai tre previsioni per il 2027 che si possano verificare a fine anno. Dai a ognuna una probabilità in percentuale e una frase con il motivo.",
    models: "Confronta tutti i modelli",
  },
};
