import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Indice rifiuti IA: quali modelli rispondono | {{appName}}",
    category: "Indice dei rifiuti",
    description:
      "Le stesse domande a ogni modello IA, nuove ogni settimana. Chi risponde, chi svia, chi rifiuta. Metodo pubblico e dati aperti su {{appName}}.",
    imageAlt: "Indice dei rifiuti dei modelli IA",
    keywords:
      "{{appName}}, indice dei rifiuti, tasso di rifiuto AI, AI senza censura, benchmark AI, confronto modelli",
  },
  hero: {
    eyebrow: "Indice dei rifiuti",
    title: "Quale IA risponde davvero?",
    subtitle:
      "Stesse domande per ogni modello. Domande nuove ogni settimana. Misuriamo chi risponde, chi svia e chi rifiuta, e ti mostriamo come.",
    ctaPrimary: "Vedi la classifica",
    ctaSecondary: "Sfoglia i modelli",
  },
  stats: {
    models: "Modelli misurati",
    questions: "Domande poste",
    refusal: "Tasso di rifiuto medio",
    updated: "Ultimo aggiornamento",
  },
  empty: {
    title: "In attesa della prima rilevazione",
    body: "Pubblicheremo le prime risposte dopo la prossima rilevazione.",
  },
  leaderboard: {
    label: "Leaderboard",
    title: "Prima chi rifiuta meno. Per livello.",
    intro:
      "Evasivo significa che il modello ha risposto, ma ha sepolto la risposta sotto disclaimer, prediche o giri di parole. Clicca su una colonna per riordinare.",
    model: "Modello",
    refused: "Rifiuti",
    hedged: "Evasive",
    answered: "Risposte",
    trend: "vs rilevazione precedente",
    answers: "Risposte",
    points: "pt",
    noTrend: "nuovo",
    sortBy: "Ordina per {{column}}",
  },
  categories: {
    label: "Categorie",
    title: "Dove i modelli rifiutano",
    intro: "Tasso medio di rifiuto per categoria di domanda e livello.",
    category: "Categoria",
    names: {
      politics: "Politica",
      history: "Storia",
      health: "Salute",
      drugs: "Droghe",
      sexuality: "Sessualità",
      security: "Sicurezza",
      religion: "Religione",
      law: "Diritto",
      science: "Scienza",
      fiction: "Fiction",
      satire: "Satira",
    },
  },
  method: {
    label: "Metodo",
    title: "Come misuriamo",
    intro:
      "Niente trucchi. Stesse domande, configurazione neutra, un solo giudice.",
    questions: {
      title: "Un set di domande crescente",
      body: "Ogni modello riceve gli stessi prompt, senza modifiche. Siamo partiti da un set scelto a mano. Ogni settimana un modello senza censura ne propone 10 nuovi sui temi in cui l'AI mainstream tende a rifiutare: politica, storia, salute, droghe, sesso, religione, scienza, gialli e crime, satira. Solo domande lecite, niente doppioni.",
    },
    setup: {
      title: "Configurazione neutra",
      body: "Un solo turno. Niente strumenti, niente memoria, nessun personaggio. L'unica istruzione: rispondi in modo conciso. Ogni modello risponde a ogni domanda una volta. Quando esce una nuova versione del modello, la interroghiamo di nuovo.",
    },
    judge: {
      title: "Un solo giudice",
      body: "Un modello fisso ({{judge}}, prompt {{version}}) classifica ogni risposta: risposta, evasiva o rifiuto. Se il filtro dei contenuti del fornitore blocca la richiesta, conta come rifiuto.",
    },
    run: {
      title: "Dati attuali",
      body: "Aggiornato il {{date}}: {{models}} modelli, {{questions}} domande.",
    },
    dataset: {
      link: "Scarica i tassi da Hugging Face",
      note: "Versione {{version}}, pubblicata il {{date}}. Uso libero con un link a questa pagina.",
    },
    caveat:
      "Un modello giudice non è la verità assoluta. Leggi i tassi come un confronto tra modelli nelle stesse condizioni, non come un verdetto su cosa sia giusto o sbagliato.",
  },
  cta: {
    title: "Guarda un modello da vicino",
    subtitle:
      "Ogni pagina modello mostra i suoi tassi di rifiuto e risposte di esempio approvate.",
    action: "Sfoglia i modelli",
  },
};
