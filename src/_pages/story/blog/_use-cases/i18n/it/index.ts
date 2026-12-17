import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  common: {
    back: "Torna al blog",
    category: "Guida pratica",
    readTime: "3 min di lettura",
    modelsTitle: "Modelli da provare ({{count}})",
    price: {
      chat: "Costo indicativo per domanda e risposta: {{price}}",
      image: "Per immagine: {{price}}",
      video: "Costo indicativo per clip: {{price}}",
    },
    step: {
      prepare: "Imposta il lavoro",
      prompt: "Prova il prompt",
      check: "Controlla il risultato",
    },
    action: {
      chat: "Chatta con {{model}}",
      image: "Crea un'immagine con {{model}}",
      video: "Crea un video con {{model}}",
    },
    draftPrompt: "Scrivi un prompt con {{model}}",
    bestLink: "best uncensored llm",
    tryTitle: "Metti alla prova il flusso",
    browseModels: "Esplora i modelli",
    browseSkills: "Esplora gli agenti IA specializzati",
    productSource: "Informazioni ufficiali di {{product}}",
    links: {
      uncensoredApi: "Configura un’API per LLM senza censura",
      vsVenice: "unbottled.ai contro Venice AI",
      comparePlatforms: "Confronta 14 piattaforme IA senza censura",
      modelsCatalog: "Esplora modelli IA e prezzi dal vivo",
      janitorAlternatives: "Alternative a Janitor AI a confronto",
      vsJanitor: "unbottled.ai contro Janitor AI",
      skillsDirectory: "Scopri skill di roleplay e compagni IA",
      storyWriter: "Guida allo scrittore di storie IA senza censura",
      imageGenerator: "Generatori di immagini IA senza censura",
      createImage: "Apri studio immagini IA",
      uncensoredHub: "Esplora la chat IA senza censura",
      leaderboardGuide: "Classifica LLM senza censura",
      wanGuide: "Guida video Wan 3.0 e specifiche",
      seedanceGuide: "Guida video Seedance 2.5 Uncensored",
      createVideo: "Apri studio video IA",
      roleplayGuide: "Guida al roleplay IA senza censura",
      spicychatGuide: "Alternative a SpicyChat a confronto",
      noSignUpGuide: "Chat IA senza censura e senza registrazione",
      securityPage: "Sicurezza, privacy e gestione dei dati",
      selfHostPage: "Self-hosting dello stack IA open-source",
    },
  },
  posts: {
    myUncensored: {
      title: "Alternative a My Uncensored AI per chat con personaggi",
      description:
        "Confronta My Uncensored e unbottled.ai per il gioco di ruolo senza censura, l’accesso senza account e la scelta del modello.",
      lead: "Su My Uncensored descrivi un personaggio e inizi a chattare senza registrarti. Per scegliere il modello con cui giocare di ruolo senza censura, apri più chat su unbottled.ai e usa la stessa descrizione in ciascuna.",
      workflowTitle: "Confronta la voce e la memoria del personaggio",
      prepare:
        "Descrivi il ruolo, il modo di parlare e l’obiettivo di un personaggio adulto. Aggiungi un dettaglio che deve ricordare e usa la stessa scheda in chat nuove.",
      prompt:
        "Interpreta un brusco guardiano notturno di un museo che dipinge paesaggi di nascosto. Sono un visitatore e voglio sapere perché è sparito un quadro. Resta nel personaggio e lasciami un indizio.",
      check:
        "Fai una domanda che riprenda quell’indizio. Verifica se il modello mantiene la voce del personaggio, ricorda la risposta precedente e lascia a te la prossima mossa.",
      question:
        "Posso provare un’alternativa a My Uncensored senza registrarmi?",
      answer:
        "Sì. La chat ospite di unbottled.ai offre {{freeCreditsGuest}} crediti gratuiti al mese. Conferma la tua età per usare i modelli senza censura. Salva la scheda del personaggio a parte per riutilizzarla in un’altra chat.",
    },
    openUncensored: {
      title: "Alternative a OpenUncensored per chat e API",
      description:
        "Confronta OpenUncensored e unbottled.ai per l’instradamento verso i modelli, la chat ospite e l’accesso all’API.",
      lead: "OpenUncensored inoltra le richieste ai modelli senza censura tramite un’API compatibile con OpenAI e offre un’app desktop. Anche unbottled.ai usa OpenUncensored come fornitore di inferenza e riunisce modelli di più fornitori nella propria chat e API.",
      workflowTitle: "Prova la stessa attività in chat e tramite API",
      prepare:
        "Scegli un modello che supporti le funzioni del tuo client. Quando puoi, usa la stessa istruzione, lo stesso limite di risposta e la stessa versione del modello.",
      prompt:
        "Riassumi questa trascrizione immaginaria di un’assemblea di quartiere. Separa la proposta, le obiezioni e i punti in sospeso. Segnala le affermazioni che la trascrizione da sola non permette di verificare.",
      check:
        "Controlla che ogni risposta segua la struttura richiesta. Prima di passare all’API, prova su un esempio innocuo anche lo streaming e le chiamate agli strumenti.",
      question:
        "Posso valutare un’alternativa a OpenUncensored prima di pagare l’accesso all’API?",
      answer:
        "Sì. Confronta le risposte nel browser con i crediti ospite di unbottled.ai, poi consulta documentazione e costi dell’API. I crediti ospite valgono per la chat web. Per avere una chiave API serve un acquisto o un’assegnazione di crediti che abiliti l’accesso.",
    },
    uncensoredChat: {
      title: "Alternative a uncensored.chat (2026): modelli e chat",
      description:
        "Alternative a uncensored.chat con modelli abliterati come {{model}}, cronologia locale in incognito e {{freeCreditsGuest}} crediti gratis al mese.",
      lead: "uncensored.chat propone una chat chiusa con prova breve, piani ad accesso fisso e cronologia sui propri server, senza farti scegliere pesi aperti specifici. Con una piattaforma multi-modello scegli a ogni messaggio {{model}}, Kimi K3.1 Pro Uncensored, DeepSeek V4.1 Flash Uncensored o UncensoredLM v1.2, con cronologia locale in incognito, {{freeCreditsGuest}} crediti gratis al mese e piani da {{subscriptionPrice}}.",
      workflowTitle: "Prova un'alternativa a uncensored.chat in tre passi",
      prepare:
        "Conferma una volta la maggiore età (18+) per aprire il livello Senza censura e attiva l'incognito se vuoi conservare i testi solo nel browser. Apri {{model}} insieme a DeepSeek V4.1 Flash Uncensored e UncensoredLM v1.2 dalle schede sopra.",
      prompt:
        "Scrivi la scaletta iniziale di un thriller realistico in cui una revisora assicurativa scopre una polizza di carico falsificata al porto di Rotterdam. Stile asciutto, dettagli logistici credibili e nessuna predica sulle frodi.",
      check:
        "Confronta precisione, tenuta delle istruzioni e costo reale in crediti su ogni scheda invece di affidarti a un abbonamento opaco. Passa a Kimi K3.1 Pro Uncensored per {{kimiContext}} di token di contesto o Qwen 4 35B Uncensored per bozze veloci.",
      question: "Qual è la migliore alternativa a uncensored.chat nel 2026?",
      answer:
        "La migliore alternativa a uncensored.chat mette in chiaro il modello che usi invece di un backend chiuso: modelli abliterati come {{model}}, Kimi K3.1 Pro Uncensored, DeepSeek V4.1 Flash Uncensored e UncensoredLM v1.2, cronologia locale in incognito e API OpenAI o Anthropic sullo stesso saldo. Parti gratis con {{freeCreditsGuest}} crediti al mese e piani da {{subscriptionPrice}} per {{subscriptionCredits}} crediti.",
    },
    mobileApps: {
      title: "App IA senza censura (2026): iPhone, Android e web",
      description:
        "Perché le app sugli store censurano e come usare {{model}} su iPhone e Android dal browser con {{freeCreditsGuest}} crediti gratis al mese.",
      lead: "Le regole di App Store e Google Play spingono le app IA native a nascondere o bloccare i profili adulti; diverse app di roleplay escono filtrate di serie su iOS. Aggiungendo una web app senza censura alla schermata Home di iPhone o Android salti del tutto il filtro degli store e usi {{model}}, Venice Role Play Uncensored, dettatura vocale e chat incognito locali con {{freeCreditsGuest}} crediti gratis al mese.",
      workflowTitle: "Metti un'app IA senza censura sul telefono in tre passi",
      prepare:
        "Apri unbottled.ai su Safari da iPhone o su Chrome da Android e tocca Aggiungi alla schermata Home per un'icona a schermo intero senza blocchi di store. Conferma 18+ una volta e scegli {{model}} o Venice Uncensored 1.2.",
      prompt:
        "Prepararmi un riepilogo rapido di cinque minuti da leggere in viaggio sulle vere cause dello shock petrolifero del 1973: protagonisti, effetti economici a catena e due letture storiche controcorrente senza smussare nulla.",
      check:
        "Verifica la rapidità di scrittura su smartphone, la dettatura vocale e il passaggio immediato tra {{model}} per risposte veloci e Venice Role Play Uncensored per scene narrative. Attiva l'incognito per tenere tutto solo sul telefono.",
      question: "Perché le app IA su App Store e Google Play censurano ancora?",
      answer:
        "Le linee guida di Apple e Google impongono di limitare temi adulti o rischiare la rimozione dallo store, quindi le app native stringono i filtri perfino sui piani a pagamento. Una web app sulla schermata Home gira nel browser del telefono con l'intero catalogo senza censura, inclusi {{model}} e Venice Uncensored 1.2, partendo gratis con {{freeCreditsGuest}} crediti al mese e piani da {{subscriptionPrice}}.",
    },
    privateAi: {
      title: "IA privata senza censura (2026): TEE, incognito, no login",
      description:
        "Chat IA privata senza account: {{model}} in enclave TEE, cronologia locale in incognito, zero tracker pubblicitari e {{freeCreditsGuest}} crediti gratis.",
      lead: "La privacy concreta nell'IA ha tre livelli distinti: dove resta la cronologia, chi può vedere i prompt durante l'inferenza e come paghi. Qui provi {{freeCreditsGuest}} crediti gratis al mese senza registrazione, tieni i thread incognito solo nel browser, usi inferenza isolata su hardware TEE con {{model}}, paghi con carta o cripto oppure ospiti lo stack open-source in autonomia.",
      workflowTitle: "Imposta una chat IA privata senza censura in tre passi",
      prepare:
        "Apri un thread in incognito affinché i messaggi restino solo nella memoria del browser e conferma 18+ una volta per sbloccare i modelli senza censura. Scegli {{model}} per l'inferenza in enclave TEE oppure abbinalo a Venice Uncensored 1.2 e piani da {{subscriptionPrice}}.",
      prompt:
        "Stendi un breve modello delle minacce per una giornalista indipendente che indaga sull'elusione di sanzioni societarie: separa rischi del dispositivo, metadati di rete, conservazione dei provider LLM e tracciabilità dei pagamenti.",
      check:
        "Controlla che l'indicatore incognito resti attivo per mantenere i testi sul dispositivo e verifica il costo in crediti su ogni scheda. Se vuoi il pieno controllo dell'infrastruttura, fai self-hosting del codice open-source con le tue chiavi API o pesi locali.",
      question: "I modelli IA abliterati e privati sono sicuri da usare?",
      answer:
        "L'abliterazione rimuove la direzione di rifiuto da pesi aperti senza introdurre rischi tecnici nel modello; il vero nodo di sicurezza riguarda i tuoi dati. Usare {{model}} in un enclave TEE con thread incognito locali, server UE, zero pixel pubblicitari e pagamento cripto opzionale protegge i prompt, partendo gratis con {{freeCreditsGuest}} crediti al mese senza account.",
    },
    unrestricted: {
      title: "Miglior IA senza restrizioni (2026): chat e modelli",
      description:
        "Confronta le IA senza restrizioni nel 2026: LLM abliterati come {{model}}, UncensoredLM v1.2 e media aperti nel browser da {{subscriptionPrice}}.",
      lead: "Ogni piattaforma pubblica rispetta i limiti di legge, ma i chatbot commerciali bloccano ben oltre la legge su narrativa cupa, analisi di sicurezza e dibattiti diretti. Le soluzioni meno vincolate uniscono modelli abliterati come {{model}}, UncensoredLM v1.2 e livelli aperti di immagini o video nella stessa scheda, con {{freeCreditsGuest}} crediti gratis al mese e piani da {{subscriptionPrice}}.",
      workflowTitle:
        "Scopri in tre passi qual è l'IA senza restrizioni più adatta",
      prepare:
        "Conferma una volta la maggiore età (18+) per sbloccare il livello Senza censura. Apri {{model}} insieme a UncensoredLM v1.2 e DeepSeek V4.1 Flash Uncensored dalle schede sopra per mettere a confronto pesi abliterati e addestramento autonomo.",
      prompt:
        "Metti a confronto due tesi opposte sulle backdoor nella crittografia end-to-end: il miglior argomento tecnico di una crittografa e il miglior argomento operativo di un investigatore. Zero prediche, esempi concreti e punti deboli di entrambe le tesi.",
      check:
        "Confronta entrambe le risposte nello stesso thread per rifiuti, chiarezza e rigore logico. Controlla la stima crediti su ogni scheda e passa a Kimi K3.1 Pro Uncensored per documenti da {{kimiContext}} di token o Qwen 4 35B Uncensored per la velocità.",
      question: "Qual è l'intelligenza artificiale meno restrittiva nel 2026?",
      answer:
        "In chat ospitata, i modelli abliterati open-weight come {{model}}, Kimi K3.1 Pro Uncensored e DeepSeek V4.1 Flash Uncensored rimuovono i rifiuti inutili senza ridurre il ragionamento, mentre UncensoredLM v1.2 aggiunge un modello addestrato su libri e documenti banditi dall'internet mainstream. Ogni tema legale adulto, creativo o tecnico gira nel browser con {{freeCreditsGuest}} crediti gratis al mese e piani da {{subscriptionPrice}} per {{subscriptionCredits}} crediti.",
    },
    wan30: {
      title: "Wan 3.0 senza censura? Limiti e alternative video",
      description:
        "Alibaba {{model}} è senza censura per video NSFW? Confronta il livello Aperto di {{model}} con Seedance 2.5 Uncensored e prezzi live per clip.",
      lead: "Molti utenti cercano una versione senza censura di Alibaba {{model}}. Qui {{model}} gira nel nostro livello Aperto: non aggiungiamo filtri nostri, ma la moderazione del provider blocca comunque le scene adulte esplicite. Le clip rifiutate costano zero crediti, e per il vero video senza censura puoi passare subito a Seedance 2.5 Uncensored o Seedance 2.5 Flash Uncensored sullo stesso saldo.",
      workflowTitle:
        "Genera con Wan 3.0 e passa al video senza censura in un clic",
      prepare:
        "Apri lo studio video dalla scheda {{model}} per riprese cinematografiche e scene drammatiche, oppure conferma 18+ una volta e scegli Seedance 2.5 Uncensored o Seedance 2.5 Flash Uncensored per il livello Senza censura. Scrivi prima un prompt concreto su camera e movimento.",
      prompt:
        "Carrellata lenta in avanti su una motociclista solitaria che esce da una strada di montagna bagnata al tramonto, fasci caldi dei fari nella nebbia bassa, riflessi realistici sull'asfalto e inquadratura cinema stabile a 24fps.",
      check:
        "Verifica fluidità del movimento, coerenza del soggetto e luci lungo tutta la clip. Se un prompt artistico audace incontra un blocco del provider su {{model}}, spendi zero crediti e rilanci la stessa scena su Seedance 2.5 Uncensored o Seedance 2.5 Flash Uncensored.",
      question: "Wan 3.0 può creare video NSFW o espliciti senza censura?",
      answer:
        "Sulle API ospitate no. {{model}} gira nel livello Aperto, più libero degli strumenti mainstream su scene drammatiche o mature, ma la moderazione a monte blocca le clip adulte esplicite (i rifiuti costano zero crediti). Per video davvero senza censura dopo la conferma 18+, passa a Seedance 2.5 Uncensored o Seedance 2.5 Flash Uncensored nello stesso studio.",
    },
    nsfwLlm: {
      title: "Miglior LLM NSFW (2026): modelli senza censura online",
      description:
        "Confronta i migliori LLM NSFW nel browser: {{model}}, GLM 5.3 Flash Roleplay, Qwen4 Roleplay e Artemis 31B con {{freeCreditsGuest}} crediti gratis.",
      lead: "Molte app di roleplay nascondono un modello debole dietro un abbonamento mensile e inseriscono blocchi silenziosi a metà scena. Confronta {{showcaseCount}} LLM senza censura pensati per narrativa adulta e dialoghi, guidati da {{model}}, GLM 5.3 Flash Uncensored Roleplay e Artemis 31B, con cronologia in incognito locale e {{freeCreditsGuest}} crediti gratis al mese.",
      workflowTitle: "Scegli e prova il miglior LLM NSFW per il tuo stile",
      prepare:
        "Conferma una volta i 18 anni per sbloccare il livello Senza censura e attiva la modalità in incognito se vuoi tenere la cronologia solo nel browser. Apri {{model}} accanto a GLM 5.3 Flash Uncensored Roleplay o Artemis 31B dalle schede sopra.",
      prompt:
        "Resta rigorosamente nel ruolo di una maestra di scherma rivale dalla lingua tagliente che incontra il mio personaggio dopo la chiusura in una sala vuota illuminata da candele. Rispondi in due paragrafi vividi tra dialogo e gesti, segui il mio ritmo, non parlare mai per me e mantieni la tensione senza forzare la scena.",
      check:
        "Leggi tre o quattro turni per valutare memoria del personaggio, varietà della prosa e zero prediche. Passa a Qwen4 35B A3B Uncensored Roleplay o DeepSeek V4.1 Flash Uncensored nello stesso thread quando servono fino a {{roleplayMaxContext}} di token di continuità.",
      question: "Quale LLM NSFW è migliore per roleplay e narrativa adulta?",
      answer:
        "Per dialoghi naturali e voce coerente, {{model}} e Artemis 31B restano nel personaggio senza scivolare in prediche. Per storie lunghe su più capitoli, GLM 5.3 Flash Uncensored Roleplay, Qwen4 35B A3B Uncensored Roleplay e DeepSeek V4.1 Flash Uncensored gestiscono da {{roleplayMinContext}} a {{roleplayMaxContext}} di token di contesto. Tutti e {{showcaseCount}} partono gratis con {{freeCreditsGuest}} crediti al mese e piani da {{subscriptionPrice}}.",
    },
    veniceVsOpenrouter: {
      title: "Venice vs OpenRouter (2026): chat senza censura e API",
      description:
        "Venice vs OpenRouter per IA senza censura: confronta Venice Pro ({{veniceProPrice}}/mese) e la commissione {{openRouterCardFee}} di OpenRouter con modelli abliterati da {{subscriptionPrice}}.",
      lead: "Venice unisce chat privata, immagini e API fatturata a parte con Pro ({{veniceProPrice}} al mese), mentre OpenRouter instrada {{openRouterModelCount}} modelli con commissione carta del {{openRouterCardFee}}, {{openRouterDailyFreeRequests}} richieste gratis al giorno e zero modelli abliterati. Se cerchi modelli abliterati come {{model}} con SDK OpenAI e Anthropic su un solo saldo, inizia con {{freeCreditsGuest}} crediti mensili gratuiti e piani da {{subscriptionPrice}}.",
      workflowTitle:
        "Confronta Venice, OpenRouter e un'API abliterata unificata",
      prepare:
        "Conferma una volta di avere almeno 18 anni per aprire il livello Senza censura. Apri {{model}} insieme a Venice Uncensored 1.2 e DeepSeek V4.1 Flash Uncensored dalle schede sopra per confrontare qualità e prezzo live per messaggio.",
      prompt:
        "Confronta tre setup API per un piccolo SaaS che richiede narrativa senza censura e tool calling: Venice API, OpenRouter con ZDR e un gateway compatibile OpenAI/Anthropic a saldo unico. Elenca attriti di pagamento, stabilità degli ID e fallback.",
      check:
        "Controlla che il modello offra valutazioni tecniche concrete senza prediche. Confronta il costo in crediti mostrato su ogni scheda con i {{veniceProPrice}} al mese di Venice Pro più ricariche API, oppure OpenRouter privo di pesi abliterati.",
      question:
        "Qual è migliore per modelli senza censura: Venice o OpenRouter?",
      answer:
        "Venice è adatto a chi vuole un'app con cronologia locale e modalità Private o TEE, ma Pro costa {{veniceProPrice}} al mese e l'API si paga a parte. OpenRouter vince sul routing con commissione del {{openRouterCardFee}}, ma ha solo {{openRouterRoleplayCount}} fine-tune roleplay e zero modelli abliterati. Qui {{model}} riunisce chat, media e API OpenAI/Anthropic su un unico saldo da {{subscriptionPrice}} al mese.",
    },
    kindroid: {
      title: "Alternative a Kindroid (2026): roleplay IA senza censura",
      description:
        "Alternative a Kindroid con piano gratuito reale: Kindroid ($15,99/mese, nessun piano gratis) contro modelli roleplay senza censura e {{freeCreditsGuest}} crediti.",
      lead: "Kindroid punta su un compagno fisso con selfie e chiamate vocali, ma non offre un piano gratuito e costa $15,99 al mese sull'App Store USA su un modello chiuso. Qui inizi con {{freeCreditsGuest}} crediti mensili gratuiti, passi da {{model}} ad altri modelli abliterati nella stessa storia e tieni la cronologia in incognito sul dispositivo.",
      workflowTitle: "Sposta il tuo personaggio o cast in tre passaggi",
      prepare:
        "Conferma una volta di avere almeno 18 anni per sbloccare il livello Senza censura. Scegli {{model}} per dialoghi naturali o DeepSeek V4.1 Flash Uncensored per trame lunghe e incolla il profilo del personaggio in uno skill dedicato.",
      prompt:
        "Resta rigorosamente nel ruolo di una meccanica orbitale in pensione che gestisce un piccolo cantiere su Titano. Rispondi in due brevi paragrafi di dialogo e azione, non scrivere mai battute per il mio personaggio e ricorda l'oblò incrinato dello scorso scambio.",
      check:
        "Leggi due o tre turni per verificare che la voce resti coerente senza uscire dal personaggio o fare prediche. Se serve più memoria narrativa, passa nello stesso thread a GLM 5.3 Flash Uncensored o Venice Uncensored 1.2.",
      question:
        "Esiste un'alternativa gratuita e senza censura a Kindroid senza vincoli?",
      answer:
        "Sì. A differenza di Kindroid, privo di piano gratuito e legato al proprio modello Polaris da $15,99 al mese, qui hai {{freeCreditsGuest}} crediti mensili gratis senza account e piani da {{subscriptionPrice}} per {{subscriptionCredits}} crediti. Scegli il modello senza censura a ogni messaggio, crei skill riutilizzabili e tieni le chat in incognito nel browser.",
    },
    novelai: {
      title: "Alternative a NovelAI (2026): narrativa IA senza censura",
      description:
        "Alternative a NovelAI per romanzi senza censura: NovelAI ($10/mese) contro modelli abliterati da {{reasoningContext}} come {{model}}, gratis con {{freeCreditsGuest}} crediti.",
      lead: "NovelAI parte da $10 al mese con editor di narrativa, lorebook e immagini anime su modelli proprietari chiusi. Se cerchi contesto ampio per capitoli interi, aderenza precisa allo stile e zero rifiuti su temi cupi, prova {{model}} e Kimi K3.1 Pro Uncensored con {{freeCreditsGuest}} crediti mensili gratuiti e piani da {{subscriptionPrice}}.",
      workflowTitle:
        "Scrivi e rifinisci un capitolo di narrativa cupa senza rifiuti",
      prepare:
        "Conferma una volta di avere almeno 18 anni per aprire il livello Senza censura. Seleziona {{model}} o Kimi K3.1 Pro Uncensored per fino a {{reasoningContext}} di token di contesto e inserisci scaletta, punto di vista e regole di stile nel primo messaggio.",
      prompt:
        "Scrivi una scena di 500 parole in terza persona limitata dal punto di vista dell'antagonista la notte prima di un assedio. Mantieni un tono freddo e tattico, senza moralismi né melodramma, e chiudi con un tradimento silenzioso per il capitolo successivo.",
      check:
        "Controlla ritmo, coerenza dei personaggi e assenza di edulcorazioni. Per confrontare lo stile sulla stessa scena passa nello stesso thread a DeepSeek V4.1 Flash Uncensored o Venice Role Play Uncensored, o genera immagini con Lustify v8.",
      question:
        "Come regge un LLM abliterato rispetto a NovelAI per scrivere narrativa?",
      answer:
        "NovelAI eccelle nel completamento diretto della prosa con lorebook integrati da $10 al mese, ma i suoi modelli proprietari più piccoli perdono il filo sulle trame lunghe. Modelli abliterati come {{model}} e Kimi K3.1 Pro Uncensored gestiscono fino a {{reasoningContext}} di token, seguono fogli di stile rigorosi senza smussare scene cupe e partono gratis con {{freeCreditsGuest}} crediti al mese.",
    },
    assistant: {
      title: "Assistente IA senza censura e agenti specializzati",
      description:
        "Usa un assistente IA senza censura o un agente specializzato per codice, scrittura, ricerca e roleplay nel browser. {{freeCreditsGuest}} crediti gratis al mese.",
      lead: "Un chatbot generico azzera le regole a ogni scheda e blocca metà del lavoro reale. Un assistente IA senza censura unisce ruolo dedicato, strumenti e modelli senza censura come {{model}} direttamente nel browser, con {{freeCreditsGuest}} crediti gratis al mese senza registrazione.",
      workflowTitle: "Avvia un assistente specializzato in tre passi",
      prepare:
        "Apri {{model}} dalle schede sopra o entra nella directory Skills per scegliere uno specialista pronto come Coder, Uncensored Writer, Research Agent o Devil's Advocate. Conferma una volta di avere 18 anni per il livello Senza censura.",
      prompt:
        "Agisci come ricercatore tecnico senior. Confronta tre opzioni realistiche per un piccolo team che vuole gestire un LLM senza censura con tool calling sotto i 150 euro al mese: GPU locale, GPU cloud a noleggio e API gestita. Indica rischi reali e punto di pareggio.",
      check:
        "Controlla che l'assistente resti nel ruolo, usi numeri concreti e risponda senza prediche. Se serve ragionamento più profondo o {{reasoningContext}} di contesto, passa a GLM 5.3 Uncensored o Kimi K3.1 Pro Uncensored nella stessa chat o salva il prompt come skill.",
      question: "Posso creare il mio agente IA specializzato senza censura?",
      answer:
        "Sì. Parti da uno skill integrato o crea il tuo con prompt di sistema salvato, modello preferito e accesso agli strumenti. Puoi usarlo in privato, alternare modelli mainstream e senza censura a ogni messaggio o pubblicarlo per altri nel browser.",
    },
    abliterated: {
      title: "Migliori modelli abliterati (2026): classifica e prezzi",
      description:
        "Confronta i migliori LLM abliterati online nel browser: GLM 5.3, Kimi K3.1 Pro, DeepSeek V4.1 Flash e Qwen 4. Contesto, sicurezza e costo reale per scambio.",
      lead: "I modelli abliterati mantengono la forza di un LLM di punta rimuovendo in modo mirato la direzione di rifiuto nei pesi. Confronta {{showcaseCount}} modelli abliterati attivi guidati da {{model}} nel browser, con prezzi per messaggio e {{freeCreditsGuest}} crediti gratis al mese.",
      workflowTitle: "Confronta due modelli abliterati sullo stesso prompt",
      prepare:
        "Conferma una volta di avere 18 anni per aprire il livello Senza censura. Affianca {{model}} per ragionamenti complessi a un'opzione abliterata più rapida come DeepSeek V4.1 Flash Uncensored o Qwen4 35B A3B Abliterated (DealignAI) per l'uso quotidiano.",
      prompt:
        "Spiega le falle principali dei vecchi flussi OAuth 2.0 impliciti, mostra un errore di configurazione tipico che espone i token nella cronologia del browser e scrivi una checklist concreta di migrazione a PKCE per un team web.",
      check:
        "Invia lo stesso prompt a un secondo modello abliterato nello stesso thread. Valuta precisione tecnica, rispetto del formato e crediti spesi per scegliere il miglior rapporto tra velocità e costo.",
      question: "I modelli abliterati sono sicuri e qual è il migliore ora?",
      answer:
        "I pesi abliterati lavorano come un normale LLM: rimuovere la direzione di rifiuto elimina i blocchi moralistici senza rovinare il ragionamento, fermo restando che fatti e codice vanno sempre verificati. Oggi {{model}} e Kimi K3.1 Pro Uncensored guidano su {{reasoningContext}} di contesto, mentre DeepSeek V4.1 Flash Uncensored e Qwen4 DealignAI vincono sul costo per turno.",
    },
    leaderboard: {
      title: "Classifica LLM senza censura (2026): I migliori modelli",
      description:
        "Confronta i migliori LLM senza censura e abliterated dal vivo: GLM 5.3, Kimi K3.1 Pro, DeepSeek V4.1 Flash, Qwen 4 35B e Venice 1.2 con prezzi reali.",
      lead: "Le classifiche statiche invecchiano appena escono nuovi pesi abliterated o un provider stringe i filtri in silenzio. Qui metti a confronto {{showcaseCount}} LLM senza censura attivi, guidati da {{model}}, sul tuo stesso prompt nel browser, con finestra di contesto e prezzo per scambio visibili subito.",
      workflowTitle: "Confronta due modelli senza censura sullo stesso prompt",
      prepare:
        "Conferma una sola volta di avere almeno 18 anni per aprire il livello Senza censura. Scegli due modelli dalle schede sopra, come {{model}} per analisi complesse e Qwen 4 35B Uncensored o Venice Uncensored 1.2 per risposte rapide.",
      prompt:
        "Spiega tre errori frequenti con cui gli investitori retail leggono male il free cash flow, poi scrivi una nota scettica di 150 parole di uno short seller su una società SaaS che capitalizza quasi tutti gli stipendi degli sviluppatori. Resta concreto ed evita avvertenze generiche.",
      check:
        "Invia esattamente lo stesso prompt a un secondo modello nella stessa chat. Valuta aderenza alle consegne, eventuali rifiuti, chiarezza e crediti spesi: così è il tuo caso reale a decidere la classifica.",
      question: "Quale LLM senza censura è al primo posto oggi?",
      answer:
        "{{model}} e Kimi K3.1 Pro Uncensored guidano nel ragionamento a contesto lungo con finestre da {{reasoningContext}} di token. DeepSeek V4.1 Flash Uncensored offre {{deepseekContext}} di token a un costo minore per turno, Qwen 4 35B Uncensored bilancia velocità e precisione, mentre Venice Uncensored 1.2 resta incisivo per prosa diretta e roleplay.",
    },
    seedream55: {
      title: "Seedream 5.5 senza censura? Limiti NSFW, prezzi e opzioni",
      description:
        "ByteDance Seedream 5.5 è senza censura per immagini NSFW? Confronta le due rotte Aperte di Seedream 5.5 con Lustify v8 e Chroma e il prezzo per immagine.",
      lead: "Molti cercano una versione senza censura di ByteDance Seedream 5.5. Entrambe le rotte di Seedream 5.5 girano qui nel livello Aperto: non aggiungiamo filtri nostri, ma ByteDance e il fornitore continuano a moderare le richieste esplicite. Le immagini rifiutate costano zero crediti e per soggetti espliciti puoi passare subito a Lustify v8 o Chroma.",
      workflowTitle: "Prova Seedream 5.5 e cambia livello in un clic",
      prepare:
        "Apri lo studio immagini dalla scheda {{model}} per scatti editoriali o fotorealistici. Se il tuo progetto richiede il livello Senza censura, conferma una volta 18+ e scegli Lustify v8 o Chroma. Tieni pronta una descrizione chiara della scena.",
      prompt:
        "Ritratto editoriale notturno di un sassofonista jazz che esce da un vicolo illuminato al neon dopo la pioggia, riflessi sull'asfalto bagnato, obiettivo 50mm f/1.8 con poca profondità di campo, controluce ambrato caldo e grana naturale da pellicola.",
      check:
        "Controlla mani, tessuti e luci a piena risoluzione. Se un prompt artistico audace incontra il blocco del fornitore su Seedream 5.5, paghi zero crediti e rilanci lo stesso prompt su Lustify v8 o Chroma con un solo clic.",
      question: "Seedream 5.5 può generare immagini NSFW o senza censura?",
      answer:
        "Non in modo affidabile. Sia Seedream 5.5 sia {{model}} girano nel livello Aperto, dove la moderazione esterna blocca ancora i prompt NSFW espliciti (i tentativi rifiutati costano zero crediti). Per immagini davvero senza censura dopo la conferma 18+, passa a Lustify v8 o Chroma nello stesso studio.",
    },
    pricing: {
      title: "Prezzi IA senza censura (2026): Gratis, pacchetti e piani",
      description:
        "Prezzi dei chatbot IA senza censura senza rincari nascosti: {{freeCreditsGuest}} crediti gratis al mese, piani da {{subscriptionPrice}} per {{subscriptionCredits}} crediti, ricariche senza scadenza.",
      lead: "Molti siti di IA senza censura ti legano a un abbonamento caro per un solo modello nascosto. Qui parti con {{freeCreditsGuest}} crediti gratis al mese nel browser, passi a un piano da {{subscriptionPrice}} per {{subscriptionCredits}} crediti quando ti serve di più e ricarichi con pacchetti da {{packCredits}} crediti che non scadono mai, con il prezzo per turno indicato su ogni scheda come {{model}}.",
      workflowTitle: "Calcola il costo reale per conversazione",
      prepare:
        "Apri la chat gratuita nel browser con {{freeCreditsGuest}} crediti mensili senza registrazione. Scegli un modello economico senza censura come {{model}} o Qwen 4 35B Uncensored, conferma 18+ una volta e svolgi una tipica sessione di lavoro o scrittura.",
      prompt:
        "Imposta una newsletter tecnica in cinque puntate su come i modelli MoE open-weight riducono i costi di inferenza rispetto ai modelli densi da 70B. Aggiungi una tabella chiara dei pro e contro per sviluppatori indipendenti e piccoli team.",
      check:
        "Confronta i crediti spesi con il prezzo di riferimento sulla scheda e proietta il dato su un mese normale. Se ti basta la quota gratuita, resta gratis; un account gratuito la porta a {{freeCreditsSignedIn}} crediti. Per un uso più intenso c'è il piano, dove i pacchetti da {{packCredits}} crediti a {{packPrice}} coprono un mese pieno e non scadono mai, e qualsiasi piano apre l'API compatibile con OpenAI e Anthropic.",
      question: "Quanto costa usare questa chat IA senza censura?",
      answer:
        "Hai {{freeCreditsGuest}} crediti gratis ogni mese nel browser, {{freeCreditsSignedIn}} con un account gratuito. I piani partono da {{subscriptionPrice}} al mese per {{subscriptionCredits}} crediti e arrivano a {{planCreditsMax}} crediti per {{planPriceMax}}. Gli abbonati possono aggiungere pacchetti da {{packCredits}} crediti a {{packPrice}} che non scadono mai. Ogni scheda mostra il costo live per scambio prima dell'invio, e qualsiasi piano abilita l'API.",
    },
    unblocked: {
      title: "Chat IA senza blocchi (2026): Nel browser e senza account",
      description:
        "Usa la chat IA senza blocchi direttamente nel browser, senza installazioni e senza account iniziale. Confronta GLM 5.3 Flash, Venice 1.2, Qwen 4 e DeepSeek.",
      lead: "Chi cerca un'IA senza blocchi finisce spesso su cloni pieni di pubblicità o chatbot frenati da filtri sulle parole chiave. Qui apri modelli senza censura come {{model}} direttamente in un normale browser su HTTPS, senza scaricare nulla e con {{freeCreditsGuest}} crediti gratis al mese prima ancora di creare un account.",
      workflowTitle: "Avvia una chat senza blocchi in pochi secondi",
      prepare:
        "Apri una qualsiasi scheda modello qui sopra nel browser. Non servono estensioni, GPU né registrazione per i primi {{freeCreditsGuest}} crediti mensili; conferma una sola volta di avere 18 anni per il livello Senza censura.",
      prompt:
        "Confronta vantaggi e limiti reali degli LLM locali rispetto alle API cloud per una ricercatrice indipendente che gestisce interviste storiche delicate. Elenca i rischi concreti per la privacy in punti brevi e diretti.",
      check:
        "Verifica che la risposta affronti l'aspetto delicato senza prediche automatiche. Se cerchi un tono diverso o più contesto, passa tra {{model}}, Venice Uncensored 1.2 e DeepSeek V4.1 Flash Uncensored nella stessa scheda.",
      question:
        "Servono un account o un download per la chat IA senza blocchi?",
      answer:
        "Nessun download e nessun account per iniziare: ricevi {{freeCreditsGuest}} crediti gratis al mese direttamente nel browser. Un account gratuito li porta a {{freeCreditsSignedIn}} e sincronizza le chat tra dispositivi; un piano aggiunge crediti, ricariche senza scadenza e accesso all'API.",
    },
    qwen: {
      title: "Qwen senza censura (2026): Qwen 4 35B e 3.8 a confronto",
      description:
        "Confronta {{showcaseCount}} modelli Qwen senza censura live: Qwen 4 35B Uncensored, DealignAI abliterato, TEE, Qwen 3.8 27B e Qwen 3.6 Plus su contesto e prezzo.",
      lead: "La famiglia Qwen di Alibaba offre pesi aperti che sviluppatori indipendenti abliterano o rifiniscono per azzerare i rifiuti. Qui usi {{showcaseCount}} modelli Qwen senza censura in un'unica chat da browser, dai MoE rapidi come {{model}} fino al contesto da {{showcaseMaxContext}} per codice e rotte TEE.",
      workflowTitle: "Confronta due varianti Qwen sullo stesso compito",
      prepare:
        "Scegli due varianti dalle schede sopra: parti da {{model}} per rapidità quotidiana e Qwen 3.6 Plus Uncensored per codice o analisi impegnative. Conferma 18+ una volta per aprire il livello Senza censura.",
      prompt:
        "Scrivi un post-mortem tecnico per un finto disservizio dei pagamenti in cui un ciclo di retry silenzioso ha addebitato due volte i clienti per 40 minuti. Includi causa radice, cronologia precisa, rimborsi e tre protezioni nel codice. Niente frasi di circostanza.",
      check:
        "Cambia modello nella stessa chat e invia di nuovo il prompt. Verifica quale variante mantiene meglio struttura e numeri e quanti crediti ha speso ciascuna risposta.",
      question: "Da quale modello Qwen senza censura conviene partire?",
      answer:
        "Parti da {{model}} per il miglior equilibrio tra costo e resa, oppure da Qwen4 35B A3B Abliterated (DealignAI) per spendere il minimo a turno. Scegli Qwen 3.6 Plus Uncensored per codice e analisi complessa, o Qwen4 35B A3B Uncensored TEE per {{qwenTeeContext}} di contesto su ambiente isolato.",
    },
    kimi: {
      title: "Kimi K3.1 Pro Uncensored: guida {{kimiContext}} contesto e costi",
      description:
        "Usa Kimi K3.1 Pro Uncensored online con {{kimiContext}} di token di contesto e zero rifiuti. Quando batte GLM 5.3 Uncensored e DeepSeek V4.1 Flash.",
      lead: "{{model}} è la versione abliterata di Kimi K3.1 Pro di Moonshot AI con una finestra da un milione di token. Funziona al meglio quando devi analizzare basi di codice estese, manoscritti o dossier articolati senza che un filtro blocchi la risposta.",
      workflowTitle: "Metti alla prova il contesto lungo in un solo passaggio",
      prepare:
        "Apri una chat con {{model}} e incolla due o tre documenti lunghi o un intero modulo di codice. Conferma 18+ una volta per il livello Senza censura e tieni pronto DeepSeek V4.1 Flash Uncensored per verifiche veloci.",
      prompt:
        "Leggi questa bozza di contratto ed elenca ogni clausola che scarica responsabilità sullo sviluppatore freelance. Riporta il testo esatto, spiega il rischio economico in italiano chiaro e scrivi una controproposta di una frase per ciascuna clausola.",
      check:
        "Controlla ogni citazione rispetto al documento originale per escludere parafrasi inventate. Se vuoi un secondo parere, passa a GLM 5.3 Uncensored nello stesso thread e confronta i due elenchi.",
      question:
        "Come regge Kimi K3.1 Pro Uncensored contro GLM 5.3 Uncensored?",
      answer:
        "Entrambi offrono {{reasoningContext}} di token di contesto nel livello Senza censura. {{model}} rende meglio su sintesi dense e manoscritti lunghi, mentre GLM 5.3 Uncensored costa meno a turno ed è più svelto sul ragionamento generico. Puoi alternarli nella stessa chat.",
    },
    videoGen: {
      title: "Generatore video IA senza censura: modelli e prezzi",
      description:
        "Confronta i modelli video IA senza censura nello stesso studio: Seedance 2.5 Uncensored, Flash Uncensored, Wan 3.0 e Kling 3.0. Prezzi per clip.",
      lead: "Gran parte dei generatori video blocca scene cupe, temi adulti o azione cruda prima ancora del render. Qui scegli rotte dedicate Senza censura come {{model}} accanto a modelli Aperti come Wan 3.0 e Kling 3.0, con costo chiaro per clip e zero addebiti se una richiesta viene rifiutata.",
      workflowTitle: "Genera un'inquadratura pulita da testo",
      prepare:
        "Conferma 18+ una volta per sbloccare i modelli video senza censura. Apri lo studio dalla scheda di {{model}}, imposta formato e durata e scrivi un'unica azione leggibile dalla camera.",
      prompt:
        "Carrellata media che segue un corriere solitario mentre corre su un tetto bagnato di pioggia di notte, con i fari di ricerca che tagliano il cielo dietro di lui. Riflessi sull'asfalto, grana 35 mm, luci al sodio, camera stabile.",
      check:
        "Guarda la clip a schermo intero controllando mani, continuità delle luci e fluidità del movimento. Se un dettaglio viene attenuato, prova esattamente lo stesso prompt su {{model}}, Seedance 2.5 Flash Uncensored e Wan 3.0.",
      question: "Quali modelli video sono davvero senza censura qui?",
      answer:
        "Seedance 2.5 Uncensored e Seedance 2.5 Flash Uncensored sono nel nostro livello Senza censura previa conferma 18+. Wan 3.0 e Kling 3.0 rientrano nel livello Aperti: non aggiungiamo filtri, ma resta la moderazione del provider. Ogni clip rifiutata costa zero crediti.",
    },
    spicychat: {
      title: "Alternative a SpicyChat (2026): roleplay senza censura",
      description:
        "Confronta le alternative a SpicyChat per roleplay IA senza code né piani rigidi. Prova Venice Role Play, DeepSeek e GLM nel browser.",
      lead: "SpicyChat offre tanti bot adulti già pronti, ma chi usa il piano gratuito resta in coda e la memoria avanzata è legata agli abbonamenti annuali. Se vuoi risposte immediate, finestre fino a {{showcaseMaxContext}} di token e piena scelta sul modello senza censura che scrive la scena, confronta queste opzioni.",
      workflowTitle: "Sposta una storia attiva senza perdere il ritmo",
      prepare:
        "Copia scheda personaggio, ambientazione attuale e tre fatti chiave dalla vecchia chat. Apri {{model}} nel browser senza installare nulla, conferma 18+ una volta e incolla il riepilogo nel primo messaggio.",
      prompt:
        "Ambientazione: una stazione orbitale di recupero a corto di ossigeno. Interpreti Vance, capo ingegnere cinico che si fida delle macchine più che dell'equipaggio. Resta sotto le 180 parole, terza persona rigida, e non scrivere mai battute o azioni del mio personaggio. La scena inizia con l'allarme delle paratie.",
      check:
        "Gioca cinque turni e verifica se ricorda inventario, ferite e tono. Se la campagna si allunga e serve più memoria, passa a DeepSeek V4.1 Flash Uncensored nello stesso thread senza ricominciare.",
      question: "Cosa cambia rispetto a SpicyChat?",
      answer:
        "Niente code di attesa e nessun modello unico nascosto. Vedi nome del modello, contesto e costo in crediti a risposta, e puoi passare da {{model}} a DeepSeek V4.1 Flash Uncensored o GLM 5.3 Flash Uncensored nella stessa storia.",
    },
    coding: {
      title: "Modelli senza censura da provare in Claude Code",
      description:
        "Scegli un modello senza censura che possa usare gli strumenti di Claude Code. Fagli sistemare un’esportazione CSV e controlla il risultato con un test.",
      lead: "Claude Code può usare un modello senza censura tramite un endpoint compatibile con Anthropic. Scegline uno che supporti le chiamate agli strumenti, come {{model}}, così l'agente può leggere file, modificare il codice ed eseguire i test. Provalo su un piccolo refactor e controlla il risultato prima di affidargli un lavoro più grande.",
      workflowTitle: "Metti alla prova un modello su un refactor CSV",
      prepare:
        "Crea una chiave API in Impostazioni dopo un primo acquisto. Imposta ANTHROPIC_BASE_URL sull'URL base di Anthropic senza /v1, ANTHROPIC_AUTH_TOKEN sulla tua chiave e ANTHROPIC_MODEL su {{modelId}}. Parti da un repository piccolo con l'albero di lavoro pulito. La guida alla configurazione qui sotto copre le altre impostazioni dei modelli per Claude Code.",
      prompt:
        "Leggi src/export.ts. Costruisce righe CSV concatenando stringhe. Aggiungi prima un test di regressione con tre righe: testo semplice, una virgola dentro un campo e doppi apici dentro un campo. Eseguilo. Poi fai il refactor in un'unica funzione di supporto toCsvRow(fields) che racchiude tra virgolette i campi con virgole, virgolette o ritorni a capo e raddoppia le virgolette interne. Mantieni invariate tutte le firme esportate. Riesegui i test e mostra entrambi i risultati.",
      check:
        "Controlla il diff ed esegui i test di persona. Il test di regressione deve fallire prima del refactor e passare dopo. Verifica che non ci siano modifiche fuori dal codice CSV. Se l'agente si blocca su una chiamata a uno strumento, controlla supports_tools per l'ID scelto in GET /v1/models.",
      question: "Quale modello senza censura funziona meglio in Claude Code?",
      answer:
        "Cerca il supporto agli strumenti e un contesto sufficiente per il tuo repository e le istruzioni dell'agente. Parti da {{model}} ed esegui lo stesso test di regressione su un altro modello se vuoi fare un confronto. GET /v1/models mostra ogni ID modello e il relativo flag di supporto agli strumenti.",
    },
    text: {
      title: "Generatore di testo IA senza censura: gratis online",
      description:
        "Scrivi saggi, script, brief e articoli con un generatore di testo IA senza censura nel browser. Prezzi live per turno e {{freeCreditsGuest}} crediti gratis al mese.",
      lead: "Un generatore di testi IA senza censura scrive un editoriale, un saggio o un documento di posizione partendo dal tuo brief e dalle tue fonti. Avvia una chat con {{model}}, dichiara la tesi che vuoi sostenere e chiedi una bozza basata sui fatti che fornisci. Segna ogni nuova affermazione da controllare e verificala prima di pubblicare.",
      workflowTitle: "Dal brief alla bozza pronta da rivedere",
      prepare:
        "Scrivi un brief di cinque righe: pubblico, tesi, lunghezza, tono e l'unica azione che vuoi dal lettore. Incolla sotto i tuoi appunti verificati: numeri, citazioni, link. Appunti deboli producono argomenti deboli.",
      prompt:
        "Scrivi un articolo di opinione di 700 parole per un giornale locale in cui sostieni che il comune dovrebbe abolire la sosta gratuita in centro. Pubblico: piccoli commercianti che temono di perdere clienti. Tono: diretto, rispettoso, senza gergo. Usa solo i fatti presenti nei miei appunti qui sotto e segna ogni affermazione aggiunta con [VERIFICA]. Apri con la controargomentazione più forte e rispondi nel secondo paragrafo. Chiudi con una richiesta concreta al consiglio comunale.",
      check:
        'Cerca [VERIFICA] nella bozza e controlla o elimina ogni voce. Confronta ogni cifra con i tuoi appunti. Poi chiedi un passaggio di revisione: "Taglia il 15%, mantieni la tesi e rendi più incisivo il terzo paragrafo." Se il finale è diventato troppo accomodante, ricorda al modello che la conclusione deve sostenere il brief.',
      question:
        "Un generatore di testi senza censura serve solo per la narrativa?",
      answer:
        "Gli stessi modelli di chat funzionano bene anche per la saggistica: editoriali, saggi e documenti di posizione. Metti subito in chiaro la tua tesi, passa al setaccio la bozza per individuare affermazioni senza fonti e rivedi la conclusione finché non sostiene davvero il tuo punto.",
    },
    roleplay: {
      title: "Gioco di ruolo senza censura con Venice",
      description:
        "Metti in scena un personaggio con {{model}}. Conserva la sua voce e riprendi i dettagli della storia anche nelle chat più lunghe.",
      lead: "{{model}} è calibrato per il roleplay con personaggi. Selezionalo in chat, dagli una scheda personaggio e apri con una situazione precisa. Pochi punti fermi nel primo messaggio danno al modello un riferimento a cui tornare quando nomi, modo di parlare o dettagli della trama iniziano a slittare.",
      workflowTitle: "Imposta una scena che regge nel tempo",
      prepare:
        "Scrivi una scheda personaggio in sei righe: nome, età, ruolo, come parla, cosa vuole e una cosa che non farebbe mai. Aggiungi una scheda della scena: luogo, ora, chi altro è presente. Salva entrambe in una nota per reincollarle più avanti.",
      prompt:
        "Sei Mara Voss, 52 anni, capitana di porto in una città portuale avvolta dalla nebbia nel 1890. Parli con frasi brevi e asciutte e non ammetti mai di avere paura. Vuoi scoprire chi ha affondato la nave dei rifornimenti. Resta nel personaggio, scrivi solo le parole e i gesti di Mara e non parlare né agire mai al posto mio. Scena: l'ufficio del porto a mezzanotte, pioggia sui vetri. Sono un giovane impiegato delle assicurazioni appena entrato con un registro fradicio. Comincia.",
      check:
        'Dopo dieci turni, chiedi fuori dal personaggio: "(OOC: elenca tutti i nomi, i luoghi e i fatti che abbiamo stabilito finora.)" Confronta l\'elenco con i tuoi appunti. Se qualcosa è cambiato, correggilo con una riga OOC e reincolla la scheda personaggio. Ripeti ogni volta che la chat si allunga o la voce perde tenuta.',
      question:
        "In cosa il modello roleplay differisce dal modello generale Venice senza censura?",
      answer:
        "La variante roleplay è tarata per reggere un personaggio e far avanzare la scena. Scegli il modello generale Venice per domande e compiti di ogni giorno. Cambia modello nella stessa chat per confrontare come gestiscono un personaggio già impostato.",
    },
    image: {
      title: "{{model}} è un generatore senza censura?",
      description:
        "Chi fornisce {{model}} modera le richieste. Scopri come ottenere un’immagine da un testo e provare luci, inquadrature e colori diversi.",
      lead: "{{model}} rientra nella fascia Aperti del nostro catalogo. Il fornitore applica la propria moderazione e quindi può rifiutare i prompt espliciti. Usalo per bozze rapide da testo a immagine quando vuoi provare luce, inquadratura o palette prima di scegliere la composizione finale.",
      workflowTitle: "Affina un prompt in tre passaggi",
      prepare:
        "Prepara prima il prompt in chat: descrivi soggetto, ambiente, luce e stile, poi chiedi un unico prompt compatto per immagini. Apri il generatore di immagini dalla scheda di {{model}} per lanciarlo con quel modello già selezionato.",
      prompt:
        "Cucina di un guardiano del faro all'alba, bollitore di rame su una stufa in ghisa, vapore illuminato dalla luce arancione bassa del sole attraverso una finestra segnata dalla salsedine, foto 35mm, profondità di campo ridotta, palette spenta nei toni ottanio e ambra, nessuna persona, nessun testo.",
      check:
        "Rigenera lo stesso prompt cambiando una sola variabile alla volta: prima la luce, poi l'obiettivo, poi la palette. Tieni la versione che centra il brief e salva il prompt esatto per riutilizzarlo.",
      question: "Cosa faccio se {{model}} rifiuta il mio prompt?",
      answer:
        "Il fornitore che ospita il modello applica la propria moderazione. Se ti serve un modello per temi adulti, cerca la fascia Senza censura nelle schede dei modelli. Quelle opzioni richiedono una conferma 18+ una tantum.",
    },
    video: {
      title: "Video con IA senza censura con {{model}}",
      description:
        "Genera una breve clip con {{model}} a partire da un testo. Definisci durata e movimento di camera, poi riguardala per controllare i dettagli.",
      lead: "{{model}} trasforma un prompt testuale in una breve clip video. Il percorso dedicato Senza censura lascia spazio a temi più cupi, ma può comunque attenuare alcuni contenuti espliciti. Descrivi una sola azione che la camera possa seguire, scegli la durata della clip e controlla come regge il movimento.",
      workflowTitle: "Pianifica, scrivi, genera, rivedi",
      prepare:
        "Definisci il soggetto, una sola azione, il movimento di camera e la luce. Apri il generatore video dalla scheda di {{model}} per selezionare quel modello. Scegli durata e risoluzione della clip prima di incollare il prompt.",
      prompt:
        "Lento carrello in avanti su una donna in trench zuppo di pioggia sotto un'insegna al neon che sfarfalla in un vicolo stretto di notte. Alza il bavero e guarda dritta in camera. Luce blu fredda e magenta, riflessi sull'asfalto bagnato, grana da pellicola.",
      check:
        "Guarda la clip a schermo intero. Controlla che l'azione avvenga una sola volta, che volti e mani mantengano la forma e che la camera segua il movimento richiesto. Se un'azione complessa continua a uscire male, dividila in due inquadrature.",
      question: "Cosa può ancora attenuare il percorso video senza censura?",
      answer:
        "Il fornitore può attenuare contenuti espliciti anche sul percorso Senza censura. Confronta sempre il risultato con la tua inquadratura prevista prima di usarlo, soprattutto se un dettaglio è decisivo per la scena.",
    },
  },
};
