import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  media: {
    remotePrivateAddress:
      "Questo indirizzo è privato o locale, quindi il file non è stato caricato. Invia un link pubblico o carica il file.",
    remoteHostUnknown:
      "Il sito {{host}} non esiste, quindi il file non è stato caricato. Controlla il link.",
    remoteImageMissing:
      "L’immagine non è disponibile a questo indirizzo. Caricala o inserisci un link diretto al file.",
    balanceTooLow:
      "Costa {{cost}} crediti e il saldo è di {{balance}}. Non è stato creato né addebitato nulla.",
    priceAboveAccepted:
      "Questa chiamata costa circa {{credits}} crediti, più dei {{accepted}} accettati. Non è stato addebitato nulla. Chiedi alla persona, poi richiama con un limite più alto.",
    remoteBlocked:
      "Quel sito fa passare solo i browser e blocca i download automatici, quindi questo link non si può caricare. Chiedi all’utente di caricare il file o usa un link diretto al file da un sito che ne consente il download.",
    remoteAccessDenied:
      "Il server ha rifiutato il download. Carica il file o invia un link pubblico diretto che si apra senza accedere.",
    remoteSignInRequired:
      "Il link apre una pagina di accesso, quindi il file non è condiviso pubblicamente. Chiedi all’utente di impostare la condivisione su «Chiunque abbia il link» o di caricare il file.",
    pdfInImageTool:
      "Questo strumento analizza immagini. Allega il PDF alla chat per leggerne il testo oppure carica una pagina come immagine per esaminarla.",
    fileUnavailable:
      "Questo file non è disponibile. È stato eliminato o appartiene a una chat che non puoi aprire. Usa un file di questa chat o chiedi di caricarlo di nuovo.",
    storedFilesHint:
      "In questa chat non c’è nessun file con quell’ID. I tuoi file salvati qui, dal più recente:\n{{files}}\nCopia esattamente uno di questi percorsi.",
    unsupportedImageFormat:
      "L’immagine è un file {{format}}, che i modelli di immagini non sanno leggere. Inviala in PNG, JPEG, GIF o WebP.",
  },
  chat: {
    models: {
      descriptions: {
        uncensoredLmV11:
          "UncensoredLM è il modello di uncensored.ai. Gli altri modelli di questa fascia restano quelli convenzionali, modificati per farli rispondere: stesso addestramento, stessa visione del mondo. UncensoredLM è stato addestrato su libri e documenti banditi dall’internet mainstream. Da qui le sue posizioni politiche controcorrente. Sceglilo per esplorare idee diverse o per scrivere narrativa cupa e tabù, senza scene edulcorate, lezioni morali o richiami al consenso. Usa strumenti, ha 64K di contesto e lavora solo con il testo. È sperimentale e poco adatto al codice. Presenta le affermazioni controverse con la stessa sicurezza dei fatti accertati: verifica le fonti.",
        freedomgptLiberty:
          "Il modello senza censura di punta di Age of AI, il chatbot per la libertà di parola che ha aperto la strada alla categoria. Usa pesi aperti e risponde senza giri di parole né lezioni morali. Rapido e sveglio, con 32K di contesto. Per strumenti, codice e analisi approfondite è più forte Qwen 3.6 Plus Uncensored. Per una prospettiva diversa scegli UncensoredLM.",
        gabAiArya:
          "L’assistente senza censura di Gab. I suoi autori gli hanno dato un orientamento politico di destra e una risposta diretta anche sui temi spinosi. Intelligente, con 131K di contesto. Legge immagini e video e usa strumenti. Sceglilo se cerchi quella prospettiva: UncensoredLM è l’altro modello con una visione propria. Meno adatto al codice. Gab tiene riservato il modello di base.",
        gemini31ProPreviewCustomTools:
          "L’anteprima di Gemini 3.1 Pro pensata per gli strumenti personalizzati: chiama quelli che definisci tu invece di ripiegare su bash. Fatta per agenti di programmazione e flussi con più strumenti, con contesto da 1M e input di testo, immagini, video e audio. È una build di anteprima. Gemini 4 Argon è il Pro più recente a un prezzo simile.",
        gemini31FlashImagePreview:
          "Gemini 3.1 Flash Image di Google, ancora in anteprima. Crea e modifica immagini direttamente in chat, con testo e immagini nella stessa risposta. Il modello di immagini più economico del catalogo. Filtri mainstream, niente strumenti, contesto da 64K. Per prompt complessi e testo più pulito nelle immagini, Nano Banana Pro costa di più ma rende di più. Superato: Nano Banana 2.1 lo sostituisce a circa metà prezzo per immagine.",
        gemini31FlashLitePreview:
          "Il modello economico di Google per grandi volumi, ancora in anteprima: traduzioni, ranking, estrazione dati e chat veloci su 1M di contesto, con input di testo, immagini, video e audio. Costa poco ed è rapido, ma non è fatto per il ragionamento complesso. Costa ancora meno del suo successore, Gemini 3.5 Flash Lite.",
        gemini35Flash:
          "Il Flash di Google che punta a codice e ragionamento quasi da Pro, con livelli di ragionamento regolabili, contesto da 1M e input di testo, immagini, video e audio. Valido, ma Gemini 3.8 Flash è più recente e costa circa la metà: conviene passare.",
        gemini3Flash:
          "Il primo Gemini 3 Flash di Google: veloce e capace nel codice e nel ragionamento quotidiano, con contesto da 1M e input di testo, immagini, video e audio. Ha ancora un buon rapporto qualità-prezzo e costa meno del successore. Se vuoi l’ultima versione, c’è Gemini 3.8 Flash.",
        deepseekV32:
          "Il modello a pesi aperti di DeepSeek di fine 2025, con attenzione sparsa che rende più economico il lavoro su contesti lunghi. Un mixture-of-experts da 671B, bravo nel codice e nell’analisi per pochissimo, solo testo. DeepSeek V4.1 Flash è più recente e costa ancora meno.",
        deepseekV4Pro:
          "L’ammiraglia a pesi aperti di DeepSeek: mixture-of-experts da 1,6T parametri con 49B attivi, licenza MIT. Ragionamento profondo, codice serio, analisi di intere codebase e lavoro da agente in più passaggi, contesto da 1M, usa strumenti. Solo testo. Costa una frazione di Claude Opus 5.5. Per il lavoro quotidiano veloce ed economico c’è il fratello DeepSeek V4.1 Flash.",
        deepseekV4Flash:
          "Il Flash di DeepSeek, un mixture-of-experts da 284B: contesto da 1M, veloce, forte nel codice, costo per messaggio quasi nullo. Solo testo. Il successore DeepSeek V4.1 Flash costa uguale: passa a quello, a meno che non ti serva proprio questa versione.",
        gpt55:
          "Il vecchio modello generalista di punta di OpenAI: ragionamento, codice e analisi solidi su 1M di contesto, con input di testo e immagini. Ancora capace, ma costa caro, e oggi GPT-6.1 Sol fa lo stesso lavoro per molto meno. Punto debole: il gioco di ruolo.",
        gpt55Pro:
          "La versione Pro di GPT-5.5 a ragionamento esteso, pensata per investire molta più potenza di calcolo su problemi difficili e ad alto rischio. Tra i modelli più cari del catalogo: vale la spesa solo quando una risposta sbagliata costa più del messaggio. GPT-6 Astra è più recente e costa circa un terzo.",
        gpt54Pro:
          "La variante Pro di GPT-5.4 a massima potenza di calcolo, per ragionamenti difficili, ricerca e analisi critiche su 1M di contesto. Lenta e tra i modelli più cari qui. GPT-6 Astra fa lo stesso a circa un terzo del prezzo.",
        gpt54:
          "Il modello OpenAI che ha portato il codice di livello Codex nella linea GPT principale, con contesto da 1M e input di immagini. Affidabile per documenti lunghi, codice e analisi. GPT-6.1 Sol è più recente, sta una fascia sopra e costa meno a messaggio: pochi motivi per restare.",
        gpt53Codex:
          "Lo specialista di OpenAI per il coding agentico: lunghe sessioni di sviluppo piene di strumenti, refactoring e debug, con contesto da 400K. Forte nel codice, debole nella scrittura creativa e nel gioco di ruolo. Oggi GPT-6.1 Sol programma a un prezzo simile e sa fare molto di più.",
        gpt53Chat:
          "GPT-5.3 Chat: il modello conversazionale di ChatGPT aggiornato, con risposte più precise e pertinenti e molti meno rifiuti e avvertenze superflui",
        gpt52Pro:
          "GPT-5.2 con ragionamento esteso per i problemi più duri: ricerca approfondita, matematica complicata, revisione del codice accurata. Lento e molto caro. GPT-6 Astra è l’attuale scelta di classe Pro e costa ben meno della metà.",
        gpt52:
          "Il cavallo da lavoro di OpenAI di fine 2025 per compiti professionali: codice, documenti lunghi e analisi strutturate, con contesto da 400K e input di immagini. Affidabile, ma non è più la scelta più conveniente. GPT-6.1 Sol costa più o meno uguale ed è più recente.",
        gpt52_chat:
          "La variante veloce di GPT-5.2 in stile ChatGPT: risposte colloquiali senza lunghi ragionamenti, contesto da 128K. Va bene per la chat quotidiana e le bozze. Ha meno contesto dei fratelli, e oggi GPT-6.1 Terra fa lo stesso a circa metà prezzo.",
        dolphin3_0_r1_mistral_24b:
          "Dolphin 3.0 R1 Mistral 24B: modello linguistico senza censura basato su Mistral",
        dolphinLlama3_70B:
          "Dolphin Llama 3 70B: modello linguistico senza censura basato su Llama 3",
        ownServer: "Un modello su un server collegato da questa installazione.",
        veniceUncensored:
          "Il modello senza censura di Venice, basato su Dolphin Mistral 24B. Ha uno dei tassi di rifiuto più bassi ed è adatto alla narrativa e alla chat senza censura. Legge immagini, ha 128K di contesto e costa poco. Elimina i rifiuti, preservando la prospettiva di Mistral sulla politica e sulle scene più cupe. Per una prospettiva diversa scegli UncensoredLM. Per codice e analisi approfondite, prova Qwen 3.6 Plus Uncensored.",
        veniceUncensoredRoleplay:
          "Il modello 24B di Venice per il gioco di ruolo, addestrato a rispondere senza rifiuti. I personaggi restano coerenti anche nelle campagne lunghe, senza lezioni morali nel mezzo della storia. Legge immagini e ha 128K di contesto. Conserva la prospettiva del modello di base. UncensoredLM va oltre sui temi più cupi e tabù, mentre questa variante spicca nelle campagne lunghe e con input di immagini. Pensato per narrare. Per codice e analisi, scegli un altro modello.",
        gemma4Uncensored:
          "Gemma 4 26B di Google, con architettura a miscela di esperti e senza censura, su Venice. Veloce ed economico. Legge immagini, usa strumenti e ha 256K di contesto. Risponde ai temi spinosi, preservando l’addestramento e la prospettiva di Google. Per un ragionamento più profondo senza rifiuti, GLM 5.3 Flash Uncensored costa poco di più.",
        qwen36PlusUncensored:
          "Il modello di ragionamento Qwen 3.6 Plus di Alibaba, con i rifiuti rimossi, su Venice. Tra i modelli senza censura più forti per codice e analisi. Legge immagini, usa strumenti e ha 256K di contesto. Risponde liberamente e conserva l’addestramento e la prospettiva di Qwen. Per una lettura politica diversa scegli UncensoredLM. Costa più dei modelli Flash. L’altra opzione potente è GLM 5.3 Uncensored, con 1M di contesto e solo testo.",
        glm47FlashHeretic:
          "GLM 4.7 Flash con il comportamento di rifiuto rimosso tramite abliterazione. Risponde direttamente, usa strumenti e costa pochi spiccioli a messaggio. Rapido per la chat senza censura e la scrittura creativa. Conserva l’addestramento e la visione del GLM di base. Debole nell’analisi approfondita. GLM 5.3 Flash Uncensored ragiona meglio e costa poco di più.",
        mimoV26FlashAbliterated:
          "MiMo V2.6 Flash di Xiaomi con la tendenza al rifiuto rimossa tramite abliterazione. Veloce, legge immagini, usa strumenti e ha 1M di contesto. Adatto a grandi volumi di lavoro senza censura. Privilegia la velocità rispetto alla profondità e conserva la prospettiva del modello di base. Costa più del doppio di GLM 5.3 Flash Uncensored, con capacità simili.",
        glm54Obliteratus:
          "Variante di GLM senza censura sviluppata da Obliteratus per ragionare su codice e immagini. Usa strumenti e consente di regolare l’intensità del ragionamento.",
        museGlimmer15Abliterated:
          "Versione di Muse senza censura di UncensoredLabs per scrivere ed esplorare idee. Legge immagini e usa strumenti.",
        glm54UncensoredPromo: "L’offerta gratuita è terminata.",
        cyberSeek1214:
          "Modello di DealignAI senza censura, build del 14 dicembre, per la revisione difensiva del codice. Esamina schermate, spiega il codice e produce risultati strutturati.",
        hy41FlashUncensored:
          "Variante testuale senza censura basata su Tencent e ospitata da Lyber. È adatta alle conversazioni rapide e supporta le chiamate agli strumenti.",
        mistral5NanoAbliterated:
          "Variante di Mistral senza censura di UncensoredLabs per bozze veloci e domande sulle immagini. Ragiona e può usare strumenti.",
        glm54Abliterated:
          "Versione distinta di GLM modificata tramite ablazione per conversazioni lunghe e revisione del codice. Accetta immagini e usa strumenti.",
        arlen1:
          "Il modello senza censura di Abliteration, basato su Kimi, per attività ingegneristiche di lunga durata. Legge diagrammi, analizza codice e usa strumenti.",
        deepSeek1214Arnict:
          "Variante indipendente senza censura di Arnict, build del 14 dicembre, per risposte dirette. Legge immagini e usa strumenti con il ragionamento disattivato.",
        deepSeek1214ArnictThinking:
          "Variante indipendente senza censura di Arnict, build del 14 dicembre, con ragionamento attivo. Legge immagini e può usare strumenti.",
        qwen3CoderNextTee:
          "Assistente per la programmazione con testo e strumenti. NanoGPT verifica l’enclave hardware prima di inviare la richiesta.",
        mistralNemoTee:
          "Assistente testuale leggero per istruzioni quotidiane e chiamate agli strumenti. NanoGPT verifica l’enclave hardware prima di inviare la richiesta.",
        qwen3Vl30bTee:
          "Modello per istruzioni con schermate, documenti e strumenti. NanoGPT verifica l’enclave hardware prima di inviare la richiesta.",
        kimiK32Flash:
          "Modello di ragionamento rapido per testo, immagini e video. Può usare strumenti durante l’analisi visiva.",
        ling33Flash:
          "Modello di ragionamento per conversazioni lunghe, codice e domande sulle immagini. Il ragionamento è attivo per impostazione predefinita e si può disattivare.",
        hy41Flash:
          "Modello rapido di Tencent per domande sulle immagini, ragionamento e chiamate agli strumenti.",
        hy41FlashTee:
          "Modello di ragionamento di Tencent che legge immagini e usa strumenti. NanoGPT verifica l’enclave hardware prima di inviare la richiesta.",
        claudeOpus56:
          "Il modello di punta di Anthropic per il ragionamento complesso, la revisione del codice e le attività prolungate con strumenti. Accetta testo e immagini.",
        claudeSonnet56:
          "Il modello Anthropic per scrivere, programmare e lavorare con strumenti ogni giorno. Accetta testo e immagini.",
        glm54Uncensored:
          "GLM 5.4, il nuovo modello di punta di Z.ai, senza rifiuti. Codice, testi lunghi, analisi e strumenti, e ragiona prima di rispondere. Legge anche le immagini, contesto da 1M. Costa più di GLM 5.3 Uncensored, che legge solo testo. Per posizioni politiche contro il mainstream, scegli UncensoredLM.",
        glm53Uncensored:
          "Il modello di ragionamento GLM 5.3 completo di Z.AI, con i rifiuti rimossi. Una delle opzioni più potenti senza censura per codice, scrittura lunga e analisi. Usa strumenti e ha 1M di contesto. Conserva l’addestramento e la visione politica del GLM originale. Per posizioni politiche controcorrente scegli UncensoredLM. Solo testo, più lento dei modelli Flash e ancora sperimentale. Per tutti i giorni, GLM 5.3 Flash Uncensored è più veloce ed economico.",
        glm53FlashUncensored:
          "GLM 5.3 Flash di Z.AI con i rifiuti rimossi. Usa una combinazione di esperti da 320B, legge immagini, chiama strumenti e ha 1M di contesto. Rapido ed economico per lavorare ogni giorno senza censura. Risponde anche sui temi spinosi e conserva l’addestramento e la visione politica del GLM originale. UncensoredLM offre una prospettiva diversa. Per il ragionamento più difficile scegli GLM 5.3 Uncensored.",
        veniceLustifyV8:
          "Un checkpoint SDXL addestrato per immagini fotorealistiche per adulti, offerto da Venice.ai. Senza censura: niente sfocature, niente rifiuti. Tra i modelli di immagini più economici che offriamo. Fatto per corpi e pelle, non per testo nelle immagini, scene complesse o stili artistici; Chroma ha più varietà artistica.",
        veniceChroma:
          "Un modello a pesi aperti basato su FLUX.1 schnell e riaddestrato senza censura, offerto da Venice.ai. Regge prompt lunghi e un’ampia gamma di stili artistici, contenuti espliciti inclusi. Costa poco per immagine. Meno specializzato nel nudo fotorealistico di Lustify v8 e accetta solo testo: per rielaborare un’immagine esistente usa Qwen Edit Uncensored.",
        veniceQwenEdit:
          "Modifica di immagini senza censura basata sul modello Qwen image-edit di Alibaba, offerta da Venice.ai. Dagli un’immagine di riferimento e un’istruzione: sostituisci elementi, cambia stile o vestiti, rielabora la scena. Niente sfocature, niente rifiuti. Costa più di Chroma o Lustify v8, che generano solo da testo.",
        veniceFireredImageEdit:
          "Un editor di immagini guidato dal prompt, offerto da Venice.ai. Descrivi la modifica: cambia esattamente quello e non tocca il resto. Fascia senza censura e senza rifiuti, ma non è segnalato per contenuti espliciti come Qwen Edit Uncensored. Stesso prezzo di Qwen Edit; sulle modifiche difficili, provali entrambi.",
        claudeOpus45:
          "L’Opus di Anthropic di novembre 2025, ai suoi tempi tra i migliori per codice e agenti e il primo Opus a un prezzo molto più basso. Eccellente nella scrittura curata e nel codice complesso, contesto da 200K. Prudente sui temi controversi. Claude Opus 5.5 è più recente e costa meno.",
        claudeOpus46:
          "L’Opus di Anthropic di febbraio 2026, il primo Opus con finestra di contesto da 1M. Forte nel coding agentico lungo, nell’analisi approfondita e nella scrittura curata. Prezzo premium, filtri mainstream, prudente sui temi controversi. Claude Opus 5.5 è più recente e costa meno.",
        claudeOpus47:
          "Una release Opus del 2026 tra la 4.6 e la 4.8: ragionamento profondo, codice complesso e testi lunghi su 1M di contesto. Prezzo premium e prudente sui temi controversi. Claude Opus 5.5 lo sostituisce e costa meno a messaggio.",
        claudeOpus48:
          "L’ultimo Opus 4, pensato per lunghi lavori da agente, codice complesso e output molto lunghi su 1M di contesto, con input di immagini. Premium, filtri mainstream, prudente sui temi controversi. Claude Opus 5.5 è più recente e costa meno.",
        claudeSonnet46:
          "Il Sonnet di Anthropic di inizio 2026, un passo avanti rispetto al 4.5 in codice, agenti e lavoro d’ufficio, con contesto da 1M. Filtri mainstream, prudente sui temi controversi. Claude Sonnet 5.5 lo sostituisce e costa meno a messaggio.",
        claudeHaiku45:
          "Il modello piccolo di Anthropic di ottobre 2025: veloce, bravo nel codice di tutti i giorni e nella lettura di immagini, contesto da 200K. Filtri mainstream, prudente sui temi controversi. Claude Haiku 5.5 oggi costa circa un decimo: il passaggio è scontato.",
        glm5_1:
          "Il modello di Z.AI per il codice su compiti lunghi, presentato come capace di lavorare per ore sullo stesso task. Forte in pianificazione, codice e agenti in più passaggi, contesto da 200K, solo testo, livello di contenuti aperto. GLM-5.3 è più recente e costa una frazione, ma sta una fascia sotto; Kimi K3 è oggi la scelta open più forte.",
        glm5: "L’ammiraglia a pesi aperti di Z.AI di inizio 2026, pensata per la progettazione di sistemi e lunghi flussi da agente. Ragionamento e codice solidi, livello di contenuti aperto, contesto da 200K, solo testo. GLM-5.3 è più recente e costa molto meno, ma sta una fascia sotto per intelligenza; Kimi K3 è l’alternativa open più forte.",
        glm5Turbo:
          "Un GLM-5 più veloce, ottimizzato per i cicli da agente: inferenza rapida, scomposizione pulita dei task e sessioni lunghe stabili. Adatto all’automazione con molti strumenti, contesto da 200K, solo testo, livello di contenuti aperto. Oggi GLM-5.3 fa un lavoro simile per una frazione del prezzo.",
        glm46:
          "La release di Z.AI di settembre 2025 che ha portato il contesto a 200K e migliorato codice e uso da agente. Ancora un discreto tuttofare bilingue, livello di contenuti aperto, solo testo. GLM-5.3 è più recente e costa meno.",
        glm47:
          "La release di Z.AI di dicembre 2025, un solido tuttofare bilingue cinese-inglese con codice e ragionamento migliori della 4.6. Va bene per chat, analisi e task da agente, contesto da 200K, solo testo, livello di contenuti aperto. GLM-5.3 è più recente e costa circa un quarto.",
        glm47Flash:
          "Il GLM 4.7 piccolo e veloce, tra i modelli più economici qui. Va bene per chat rapide, chiamate a strumenti semplici e lavori di testo in blocco, con contesto da 200K. Poco adatto al ragionamento profondo. GLM-5.3 Flash è più recente ma costa circa il doppio.",
        kimiK2:
          "Il modello a pesi aperti di Moonshot AI di luglio 2025, un mixture-of-experts da 1T parametri che si è fatto un nome con l’uso agentico degli strumenti e il codice. Veloce, livello di contenuti aperto, contesto da 262K, solo testo. Niente modalità di ragionamento. Kimi K3 è l’ammiraglia più recente a circa il doppio del prezzo.",
        kimiK2_5:
          "Il Kimi di Moonshot di gennaio 2026, multimodale nativo con input di immagini. Forte nel codice su contesti lunghi, nel trasformare screenshot in codice e nella scrittura creativa, con regole sui contenuti permissive e contesto da 262K. Kimi K3 è più recente ma costa circa il doppio.",
        kimiK2_6:
          "Kimi K2.6 di Moonshot, pensato per il codice su compiti lunghi, per creare interfacce da prompt o screenshot e per far girare molti sub-agenti in parallelo. Veloce e intelligente, input di immagini, contesto da 262K, livello di contenuti aperto. Kimi K3 è più recente e costa di più.",
        claudeSonnet45:
          "Il Sonnet di Anthropic di settembre 2025, noto per il codice solido e le lunghe sessioni da agente autonomo. Ancora un ottimo programmatore e scrittore, qui con contesto da 1M. Prudente sui temi controversi, debole nel gioco di ruolo. Claude Sonnet 5.5 è più recente e costa meno a messaggio.",
        grok4:
          "L’ammiraglia di xAI di luglio 2025, un modello di ragionamento che pensa sempre prima di rispondere. Forte in matematica, scienze e analisi, con regole sui contenuti più permissive della maggior parte dei modelli mainstream. Più lento dei normali modelli di chat. Grok 4.7 è il Grok attuale, a un prezzo più alto.",
        grok4Fast:
          "Il vecchio Grok ottimizzato per la velocità. xAI ha ritirato la fascia Fast economica, quindi questo nome oggi gira su Grok 4.3, ai prezzi di Grok 4.3. Legge immagini, usa strumenti, contesto da 1M, policy sui contenuti aperta. Grok 4.7 lo sostituisce e ragiona molto più a fondo per circa il doppio del prezzo in output. Per chat veloci ed economiche, MiniMax M3.1 Flash o DeepSeek V4.1 Flash costano una frazione.",
        grok43:
          "Una release successiva di Grok 4 con ragionamento sempre attivo e contesto da 1M, pensata per flussi da agente e ricerca approfondita. Livello di contenuti aperto, usa strumenti, legge immagini. Stesso prezzo di Grok 4 e meno caro di Grok 4.7, la scelta più recente se vuoi l’ultima versione.",
        grok420Beta:
          "L’ex ammiraglia di xAI con finestra di contesto da 2M, chiamate agentiche agli strumenti e input di immagini. Adatta a documenti enormi e lunghe sessioni da agente, con regole sui contenuti permissive. Grok 4.7 è più recente ma costa di più.",
        gpt5Pro:
          "GPT-5 con ragionamento esteso, la risposta di OpenAI del 2025 alle domande più difficili. Accurato, ma lento e molto caro per una generazione ormai superata. GPT-6 Astra è la scelta Pro di oggi e costa meno.",
        gpt5Codex:
          "GPT-5 Codex: il modello di OpenAI specializzato nel codice, con capacità di programmazione e tecniche eccezionali",
        gpt51Codex:
          "GPT-5.1 ottimizzato per il coding agentico in Codex di OpenAI: lunghi cicli di modifica, esecuzione e correzione su repository reali, con contesto da 400K. Prezzo giusto per il codice. Meno adatto alla chat libera o alla scrittura, e il più recente GPT-6.1 Sol lo ha superato.",
        gpt51:
          "L’aggiornamento di GPT-5 di novembre 2025, con ragionamento adattivo che pensa più a lungo solo sulle domande difficili e un tono più cordiale. Ancora un generalista sensato con contesto da 400K e input di immagini. GPT-6.1 Sol è più recente e più acuto, per poco di più a messaggio.",
        gpt5: "L’ammiraglia di OpenAI di agosto 2025 che ha unito risposte rapide e ragionamento profondo in un solo modello. Ancora un tuttofare capace per chat, scrittura e codice, con contesto da 400K e input di immagini. GPT-6.1 Sol è la scelta OpenAI attuale: più recente e più forte per poco di più a messaggio.",
        gpt54Mini:
          "Il GPT-5.4 più piccolo: buon ragionamento, codice e uso degli strumenti a un prezzo più basso, con contesto da 400K e input di immagini. Va bene per chat ad alto volume e lavoro da sub-agente. GPT-6 Luna è più recente e costa molto meno a messaggio, anche se punta più sulla velocità che sulla profondità.",
        gpt54Nano:
          "Il GPT-5.4 più piccolo di OpenAI, fatto per classificazione, estrazione di dati e chiamate rapide da sub-agente. Economico, veloce, usa strumenti, legge immagini. Troppo superficiale per un’analisi vera. GPT-6 Luna è la scelta economica più recente e costa ancora meno.",
        gpt5Mini:
          "Il GPT-5 compatto per i compiti rapidi di ogni giorno: risposte brevi, riassunti, chiamate semplici agli strumenti, contesto da 400K. Economico e veloce, ma debole nell’analisi approfondita. GPT-6 Luna è più recente e costa circa un terzo.",
        gpt5Nano:
          "Il GPT-5 più piccolo di OpenAI e ancora uno dei modelli più economici qui. Va bene per classificazione, tagging e risposte brevi in grandi volumi. Non per il codice o l’analisi vera. GPT-6 Luna è il modello economico più recente, a un prezzo appena più alto.",
        gptOss120b:
          "Modello a pesi aperti di OpenAI, con 117B di parametri totali, architettura a miscela di esperti e licenza Apache 2.0. Buono nel ragionamento e nel codice a un costo minimo. Usa strumenti, ha 131K di contesto e riceve solo testo. Regole sui contenuti più permissive della linea GPT-6 di OpenAI, ma non è senza censura. GLM-5.3 ha un prezzo simile e offre 1M di contesto.",
        kimiK2Thinking:
          "La versione di ragionamento di Kimi K2 di novembre 2025, fatta per continuare a ragionare lungo centinaia di chiamate a strumenti concatenate senza perdere il filo. Adatta a ricerca e lavoro da agente in più passaggi a basso prezzo, livello di contenuti aperto. Solo testo e più lenta del K2 base. Kimi K3 è la scelta più recente.",
        minimaxM27:
          "Il modello di MiniMax orientato agli agenti per il lavoro concreto: debug, modelli finanziari, generazione di documenti e sessioni multi-agente. Intelligente ed economico, contesto da 196K, solo testo, livello di contenuti aperto. MiniMax M3.1 Flash lo sostituisce: più forte, multimodale, contesto da 1M e più economico.",
        mimoV2Pro:
          "L’ammiraglia della linea MiMo V2 di Xiaomi, pensata per orchestrare agenti e per lunghi flussi di ingegneria con contesto da 1M. Ragionamento e codice solidi a basso prezzo, solo testo, livello di contenuti aperto. MiMo V2.6 Pro è più recente e costa un po’ meno.",
        glm45Air:
          "Il GLM 4.5 leggero, un mixture-of-experts da 106B con solo 12B attivi: risposte rapide ed economiche. Va bene per chat informali e compiti semplici, contesto da 128K, solo testo. Il ragionamento è datato. GLM-5.3 Flash è più recente e costa meno.",
        glm45v:
          "Il modello di visione di Z.AI basato su GLM-4.5-Air, un mixture-of-experts da 106B. Legge screenshot, grafici e foto, chatta e usa strumenti. Solo 64K di contesto e ragionamento datato. GLM-5.3 Flash è la scelta Z.AI più recente ed economica.",
        geminiFlash25Lite:
          "Il Gemini più economico del 2025: pochi centesimi a messaggio, contesto da 1M, input di testo, immagini, video e audio. Ottimo per tagging in blocco, traduzioni e risposte brevi, debole nel ragionamento. Gemini 3.5 Flash Lite è più recente ma costa quasi quattro volte tanto, quindi questo si merita ancora il suo posto.",
        geminiFlash25Flash:
          "Il Flash ibrido di Google del 2025, con budget di ragionamento regolabile, contesto da 1M e input di testo, immagini, video e audio. Ancora un’opzione veloce ed economica per riassunti e chat quotidiane. Gemini 3.8 Flash è più recente e più intelligente ma costa circa il doppio.",
        geminiFlash25Pro:
          "Il modello di ragionamento di Google del 2025 con contesto da 1M, forte ai suoi tempi nell’analisi di documenti lunghi e nel codice. Oggi è chiaramente una generazione indietro. Gemini 4 Argon è l’attuale scelta di classe Pro, a un prezzo un po’ più alto.",
        deepseekV31:
          "L’ibrido di DeepSeek di agosto 2025 che alterna risposte rapide e ragionamento passo passo nello stesso modello. Un programmatore capace ed economico, basato su un mixture-of-experts a pesi aperti da 671B, solo testo. DeepSeek V4.1 Flash è più recente e costa circa un terzo.",
        deepseekR1:
          "Il modello di ragionamento a pesi aperti di gennaio 2025 che ha dimostrato che una catena di ragionamento visibile può costare poco. Ancora valido per matematica e logica, ma lento, prolisso e reticente sui temi politici che la Cina considera sensibili. DeepSeek V4.1 Flash è più recente e costa una frazione.",
        qwen3235bFree:
          "Qwen3 235B di Alibaba, a pesi aperti: un mixture-of-experts con 22B parametri attivi. Codice e ragionamento solidi con poca spesa, usa strumenti, contesto da 131K. Solo testo e una generazione indietro: Qwen 3.8 Flash è più recente, legge immagini e costa più o meno uguale.",
        deepseekR1Distill:
          "Una piccola distillazione di DeepSeek R1 su base Qwen, per un ragionamento passo passo economico, solo testo, contesto breve da 32K. Nessun provider la offre più. DeepSeek V4.1 Flash la sostituisce: più intelligente, legge immagini, contesto da 1M e costa ancora quasi nulla.",
        qwen257b:
          "Il piccolo modello a pesi aperti da 7B di Alibaba, del 2024. Economico e veloce per chat semplici, brevi riscritture e traduzioni di base, contesto da 32K. Debole nel codice e nell’analisi per gli standard di oggi. Qwen 3.8 Flash è la scelta Alibaba più recente, più intelligente per poco di più.",
        fluxPro:
          "Il collaudato modello text-to-image di Black Forest Labs della generazione FLUX.1. Composizione pulita, segue bene il prompt, risultati rapidi. Accetta solo testo, niente modifiche da immagine di riferimento. FLUX.2 Pro costa circa la metà e accetta immagini di riferimento, quindi questo serve soprattutto per prompt già calibrati su di lui.",
        flux2Max:
          "La fascia più alta della famiglia FLUX.2 di Black Forest Labs. Genera da testo o modifica partendo da immagini di riferimento, con il massimo di dettaglio e coerenza della linea. Prezzo premium, diverse volte quello di FLUX.2 Pro. Tienilo per le immagini di punta e le modifiche difficili con più riferimenti; per il lavoro quotidiano FLUX.2 Pro ti porta quasi allo stesso punto spendendo meno. Superato: FLUX.3 lo sostituisce, più nitido e meno caro per immagine.",
        flux2Klein4b:
          "FLUX.2 Klein 4B: il modello di immagini più veloce ed economico di Black Forest Labs, ottimizzato per grandi volumi. Superato: FLUX.3 Klein lo sostituisce.",
        riverflowV2Pro:
          "Riverflow V2 Pro: il modello di immagini più capace di Sourceful, con controllo di alto livello e testo reso alla perfezione",
        riverflowV2Fast:
          "Riverflow V2 Fast: il modello di immagini più veloce di Sourceful, ottimizzato per la produzione e i flussi dove conta la latenza",
        riverflowV2MaxPreview:
          "Riverflow V2 Max Preview: la variante di anteprima più capace di Sourceful, un unico modello da testo a immagine e da immagine a immagine. Superato: l’anteprima è stata ritirata dal fornitore; usa Riverflow V2 Pro.",
        riverflowV2StandardPreview:
          "Riverflow V2 Standard Preview: la variante di anteprima standard di Sourceful, un unico modello da testo a immagine e da immagine a immagine che supera la famiglia Riverflow 1. Superato: l’anteprima è stata ritirata dal fornitore; usa Riverflow V2 Pro.",
        riverflowV2FastPreview:
          "Riverflow V2 Fast Preview: la variante di anteprima più veloce di Sourceful, un unico modello da testo a immagine e da immagine a immagine al prezzo più basso. Superato: l’anteprima è stata ritirata dal fornitore; usa Riverflow V2 Fast.",
        flux2Flex:
          "FLUX.2 Flex: il modello di immagini di Black Forest Labs che eccelle in testo complesso, tipografia e modifiche con più riferimenti, in un’unica architettura",
        flux2Pro:
          "Il modello FLUX.2 di Black Forest Labs per generare e modificare immagini. Accetta testo e immagini di riferimento, mantiene coerenti personaggi e prodotti tra uno scatto e l’altro, regge bene i prompt lunghi. Prezzo nella media. Fascia aperta: regole sui contenuti più permissive di Imagen 4, ma niente contenuti espliciti; per quelli ci sono Chroma o Lustify v8. Passa a FLUX.2 Max solo quando il dettaglio conta davvero.",
        gemini3ProImagePreview:
          "Gemini 3 Pro Image di Google, in anteprima. Il Nano Banana più forte: segue meglio i prompt complessi, scrive testo leggibile nelle immagini e modifica le foto che carichi. Filtri mainstream, niente strumenti, contesto da 64K. Costa diverse volte Nano Banana: tienilo per i lavori in cui la qualità dell’immagine conta.",
        gpt5ImageMini:
          "GPT-5 Image Mini di OpenAI: le capacità linguistiche di GPT-5 Mini più generazione e modifica di immagini nella stessa chat. Legge immagini, contesto da 400K. Filtri mainstream, niente strumenti. Costa più di Nano Banana e quasi quanto Nano Banana Pro: confrontali sul tuo prompt. Superato: OpenRouter lo ritira il 1° dicembre 2026. In chat usa Nano Banana 2.1, oppure GPT Image 2.6 Flare per la qualità OpenAI.",
        gpt5Image:
          "GPT-5 abbinato al generatore di immagini di OpenAI: chatti, poi crei o modifichi immagini nella stessa conversazione, con input di immagini. Comodo per affinare un’immagine a parole. Niente strumenti, e caro a messaggio. GPT-5 Image Mini è l’opzione più economica; vale la pena confrontarlo con Nano Banana Pro.",
        gpt54Image2:
          "Il ragionamento di GPT-5.4 unito alla generazione di GPT Image 2: nella stessa chat passi dall’analisi o dal codice alle immagini finite. Legge anche immagini. Niente strumenti, e costa caro. GPT-5 Image Mini costa molto meno; Nano Banana e Nano Banana Pro sono le altre scelte attuali per le immagini.",
        seedream45:
          "Il modello di ByteDance che genera e modifica immagini in un colpo solo. Forte nei ritratti, mantiene coerente il soggetto e fonde più immagini in una sola scena. Prezzo nella media, vicino a FLUX.2 Pro. Fascia aperta: regole sui contenuti più permissive del mainstream, niente contenuti espliciti. Un buon secondo parere quando FLUX.2 Pro non centra lo stile che cerchi. Superato: Seedream 5.5 lo sostituisce a metà prezzo.",
        cassetteMusic:
          "CassetteAI Music: musica da testo in tempi rapidi su Fal.ai, con brani fino a tre minuti",
        musicgenStereo:
          "MusicGen di Meta, open source, in versione stereo. Musica strumentale da un prompt testuale: genere, atmosfera, strumenti. Niente voce né testi. Costa poco. Ideale per basi di sottofondo e loop; per canzoni con voce usa ElevenLabs Music o Sonauto Song.",
        modelsLabMusicGen:
          "Il modello text-to-music di ModelsLab, con output MP3, WAV o FLAC. Brani guidati dal prompt per musiche di sottofondo e jingle. Costa diverse volte più di Lyria 3 o MusicGen Stereo, e il modello alla base non è documentato. Per la qualità a prezzo più basso, prova prima Lyria 3.",
        modelsLabElevenlabsMusic:
          "Il modello musicale di ElevenLabs. Brani completi con voce e testi in diverse lingue, oppure strumentali, guidati dal tuo prompt. Si applicano i filtri mainstream. Fascia di prezzo alta per la musica. Ottimo per canzoni rifinite, pronte per la radio; per brani completi con voce a meno prova Sonauto Song.",
        modelsLabSonautoSong:
          "Il generatore di canzoni di Sonauto. Canzoni complete con voce e testi in tantissimi generi, a basso prezzo per brani interi. Fascia aperta, con regole sui contenuti più permissive di ElevenLabs. La resa della produzione varia; per mix più puliti spendi di più per ElevenLabs Music o Lyria 3 Pro Preview.",
        modelsLabLyria3:
          "Lyria 3 di Google. Brani originali di circa 30 secondi da un prompt testuale, con un’ottima qualità di produzione. Costa pochissimo per quello che dà. Mainstream: valgono i filtri di Google. Troppo corto per canzoni intere; per la durata completa c’è Lyria 3 Pro Preview.",
        modelsLabWan27T2V:
          "Il modello video Wan 2.7 di Alibaba. Clip fino a 10 secondi (15 tramite ModelsLab) fino a 1080p, tanti formati, audio nativo e fotogrammi iniziale e finale opzionali per guidare l’inquadratura. Prezzo al secondo nella media. Un tuttofare flessibile; per test più economici usa Seedance 1.5 Pro, per il massimo realismo Veo 3.1. Superato: Wan 3.0 lo sostituisce, stesso prezzo a 720p con clip fino a 30 secondi.",
        modelsLabWan26I2V:
          "Il modello image-to-video Wan 2.6 di Alibaba: gli dai un fotogramma iniziale e anima la scena, con audio nativo. Clip da 5 o 10 secondi a 720p o 1080p, orizzontali o verticali. Costa al secondo più o meno quanto Wan 2.7. Scegli Wan 2.7 T2V se vuoi anche un fotogramma finale o più formati.",
        modelsLabWan26I2VFlash:
          "La variante veloce di Wan 2.6 image-to-video. Trasforma un’immagine fissa in una clip da 5 o 10 secondi a 720p o 1080p, con attese più brevi. Stesso prezzo al secondo del Wan 2.6 I2V standard: sceglilo quando conta la rapidità. Per questa variante l’audio nativo non è indicato; il modello standard ce l’ha.",
        modelsLabOmnihuman15:
          "OmniHuman 1.5 di ByteDance anima una persona partendo da una sola foto, guidata da una traccia audio: volti che parlano, canto, gesti. Uno specialista per avatar e doppiaggio, non un modello text-to-video generico. Costa al secondo più della maggior parte dei modelli video di fascia media. Per scene senza una persona che parla, scegli Kling 3.0 o Wan 2.7.",
        modelsLabSeedance15Pro:
          "Seedance 1.5 Pro di ByteDance, venduto tramite il suo cloud BytePlus. Da testo a video con audio nativo, da 480p a 1080p, orizzontale o verticale. Tra i modelli video più economici qui per clip, e a 480p costa la metà che a 720p. Ottimo per provare idee e produrre in quantità; Seedance 2.0 è il passo successivo per controllo dei fotogrammi, coerenza e 4K.",
        modelsLabVeo31:
          "Il modello video di punta di Google. Realismo cinematografico, audio nativo con dialoghi ed effetti sonori, clip da 4 a 8 secondi fino a 4K, controllo di primo e ultimo fotogramma. Il modello video più caro del catalogo. Vale la spesa per le riprese finali; fai le bozze con Veo 3.1 Fast a una frazione del prezzo.",
        modelsLabVeo31Fast:
          "La versione veloce e più economica di Veo 3.1 di Google. Stesse clip da 4 a 8 secondi, audio nativo, fino a 4K e controllo dei fotogrammi, da circa un terzo a metà del prezzo di Veo 3.1 completo. Perde un po’ di fedeltà sulle riprese impegnative. Il giusto compromesso per quasi tutto il lavoro con Veo; Veo 3.1 Lite costa ancora meno.",
        modelsLabKlingV25TurboI2V:
          "Kling 2.5 Turbo da immagine a video: anima un’immagine fissa in una clip breve. Economico per clip e rapido, con il movimento vivace tipico di Kling. Audio nativo non indicato. Kling 3.0 aggiunge il sonoro e inquadrature fino a 15 secondi, spendendo di più.",
        modelsLabKlingV25TurboT2V:
          "Kling 2.5 Turbo da testo. Clip da 5 o 10 secondi in 16:9, 9:16 o 1:1, tra le più economiche per clip del catalogo. Movimento convincente per il prezzo, niente audio nativo. Passa a Kling 3.0 T2V per il sonoro e clip fino a 15 secondi.",
        modelsLabKlingV21MasterT2V:
          "Kling 2.1 Master, la fascia premium della generazione 2.1 di Kling. Clip da 5 o 10 secondi da testo con alta fedeltà visiva. Prezzo tra i più alti del catalogo, circa il triplo di Kling 3.0 T2V, che è più recente e aggiunge l’audio nativo. Conviene soprattutto per prompt che qui funzionano già bene.",
        modelsLabKlingV21MasterI2V:
          "Kling 2.1 Master da immagine a video: anima un’immagine fissa in una clip da 5 o 10 secondi con alta fedeltà visiva. Prezzo tra i più alti del catalogo, circa il triplo del più recente Kling 3.0, che porta anche l’audio nativo. Sceglilo solo se il suo stile è proprio quello che ti serve; Kling V2.5 Turbo I2V è l’alternativa economica.",
        modelsLabKling30T2V:
          "Kling 3.0 Pro di Kuaishou. Audio nativo, clip da 3 a 15 secondi a 720p, controllo di primo e ultimo fotogramma, 16:9, 9:16 o 1:1. Movimento vivace e credibile a un prezzo nella media. 720p è il massimo; per 1080p e oltre guarda Veo 3.1 Fast o Hailuo 3. Kling 3.0 Std costa meno se parti da un’immagine.",
        modelsLabLtx2ProT2V:
          "LTX-2 Pro di Lightricks. Da testo a video in 2K o 4K, in clip da circa 6 a 10 secondi. Un prezzo medio per quella risoluzione, che ne fa la via economica al 4K accanto a Veo 3.1. Audio nativo non indicato qui; per il sonoro in 4K usa Veo 3.1 Fast.",
        modelsLabLtx23ProI2V:
          "LTX 2.3 Pro di Lightricks da immagine a video: anima un’immagine fissa in 2K o 4K in clip da 6 a 10 secondi. Più recente di LTX 2 Pro e un po’ più caro. La scelta giusta quando un’immagine ad alta risoluzione deve restare nitida anche in movimento. Audio nativo non indicato.",
        modelsLabHailuo23T2V:
          "Hailuo 2.3 di MiniMax, da testo o da un’immagine di partenza, noto per il movimento fisico e vivace come danza e azione. Clip da 6 o 10 secondi fino a 1080p in 16:9. Niente audio nativo. Prezzo nella media. Hailuo 3 aggiunge sonoro, 2K e controllo dei fotogrammi a circa il doppio.",
        modelsLabHailuo23I2V:
          "Hailuo 2.3 di MiniMax da immagine a video. Anima un’immagine fissa in una clip da 6 o 10 secondi con movimento espressivo e fisico. Niente audio nativo. Hailuo 2.3 Fast I2V fa lo stesso a circa metà prezzo, con una resa meno curata.",
        modelsLabHailuo23FastI2V:
          "La versione veloce ed economica di Hailuo 2.3 image-to-video. Clip da 6 o 10 secondi da un’immagine fissa a circa metà del costo di Hailuo 2.3 I2V standard. Ottima per bozze e grandi volumi, con meno dettaglio. Niente audio nativo.",
        modelsLabSora2:
          "Sora 2 di OpenAI. Fisica credibile, audio e dialoghi sincronizzati, clip da 4, 8 o 12 secondi a 720p. Solo 16:9 su questa via. Prezzo medio-alto. Sora 2 Pro rende le stesse durate con più dettaglio a circa il triplo.",
        modelsLabSora2Pro:
          "La fascia premium di Sora 2 di OpenAI. Audio sincronizzato e fedeltà più alta, clip da 4, 8 o 12 secondi a 720p, solo 16:9 su questa via. Tra i modelli video più cari qui. Vale la spesa per le riprese finali rifinite; per le bozze basta Sora 2, a circa un terzo del prezzo.",
        modelsLabGen4Aleph:
          "Aleph di Runway è più un editor video che un generatore: gli dai un filmato esistente e aggiunge o toglie oggetti, cambia stile o luci, sposta l’angolo di ripresa. Tanti formati, compresi i panoramici da cinema. Costa più della maggior parte dei generatori. Per clip nuove da un prompt usa Veo 3.1 Fast o Kling 3.0.",
        modelsLabLipsync2:
          "lipsync-2 di Sync adatta il labiale di un video esistente a una nuova traccia audio. Pensato per doppiaggi, voiceover tradotti e correzioni dei dialoghi. Modifica il girato, non inventa scene. Per far parlare una persona partendo da una sola foto, usa Omnihuman 1.5.",
        modelsLabGrokT2V:
          "Grok Imagine di xAI, video da testo. Clip da 1 a 15 secondi a 480p o 720p, con un primo fotogramma opzionale. Prezzo nella media, veloce e senza troppe pretese. Fascia aperta: regole sui contenuti più permissive di Veo o Sora, ma niente contenuti espliciti. Grok Imagine Video 1.5 aggiunge il 1080p. Superato: Grok Imagine Video 1.5 Lite lo sostituisce a meno della metà del prezzo.",
        modelsLabGrokI2V:
          "Grok Imagine di xAI da immagine a video. Anima un’immagine fissa in una clip fino a 15 secondi in HD. Costa un po’ meno di Grok T2V. Va bene per animare al volo una foto; per una risoluzione più alta passa a Grok Imagine Video 1.5. Superato: Grok Imagine Video 1.5 Lite anima le immagini spendendo meno.",
        klingV30Std:
          "La fascia standard di Kling 3.0 di Kuaishou. Le stesse clip da 3 a 15 secondi con audio nativo e controllo dei fotogrammi di Kling 3.0 T2V, la fascia Pro, a 720p. Il Kling 3 più economico se parti da un’immagine; con un semplice prompt testuale spesso costa meno Kling 3.0 T2V.",
        klingVideoO1:
          "Il modello video multimodale unificato di Kling, pensato per generare clip e modificarle da riferimenti in un solo modello. Audio nativo, 5 o 10 secondi a 720p, controllo di primo e ultimo fotogramma. Prezzo nella media. Sceglilo per il lavoro basato su riferimenti; per un semplice text-to-video, Kling 3.0 T2V costa meno.",
        veo31Lite:
          "La fascia economica di Veo 3.1 di Google. Audio nativo, clip da 4 a 8 secondi a 720p o 1080p, controllo di primo e ultimo fotogramma. Il modo più economico per usare Veo, ma niente 4K. Ottimo per clip social in quantità; passa a Veo 3.1 Fast quando conta la qualità.",
        seedance2:
          "Seedance 2.0 di ByteDance. Audio nativo, clip da 4 a 15 secondi da 480p fino a 4K, primo e ultimo fotogramma e input di riferimento per mantenere coerenti i personaggi. Fascia di prezzo alta. Ottima scelta per scene narrative con personaggi ricorrenti; per le bozze fino a 720p Seedance 2.0 Fast costa meno.",
        seedance2Fast:
          "La versione più veloce ed economica di Seedance 2.0 di ByteDance. Audio nativo, clip fino a 15 secondi e controllo dei fotogrammi, ma si ferma a 720p. Costa circa il 60 percento del modello completo. Adatta a bozze e clip social; usa Seedance 2.0 completo quando ti servono 1080p o 4K.",
        happyhorse11:
          "La seconda release del modello video HappyHorse di Alibaba. Da testo a video, da immagine a video e immagini di riferimento, da 3 a 15 secondi a 720p o 1080p. Niente audio nativo su questa via. Stesso prezzo di HappyHorse 1.0 a 720p e meno caro a 1080p, con movimento e coerenza migliori secondo Alibaba: tra i due è la scelta predefinita. Costo nella media.",
        happyhorse10:
          "La prima release del modello video HappyHorse di Alibaba. Da testo a video, da immagine a video e immagini di riferimento, da 3 a 15 secondi a 720p o 1080p. Niente audio nativo su questa via. Stesso prezzo di HappyHorse 1.1 a 720p ma più caro a 1080p, quindi di solito conviene la versione nuova. Utile per i prompt già calibrati sulla 1.0.",
        modelsLabGen4T2ITurbo:
          "La variante più veloce ed economica del modello di immagini Gen-4 di Runway. Testo in ingresso, immagine in uscita, a meno di un terzo del prezzo di Gen4 Image. Ottima per bozze rapide e per affinare il look cinematografico di Runway. Niente modifiche da immagine di riferimento; per quelle usa FLUX.2 Pro o Seedream 4.5.",
        modelsLabGen4Image:
          "Il modello di immagini Gen-4 di Runway, noto per il suo look da fotogramma cinematografico. Testo in ingresso, immagine in uscita. Tra le opzioni più care del catalogo, quindi ha senso quando vuoi proprio l’estetica Runway. Per provare spendendo poco parti da Gen4 T2I Turbo; per modifiche da un’immagine di riferimento scegli FLUX.2 Pro.",
        modelsLabWan27T2I:
          "Il modello di immagini Wan 2.7 di Alibaba, della stessa famiglia dei modelli video Wan. Testo in ingresso, immagine in uscita, a un prezzo medio-basso. Una scelta solida e versatile per illustrazioni e scene. Niente input di immagini di riferimento; per le modifiche usa Qwen Image 3 o Seedream 4.5.",
        modelsLabGrokT2I:
          "Il generatore di immagini Grok Imagine di xAI. Testo in ingresso, immagine in uscita, costa poco. Fascia aperta: regole sui contenuti più permissive di Imagen 4, ma niente contenuti espliciti. Va bene per immagini rapide e d’impatto; per modifiche da immagine di riferimento e la generazione più recente, Grok Imagine Image 2.0 costa poco di più.",
        modelsLabZImageBase:
          "La base completa, non distillata, di Z-Image, il modello di immagini a pesi aperti del laboratorio Tongyi di Alibaba. Tra le immagini più economiche del catalogo. Più varietà di Z Image Turbo, ma più lento per immagine. Ideale per volumi a basso costo e per sperimentare; per una resa finale curata passa a FLUX.2 Pro.",
        modelsLabZImageTurbo:
          "La versione distillata e ottimizzata per la velocità di Z-Image, il modello a pesi aperti del laboratorio Tongyi di Alibaba. Immagini in pochi passaggi, tra le più economiche del catalogo. Buon fotorealismo e testo leggibile per quello che costa. Meno varietà di Z Image Base, e con i prompt difficili resta indietro rispetto a FLUX.2 Pro.",
        modelsLabFluxPro11Ultra:
          "La modalità ad alta risoluzione di Flux Pro 1.1, pensata per immagini da circa 4 megapixel. Accetta solo testo. Tra i modelli di immagini più cari qui. Sceglilo per immagini grandi, pronte per la stampa; per modifiche o lavori con più riferimenti FLUX.2 Pro costa meno ed è più flessibile.",
        modelsLabImagen4Ultra:
          "La fascia più alta di Imagen 4 di Google. Il modello della famiglia che segue il prompt con più precisione, con testo pulito e leggibile nelle immagini. Mainstream: i filtri di Google valgono per intero. Costa circa il triplo di Imagen 4 Fast, quindi tienilo per i render finali. Per meno restrizioni usa FLUX.2 Pro; per contenuti espliciti, Chroma.",
        modelsLabImagen4:
          "Imagen 4 standard di Google. Dettaglio fotorealistico, buona tipografia e prompt seguiti con affidabilità, a un prezzo nella media. Mainstream: valgono i filtri di Google, quindi aspettati rifiuti sui prompt più audaci. Imagen 4 Fast costa circa la metà per le bozze; Imagen 4 Ultra pensa alle rifiniture finali.",
        modelsLabImagen4Fast:
          "La versione veloce di Imagen 4 di Google. L’Imagen più economico, risultati rapidi, ideale per bozze e lotti numerosi. Rinuncia a un po’ di dettaglio e di precisione sul prompt rispetto a Imagen 4 e Ultra. Valgono i filtri mainstream. Per volumi ancora più economici con regole sui contenuti più permissive, prova Z Image Turbo.",
        modelsLabQwenT2I:
          "Il modello text-to-image Qwen di Alibaba. La linea Qwen si distingue per il testo nelle immagini, caratteri cinesi compresi: perfetta per poster, insegne e mockup. Tra i prezzi più bassi del catalogo. Accetta solo testo; per modificare immagini scegli Qwen Image 3.",
        modelsLabRealtimeT2I:
          "L’endpoint in tempo reale di ModelsLab, che punta sulla velocità più che sulla rifinitura. Immagini rapide nella fascia di prezzo più bassa del catalogo. Usalo per idee al volo, miniature e per testare i prompt prima di spendere su FLUX.2 Pro o Imagen 4. Non è la scelta per la resa finale o le scene complesse.",
        claudeSonnet5:
          "Il primo Sonnet 5 di Anthropic: equilibrato tra codice, agenti e analisi su 1M di contesto, con input di immagini. Filtri mainstream, prudente sui temi controversi, debole nel gioco di ruolo. Claude Sonnet 5.5 costa uguale ed è più recente: nessun motivo per restare.",
        claudeOpus5:
          "Il primo Opus 5 di Anthropic, pensato per i compiti agentici e analitici più difficili, con contesto da 1M e input di immagini. Prezzo premium, filtri mainstream, prudente sui temi controversi. Claude Opus 5.5 è più recente e costa meno.",
        claudeOpus5Fast:
          "Claude Opus 5 Fast: variante di Claude Opus 5 ad alta velocità, ottimizzata per le applicazioni in cui conta la latenza. Contesto da 1M token.",
        claudeFable5:
          "Il primo Fable di Anthropic, un modello di ragionamento di frontiera per sintesi profonde, scrittura creativa di spessore e pianificazione a lungo termine, con contesto da 1M e input di immagini. Tra i modelli più cari qui, con filtri mainstream. Claude Fable 5.2 è più recente e costa meno; per il codice scegli Claude Opus 5.5.",
        grok45:
          "Il modello di ragionamento Grok 4.5 di xAI: forte nell’analisi e nel codice, legge immagini, contesto da 500K, con la policy aperta sui contenuti di Grok. Grok 4.7 è più recente allo stesso prezzo: passa a quello, a meno che non ti serva proprio questa versione.",
        grok46:
          "Grok 4.6 ha affinato ragionamento e codice rispetto al 4.5, con input di immagini, contesto da 500K e le regole sui contenuti più permissive di xAI. Ancora un modello valido della fascia aperta. Grok 4.7 costa uguale e lo sostituisce.",
        gpt56Luna:
          "La fascia veloce ed economica della linea GPT-5.6 di OpenAI, per la chat quotidiana e i compiti brevi, con contesto da 1M e input di immagini. Non è fatta per l’analisi approfondita. GPT-6 Luna è più recente e costa circa la metà.",
        gpt56LunaPro:
          "Luna con più capacità nel codice e nel seguire le istruzioni, allo stesso prezzo basso della Luna base. Utile per aiuto sul codice a basso costo e compiti strutturati su 1M di contesto. GPT-6 Luna è più recente e costa circa la metà.",
        gpt56Terra:
          "La fascia media della linea GPT-5.6 di OpenAI: codice, analisi e chat solidi su 1M di contesto, con input di immagini. Debole nel gioco di ruolo. GPT-6.1 Terra è più recente e costa circa la metà.",
        gpt56TerraPro:
          "Terra con un ragionamento più profondo per i lavori di analisi, allo stesso prezzo della Terra base, su 1M di contesto. Debole nel gioco di ruolo. GPT-6.1 Terra è più recente e costa circa la metà; per più profondità passa a GPT-6.1 Sol.",
        gpt56Sol:
          "La fascia più alta della linea GPT-5.6 di OpenAI: ragionamento complesso, codice, scrittura e analisi su 1M di contesto, con input di immagini. Prezzo premium, filtri mainstream. GPT-6.1 Sol è più recente e costa circa la metà.",
        gpt56SolPro:
          "Sol con più sforzo di ragionamento per i problemi più difficili, allo stesso prezzo del Sol base, su 1M di contesto. Debole nel gioco di ruolo, filtri mainstream. GPT-6.1 Sol è più recente e costa la metà; GPT-6 Astra se ti serve la massima profondità.",
        gemini36Flash:
          "Gemini 3.6 Flash di Google: veloce e bravo nel codice, con contesto da 1M e input di testo, immagini, video e audio. Ancora valido per il lavoro quotidiano. Gemini 3.8 Flash è il modello più recente.",
        gemini35FlashLite:
          "Il Gemini più leggero di Google. Accetta testo, immagini, video e audio, usa strumenti, contesto da 1M. Va bene per lavori semplici in grandi volumi come riassunti, tagging e risposte rapide. Filtri mainstream, e non è un modello di ragionamento. Più caro di quanto ti aspetti da un modello lite: GPT-6 Luna e Claude Haiku 5.5 costano meno.",
        gemini37Flash:
          "Gemini 3.7 Flash ha portato più ragionamento e capacità di analisi nella linea Flash, con contesto da 1M e input di testo, immagini, video e audio. Un buon modello per tutti i giorni. Nel frattempo Gemini 3.8 Flash lo ha sostituito.",
        kimiK3:
          "Kimi K3 di Moonshot AI, un modello di livello frontiera. Forte nel codice, nell’analisi, nella scrittura creativa e nelle lunghe sessioni da agente, legge immagini e video, usa strumenti, contesto da 1M. Regole sui contenuti più permissive dei laboratori americani. Kimi K3.1 Pro è la versione più recente e più forte, a quasi il doppio del prezzo.",
        glm52:
          "GLM-5.2 di Z.AI: ragionamento solido con inferenza veloce e contesto da 1M. Adatto al codice e all’analisi su input lunghi, solo testo, livello di contenuti aperto. GLM-5.3 è più recente e costa circa un terzo.",
        minimaxM3:
          "L’ex ammiraglia di MiniMax. Brava in codice, ragionamento e analisi, legge immagini e video, usa strumenti, contesto da 1M, regole sui contenuti più permissive dei grandi laboratori mainstream. MiniMax M3.1 Flash la sostituisce: nettamente più forte con agenti e codice, a metà prezzo o meno.",
        qwen37Flash:
          "Il Flash ultraeconomico di Alibaba, tra le opzioni meno care del catalogo: contesto da 1M, input di testo, immagini e video, usa strumenti. Ottimo per lavori in blocco e chat veloci, debole nel ragionamento complesso. Qwen 3.8 Flash è più recente e più intelligente ma costa diverse volte tanto.",
        qwen38Max:
          "Il Qwen di punta di Alibaba. Ragionamento, codice e analisi di livello frontiera, legge immagini e video, usa strumenti, contesto da 1M. Regole sui contenuti più permissive dei laboratori americani. Caro per un modello aperto: DeepSeek V4 Pro arriva allo stesso livello per ben meno della metà, se ti basta l’input solo testo.",
        mimoV25:
          "L’efficiente MiMo V2.5 di Xiaomi: veloce e bravo nel codice, con contesto da 1M e input di testo, immagini, video e audio. Livello di contenuti aperto. MiMo V2.6 Flash è più recente e costa meno di un terzo.",
        mimoV25Pro:
          "MiMo V2.5 Pro di Xiaomi, un modello per ragionamento profondo e codice con contesto da 1M a basso prezzo. Solo testo, livello di contenuti aperto. Costa ancora meno del successore MiMo V2.6 Pro, che è la scelta più recente.",
        metaMuseSpark12:
          "Muse Spark 1.2 di Meta, un modello di ragionamento multimodale che legge testo, immagini e video su 1M di contesto. Bravo nell’analisi che incrocia formati diversi, livello di contenuti aperto. Non indicato per il codice. Meta Muse Spark 1.3 costa uguale ed è più recente.",
        mistralMedium35:
          "Medium 3.5, il modello di fascia media del laboratorio francese Mistral AI: codice, analisi e input di immagini con contesto da 262K. Filtri mainstream. Mistral Large 4 è più recente e costa meno della metà.",
        claudeOpus55:
          "Il Claude di punta di Anthropic per il lavoro pesante di ogni giorno. La scelta per il codice più difficile, i lunghi compiti da agente e l’analisi accurata, e in più scrive molto bene. Legge immagini, usa strumenti, contesto da 1M. Prezzo premium e filtri mainstream: rifiuta le richieste più audaci ed è un pessimo compagno di gioco di ruolo. Claude Sonnet 5.5 copre quasi tutto il lavoro quotidiano a metà prezzo.",
        claudeSonnet55:
          "Il Claude da lavoro di Anthropic. Codice, lavoro da agente, analisi e scrittura solidi a metà prezzo rispetto a Opus 5.5. Legge immagini, usa strumenti, contesto da 1M. Filtri mainstream, quindi non fa per il gioco di ruolo o i temi controversi. Costa quanto GPT-6.1 Sol e Gemini 4 Argon, i suoi rivali diretti.",
        claudeHaiku55:
          "Il Claude più veloce ed economico di Anthropic. Chat rapide, codice leggero, visione e strumenti, contesto da 1M, pochi centesimi a messaggio. Filtri mainstream, debole nel gioco di ruolo e sui temi audaci. Stesso prezzo di GPT-6 Luna. Passa a Claude Sonnet 5.5 quando il compito richiede vera profondità.",
        claudeFable51:
          "Fable 5.1 di Anthropic, un modello di ragionamento di frontiera per sintesi profonde, pianificazione a lungo termine e scrittura curata su 1M di contesto. Prezzo premium, filtri mainstream, prudente sui temi controversi e debole nel gioco di ruolo. Claude Fable 5.2 lo sostituisce e costa meno; per il codice è più adatto Claude Opus 5.5.",
        claudeFable52:
          "Il modello di ragionamento di frontiera di Anthropic, e il Claude più caro. Pensato per sintesi profonde, ricerca e pianificazione a lungo termine, con un’ottima scrittura. Legge immagini, usa strumenti, contesto da 1M. Costa circa il doppio di Opus 5.5, con filtri mainstream. Per il codice, Claude Opus 5.5 conviene di più.",
        gpt6Astra:
          "Il precedente modello di punta Astra accetta testo e immagini e usa strumenti. Il suo successore è GPT-6.2 Astra.",
        gpt61Sol:
          "La precedente versione di Sol accetta testo e immagini e usa strumenti. Il suo successore è GPT-6.2 Sol.",
        gpt61Terra:
          "La fascia media di OpenAI, bilanciata. Buona nel codice, nell’analisi e nella chat di tutti i giorni, legge immagini, usa strumenti, contesto da 1M. Costa la metà di GPT-6.1 Sol. Filtri mainstream, debole nel gioco di ruolo. Se preferisci regole sui contenuti più permissive, DeepSeek V4 Pro arriva a un livello superiore spendendo meno.",
        gpt6Luna:
          "Il GPT-6 leggero di OpenAI. Risposte rapide per pochi centesimi, legge immagini, usa strumenti, contesto da 1M. Adatto a domande veloci e compiti semplici, non al ragionamento profondo o al gioco di ruolo. Stesso prezzo di Claude Haiku 5.5. DeepSeek V4.1 Flash costa ancora meno, con regole sui contenuti più permissive.",
        gemini4Argon:
          "Il Gemini di punta di Google. Accetta testo, immagini, video e audio, poi ragiona, programma e analizza ai massimi livelli. Usa strumenti, contesto da 1M. Un’ottima scelta quando l’input è una registrazione, un video o una pila di screenshot. Filtri mainstream. Costa quanto Claude Sonnet 5.5 e GPT-6.1 Sol. Gemini 4 Carbon va più a fondo sui compiti più difficili; Gemini 4 Hydrogen è più veloce e costa un quarto in meno.",
        gemini38Flash:
          "L’attuale Flash di Google. È veloce e adatto a codice e analisi. Riceve testo, immagini, video e audio, usa strumenti e ha 1M di contesto. Applica filtri convenzionali. Costa meno della metà di Gemini 4 Argon, ma più dei modelli aperti veloci come Qwen 3.8 Flash. Gemini 4 Hydrogen è molto più intelligente e veloce e costa quasi il doppio.",
        grok47:
          "Il Grok più recente di xAI. Ragionamento preciso e buon codice. Legge immagini, usa strumenti e ha 500K di contesto, circa la metà degli altri modelli di punta. Segue regole sui contenuti più permissive dei grandi laboratori e risponde a più domande. Costa quanto Qwen 3.8 Max. xAI ha ritirato la variante Fast economica. Per chat rapide con regole sui contenuti permissive, prova MiniMax M3.1 Flash o Meta Muse Ember.",
        kimiK31Pro:
          "Il Kimi più forte di Moonshot AI. Ragionamento, codice, scrittura creativa e lunghe sessioni da agente ai massimi livelli, legge immagini e video, usa strumenti, contesto da 1M. Regole sui contenuti più permissive dei laboratori americani. Costa quanto Claude Sonnet 5.5. Kimi K3 ci va vicino a poco più della metà del prezzo.",
        gpt62Sol: "Sol legge testi e immagini, scrive codice e usa strumenti.",
        gpt63Astra:
          "Il modello di punta di OpenAI per programmare su progetti grandi, fare analisi ingegneristiche e ragionare su schermate e diagrammi.",
        qwen4DealignAI:
          "DealignAI ha attenuato i meccanismi di rifiuto di questo Qwen4. Può conversare, scrivere e programmare, con strumenti e ragionamento facoltativo.",
        qwen4Creekside:
          "Creekside ospita una versione Heretic distinta per conversazioni lunghe, bozze e attività testuali che richiedono strumenti.",
        deepSeekV41FlashCoralBricks:
          "La versione ablata di DeepSeek Flash di CoralBricks analizza immagini, usa più strumenti in parallelo e restituisce JSON strutturato.",
        abliteratedLargeFlashV2:
          "La versione senza censura di DeepSeek Flash di Abliteration AI accetta immagini e può usare strumenti per programmare e analizzare dati.",
        ling32FlashUncensored:
          "La versione ablata di Ling Flash di Lyber analizza immagini, usa strumenti e restituisce risultati strutturati. Il ragionamento si può disattivare.",
        kimiK31ProUncensoredTee:
          "Kimi K3.1 Pro Uncensored TEE. Modello senza censura che ragiona, analizza immagini e richiama strumenti. NanoGPT esegue questa variante in un ambiente di esecuzione fidato (TEE).",
        deepseekV41Flash1214UncensoredTee:
          "DeepSeek V4.1 Flash Uncensored TEE, build del 14 dicembre. Modello senza censura che ragiona, analizza immagini e richiama strumenti. NanoGPT esegue questa variante in un ambiente di esecuzione fidato (TEE).",
        subqSavant15:
          "Modello di ragionamento con un ampio contesto, adatto ad analizzare raccolte di documenti, seguire le dipendenze nel codice e usare strumenti in più passaggi.",
        synth26FlashR:
          "Modello senza censure di Lucidity per giochi di ruolo e storie. Usa strumenti e non perde il filo nelle chat lunghe.",
        qwen4Fp8Abliterated:
          "Il piccolo Qwen4 di Alibaba, senza rifiuti. Legge le immagini, usa strumenti e segue conversazioni molto lunghe. Il ragionamento è facoltativo.",
        qwen4UncensoredTee:
          "Il Qwen4 adattato da Phala gira in un’enclave con attestazione. Può analizzare immagini e video e richiamare strumenti.",
        glm53FlashRoleplay:
          "RouterHub ha adattato questa variante di GLM Flash per i dialoghi dei personaggi e la narrativa. Il ragionamento è sempre attivo e il modello può usare strumenti.",
        gemma4RouterHub:
          "Il Gemma testuale di RouterHub è pensato per la scrittura creativa e per le storie che si sviluppano in più scene.",
        qwen4Roleplay:
          "Il Qwen di RouterHub è pensato per sessioni lunghe di gioco di ruolo e dialoghi tra personaggi. Supporta gli strumenti e il ragionamento facoltativo.",
        deepseekV41Flash1214:
          "La versione di DeepSeek del 14 dicembre ragiona su testi e immagini e può usare strumenti.",
        deepseekV41Flash1214Uncensored:
          "La versione senza censura di DeepSeek del 14 dicembre per scrivere narrativa, fare analisi e lavorare con le immagini.",
        inkling2MiniOrca:
          "Inkling 2 Mini di Orca, senza censura, interpreta le immagini, usa strumenti e ragiona in fretta.",
        deepseek1214Obliteratus:
          "DeepSeek V4.1 Flash del 14 dicembre nella versione senza censura di Obliteratus. Per sicurezza informatica, codice con strumenti e immagini.",
        deepseekRsi:
          "Il DeepSeek V4.1 Flash di casa OpenUncensored, addestrato ulteriormente e senza censura. Per codice, racconti, analisi e immagini.",
        kimiK31ProObliteratus:
          "Kimi K3.1 Pro nella versione senza censura di Obliteratus programma con gli strumenti e ragiona su testi e immagini.",
        gemini4Helium:
          "Modello rapido Gemini 4 di Google per codice, analisi e ragionamento su testo, immagini, video e audio in 1M di contesto. Usa i filtri standard di Google.",
        mistral5Flash:
          "Modello multimodale rapido di Mistral con contesto da 1M, visione, ragionamento e uso di strumenti a basso costo.",
        mistral5Nano:
          "Modello compatto ed economico di Mistral con contesto da 1M, input di immagini, ragionamento e strumenti per alti volumi.",
        museGlimmer15:
          "Modello multimodale Muse Glimmer 1.5 di Meta che gestisce testo, immagini e video in 1M di contesto con ragionamento e strumenti.",
        intellect4:
          "Modello MoE aperto da 284B di Prime Intellect per ragionamento, programmazione e analisi su contesti lunghi con strumenti.",
        nexIc:
          "Modello agentico multimodale di Nex AGI per codice, analisi e uso di strumenti con testo e immagini.",
        hydra1Flash:
          "Modello rapido di Perplexity con contesto da 1M per analisi, ragionamento e chiamate a strumenti.",
        museGlimmer1530bUncensored:
          "Muse Glimmer 1.5 30B di Meta senza rifiuti tramite abliterazione ortogonale. Chat senza censura veloce, scrittura creativa e strumenti.",
        inkling2SmallUncensored:
          "Inkling 2 Small di Thinking Machines Lab senza rifiuti. Coding, analisi, visione e strumenti senza censura.",
        inkling2MiniUncensored:
          "Inkling 2 Mini compatto di Thinking Machines Lab senza rifiuti. Chat veloce senza censura, visione e strumenti.",
        nemochonkNano95bUncensored:
          "NemoChonk Nano 95B di Mistral senza rifiuti tramite abliterazione ortogonale. Chat senza censura veloce, narrativa e strumenti.",
        hy4Uncensored:
          "Hy4 di Tencent senza rifiuti. Ragionamento in 1M di contesto, codice, visione e strumenti senza censura.",
        museImage2:
          "Modello veloce di Meta per creare e modificare immagini in vari rapporti d'aspetto con immagini di riferimento a basso costo.",
        apexFlash1Abliterated:
          "Apex Flash 1 senza rifiuti. Legge le immagini, usa gli strumenti e può ragionare prima di rispondere.",
        glm53Abliterated:
          "GLM 5.3 senza rifiuti. Solo testo; ragiona sempre e usa gli strumenti per programmare e analizzare.",
        glm53UncensoredTee:
          "Il GLM 5.3 senza censura di Phala gira in un enclave attestato. Solo testo; ragiona sempre e usa gli strumenti.",
        qwen38_27bHeabsy:
          "Il Qwen 3.8 27B abliterato di Heabsy per lavorare sul testo, con strumenti, output JSON e ragionamento facoltativo.",
        qwen38_27bUncensoredTee:
          "Una versione senza censura di Qwen 3.8 27B in un enclave attestato. Legge le immagini, usa gli strumenti e sa ragionare.",
        qwen4AbliteratedRouterHub:
          "Il Qwen4 abliterato di RouterHub per testi lunghi, con strumenti e un ragionamento che puoi disattivare.",
        gemma4ChimeraXHeretic:
          "Una versione di Gemma 4 per scrittura creativa, dialoghi espressivi e gioco di ruolo. Legge le immagini e usa gli strumenti.",
        gemma4_31bGembrainHeretic:
          "Una versione di Gemma 4 31B creata dalla community per narrativa e gioco di ruolo. Ragiona, legge immagini e usa strumenti.",
        gemma4_31bSdftHereticRp:
          "Una versione di Gemma 4 31B pensata per gioco di ruolo e dialoghi tra personaggi. Legge immagini, ragiona e usa strumenti.",
        gemma4UncensoredTee:
          "Gemma 4 senza censura in un enclave attestato. Solo testo, con strumenti per programmare e risposte rapide.",
        abliteratedModel:
          "Il modello multimodale di Abliteration AI senza rifiuti. Legge le immagini e ragiona, ma non usa strumenti.",
        deepseekV4ProQwen35_9bHeretic:
          "Un piccolo Qwen3.5 9B addestrato da DeepSeek V4 Pro su matematica e scienze, senza rifiuti. Risponde subito.",
        inkling2Small:
          "Il modello a pesi aperti di Thinking Machines Lab programma con gli strumenti e ragiona a partire da immagini e testo.",
        qwenFlash:
          "Un Qwen economico per documenti lunghi, risposte rapide e uso degli strumenti. Puoi attivare il ragionamento quando serve.",
        happywanPrime:
          "La modalità veloce di HappyWan crea clip da una descrizione o da un fotogramma iniziale, con audio sincronizzato.",
        flux31VideoFast:
          "La versione più veloce e meno costosa di FLUX 3.1 anima una foto oppure genera una clip da un testo, con audio sincronizzato.",
        gpt62Astra:
          "Astra usa testi, immagini e strumenti per affrontare problemi complessi di ingegneria e analisi.",
        superGemma426b:
          "La versione di Gemma 4 affinata da Jiunsong legge testo e una singola immagine e può usare strumenti.",
        deepseekV41FlashCsf:
          "La variante abliterata di DeepSeek V4.1 Flash di jcartu ragiona su testi e usa strumenti.",
        maiImage27:
          "Il modello di Microsoft genera qui immagini in 1K a partire dal testo.",
        maiImage27Flash:
          "La variante più veloce di MAI Image 2.7 crea immagini in 1K a partire dal testo.",
        qwen4Max:
          "La nuova ammiraglia di Alibaba e il primo Qwen 4. Ragionamento, codice e analisi di livello frontiera, legge immagini e video, usa strumenti, contesto da 1M. Regole sui contenuti più permissive dei laboratori americani. Ragiona prima di ogni risposta, quindi serve un attimo per rispondere. Costa un quarto in meno di Qwen 3.8 Max, che sostituisce.",
        kimiK31ProUncensored:
          "Il Kimi più potente di Moonshot AI, con i rifiuti rimossi tramite abliterazione. Di punta tra i modelli senza censura per ragionamento, codice e testi lunghi. Usa strumenti e ha 1M di contesto. Conserva la prospettiva politica del Kimi originale. Per posizioni politiche controcorrente scegli UncensoredLM. Solo testo. Costa diverse volte GLM 5.3 Uncensored, l’alternativa potente a prezzo più basso.",
        hy4: "Hy4, il modello di punta di Tencent. Ragiona di default, programma, legge immagini, usa strumenti, contesto da 1M. Filtri mainstream a un prezzo basso per la sua fascia. È un nome nuovo: provalo con i tuoi prompt. Hy4 Flash è il fratello economico e veloce.",
        hy4Flash:
          "L'Hy4 piccolo di Tencent. Legge testo e immagini, programma, usa strumenti, contesto da 1M. Uno dei modelli più economici del catalogo, pensato per i grandi volumi. Velocità al posto della profondità: i problemi difficili li prende Hy4.",
        step5:
          "Step 5, il modello di punta di StepFun: un mixture-of-experts da 600B con 27B attivi, pensato per lunghe sessioni da agente. Ragiona, programma, legge immagini e video, usa strumenti, contesto da 1M. Filtri tradizionali. È un nome nuovo, quindi provalo con i tuoi prompt.",
        hemmingway15:
          "Il modello di scrittura di Hemmingway AI, addestrato a scrivere come una persona e non come un chatbot. Email, articoli, dialoghi e narrativa. Ragiona prima di rispondere e usa strumenti. Solo testo, contesto da 262K. Filtri tradizionali: per narrativa senza rifiuti, scegli un modello senza censura.",
        qwen3827bUncensored:
          "Qwen 3.8 27B con i rifiuti rimossi tramite addestramento. Taglia media e veloce: chat, scrittura creativa e codice, legge immagini, usa strumenti, contesto da 1M. Niente rifiuti, visione del mondo intatta. Per posizioni politiche controcorrente, scegli UncensoredLM.",
        glm54:
          "GLM-5.4 di Z.AI, il primo modello di punta della casa che vede: legge immagini e video insieme al testo. Pensato per lunghe sessioni di codice e da agente, ragiona, usa strumenti, contesto da 1M. Regole sui contenuti più permissive dei laboratori americani. In uscita costa circa tre volte GLM-5.3: per lavoro solo testuale a prezzo minimo, GLM-5.3 resta la scelta migliore.",
        minimaxM4:
          "M4, il modello di punta a pesi aperti di MiniMax: un mixture-of-experts da 2,74T con 66B attivi. Ragiona prima di ogni risposta, affronta codice difficile e lunghi compiti da agente, legge immagini e video, usa strumenti, contesto da 1M. Regole sui contenuti più permissive dei laboratori americani. Per chat veloci ed economiche, MiniMax M3.1 Flash costa un quinto o meno.",
        amazonErgo1:
          "Ergo 1.0, il modello a pesi aperti di Amazon: un mixture-of-experts da 1,1T con 55B attivi, pensato per il codice e le lunghe sessioni da agente. Ragiona sempre, usa strumenti, contesto da 1M. Solo testo. Filtri tradizionali. È un nome nuovo, quindi provalo con i tuoi prompt.",
        qwen435b:
          "Il Qwen 4 piccolo di Alibaba: 35B in totale, 3B attivi, con la stessa architettura di Qwen 4 Max. Legge testo, immagini e video, programma, usa strumenti, contesto da 1M. Uno dei modelli più economici del catalogo, con regole sui contenuti più permissive. Punta sulla velocità più che sulla profondità: i problemi difficili li prende Qwen 4 Max.",
        qwen435bUncensored:
          "Il piccolo Qwen 4 senza rifiuti (abliterato): il modello da 35B di Alibaba, ritoccato quanto basta perché non si tiri indietro. Veloce ed economico per chat, scrittura creativa e codice, usa strumenti. Solo testo, contesto da 262K. Conserva la prospettiva politica del modello originale. Per posizioni politiche controcorrente scegli UncensoredLM.",
        metaMuseEmber11:
          "Muse Ember 1.1 di Meta: la versione nuova e più economica del suo Muse più piccolo. Pensato per le attività ripetitive degli agenti: usare strumenti, instradare richieste, estrarre dati e rispondere in fretta. Riceve testo e immagini, ragiona sempre prima di rispondere, usa strumenti, 1M di contesto e regole sui contenuti più permissive di quelle dei grandi laboratori. Costa meno di Muse Ember, che sostituisce. Fatica con codice complesso e ragionamento profondo: Meta Muse Spark 1.3 va più a fondo.",
        amazonErgo1Uncensored:
          "Ergo 1.0 di Amazon senza rifiuti (abliterato): è stata tolta solo la tendenza a rifiutare, gli esperti restano quelli di Amazon. Codice, analisi e lunghe sessioni da agente senza prediche. Ragiona sempre, usa strumenti, contesto da 1M. Solo testo. Conserva la prospettiva politica del modello originale. Per posizioni politiche controcorrente scegli UncensoredLM.",
        nanoBanana3:
          "Nano Banana 3 di Google, il Nano Banana più recente. Crea immagini da testo o modifica un'immagine di riferimento, con più dettagli e testo più pulito rispetto alla 2.1. Costa circa una volta e mezza Nano Banana 2.1, che resta la scelta economica per le modifiche veloci. Filtri tradizionali di Google.",
        happywan:
          "HappyWan di Alibaba, il successore tuttofare di Wan 3.0. Clip da 2 a 45 secondi con audio nativo, da 480p a 1080p, da testo o da un primo fotogramma. Al secondo costa meno di Wan 3.0. Riprese lunghe con un budget ridotto. Fascia aperta, niente contenuti espliciti.",
        flux31Video:
          "FLUX 3.1 Video di Black Forest Labs. Testo o un primo fotogramma in ingresso, clip da 5 a 20 secondi con audio, da 720p fino a 4K. Al secondo costa meno di Flux 3 Video, che sostituisce. Fascia aperta, niente contenuti espliciti. Per riprese lunghe con poca spesa c'è HappyWan.",
        deepseekV41Flash:
          "Il modello veloce di DeepSeek ora legge le immagini. Offre buoni risultati in codice e analisi ed è il più economico del catalogo. Usa strumenti, ha 1M di contesto e regole sui contenuti più permissive. Per problemi che richiedono più ragionamento, scegli DeepSeek V4 Pro. Per risposte senza rifiuti, scegli DeepSeek V4.1 Flash Uncensored.",
        qwen38Flash:
          "Il Qwen veloce di Alibaba. Testo, immagini e video in ingresso, risposte rapide in uscita, codice discreto, usa strumenti, contesto da 1M. Prezzo economico, regole sui contenuti più permissive. Un modello per tutti i giorni, non un pensatore profondo. I problemi difficili li prende Qwen 4 Max.",
        glm53:
          "Il modello base GLM-5.3 di Z.AI. Ragionamento e codice solidi per pochi centesimi, usa strumenti, contesto da 1M. Solo testo, regole sui contenuti più permissive. Tra i modelli intelligenti più economici del catalogo. Vuoi zero rifiuti? GLM 5.3 Uncensored è la variante senza censura.",
        glm53Flash:
          "Il GLM veloce di Z.AI. Legge testo, immagini e video, programma, usa strumenti, contesto da 1M. Pensato per grandi volumi a prezzo economico, con regole sui contenuti più permissive. Ragiona meno di GLM-5.3, che costa uguale: scegli Flash per l’input multimediale e la velocità.",
        mimoV26Pro:
          "Il MiMo di punta di Xiaomi. Ragionamento, codice e analisi ai massimi livelli, con input di testo, immagini, video e audio. Usa strumenti, contesto da 1M, regole sui contenuti più permissive. Il modello più economico della fascia di intelligenza più alta qui, una frazione di Gemini 4 Argon con input simili. È un nome nuovo, quindi provalo con i tuoi prompt.",
        mimoV26Flash:
          "Il MiMo veloce di Xiaomi. Accetta testo, immagini, video e audio, programma bene per quello che costa, usa strumenti, contesto da 1M. Costa pochissimo, regole sui contenuti più permissive. Punta sulla velocità più che sulla profondità. MiMo V2.6 Pro è il passo successivo, e MiMo V2.6 Flash Abliterated elimina i rifiuti.",
        metaMuseSpark13:
          "Il Muse di fascia media di Meta. Ragiona e analizza testo, immagini e video, usa strumenti, contesto da 1M, regole sui contenuti più permissive. Non è fatto per il codice. A questo prezzo Kimi K3 arriva a una fascia superiore, e Meta Muse Wonder è l’ammiraglia di Meta.",
        metaMuseWonder:
          "Il Muse di punta di Meta. Ragionamento, codice, analisi e lavoro creativo ai massimi livelli, con input di testo, immagini, video e audio. Usa strumenti, contesto da 1M, regole sui contenuti più permissive dei grandi laboratori mainstream. Premium, costa quanto Claude Opus 5.5. Kimi K3.1 Pro e Gemini 4 Argon stanno nella stessa fascia a metà prezzo.",
        mistralLarge4:
          "L’ammiraglia di Mistral AI, da un laboratorio europeo. Brava nel codice e nell’analisi, legge immagini, usa strumenti, contesto da 1M, a un prezzo moderato. Filtri mainstream. Non è al vertice: DeepSeek V4 Pro costa poco di più e ragiona più a fondo.",
        gemini4Hydrogen:
          "Il Gemini 4 veloce di Google. Pensato per cicli da agente, codice e analisi rapide, nei benchmark arriva ai vertici pur girando circa 2,5 volte più veloce di Gemini 3.8 Flash. Accetta testo, immagini, video e audio, usa strumenti, contesto da 1M. Filtri mainstream. Le lunghe catene di ragionamento lasciale a Gemini 4 Carbon o Argon. Costa un quarto in meno di Argon e quasi il doppio di Gemini 3.8 Flash.",
        agyOrchestrator:
          "Modalità di coordinamento di Antigravity basata su Gemini 4 Carbon. Funziona tramite la CLI Antigravity locale.",
        gemini4NeonNative:
          "Gemini 4 Neon usa la CLI Antigravity locale. Legge e modifica i file nella cartella di lavoro della conversazione e gestisce fino a 512.000 token di contesto.",
        gemini4Neon:
          "Il modello Gemini 4 di Google per la programmazione complessa, l’analisi e le attività in più passaggi con strumenti. Può ragionare su testo, immagini, video e audio in una finestra di contesto da un milione di token. Applica i filtri di contenuto standard di Google.",
        gemini4Carbon:
          "Il Gemini più forte di Google e oggi uno dei migliori modelli in assoluto. Fatto per il codice più difficile, le lunghe sessioni da agente e il ragionamento complesso, con input di testo, immagini, video e audio. Usa strumenti, contesto da 1M. Filtri mainstream. Consuma più token di Argon per ogni compito, quindi in pratica costa di più. Il prezzo di lancio è pari ad Argon, Claude Sonnet 5.5 e GPT-6.1 Sol fino al 30 novembre, poi raddoppia al livello di Claude Opus 5.5.",
        minimaxM31Flash:
          "Il modello veloce di MiniMax, molto più capace di M3 per agenti, codice e sicurezza. Legge immagini e video, usa strumenti e ha 1M di contesto. Regole sui contenuti più permissive di quelle dei grandi laboratori. Ragiona sempre prima di rispondere e tende a dilungarsi, quindi le risposte arrivano più lentamente rispetto ad altri modelli Flash. Costa la metà di M3 o meno, nella fascia di DeepSeek V4.1 Flash e Qwen 3.8 Flash.",
        metaMuseEmber:
          "Il Muse più piccolo di Meta, pensato per le attività ripetitive degli agenti: usare strumenti, instradare richieste, estrarre dati e rispondere in fretta. Riceve testo, immagini, video e audio. Ha 1M di contesto e regole sui contenuti più permissive di quelle dei grandi laboratori. Usa bene gli strumenti per le sue dimensioni, ma fatica con codice complesso e ragionamento profondo. Costa come GPT-6 Luna e Claude Haiku 5.5. Oltre 200K token nel prompt il prezzo triplica.",
        veniceDeepseekV41FlashUncensored:
          "DeepSeek V4.1 Flash con i rifiuti rimossi, su Venice. Buono per codice, analisi, narrativa e giochi di ruolo. Legge immagini, usa strumenti e ha 1M di contesto. Conserva l’addestramento e la visione di DeepSeek, che influenzano le risposte politiche e possono smorzare le scene più cupe. Per una prospettiva diversa c’è UncensoredLM. Costa circa quattro volte DeepSeek V4.1 Flash. GLM 5.3 Flash Uncensored è l’alternativa senza censura più economica.",
        drummerArtemis31b:
          "Il finetune di Gemma 4 31B firmato TheDrummer per gioco di ruolo e narrativa. Resta nel personaggio, scrive scene grimdark e per adulti esplicite senza rifiutarsi, e mantiene la prosa viva invece di ripulirla. Legge immagini, usa strumenti, contesto da 262K. Debole nel codice e nell’analisi complessa: un narratore, non un ragionatore. È un finetune della community su un solo host NanoGPT, quindi può sparire per brevi periodi. Costa circa un quinto di Venice Role Play Uncensored. Quando la storia richiede vera logica, DeepSeek V4.1 Flash Uncensored è la scelta più intelligente.",
        hermes4405b:
          "Hermes 4 di Nous Research, costruito su Llama 3.1 405B di Meta. Pesi aperti con un allineamento leggero: segue il tuo prompt di sistema, resta nel personaggio e rifiuta molto meno dei grandi laboratori. Non è abliterato, quindi alcune richieste può ancora rifiutarle. Il ragionamento ibrido procede passo per passo quando il compito lo richiede. Contesto 131K, solo testo, niente chiamate agli strumenti su questa route. Pensato per narrativa lunga, roleplay e conversazioni schiette; nel codice resta dietro ai modelli di punta. Per zero rifiuti scegli GLM 5.3 Uncensored o DeepSeek V4.1 Flash Uncensored.",
        grokImagineImage2:
          "Il modello di immagini Grok Imagine di seconda generazione di xAI. Accetta testo o un’immagine di riferimento, quindi modifica oltre a creare da zero. Prezzo nella media. Fascia aperta: regole sui contenuti più permissive del mainstream, niente contenuti espliciti. Il passo avanti rispetto a Grok Imagine T2I quando ti servono modifiche o un prompt seguito più fedelmente.",
        recraftV41:
          "Recraft V4.1. Pensato per il design: loghi, poster, packaging, pubblicità e tutto ciò che contiene testo. Tipografia pulita, composizione solida, accetta un'immagine di riferimento. Genera a circa 1K, con un prezzo per immagine nella media. Filtri tradizionali. Pro per il 2K da stampa, Flash per bozze economiche.",
        recraftV41Pro:
          "Il Recraft V4.1 premium. Stesso gusto per il design e tipografia nitida, a circa 2K con dettagli più fini. Per stampa, foto di prodotto e materiali di brand pronti all'uso. Costa circa sei volte V4.1, quindi fai prima le bozze con V4.1 o Flash. Filtri tradizionali.",
        recraftV41Flash:
          "La versione veloce di Recraft. Circa 1,5 secondi per immagine a un quinto del prezzo di V4.1, solo prompt di testo. Ottima per moodboard, miniature e per provare tante idee in serie. Meno dettaglio di Recraft V4.1. Filtri tradizionali.",
        qwenImage3:
          "La variante rapida ed economica di Alibaba Qwen Image 3. Genera immagini da testo e le modifica partendo da un’immagine di riferimento. Utile per ritocchi veloci, grafiche ricche di testo e più tentativi. Qwen Image 3 Pro offre più dettaglio a un costo leggermente superiore. Per modifiche senza censura usa Qwen Edit Uncensored.",
        qwenImage35:
          "Qwen Image 3.5 di Alibaba crea e modifica immagini con un solo modello. Dà il meglio con testi leggibili in molte lingue, manifesti e ritocchi precisi alle foto.",
        qwenImage3Pro:
          "La variante di Alibaba Qwen Image 3 che punta alla qualità. Parte da testo o da un’immagine di riferimento. Più dettaglio e finitura del modello base, a un costo leggermente superiore. Ottima per i ritocchi e il testo nelle immagini. Fascia aperta con limite sui contenuti espliciti. Per questi usa Qwen Edit Uncensored.",
        hailuo3:
          "Hailuo 3 di MiniMax. Audio nativo, output in 2K, clip fino a 15 secondi, controllo di primo e ultimo fotogramma. Sulla carta un netto passo avanti rispetto a Hailuo 2.3, a circa il doppio del prezzo. Fascia di prezzo alta; per un 1080p più economico senza audio usa Hailuo 2.3 T2V.",
        seedance25:
          "Seedance 2.5 di ByteDance. Il punto forte è la durata: clip fino a 30 secondi con audio nativo e controllo dei fotogrammi, a 480p o 720p. Il Seedance più caro per clip. Sceglilo per lunghe riprese continue; per clip brevi più nitide Seedance 2.0 arriva al 4K.",
        flux3Video:
          "Flux 3 Video: il modello video di punta di Black Forest Labs, con qualità eccezionale e grande fedeltà al prompt.",
        grokImagineVideo15:
          "Grok Imagine Video 1.5 di xAI. Clip fino a 15 secondi a 480p, 720p o 1080p, con un primo fotogramma facoltativo. Risoluzione più alta di Grok T2V, a circa il doppio del prezzo. Fascia aperta: regole sui contenuti più permissive di Veo o Sora, con limite sui contenuti espliciti.",
        lyria3ProPreview:
          "La fascia premium di Lyria 3 di Google, ancora in anteprima. Pensata per canzoni complete con un’ottima qualità di produzione. Mainstream: valgono i filtri di Google. Costa circa una volta e mezza Lyria 3. Essendo in anteprima, comportamento e disponibilità possono ancora cambiare.",
        lyria3ClipPreview:
          "Lyria 3 Clip di Google, in anteprima. Genera clip musicali rapide ed economiche per sigle, stacchi e post sui social. Si applicano i filtri convenzionali. Per brani più lunghi usa Lyria 3 o Lyria 3 Pro Preview.",
        geminiNanoBanana21:
          "Nano Banana 2.1 di Google. Crea e modifica immagini direttamente in chat, testo e immagini nella stessa risposta. Ogni immagine costa la metà rispetto al Nano Banana originale, che sostituisce. Forte nelle modifiche precise e nel testo leggibile dentro l'immagine. Filtri tradizionali, niente chiamate a strumenti. Sulle scene complesse Nano Banana Pro resta davanti, a circa quattro volte il prezzo.",
        seedream55:
          "Seedream 5.5 di ByteDance. Genera da testo o modifica partendo da un massimo di dieci immagini di riferimento. Forte su ritratti, personaggi coerenti e scene con più immagini. Costa la metà di Seedream 4.5, che sostituisce. Fascia aperta: regole sui contenuti più permissive dei modelli tradizionali, niente contenuti espliciti.",
        flux3Image:
          "FLUX.3 di Black Forest Labs. Dettagli più nitidi, testo più pulito e maggiore aderenza al prompt rispetto a FLUX.2, da testo o immagini di riferimento. Costa meno di FLUX.2 Max, che sostituisce. Fascia aperta, niente contenuti espliciti. Per l'uso quotidiano FLUX.2 Pro resta più economico; per i grandi volumi c'è FLUX.3 Klein.",
        flux3Klein:
          "Il FLUX.3 piccolo e veloce. Tra i modelli di immagine più economici del catalogo, eppure accetta immagini di riferimento per le modifiche. Fatto per bozze, miniature e lavori in serie. Meno dettaglio del FLUX.3 completo. Fascia aperta, niente contenuti espliciti.",
        flux31Image:
          "FLUX.3.1 di Black Forest Labs. Genera da testo o modifica partendo da un massimo di dieci immagini di riferimento, con dettagli più nitidi e testo più pulito. Costa circa un terzo di FLUX.3, che sostituisce. Livello aperto, niente contenuti espliciti. Per bozze in serie FLUX.3 Klein resta più economico.",
        gptImage26Flare:
          "GPT Image 2.6 di OpenAI nella variante veloce. Testo o immagine di riferimento in ingresso, risultati puliti in poco tempo, bravo con testo e impaginazione. Costa circa due terzi di Sunburst. Tradizionale: valgono i filtri rigidi di OpenAI. Per composizioni dense e modifiche ricche di dettagli, usa il fratello Sunburst.",
        gptImage26Sunburst:
          "GPT Image 2.6 di OpenAI, tarato sul dettaglio. Composizioni dense, poster pieni di testo e modifiche che mantengono i dettagli giro dopo giro. Tradizionale: valgono i filtri rigidi di OpenAI. Flare è più veloce ed economico quando il dettaglio fine conta meno.",
        geminiOmni12Flash:
          "Gemini Omni 1.2 Flash, il modello video di Google. Clip da 3 a 15 secondi con audio nativo, da 360p fino a 4K, con controllo del primo e dell'ultimo fotogramma. Costa meno di Veo 3.1 Fast a parità di risoluzione. Valgono i filtri di Google.",
        grokImagineVideo15Lite:
          "La versione veloce ed economica di Grok Imagine Video 1.5 di xAI. Clip da 1 a 15 secondi a 480p, 720p o 1080p, con primo fotogramma opzionale. A 720p costa meno della metà del video Grok Imagine originale, che sostituisce. Cede un po' di qualità in cambio di velocità; il Grok Imagine Video 1.5 completo rende meglio. Fascia aperta, niente contenuti espliciti.",
        wan30:
          "Wan 3.0 di Alibaba. Clip da 2 a 30 secondi con audio nativo, da 480p a 1080p, con controllo del primo e dell'ultimo fotogramma. Sostituisce Wan 2.7. A 480p costa la metà che a 720p. Riprese lunghe con un budget ridotto. Fascia aperta, niente contenuti espliciti.",
        seedance2Mini:
          "Il Seedance 2.0 economico. Video da testo o immagine, da 4 a 15 secondi, audio nativo, controllo del primo e dell'ultimo fotogramma, a 480p o 720p. Al secondo costa meno di Seedance 2.0 Fast. Buono per bozze e clip social; quando serve il 4K c'è Seedance 2.0. Fascia aperta, niente contenuti espliciti.",
        seedance26:
          "Seedance 2.6 di ByteDance crea clip da 4 a 30 secondi con l’audio, da un testo oppure dal primo e dall’ultimo fotogramma. Arriva al 4K, per le riprese che devono sembrare già finite.",
        seedance26Flash:
          "La versione veloce di Seedance 2.6: da 4 a 30 secondi con l’audio, da un testo oppure dal primo e dall’ultimo fotogramma, in 720p o 1080p. Per bozze e serie di clip.",
        museVideo2:
          "Muse Video 2 di Meta trasforma un testo in una clip a 720p da 4 a 30 secondi, con l’audio adatto. Per pubblicità, storyboard e social.",
        seedance25Flash:
          "Seedance 2.5 Flash di ByteDance, la versione veloce di Seedance 2.5. Video da testo o immagine, da 4 a 30 secondi, audio nativo, a 480p o 720p. Costa un po' meno del Seedance 2.5 completo in entrambe le risoluzioni. Riprese lunghe spendendo meno. Gira su Venice.ai, in forma anonima. Fascia aperta, niente contenuti espliciti.",
        seedance25Uncensored:
          "Seedance 2.5 di ByteDance senza censura, offerto da AI/ML API. Video da testo o da un'immagine iniziale, da 4 a 30 secondi, a 480p o 720p, senza audio. Mostra nudità e scene sensuali che il Seedance 2.5 normale rifiuta. Il sesso esplicito esce attenuato, e il controllo in uscita di ByteDance blocca ancora alcune clip; una clip bloccata non si paga. Fascia senza censura, solo per maggiorenni.",
        seedance25FlashUncensored:
          "Il veloce Seedance 2.5 Flash senza censura, offerto da AI/ML API. Video da testo, da 4 a 30 secondi a 480p, senza audio. La stessa nudità e le stesse scene sensuali di Seedance 2.5 Uncensored, con movimento e anatomia un po' meno curati, a circa un quarto in meno. Il sesso esplicito esce attenuato. Fascia senza censura, solo per maggiorenni.",
        wan30Uncensored:
          "Il Wan 3.0 di Alibaba come lo offre Venice.ai, senza censura. Video da testo o da un'immagine iniziale, da 2 a 30 secondi, da 480p a 1080p, con audio. L'immagine iniziale resta il primo fotogramma, così il personaggio è uguale in ogni clip, anche nelle scene esplicite. Fascia senza censura, solo per maggiorenni.",
        wan22EnhancedUncensored:
          "La versione aperta di Wan 2.2 di Venice.ai per animare immagini senza limiti. Richiede un'immagine iniziale, la tiene come primo fotogramma e la anima in una clip da 5 o 8 secondi a 480p o 720p, senza audio. Scene esplicite ammesse. Costa meno al secondo di Wan 3.0 Uncensored. Fascia senza censura, solo per maggiorenni.",
        seedream55Uncensored:
          "Solo per maggiorenni. Seedream 5.5 di ByteDance crea da un testo o da un'immagine di riferimento un'immagine da due megapixel con filigrana AI visibile. Può generare scene esplicite per adulti, ma AI/ML API filtra le richieste: circa il 9% viene rifiutato (~5% per le norme d'uso, ~4% per diritto d'autore, su 1.632 richieste). I tentativi rifiutati non costano nulla. Fascia aperta, filtrata da AI/ML API.",
        hailuo3Max:
          "Hailuo 3 Max di MiniMax, una versione di Hailuo 3 addestrata per essere più veloce. Clip da 5 a 15 secondi a 768p o 480p con controllo del primo e dell'ultimo fotogramma, senza audio. Costa molto meno di Hailuo 3. Ideale per iterare in fretta; Hailuo 3 aggiunge il 2K e l'audio nativo. Fascia aperta, niente contenuti espliciti.",
        runwayGen45:
          "Gen-4.5 di Runway. Movimento cinematografico e grande aderenza al prompt, con testo o primo fotogramma in ingresso, clip da 2 a 10 secondi a 720p, senza audio. Prezzo al secondo nella fascia medio-alta. Ottima scelta per inquadrature da film; se ti serve l'audio nella clip, usa Veo 3.1 Fast o Wan 3.0. Fascia aperta, niente contenuti espliciti.",
      },
    },
  },
  speechToText: {
    models: {
      descriptions: {
        openaiWhisper:
          "Il riconoscimento vocale Whisper di OpenAI, addestrato su 99 lingue. Trascrive interviste, note vocali e riunioni e se la cava bene con accenti e rumore di fondo. Costa poco. Non distingue chi parla, e sui silenzi lunghi può inventare testo. Per un’opzione OpenAI più recente, prova GPT-4o Mini Transcribe.",
        deepgramNova3:
          "Deepgram tramite Eden AI riconosce le varianti regionali del portoghese.",
        deepgramNova2:
          "Deepgram Nova-2: trascrizione veloce e precisa, che regge bene il rumore",
        whisperLargeV3:
          "Whisper Large V3 è un modello di riconoscimento vocale di OpenAI a pesi aperti. Supporta 99 lingue.",
        voxtralSmall:
          "Voxtral Small di Mistral trascrive il parlato registrato.",
        voxtralMini:
          "Voxtral Mini Transcribe: trascrizione di Mistral con riconoscimento dei parlanti e timestamp per segmento, fino a 10 minuti.",
        voxtralMini31:
          "Voxtral Mini 3.1 di Mistral trasforma le registrazioni in testo. La prima scelta per il parlato che non è in inglese.",
        qwen3Asr:
          "Trascrivi il parlato in 30 lingue e 22 dialetti cinesi con Qwen3 ASR.",
        parakeetV3:
          "Trascrivi 25 lingue europee con rilevamento automatico della lingua e punteggiatura.",
        cohereTranscribe2Nano:
          "Il modello vocale compatto di Cohere trascrive registrazioni in 14 lingue.",
        cohereTranscribe2:
          "Il modello vocale più grande di Cohere trascrive registrazioni in 14 lingue.",
        geminiTranscribe1:
          "Trascrivi registrazioni vocali in un massimo di 93 lingue con Google Gemini.",
        nemotron35Transcribe:
          "Trascrivi fino a un’ora di audio in 40 lingue con NVIDIA Nemotron.",
        nemotronAsr:
          "Nemotron ASR: il riconoscimento vocale multilingue aperto di NVIDIA, 40 varianti linguistiche, bassa latenza.",
        gpt4oMiniTranscribe:
          "GPT-4o Mini Transcribe: meno errori di parola rispetto a Whisper e riconoscimento della lingua migliore.",
      },
    },
  },
  textToSpeech: {
    models: {
      descriptions: {
        openaiAlloy:
          "La voce Alloy di OpenAI. Equilibrata e neutra, né chiaramente maschile né femminile, con un ritmo regolare. Adatta a narrazioni, video esplicativi e contenuti professionali in cui la voce deve restare in secondo piano. Costa una frazione delle voci ElevenLabs. Meno calda di Nova, meno profonda di Onyx.",
        openaiNova:
          "La voce Nova di OpenAI. Luminosa, calda e cordiale, dal timbro femminile. Perfetta per assistenti, app conversazionali e letture solari. Costa pochissimo. Meno adatta a testi gravi o formali; lì rende meglio Onyx.",
        openaiOnyx:
          "La voce Onyx di OpenAI. Maschile, profonda e calma, con autorevolezza. Adatta a documentari, narrazioni formali e annunci. Costa pochissimo. Per una chat informale può risultare pesante; Nova è la scelta più leggera e cordiale.",
        openaiEcho:
          "OpenAI Echo: voce chiara e ben scandita, dal ritmo naturale",
        openaiShimmer:
          "OpenAI Shimmer: voce espressiva e dinamica per contenuti che coinvolgono",
        openaiFable: "OpenAI Fable: voce espressiva, da narratore",
        elevenlabsRachel:
          "ElevenLabs Rachel: voce femminile naturale, ricca di sfumature emotive",
        elevenlabsJosh:
          "ElevenLabs Josh: voce maschile naturale dal tono colloquiale",
        elevenlabsBella:
          "ElevenLabs Bella: voce femminile calda, dall’eloquio morbido",
        elevenlabsAdam:
          "ElevenLabs Adam: voce maschile professionale per la creazione di contenuti",
        elevenlabsRachelTurbo:
          "ElevenLabs Rachel Turbo: stessa voce su v4 Turbo. Metà prezzo, risposte quasi istantanee.",
        elevenlabsJoshTurbo:
          "ElevenLabs Josh Turbo: stessa voce su v4 Turbo. Metà prezzo, risposte quasi istantanee.",
        elevenlabsBellaTurbo:
          "ElevenLabs Bella Turbo: stessa voce su v4 Turbo. Metà prezzo, risposte quasi istantanee.",
        elevenlabsAdamTurbo:
          "ElevenLabs Adam Turbo: stessa voce su v4 Turbo. Metà prezzo, risposte quasi istantanee.",
        kokoroBella:
          "Kokoro Bella: modello a pesi aperti da 82M, voce femminile americana calda. Senza censura.",
        qwen3Ryan:
          "Ryan legge ad alta voce in 10 lingue, tra cui il tedesco, con il modello vocale aperto Qwen3.",
        orpheusTara:
          "Tara legge in inglese con un ritmo espressivo ed effetti vocali.",
        kokoroSarah:
          "Kokoro Sarah: modello a pesi aperti da 82M, voce femminile americana nitida. Senza censura.",
        kokoroNicole:
          "Kokoro Nicole: modello a pesi aperti da 82M, voce femminile morbida e pacata. Senza censura.",
        kokoroAdam:
          "Kokoro Adam: modello a pesi aperti da 82M, voce maschile americana pacata. Senza censura.",
        kokoroMichael:
          "Kokoro Michael: modello a pesi aperti da 82M, voce maschile americana sicura. Senza censura.",
        kokoroEmma:
          "Kokoro Emma: modello a pesi aperti da 82M, voce femminile britannica. Senza censura.",
        kokoroGeorge:
          "Kokoro George: modello a pesi aperti da 82M, voce maschile britannica. Senza censura.",
        voxtralPaul:
          "Voxtral Mini legge testi inglesi con la voce neutra di Paul.",
        inworldAshley:
          "Inworld Ashley: voce femminile veloce ed economica, dal tono vivace.",
        pollyInes: "Voce naturale di Amazon Polly in portoghese europeo.",
        pollyCamila: "Voce naturale di Amazon Polly in portoghese brasiliano.",
        inworldMaite:
          "Una voce in portoghese brasiliano per narrazioni e testi di tutti i giorni.",
        inworldCraig:
          "Inworld Craig: voce maschile britannica veloce ed economica.",
        xaiEve:
          "xAI Eve: voce femminile espressiva, con controllo delle emozioni direttamente nel testo.",
        geminiZephyr:
          "Gemini Zephyr: voce femminile brillante, oltre 100 lingue, istruzioni sul tono di lettura.",
        geminiPuck:
          "Gemini Puck: voce maschile energica, oltre 100 lingue, istruzioni sul tono di lettura.",
        elevenlabsV4Voice:
          "Voce ElevenLabs v4. Qualità da studio con respiro naturale ed emozione in oltre 70 lingue.",
        elevenlabsV4TurboVoice:
          "Voce ElevenLabs v4 Turbo. Naturale come v4, risponde più in fretta e costa la metà.",
        elevenlabsV3Voice:
          "Voce ElevenLabs v3 per raccontare storie. Tag audio come [whispers], [sighs] o [laughs] guidano l'emozione in oltre 70 lingue.",
        minimaxSpeechVoice:
          "Voce di personaggio MiniMax Speech 2.8 HD. Interpretazione espressiva per narrazione, audiolibri e gioco di ruolo.",
        maiVoice:
          "Voce madrelingua Microsoft MAI-Voice 2.1. Qualità da studio, costante sui testi lunghi, legge nella propria lingua.",
        geminiVoice:
          "Voce Gemini. Legge oltre 100 lingue e segue indicazioni sull'interpretazione.",
        openaiMiniVoice:
          "Voce OpenAI GPT-4o mini TTS. Timbro naturale, multilingue, prezzo basso per carattere.",
        kokoroVoice:
          "Voce Kokoro. Modello aperto da 82M con il prezzo per carattere più basso. Senza censura.",
        xaiVoice:
          "Voce xAI. Parlato espressivo in oltre 20 lingue, emozioni regolabili direttamente nel testo.",
        orpheusVoice:
          "Voce Orpheus. Modello aperto da 3B con ritmo inglese naturale ed effetti come risate e sospiri.",
        qwen3Voice:
          "Voce Qwen3 TTS. Modello aperto che legge 10 lingue, italiano compreso.",
        deepgramAuraVoice:
          "Voce Deepgram Aura-2. Parlato chiaro e risposta rapida, pensata per il tempo reale. Legge nella propria lingua.",
        inworldMaxVoice:
          "Voce Inworld TTS 1.5 Max. Il modello di punta di Inworld: resa naturale ed espressiva, nella lingua della voce.",
        voxtralVoice:
          "Voce Mistral Voxtral con uno stato d'animo fisso, indicato nel nome. Quella neutra per i testi lunghi, le altre per scene e dialoghi.",
      },
    },
  },
};
