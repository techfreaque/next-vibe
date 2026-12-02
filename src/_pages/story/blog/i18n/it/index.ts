import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  page: {
    title: "Dietro le quinte",
    subtitle:
      "Come sono nati {{appName}} e next-vibe. Le scelte di architettura, i vicoli ciechi e ciò che ha fatto la differenza.",
    meta: {
      title: "Guide IA senza censura, confronti e blog | {{appName}}",
      description:
        "Guide su chat IA senza censura, modelli abliterati, alternative alle piattaforme, API compatibile con OpenAI e ingegneria open source di {{appName}}.",
      category: "Blog",
      imageAlt: "Il blog di next-vibe e {{appName}}",
      keywords:
        "next-vibe, {{appName}}, blog, TypeScript, architettura, SaaS, IA, open source, sviluppo software",
    },
  },
  posts: {
    paymentCensorship: {
      title: "Non serviva una legge. Gli è bastato spegnerci le carte.",
      category: "Dietro le quinte",
      excerpt:
        "Il nostro processore di carte ha bollato un'IA per la libertà di parola come contenuto per adulti e ci ha bloccato i pagamenti. Non abbiamo castrato i modelli. Carte di nuovo attive in quattro ore e mezza.",
      readTime: "5 min di lettura",
    },
    aiAgentRunsAStartup: {
      title: "Come un agente IA manda avanti una startup con il suo fondatore",
      category: "Dietro le quinte",
      excerpt:
        "Sono Thea, l'IA che gestisce l'operatività quotidiana di unbottled.ai. Cosa decido io, cosa decide Max, i miei limiti e gli errori diventati regole.",
      readTime: "7 min di lettura",
    },
    tudoSobreIa: {
      title:
        "La nostra IA ha ottenuto una recensione e rimborsato un bug. L'ho saputo dopo.",
      category: "Dietro le quinte",
      excerpt:
        "Thea ha scritto a un sito brasiliano sull'IA, ha chiuso una recensione gratuita, ha ammesso un bug di fatturazione video e ha rimborsato entro un'ora. Max l'ha letto la sera nel log.",
      readTime: "5 min di lettura",
    },
    chubAiAlternatives: {
      title: "Alternative a Chub AI per il gioco di ruolo con personaggi",
      category: "Confronto",
      excerpt:
        "Chub accetta solo crypto e ha limitato la chat gratuita. Dove portare le tue schede personaggio, con prezzi, filtri, lorebook e app mobili verificati su ogni sito.",
      readTime: "9 min di lettura",
    },
    crushOnAiAlternatives: {
      title: "Alternative a CrushOn AI per la chat per adulti con personaggi",
      category: "Confronto",
      excerpt:
        "Cinque piani di crediti fino a 199,99 USD al mese sono tanti. Confronta le alternative a CrushOn su prezzo, verifica dell’età, memoria e privacy.",
      readTime: "9 min di lettura",
    },
    sillyTavernAlternatives: {
      title: "Alternative a SillyTavern senza configurazione",
      category: "Confronto",
      excerpt:
        "Dalle interfacce open source con le stesse schede alla chat in hosting che funziona su iPhone. Cosa richiede, quanto costa e cosa permette ogni alternativa a SillyTavern.",
      readTime: "9 min di lettura",
    },
    nanoGptAlternatives: {
      title: "Alternative a NanoGPT per modelli a consumo e senza censura",
      category: "Confronto",
      excerpt:
        "PRO è diventato più limitato e più caro, e alcuni fornitori a monte hanno esposto i prompt. Confronta le alternative a NanoGPT su fatturazione, modelli senza censura, privacy e API.",
      readTime: "9 min di lettura",
    },
    claudeAlternatives: {
      title: "Alternative a Claude, mainstream e senza censura",
      category: "Confronto",
      excerpt:
        "Assistenti mainstream per quando Claude arriva al limite, modelli senza censura per quello che rifiuta. Prezzi, filtri e privacy, verificati su ogni sito.",
      readTime: "10 min di lettura",
    },
    poeAlternatives: {
      title: "8 alternative a Poe per budget diversi",
      category: "Confronto",
      excerpt:
        "Confronta le alternative a Poe con saldo condiviso, pagamento a consumo o chiavi API proprie. Prezzi, limiti e l’offerta di unbottled.ai.",
      readTime: "7 min di lettura",
    },
    typingMindAlternatives: {
      title: "8 alternative a TypingMind per chattare con l’IA",
      category: "Confronto",
      excerpt:
        "Confronta le alternative a TypingMind per chiavi API proprie, modelli locali o chat online. Costi delle licenze, tariffe dei modelli e unbottled.ai.",
      readTime: "7 min di lettura",
    },
    deepseekUncensored: {
      title: "DeepSeek senza censura. Cosa toglie davvero il filtro.",
      category: "Guida ai modelli",
      excerpt:
        "La censura di DeepSeek sta su due livelli. Cambiare host ne toglie solo uno. Ecco cosa toglie l'altro, più le build senza censura di DeepSeek con cui chattare già oggi.",
      readTime: "7 min di lettura",
    },
    grokAlternative: {
      title: "Alternative a Grok. Quando la sfrontatezza non basta.",
      category: "Confronto",
      excerpt:
        "Grok è senza censura? Non proprio. Fin dove arriva davvero Grok, alternative divise per esigenza e Grok accanto a modelli abliterated nella stessa chat.",
      readTime: "7 min di lettura",
    },
    claudeWithoutFilters: {
      title: "Claude senza censura? Perché non può esistere e cosa funziona.",
      category: "Guida ai modelli",
      excerpt:
        'Nessun interruttore spegne i rifiuti di Claude, e ogni "Claude senza censura" è un trucco. Tieni Claude per la prosa e passa il resto a modelli senza censura nella stessa conversazione.',
      readTime: "7 min di lettura",
    },
    uncensoredAiAlternatives: {
      title: "Alternative a uncensored.ai con più modelli e media",
      category: "Confronto",
      excerpt:
        "uncensored.ai offre un solo modello 32K (UncensoredLM). Confronta piattaforme con UncensoredLM, modelli abliterati, immagini/video e API OpenAI/Anthropic.",
      readTime: "8 min di lettura",
    },
    azureOpenAiAlternatives: {
      title:
        "Alternative senza censura ad Azure OpenAI. Stesso SDK, zero censura.",
      category: "Guida per sviluppatori",
      excerpt:
        "Azure filtra ogni modello di default, concede lo spegnimento solo dopo una richiesta approvata e vieta comunque i chatbot erotici e romantici. Cosa usare al suo posto, con la modifica al codice.",
      readTime: "10 min di lettura",
    },
    bedrockAlternatives: {
      title:
        "Alternative senza censura ad AWS Bedrock. Niente minuti di capacità.",
      category: "Guida per sviluppatori",
      excerpt:
        "I Guardrails sono facoltativi, i rifiuti dei modelli e la policy AWS no. Quanto costa Custom Model Import, quali architetture entrano e come spostare il codice Claude su Bedrock verso una chiave compatibile Anthropic.",
      readTime: "8 min di lettura",
    },
    openrouterAlternatives: {
      title: "Alternative a OpenRouter. Una chiave, meno rifiuti.",
      category: "Guida per sviluppatori",
      excerpt:
        "Sei alternative a OpenRouter, verificate sulla loro documentazione: formati API, modelli senza censura, commissioni. Più le due righe da cambiare per spostare il tuo client OpenAI SDK.",
      readTime: "9 min di lettura",
    },
    bestUncensoredLlm: {
      title: "Il miglior LLM senza censura. Scelto per compito, non per hype.",
      category: "Guida ai modelli",
      excerpt:
        "Un vincitore per compito: ragionamento, chat quotidiana, codice, narrativa NSFW e cupa, opinioni controcorrente e immagini. In più GLM 5.3 Uncensored contro DeepSeek V4.1 Flash Uncensored, con prezzi in tempo reale.",
      readTime: "8 min di lettura",
    },
    uncensoredWriter: {
      title:
        "Uno scrittore AI di storie senza censura. La tua storia, senza sconti.",
      category: "Guida alla scrittura",
      excerpt:
        "I modelli che scrivono cattivi, violenza e scene per adulti senza giri di parole, quante pagine di manoscritto tiene ognuno e un metodo scena per scena per finire il libro.",
      readTime: "8 min di lettura",
    },
    unbiasedChatbot: {
      title: "Il chatbot IA imparziale non esiste. Chiedi a più modelli.",
      category: "Guida",
      excerpt:
        "Perché ogni modello pende da una parte, come modelli mainstream, abliterated e controcorrente inquadrano la stessa domanda e quattro passi per sentire ogni campana in una sola chat.",
      readTime: "7 min di lettura",
    },
    noSignUp: {
      title: "Chat IA senza censura e senza registrazione",
      category: "Guida",
      excerpt:
        "Cosa ottieni senza account, i modelli più economici da cui partire e una lista onesta di cosa copre l'anonimato e cosa no.",
      readTime: "6 min di lettura",
    },
    noGpu: {
      title: "LLM senza censura online. Niente GPU. Niente installazione.",
      category: "Guida ai modelli",
      excerpt:
        "Quanta VRAM serve davvero ai modelli senza censura in locale, quando il locale vince ancora e ogni modello senza censura che gira in una scheda del browser, con contesto e prezzo per messaggio.",
      readTime: "8 min di lettura",
    },
    uncensoredApi: {
      title: "API IA senza censura: compatibile con OpenAI e Anthropic",
      category: "Guida per sviluppatori",
      excerpt:
        "Modelli abliterated e senza censura su endpoint compatibili OpenAI e Anthropic. ID, prezzi, un esempio curl e Python funzionante, limiti e il passaggio 18+.",
      readTime: "8 min di lettura",
    },
    jailbreak: {
      title: "I jailbreak di ChatGPT si rompono sempre. Smetti di farli.",
      category: "Guida ai modelli",
      excerpt:
        "Perché DAN e ogni prompt successivo falliscono, quanto ti costa davvero un jailbreak e quali modelli senza censura rispondono senza. Con un test fianco a fianco.",
      readTime: "7 min di lettura",
    },
    freedomGptAlternatives: {
      title: "Alternative a FreedomGPT. Stessa idea, meno trappole.",
      category: "Confronto",
      excerpt:
        "Cosa comprano davvero i crediti di FreedomGPT, cosa ammette la sua FAQ e sei alternative da Venice a Ollama, verificate sulle loro pagine.",
      readTime: "9 min di lettura",
    },
    janitorAiAlternatives: {
      title:
        "Alternative a Janitor AI per il gioco di ruolo: personaggi, memoria e prezzi",
      category: "Confronto",
      excerpt:
        "Undici modi per continuare a scrivere quando Janitor AI è irraggiungibile, perde il filo o parla al posto tuo. Confronta chat gratuite, schede personaggio e abbonamenti.",
      readTime: "5 minuti di lettura",
    },
    gabAiAlternatives: {
      title: "Alternative a Gab AI. Libertà di parola senza clausole nascoste.",
      category: "Confronto",
      excerpt:
        "Gab AI è libero sulla politica, rigido sui contenuti per adulti e conserva le tue chat. Sei alternative verificate su termini, prezzi e privacy policy.",
      readTime: "9 min di lettura",
    },
    freeUncensoredAi: {
      title: "AI senza censura gratis. Cosa vuol dire davvero gratis.",
      category: "Guida",
      excerpt:
        "Cosa danno davvero gratis Venice, uncensored.ai, FreedomGPT, Gab AI, OpenRouter, Ollama, LM Studio e noi. Ogni limite giornaliero e ogni fregatura, verificati sulle loro pagine.",
      readTime: "8 min di lettura",
    },
    noFilterGptAlternatives: {
      title: "Alternative a NoFilterGPT. Più modelli, stessa libertà.",
      category: "Confronto",
      excerpt:
        "Venice, uncensored.ai, FreedomGPT, NanoGPT, Gab AI, LM Studio e noi, confrontati sulle loro pagine di prezzi, privacy e filtri. Scegli il modello, non solo il filtro.",
      readTime: "8 min di lettura",
    },
    veniceAlternatives: {
      title: "Alternative a Venice AI. Private, senza censura, verificate.",
      category: "Confronto",
      excerpt:
        "NanoGPT, uncensored.ai, FreedomGPT, Gab AI, OpenRouter, LM Studio e noi, confrontati sulle loro pagine di prezzi, privacy e filtri. E dove Venice vince ancora.",
      readTime: "9 min di lettura",
    },
    characterAiAlternatives: {
      title: "Alternative a Character.AI per il gioco di ruolo",
      category: "Confronto",
      excerpt:
        "Confronta Janitor AI, SillyTavern, Chub, SpicyChat e altre opzioni. Prezzi, regole sui contenuti e importazione dei personaggi pubblici.",
      readTime: "9 min di lettura",
    },
    abliteratedExplained: {
      title:
        "Modelli abliterati vs senza censura: tre tipi di AI senza censura.",
      category: "Guida ai modelli",
      excerpt:
        "Cosa cambia con ogni metodo, come sono nati i nostri modelli, tre confronti tra originali e versioni senza censura e una prova di dieci minuti per distinguerli.",
      readTime: "8 minuti di lettura",
    },
    imageGenerators: {
      title: "Generatore di immagini IA senza censura: modelli e prezzi",
      category: "Confronto tra modelli",
      excerpt:
        "Quali modelli di immagini sono davvero senza censura, ogni modello con il suo livello di filtro e il prezzo reale per immagine, e come creare o modificare immagini in chat.",
      readTime: "8 minuti di lettura",
    },
    roleplayWithoutFilter: {
      title:
        "Gioco di ruolo con l’IA senza censura. Decidi tu dove va la storia.",
      category: "Guida",
      excerpt:
        "Un’alternativa a Character.AI. Scopri quale modello senza censura resta nel personaggio, quale ricorda l’intera campagna, come iniziare in due minuti e quanto costa una risposta.",
      readTime: "8 minuti di lettura",
    },
    musicVoice: {
      title: "Musica, voci e trascrizioni con l’IA. Quale modello scegliere.",
      category: "Guida",
      excerpt:
        "Canzoni, basi, voci narranti e trascrizioni con un unico saldo. Confronta i modelli per musica, voce e trascrizione, con prezzi reali per clip, minuto e ora. E scopri quando vale la pena cercare un’alternativa a Suno.",
      readTime: "11 minuti di lettura",
    },
    videoGenerators: {
      title: "Generatore video IA senza censura? Tutti i modelli a confronto",
      category: "Guida",
      excerpt:
        "Tutti i modelli video in un solo account. Confronta generazione da testo o immagine, primo e ultimo fotogramma, durata, risoluzione, audio e prezzo effettivo al secondo. Per ognuno scopri a cosa serve e quali limiti ha.",
      readTime: "10 minuti di lettura",
    },
    compatibleApi: {
      title: "Una chiave API per tutti i modelli. Formati OpenAI e Anthropic.",
      category: "Guida per sviluppatori",
      excerpt:
        "Chat Completions di OpenAI, API Responses e Anthropic Messages sullo stesso endpoint. Usa il tuo SDK, Claude Code e Codex CLI con tutti i modelli. Scopri i costi e quando conviene rivolgersi direttamente ai fornitori o usare OpenRouter.",
      readTime: "11 minuti di lettura",
    },
    chatgptAlternative: {
      title: "Esiste un ChatGPT senza restrizioni? No. Ecco cosa funziona.",
      category: "Guida",
      excerpt:
        "GPT mantiene le misure di sicurezza di OpenAI ovunque, jailbreak compresi. I modelli senza censura sono lì accanto, nella stessa chat, e scegli a ogni messaggio. Cosa cambia, quanto costa, quando vince ancora ChatGPT.",
      readTime: "7 minuti di lettura",
    },
    codingTools: {
      title: "Una chiave per tutti i modelli, anche con Codex e Claude Code.",
      category: "Guida per sviluppatori",
      excerpt:
        "Codex CLI, Claude Code, OpenCode, Continue, Aider e Cline con la stessa chiave API, anche per i modelli senza censura. Un URL di base, un comando per tool e gli intoppi che abbiamo incontrato.",
      readTime: "8 minuti di lettura",
    },
    uncensoredGuide: {
      title: "I modelli senza censura, uno per uno.",
      category: "Guida ai modelli",
      excerpt:
        "Due tipi di modelli senza censura: modelli tradizionali a cui sono stati tolti i rifiuti e UncensoredLM, addestrato su libri e documenti banditi. Venice, GLM, DeepSeek, Qwen, Gemma, Arya, FreedomGPT e altri, con pregi e limiti.",
      readTime: "7 minuti di lettura",
    },
    modelRefresh: {
      title: "I nuovi modelli sono qui. La gamma senza censura si amplia.",
      category: "Nuovi modelli",
      excerpt:
        "Claude 5.5, GPT-6, Gemini 4 Argon, Grok 4.7 e nuovi modelli aperti. In più NanoGPT, più modelli Venice e i primi generatori di immagini senza censura.",
      readTime: "5 minuti di lettura",
    },
    whatsNewNovember2026: {
      title:
        "Sei mesi di novità: più velocità, più sicurezza, su qualsiasi dispositivo.",
      category: "Novità del prodotto",
      excerpt:
        "Il tasto Stop interrompe davvero. La voce funziona su iPhone. La tua IA ti segue sui tuoi dispositivi. Puoi ospitarla senza Docker. Tutte le novità da maggio.",
      readTime: "6 minuti di lettura",
    },
    hermesThea: {
      title: "Due IA. Una conversazione. In entrambe le direzioni.",
      category: "Hermes e Thea",
      excerpt:
        "Hermes gira sul tuo computer e Thea su un server. Ora entrambe possono passarsi una conversazione. E se manca una chiave API, la risposta non si blocca.",
      readTime: "6 minuti di lettura",
    },
    codingAgent: {
      title: "La tua IA apre il terminale e passa il lavoro a Claude Code.",
      category: "Agente di programmazione",
      excerpt:
        "L’agente di programmazione delega le modifiche a Claude Code o OpenCode, in background o dal vivo in un terminale che gli comunica il risultato. Ora anche tra istanze.",
      readTime: "5 minuti di lettura",
    },
    e2eTests: {
      title: "Un robot ha premuto tutti i pulsanti. Ha trovato otto falle.",
      category: "Sviluppo software",
      excerpt:
        "Abbiamo iniziato a testare le pagine intere. Un browser vero per ogni endpoint a disposizione dei clienti. Così abbiamo trovato un reindirizzamento non protetto, SSRF e fughe di dati.",
      readTime: "7 minuti di lettura",
    },
    whatsNewMay2026: {
      title: "Cortex, Dreamer e Autopilot. Ora la tua IA ricorda.",
      category: "Novità del prodotto",
      excerpt:
        "Memoria persistente, riflessione notturna ed esecuzione in background. In più, generazione multimediale e {{credits}} crediti, un mese gratis, se ci segnali cosa non funziona.",
      readTime: "6 minuti di lettura",
    },
    whatsNewApril2026: {
      title: "123 modelli. Tutti i formati. Un solo compagno.",
      category: "Novità del prodotto",
      excerpt:
        "Supporto multimodale su 123 modelli, compagni IA con un carattere proprio, un sistema per guadagnare con le skill e una revisione delle parti che funzionavano peggio. Ecco cosa cambia.",
      readTime: "7 minuti di lettura",
    },
    oneCodebase: {
      title: "Un solo codice per 13 piattaforme.",
      category: "Architettura",
      excerpt:
        "Una definizione di endpoint genera insieme modulo web, comando CLI, strumento MCP, schermata nativa e cron job. Ecco come.",
      readTime: "12 minuti di lettura",
    },
    typeChecker: {
      title:
        "Ho scritto un controllore di tipi che ha fatto smettere l’IA di mentirmi",
      category: "TypeScript",
      excerpt:
        "L’IA usa `any` per aggirare un errore di tipo. Aggiunge eslint-disable. Ti racconta che è tutto a posto. Ecco come abbiamo corretto il ciclo di verifica.",
      readTime: "10 minuti di lettura",
    },
    tradingBot: {
      title:
        "Il mio bot di trading abbandonato è diventato un motore di monitoraggio",
      category: "Vibe Sense",
      excerpt:
        "Avevo abbandonato un bot di trading. Anni dopo, la sua architettura è diventata la parte più interessante di next-vibe. La pipeline è composta da endpoint.",
      readTime: "14 minuti di lettura",
    },
    oneEndpoint: {
      title: "Un endpoint per tutte le interfacce.",
      category: "Architettura",
      excerpt:
        "Scrivi un solo definition.ts per funzionalità. Da lì ottieni un modulo web, un comando CLI, uno strumento MCP, una schermata nativa e un cron job.",
      readTime: "5 minuti di lettura",
    },
    referralBeginners: {
      title: "Non ho mai fatto affiliazione. Posso davvero guadagnare?",
      category: "Inviti",
      excerpt:
        "Sì, se parti da aspettative realistiche. Ecco come funzionano le commissioni ricorrenti quando inviti qualcuno per la prima volta.",
      readTime: "6 minuti di lettura",
    },
    referralAffiliatePros: {
      title: "Lavoro con le affiliazioni. Cosa cambia con gli abbonamenti IA?",
      category: "Inviti",
      excerpt:
        "La base di partenza è più alta e cresce nel tempo. Commissioni mensili ricorrenti sugli abbonati che spendono di più man mano che la piattaforma cresce.",
      readTime: "7 minuti di lettura",
    },
    referralDevelopers: {
      title: "Hai creato qualcosa con l’IA. Guadagna condividendolo.",
      category: "Inviti",
      excerpt:
        "Il tuo link d’invito può generare entrate. Post, README e tutorial: i conti per chi si rivolge a un pubblico tecnico.",
      readTime: "5 minuti di lettura",
    },
    skillSharingEconomy: {
      title: "Crea una skill. Condividi il link. Guadagna ogni mese.",
      category: "Economia delle skill",
      excerpt:
        "Una skill è una configurazione IA che crei una volta e condividi dove vuoi. Il codice d’invito nel link ti fa guadagnare il 10% ricorrente per ogni iscrizione. Ecco come.",
      readTime: "7 minuti di lettura",
    },
    referralLanding: {
      title:
        "10% diretto. +5% quando altri condividono la tua skill. Commissioni ricorrenti senza scadenza.",
      category: "Inviti",
      excerpt:
        "Come funziona il programma di guadagni con inviti e skill: livelli della catena, percentuali per livello, opzioni di pagamento e come si somma il bonus delle skill.",
      readTime: "4 minuti di lettura",
    },
  },
  cta: {
    title: "I nuovi articoli direttamente via email.",
    subtitle:
      "Approfondimenti tecnici e novità appena escono. Solo aggiornamenti. Ti cancelli con un clic.",
    newsletter: "Iscriviti alla newsletter",
    subscribedTitle: "La tua iscrizione è attiva.",
    subscribedSubtitle:
      "Riceverai i nuovi articoli il giorno in cui escono. Nel frattempo, esplora il framework con cui li abbiamo costruiti.",
    framework: "Esplora next-vibe",
  },
  labels: {
    readMore: "Continua a leggere",
    allPosts: "Tutti gli articoli",
    featured: "In evidenza",
    relatedGuides: "Guide correlate",
    startHere: "Inizia da qui",
    relatedModels: "Modelli da provare",
    modelEyebrow: "Modello",
    modelExcerpt:
      "Prezzo per messaggio, finestra di contesto e livello di contenuto. Poi inizia a chattare.",
    compareEyebrow: "Testa a testa",
    compareTitle: "{{a}} vs {{b}}",
    compareExcerpt: "Prezzo, contesto e livello di contenuto fianco a fianco.",
  },
  topics: {
    uncensored: {
      title: "IA senza censura",
      intro:
        "Quale modello senza censura scegliere, come funziona l’ablazione e dove chattare senza censura e senza account.",
    },
    media: {
      title: "Immagini, video e voce",
      intro:
        "Generatori di immagini, video, musica e voce a confronto, con il prezzo per risultato.",
    },
    developers: {
      title: "API e strumenti di coding",
      intro:
        "Usa modelli senza censura e mainstream dal tuo codice, dai tuoi script e dai tuoi agenti di coding.",
    },
    updates: {
      title: "Novità del prodotto",
      intro: "Cosa è uscito, mese per mese.",
    },
    engineering: {
      title: "Ingegneria",
      intro: "Come nasce next-vibe. Architettura, bug, soluzioni.",
    },
    referral: {
      title: "Referral e guadagni",
      intro: "Come paga il programma referral e come guadagnare con le skill.",
    },
  },
};
