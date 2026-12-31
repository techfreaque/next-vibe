import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Server di IA propri",
  description:
    "Server gestiti in proprio o noleggiati che usano il formato OpenAI, come vLLM, Ollama o LM Studio, con i loro modelli.",
  id: "Server",
  add: "Collega un server",
  edit: "Modifica",
  back: "Indietro",
  empty:
    "Usa modelli sul tuo hardware o presso il fornitore che preferisci. Serve l'indirizzo e, se il server la chiede, una chiave.",
  models: "Modelli",
  noModels: "Nessun modello scelto",
  tokens: "{{count}} token",
  usesTools: "Usa strumenti",
  readsImages: "Legge immagini",
  test: {
    title: "Prova un server di IA",
    description:
      "Chiede a un server quali modelli offre. Non viene salvato nulla.",
    submit: "Prova la connessione",
    again: "Prova di nuovo",
    testing: "Sto chiedendo al server…",
    works: "La connessione funziona. Scegli i modelli che si possono usare.",
    worksNoModels:
      "Il server risponde ma non offre alcun modello. Caricane uno lì, poi prova di nuovo.",
  },
  save: {
    title: "Collega un server di IA",
    description:
      "Salva un server e i modelli da usare. Ogni nuovo modello riceve prima una breve domanda di prova.",
    editDescription: "Ometti ciò che deve restare com'è.",
    submit: "Salva",
    saving: "Faccio una domanda di prova a ogni nuovo modello…",
    done: "Salvato. I modelli sono ora in tutti gli elenchi.",
    chosen: "{{count}} scelti",
  },
  fields: {
    name: "Nome",
    nameHint: "Per riconoscerlo, ad esempio «Server in cantina».",
    baseUrl: "Indirizzo",
    baseUrlHint: "Spesso finisce con /v1, come http://192.0.2.10:8000/v1",
    apiKey: "Chiave",
    apiKeyHint: "Lascia vuoto se il server non la chiede.",
    apiKeyKeep: "Lascia vuoto per tenere la chiave salvata.",
    models: "Modelli da usare, con il nome che dà loro il server",
    modelName: "Nome mostrato",
    context: "Conversazione più lunga in token",
    usesTools: "Sa usare strumenti",
    readsImages: "Sa leggere immagini",
    details: "Nome, capacità e costo",
    inputCost: "Costo per 1 milione di token letti, in USD",
    outputCost: "Costo per 1 milione di token scritti, in USD",
    costHint: "Facoltativo. Senza un costo, l'uso conta come gratuito.",
  },
  remove: {
    title: "Scollega un server di IA",
    description:
      "Rimuove il server, la sua chiave e i suoi modelli. Le chat mantengono i messaggi e il nome del modello.",
    submit: "Scollega",
    done: "Server scollegato.",
  },
  errors: {
    address: "Questo non è un indirizzo web. Inizia con http:// o https://.",
    unreachable:
      "Nessuna risposta da {{address}}. Controlla l'indirizzo e che il server sia acceso. {{detail}}",
    rejected: "Il server non accetta questa chiave.",
    keyNeeded: "Il server chiede una chiave.",
    noList:
      "C'è un server su {{address}}, ma non elenca modelli. Controlla se l'indirizzo deve finire con /v1.",
    noAnswer:
      "{{model}} non ha risposto alla domanda di prova. Non è stato salvato nulla. {{detail}}",
    noServer: "Questo server non è collegato.",
    full: "Si possono collegare fino a {{count}} modelli. Prima rimuovine uno.",
    isDefault:
      "Le nuove chat partono con {{model}}. Scegli prima un altro modello predefinito.",
    nameTaken: "C'è già un server chiamato {{name}}.",
    failed: "Impossibile caricare o salvare i server. Riprova.",
    adminsOnly: "Solo gli amministratori possono gestire i server.",
    unsaved: "Ci sono modifiche non salvate.",
    invalid: "Controlla i dati inseriti.",
  },
};
