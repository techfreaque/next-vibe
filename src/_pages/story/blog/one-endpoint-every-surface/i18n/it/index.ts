import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Un endpoint, ogni interfaccia (next-vibe)",
    description:
      "Una definition.ts per funzione: modulo web, comando CLI, strumento MCP, schermata nativa e job cron. Nessuna duplicazione. Tipi verificati.",
    category: "Architettura",
    imageAlt:
      "Architettura unificata di next-vibe: un endpoint su tutte le piattaforme",
    keywords:
      "next-vibe, TypeScript, superficie unificata, MCP, CLI, definition.ts, open source, framework SaaS",
  },
  hero: {
    backToBlog: "Torna al blog",
    category: "Architettura",
    readTime: "5 min di lettura",
    title: "Un endpoint per tutte le interfacce.",
    subtitle:
      "Una definizione per funzione genera subito un modulo web, un comando CLI, uno strumento MCP, una schermata nativa e un job cron. Nessuna duplicazione.",
  },
  intro: {
    paragraph1:
      "Ogni funzione aveva bisogno di un modulo web, di un comando CLI, di uno strumento MCP per gli agenti IA e a volte di una schermata mobile. Stessa validazione Zod, stessa i18n, stessa gestione degli errori: cambiava solo il vestito. Così ho costruito next-vibe, un framework in cui scrivi una definition.ts per ogni funzione e lei diventa tutte queste cose insieme.",
    paragraph2:
      "È anche alla base di {{appName}}, con {{modelCount}} modelli IA e filtri scelti dall’utente. Lo stesso codice gira come app web in Next.js, server di sviluppo TanStack/Vite, app mobile in React Native, CLI, server MCP, sistema cron e bus di eventi WebSocket. Una definizione di endpoint. Nessuna duplicazione.",
  },
  typeRules: {
    title: "I tipi devono combaciare. Senza eccezioni.",
    subtitle:
      "Non sono preferenze di stile. Sono regole architetturali integrate nel framework.",
    intro:
      "La regola è semplice: i tipi devono corrispondere dall’inizio alla fine. Se non tornano, c’è un problema nell’architettura. Abbiamo creato vibe check per far rispettare la regola. Esegue Oxlint, ESLint e TypeScript in parallelo, con plugin per le regole del progetto.",
    any: {
      name: "niente any",
      description:
        "Sostituiscilo con un'interfaccia tipizzata vera. Se ti serve any, la tua architettura ha un buco.",
    },
    unknown: {
      name: "niente unknown",
      description:
        "Stessa regola. unknown è solo any con qualche passaggio in più. Definisci il tipo.",
    },
    object: {
      name: "niente object nudo",
      description:
        "Un object nudo non dice niente. Scrivi la forma che ti aspetti davvero.",
    },
    asX: {
      name: "niente as X",
      description:
        "Le asserzioni di tipo sono bugie dette al compilatore. Sistema invece l'architettura.",
    },
    throwStatements: {
      name: "niente throw",
      description:
        "Usa ResponseType<T> con success(data) o fail({message, errorType}). Gli errori sono dati, non eccezioni.",
    },
    hardcodedStrings: {
      name: "niente stringhe fisse nel JSX",
      description:
        "Il checker trova le stringhe letterali non tradotte. Ogni stringa ha bisogno di una chiave di traduzione.",
    },
  },
  vibeSense: {
    title: "Il motore a grafo nato per caso",
    subtitle: "Un bot di trading che non sa fare trading",
    description:
      "Vibe Sense è nato come bot di trading. Non ha mai eseguito un ordine: guardava i prezzi e lanciava segnali. Quando l'ho abbandonato, l'architettura della pipeline è sopravvissuta: le fonti di dati alimentano gli indicatori, gli indicatori alimentano i valutatori, i valutatori emettono segnali, i segnali fanno partire le azioni. Ogni nodo è un endpoint HTTP.",
    quote:
      "Ogni nodo del grafo è solo un endpoint HTTP. Puoi chiamare con curl qualsiasi passo della pipeline, testarlo da solo o farlo chiamare da un agente IA. Il motore a grafo è uno scheduler, non un DSL.",
    whyItMatters:
      "Siccome ogni nodo è un endpoint standard, si può testare da solo via CLI, è accessibile agli agenti IA tramite MCP e si può mettere in cache con la stessa infrastruttura di tutto il resto. Il motore a grafo non si inventa un linguaggio suo. Pianifica endpoint.",
  },
  cta: {
    title: "Leggi il codice. Fallo girare tu.",
    subtitle:
      "next-vibe è open source. Clona il repository, esegui vibe dev e rendi disponibile il tuo primo endpoint su ogni interfaccia in un pomeriggio.",
    github: "Guarda su GitHub",
    clone: "git clone https://github.com/techfreaque/next-vibe",
    framework: "Scopri next-vibe",
  },
};
