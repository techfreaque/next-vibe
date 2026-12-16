import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  related: "Guide e confronti sul tema",
  topics: {
    home: {
      title: "Chat AI senza censura: scegli il modello",
      description:
        "Avvia una chat AI senza censura nel browser con crediti ospite gratuiti. Scegli il modello e conserva la cronologia in incognito sul tuo dispositivo.",
      heading: "Come si avvia una chat senza censura?",
      answer:
        "Apri una chat in incognito e scegli un modello senza censura. Conferma una sola volta di avere almeno 18 anni. Puoi usare i crediti da ospite senza creare un account.",
      link: "Apri la chat AI senza censura",
    },
    guest: {
      title: "Chat IA senza censura né account: crediti gratis",
      description:
        "Usa modelli IA senza censura nel browser, senza email né carta. Inizia con crediti ospite mensili e tieni la cronologia in incognito sul tuo dispositivo.",
      heading: "Cosa faccio se esaurisco i crediti da ospite?",
      answer:
        "I crediti da ospite si rinnovano ogni mese. Puoi aspettare il rinnovo o aprire un account gratuito per ricevere altri crediti. La cronologia in incognito resta in questo browser.",
      link: "Chatta senza registrarti",
    },
    api: {
      title: "API LLM senza censura (2026): SDK OpenAI e Anthropic",
      description:
        "Chiama LLM abliterati, UncensoredLM ed endpoint media con SDK OpenAI o Anthropic. ID live, prezzi in crediti ed esempi pronti. Ogni acquisto attiva l'API.",
      heading: "Come invio la prima richiesta API?",
      answer:
        "Con un acquisto attivi l’accesso API. Crea una chiave, imposta l’indirizzo qui sotto nel tuo SDK e usa un ID della tabella. Prima di chiamare un modello senza censura, conferma una volta di avere almeno 18 anni.",
      link: "Usa l’API LLM senza censura",
    },
    platforms: {
      title: "Migliori piattaforme IA senza censura (2026)",
      description:
        "Confronta 14 piattaforme IA senza censura: Venice, NanoGPT, OpenRouter, Janitor AI, app locali e {{appName}}. Prezzi verificati, filtri, privacy e API.",
      heading: "Da quale piattaforma conviene partire?",
      answer:
        "Per provare subito nel browser, scegli una piattaforma con crediti ospite gratuiti. Se sviluppi un'app, controlla gli ID dei modelli, i prezzi e il supporto API. Per lavorare offline, usa pesi locali con Ollama o LM Studio.",
      link: "Confronta le piattaforme AI senza censura",
    },
    gpt5: {
      title: "{{lab}} {{model}}: specifiche originali e modello sostitutivo",
      description:
        "Cerchi {{model}}? Consulta le specifiche originali e scopri come {{successor}} gestisce le vecchie richieste su {{appName}}.",
      heading: "Cosa succede se scegli GPT-5 oggi?",
      answer:
        "Apri la scheda del sostituto indicato qui per vedere il modello disponibile. Le vecchie richieste a GPT-5 su {{appName}} passano al sostituto, che ha i suoi prezzi, il suo contesto e i suoi strumenti. Le specifiche sotto servono per il confronto con GPT-5 originale.",
      link: "Consulta la scheda di GPT-5 e del successore",
    },
    lustify: {
      title: "Lustify v8 online: immagini da testo senza censura",
      description:
        "Prova Lustify v8 nel browser. Controlla il costo per immagine e scopri come scrivere un prompt per il modello senza censura.",
      heading: "Come scrivere un prompt per Lustify v8",
      answer:
        "Descrivi soggetto, posa, inquadratura, luce e stile. Genera un’immagine, poi cambia un dettaglio alla volta per vedere come reagisce il modello. Se parti da una foto, usa un modello di fotoritocco.",
      link: "Vedi il modello Lustify v8 e il suo prezzo",
    },
    venice: {
      title: "Venice Uncensored 1.2 online: chat, prezzo e ID API",
      description:
        "Prova Venice Uncensored 1.2 in chat. Controlla il prezzo, la finestra di contesto e l’ID API esatto. Confrontalo con la versione Role Play.",
      heading: "Come provo Venice Uncensored 1.2?",
      answer:
        "Apri una chat da questa pagina per scrivere o fare domande generiche. Per una conversazione lunga in un personaggio, scegli la versione Role Play. Per chiamare il modello dal codice, copia l’ID API dalle specifiche.",
      link: "Consulta la scheda di Venice Uncensored 1.2",
    },
    deepseek: {
      title: "DeepSeek R1 e V4 Pro: specifiche, successore e prezzi",
      description:
        "Confronta DeepSeek R1 con V4 Pro. Vedi quale modello gestisce oggi le richieste a R1 e cosa offre V4 Pro per gli input lunghi.",
      heading: "DeepSeek R1 oggi: quale modello usare?",
      answer:
        "Per riprodurre un risultato di R1, conserva il modello e le impostazioni originali dove è ancora disponibile. Su {{appName}} le richieste a R1 passano a V4.1 Flash. Per input lunghi, confronta le finestre di contesto e valuta V4 Pro. Per una chat senza censura, scegli V4.1 Flash Uncensored.",
      link: "Confronta DeepSeek R1 e V4 Pro",
    },
    wan30: {
      title: "Wan 3.0 senza censura? Cosa permette e costo per clip",
      description:
        "Wan 3.0 di Alibaba trasforma testo o un’immagine in video con audio nativo, fino a 30 secondi. Scopri i filtri su {{appName}} e quanto costa una clip.",
      heading: "Wan 3.0 è davvero senza censura?",
      answer:
        "Non su {{appName}}. Wan 3.0 rientra nel livello Aperti: non aggiungiamo filtri, ma il provider mantiene la propria moderazione e una richiesta rifiutata non costa nulla. Per video senza censura su {{appName}} usa Seedance 2.5 Uncensored o Seedance 2.5 Flash Uncensored; per immagini, Lustify v8 o Chroma.",
      link: "Wan 3.0: filtri e costo per clip",
    },
    seedance25: {
      title: "Seedance 2.5 Flash senza censura? Filtri e prezzo",
      description:
        "Seedance 2.5 Flash genera video con audio fino a 30 s. Confronta la versione Aperta con Seedance 2.5 Uncensored e Flash Uncensored su {{appName}}.",
      heading: "Seedance 2.5 Flash è senza censura?",
      answer:
        "Seedance 2.5 Flash standard è nel livello Aperti: vale la moderazione del provider e un tentativo rifiutato è gratuito. Per video senza censura su {{appName}} seleziona Seedance 2.5 Uncensored o Seedance 2.5 Flash Uncensored dopo una conferma 18+.",
      link: "Seedance 2.5 Flash: filtri e prezzo",
    },
    seedream45: {
      title: "Seedream 4.5: regole NSFW, costo per immagine, editing",
      description:
        "Seedream 4.5 di ByteDance genera e modifica immagini da testo e foto di riferimento. Scopri i limiti NSFW, il costo per immagine e le alternative senza censura.",
      heading: "Seedream 4.5 può creare immagini NSFW?",
      answer:
        "Non in modo affidabile. Seedream 4.5 rientra nella nostra fascia Aperti: filtri leggeri, e sia ByteDance sia l’host applicano le proprie regole sui contenuti, quindi i prompt espliciti possono essere rifiutati a monte. Noi non aggiungiamo altri filtri. Per immagini esplicite, passa a Lustify v8 o Chroma nella fascia Senza censura. Seedream 5.5 è la versione più recente di questo modello.",
      link: "Seedream 4.5: limiti NSFW e prezzo",
    },
    liberty: {
      title: "FreedomGPT Liberty: chatta online senza l’app",
      description:
        "Chatta con FreedomGPT Liberty dal browser, senza app né account FreedomGPT. Confrontalo con altri modelli senza censura e vedi il prezzo per messaggio.",
      heading: "Questa è l’app di FreedomGPT?",
      answer:
        "No. {{appName}} usa Liberty, il modello di FreedomGPT, tramite l’API di FreedomGPT, così puoi chattarci dal browser senza l’app né un account FreedomGPT. FreedomGPT non dice su quale modello si basi Liberty. Rientra nella nostra fascia Senza censura: conferma una volta di avere almeno 18 anni, poi confronta le sue risposte con altri modelli senza censura nello stesso thread.",
      link: "FreedomGPT Liberty nel browser",
    },
    arya: {
      title: "Gab AI Arya: chat online, ID API e prezzo",
      description:
        "Chatta con Gab AI Arya dal browser o richiamalo via API come gab-ai-arya. Confronta le sue risposte con UncensoredLM e i modelli mainstream nello stesso thread.",
      heading: "Posso usare Arya tramite API?",
      answer:
        "Sì. L’API di Gab richiede un piano Plus attivo. Su {{appName}} basta un acquisto qualsiasi per accedere all’API compatibile con OpenAI, dove Arya risponde con l’ID modello gab-ai-arya, servito tramite l’API di Gab. Nel browser, conferma una volta di avere almeno 18 anni e interroga Arya accanto ad altri modelli nella stessa chat.",
      link: "Gab AI Arya: chat e API",
    },
    fable52: {
      title: "Claude Fable 5.2: specifiche, prezzo e ID API",
      description:
        "Claude Fable 5.2 è il modello di ragionamento di punta di Anthropic, con 1M di token di contesto. Vedi prezzo per messaggio, input e ID API, poi chatta online.",
      heading: "Che cos’è Claude Fable 5.2?",
      answer:
        "Il modello di ragionamento di punta di Anthropic, pensato per sintesi approfondite e pianificazione a lungo termine. Su {{appName}} sostituisce Fable 5.1: chat e chiamate API che indicano Fable 5.1 o Fable 5 girano su 5.2. Legge testo e immagini, usa strumenti e gestisce 1M di token di contesto. Il suo ID API è claude-fable-5.2. Mantiene i filtri di Anthropic; scegli un modello senza censura se vuoi risposte senza questi limiti.",
      link: "Claude Fable 5.2: scheda e prezzo",
    },
    deepseekR1: {
      title: "DeepSeek R1: scheda, sostituto e chat online",
      description:
        "DeepSeek R1 è il modello di ragionamento aperto di gennaio 2025. Scheda, chi risponde oggi alle richieste R1 su {{appName}} e quando scegliere V4 Pro.",
      heading: "Cos’è DeepSeek R1 e cosa l’ha sostituito?",
      answer:
        "Il modello di ragionamento a pesi aperti che DeepSeek ha lanciato a gennaio 2025: 671 miliardi di parametri, 164.000 token di contesto, solo testo. Su {{appName}} è un modello legacy: chat e chiamate API che chiedono R1 girano su DeepSeek V4.1 Flash, la scelta economica per tutti i giorni. Per ragionamenti lunghi scegli DeepSeek V4 Pro, con 1 milione di token di contesto. Per risposte senza rifiuti, DeepSeek V4.1 Flash Uncensored.",
      link: "DeepSeek R1: scheda e sostituto",
    },
    deepseekV4Pro: {
      title: "DeepSeek V4 online: chat con V4 Pro, prezzo e ID API",
      description:
        "Prova il modello Pro della famiglia DeepSeek V4. Controlla contesto, prezzo e ID API e scopri quando usare DeepSeek Flash per una chat senza censura.",
      heading: "Quale modello DeepSeek V4 scegliere?",
      answer:
        "Usa V4 Pro per un testo lungo, un progetto software o un compito che richiama strumenti. Per provarlo, apri una chat e sottoponigli un problema concreto. Per risposte senza censura, passa a DeepSeek V4.1 Flash Uncensored.",
      link: "DeepSeek V4 Pro: contesto 1M e API",
    },
    deepseekFlashUncensored: {
      title: "DeepSeek V4.1 Flash Uncensored: abliterato, online",
      description:
        "Chatta online con DeepSeek V4.1 Flash Uncensored: DeepSeek abliterato con 1M di contesto, input di immagini e ID API venice-deepseek-v4.1-flash-uncensored.",
      heading: "Cos’è DeepSeek V4.1 Flash Uncensored?",
      answer:
        "La versione abliterata di DeepSeek V4.1 Flash firmata Venice.ai: il modello mainstream, leggermente modificato perché smetta di svicolare. Stesso addestramento, stessa visione del mondo: l’impostazione di DeepSeek pesa ancora sulle risposte politiche. Legge immagini, chiama strumenti e gestisce 1 milione di token di contesto. ID API: venice-deepseek-v4.1-flash-uncensored. Confermi una sola volta di avere almeno 18 anni. L’alternativa senza censura più economica è GLM 5.3 Flash Uncensored.",
      link: "DeepSeek V4.1 Flash Uncensored nel browser",
    },
    glmFlashUncensored: {
      title: "GLM 5.3 Flash Uncensored: GLM abliterato, chat e API",
      description:
        "GLM 5.3 Flash Uncensored è il GLM di Z.AI senza rifiuti: MoE da 320 miliardi, 1M di contesto, legge immagini e usa strumenti. Chat online o via API.",
      heading: "Cos’è GLM 5.3 Flash Uncensored?",
      answer:
        "Il GLM 5.3 Flash di Z.AI, abliterato: niente più rifiuti, stesso addestramento e stessa visione del mondo, politica compresa. Un mixture-of-experts da 320 miliardi di parametri che legge immagini, chiama strumenti e gestisce 1 milione di token di contesto, servito da Venice.ai, NanoGPT e altri host. ID API: glm-5.3-flash-uncensored. Confermi una sola volta di avere almeno 18 anni. Per il ragionamento più duro passa a GLM 5.3 Uncensored.",
      link: "GLM 5.3 Flash Uncensored: chat e API",
    },
  },
};
