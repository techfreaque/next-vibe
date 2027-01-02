import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "API di {{appName}}: compatibile con OpenAI e Anthropic",
    description:
      "Un solo URL di base, {{modelCount}} modelli di chat. API compatibile con OpenAI e Anthropic, con streaming e strumenti. Immagini, voce, video e musica. Paghi in crediti.",
    category: "API",
    imageAlt: "Documentazione dell’API di {{appName}}, compatibile con OpenAI",
    keywords:
      "api, compatibile con openai, compatibile con anthropic, chat completions, responses api, messages api, codex cli, claude code, streaming, function calling, api generazione immagini, api sintesi vocale, api whisper, api generazione video, api generazione musica, {{appName}}",
  },
  toc: {
    title: "In questa pagina",
    mobileTitle: "Vai a",
    groups: {
      start: "Per iniziare",
      chat: "Chat",
      media: "Contenuti multimediali",
      reference: "Riferimento",
      search: "Ricerca e RAG",
      integrations: "Integrazioni",
    },
  },
  nav: {
    quickstart: "Avvio rapido",
    auth: "Autenticazione",
    access: "Accesso e prezzi",
    models: "Modelli",
    chat: "Chat completions",
    tools: "Uso degli strumenti",
    responses: "Responses API",
    messages: "Messages API",
    billing: "Crediti e fatturazione",
    errors: "Errori e limiti",
    codingTools: "Strumenti di coding",
    sdks: "Esempi con gli SDK",
    guides: "Guide",
    images: "Immagini",
    speech: "Sintesi vocale",
    transcriptions: "Trascrizione",
    videos: "Video",
    music: "Musica",
    embeddings: "Embedding",
    mediaFiles: "File multimediali",
  },
  hero: {
    badge: "Riferimento API",
    title: "Un solo URL di base.",
    titleHighlight: "Tutti i modelli.",
    subtitle:
      "Collega qualsiasi SDK di OpenAI o Anthropic a {{appName}}. Anche Codex CLI e Claude Code. Immagini, voce, video e musica con la stessa chiave. Nessun nuovo client da imparare.",
    ctaKey: "Ottieni una chiave API",
    ctaPricing: "Vedi i piani",
    quickstartLink: "Inizia in 3 passaggi",
    facts: {
      models: "{{modelCount}} modelli di chat",
      formats: "Formato OpenAI e Anthropic",
      streaming: "Streaming e strumenti",
      rate: "Nessun limite fisso di richieste",
    },
  },
  code: {
    copy: "Copia",
    wrap: "A capo",
    copied: "Copiato",
    request: "Richiesta",
    response: "Risposta",
    stream: "Stream",
    showResponse: "Risposta di esempio",
    showStream: "Stream di esempio",
    showObject: "Oggetto del job completato",
  },
  quickstart: {
    title: "Avvio rapido",
    intro:
      "L’API parla il formato di OpenAI e quello di Anthropic. Il codice che già funziona con uno dei due funziona qui con due modifiche: l’URL di base e la chiave.",
    baseUrlLabel: "URL di base per OpenAI",
    anthropicBaseUrlLabel: "URL di base per Anthropic",
    anthropicBaseUrlNote:
      "Per Claude Code e gli SDK di Anthropic. Senza `/v1` alla fine: aggiungono da soli `/v1/messages`.",
    baseUrlNote:
      "Nel percorso puoi usare qualsiasi lingua (en-US, de-DE, pl-PL). Cambia solo la lingua dei messaggi di errore.",
    envLabel: "Oppure impostalo una volta per tutti gli SDK di OpenAI",
    step1: {
      title: "Crea una chiave",
      description:
        "Attiva un piano a pagamento o ricevi crediti dal nostro team. Poi apri la sezione delle chiavi API nel tuo account, assegna un nome alla chiave e copiala. La vedrai una volta sola.",
      cta: "Apri le chiavi API",
    },
    step2: {
      title: "Imposta l’URL di base",
      description:
        "Sostituisci l’URL di base nel tuo client. I client Anthropic usano il secondo.",
    },
    step3: {
      title: "Invia una richiesta",
      description:
        "Incolla il comando in un terminale, inserisci la tua chiave ed eseguilo. La stessa chiamata, in Python e in JavaScript.",
    },
  },
  access: {
    title: "Accesso e prezzi",
    intro:
      "L’API usa gli stessi crediti dell’app di chat. Nessun piano API a parte, nessun costo per utente.",
    unlockTitle: "Che cosa dà accesso",
    plan: "Qualsiasi piano, da {{subPrice}} al mese. Ogni piano include crediti mensili.",
    grant: "I crediti assegnati dal nostro team, per esempio ai tester.",
    never:
      "I crediti gratuiti non danno mai accesso: né la quota mensile, né i bonus di registrazione e newsletter, né i guadagni dagli inviti.",
    withoutTitle: "Senza accesso all’API",
    locked:
      "Un account gratuito da solo non consente di creare chiavi API. Prima deve soddisfare i requisiti per accedere all’API. Se la chiave è valida ma l’account non ha accesso, `/v1` restituisce HTTP 402 `paid_plan_required`.",
    topup:
      "Puoi acquistare pacchetti di crediti solo con un abbonamento attivo. I pacchetti partono da {{packPrice}} e i crediti non scadono mai.",
    ctaUnlock: "Vedi i piani",
    ctaKeys: "Apri le chiavi API",
  },
  auth: {
    title: "Autenticazione",
    intro:
      "Invia la chiave come token Bearer in ogni richiesta. Le chiavi iniziano con `sk-unb-`. I client Anthropic la inviano come `x-api-key`, e funziona anche così.",
    header: "Authorization: Bearer sk-unb-YOUR_KEY",
    headerAnthropic: "x-api-key: sk-unb-YOUR_KEY",
    headerTab: "Formato OpenAI",
    headerAnthropicTab: "Formato Anthropic",
    points: {
      hash: "Conserviamo un hash, non la chiave. Se la perdi, ne crei una nuova.",
      scope:
        "Una chiave vale solo per l’API: `/v1/models`, chat (`/v1/chat/completions`, `/v1/responses`, `/v1/messages`), contenuti multimediali (`/v1/images`, `/v1/audio`, `/v1/videos`, `/v1/music`, `/v1/media`) e `/v1/embeddings`. Non dà accesso al tuo account, ai pagamenti o alle impostazioni.",
      limit:
        "Fino a {{maxKeys}} chiavi attive per account. Puoi revocarne una in qualsiasi momento: smette subito di funzionare.",
      missing:
        "Se la chiave manca o è stata revocata, la risposta è 401. Se è valida ma l’account non ha accesso all’API, la risposta è 402.",
    },
  },
  models: {
    title: "Modelli",
    intro:
      "`GET /v1/models` elenca i modelli che la tua chiave può usare in questo momento, con dimensione del contesto, supporto degli strumenti e prezzi in crediti per milione di token. Usa l’id nel campo `model` delle richieste.",
    note: "L’elenco dipende dal tuo account. Gli id sconosciuti o non disponibili restituiscono 404 `model_not_found`. C’è una sola eccezione: su `/v1/messages`, gli id Claude che Claude Code invia per impostazione predefinita passano al nostro Claude più recente della stessa famiglia.",
    browse: "Vedi tutti i modelli con prezzi e livelli di contenuto",
    rates: {
      tiers:
        "Se è presente pricing.tiers, usa i prezzi in crediti della fascia applicabile. min_prompt_tokens include il valore di soglia. utc_start e utc_end indicano orari UTC nel formato HHMM, con inizio incluso e fine esclusa.",
      title: "Prezzi dei token di chat",
      unit: "Il campo pricing riporta i prezzi al cliente in crediti per milione di token nella fascia base di contesto, con il margine incluso. Nessun campo di questo oggetto è espresso in dollari. Il valore null indica che non è pubblicata una tariffa distinta.",
      input: "Token di ingresso fuori cache.",
      output: "Token di testo generati.",
      read: "Token di ingresso letti dalla cache.",
      write: "Token scritti nella cache per la durata predefinita.",
      hour: "Token scritti nella cache per un’ora.",
    },
    media: {
      title: "I modelli multimediali nello stesso elenco",
      body: "I modelli per immagini, video, musica, voce e trascrizione sono nello stesso elenco. Ogni voce dice che cosa fa il modello e con quale percorso si usa.",
      filename: "voce multimediale",
      points: {
        modality:
          "`modality` è chat, image, video, music, speech o transcription. `endpoints` elenca i percorsi che accettano il modello.",
        pricing:
          "I prezzi multimediali sono per unità: `credits_per_image`, `credits_per_second` (video), `credits_per_clip` (musica), `credits_per_1k_characters` (voce), `credits_per_minute` (trascrizione).",
        anthropic:
          "I client Anthropic (header `anthropic-version`) ricevono solo i modelli di chat. Se non abbiamo configurato il fornitore di un modello, il modello non compare nell’elenco e risponde 404 `model_not_found`.",
      },
    },
  },
  chat: {
    title: "Chat completions",
    intro:
      "Il formato standard chat completions di OpenAI. Entrano messaggi, esce un messaggio dell’assistente. Accetta testo e immagini (`image_url` come URL https o data URL in base64).",
    nonStream: {
      title: "Senza streaming",
      body: "È l’impostazione predefinita. Ricevi un unico JSON quando il modello ha finito. `usage.credits_charged` è quanto ti è costata la chiamata. Se chiudi la connessione prima, il modello potrebbe non fermarsi: se il fornitore completa la risposta, la paghi per intero. Per poter interrompere una chiamata, usa `stream: true`.",
    },
    stream: {
      title: "Streaming",
      body: "Con `stream: true` ricevi server-sent events nel formato a chunk di OpenAI, chiusi da `data: [DONE]`. Aggiungi `stream_options.include_usage` per avere un ultimo chunk con il conteggio dei token e `credits_charged`. Se chiudi la connessione, la generazione si ferma. Paghi solo ciò che è stato generato.",
    },
    paramsTitle: "Campi della richiesta",
    paramsColumns: { field: "Campo", description: "Che cosa fa" },
    params: {
      model: "Obbligatorio. L’id di un modello da `GET /v1/models`.",
      messages:
        "Obbligatorio. Messaggi system, developer, user, assistant e tool. Il contenuto di user può essere una stringa oppure parti di testo e `image_url`.",
      stream: "true per ricevere server-sent events. Predefinito: false.",
      streamOptions:
        "`{ include_usage: true }` aggiunge un ultimo chunk con i consumi.",
      maxTokens:
        "Limite massimo di token generati. `max_completion_tokens` ha la precedenza. Senza valore vale il limite di output completo del modello; un valore più alto viene ridotto a quel limite.",
      temperature: "Da 0 a 2. I modelli che non lo supportano lo ignorano.",
      topP: "Da 0 a 1.",
      stop: "Una sequenza di arresto o un elenco di sequenze.",
      n: "È supportato solo 1. Altri valori restituiscono 400.",
      tools:
        "Funzioni che il modello può chiamare. Vedi «Uso degli strumenti».",
      toolChoice:
        "none, auto, required oppure il nome di una funzione precisa.",
    },
  },
  tools: {
    title: "Uso degli strumenti",
    intro:
      "Funziona come il function calling di OpenAI. Tu descrivi le funzioni, il modello decide quando chiamarne una, tu la esegui e rimandi il risultato. Noi non eseguiamo mai i tuoi strumenti.",
    flow: {
      title: "Il ciclo",
      step1: "Invia gli strumenti insieme ai messaggi.",
      step2:
        "Il modello risponde con `tool_calls` e `finish_reason: tool_calls`. Ogni chiamata ha un id, il nome della funzione e gli argomenti come stringa JSON.",
      step3:
        "Esegui la funzione. Aggiungi il messaggio dell’assistente, poi un messaggio tool per ogni chiamata con il suo `tool_call_id`.",
      step4: "Chiama di nuovo. Il modello usa i risultati e risponde.",
    },
    requestTitle: "1. Richiesta con strumenti",
    responseTitle: "2. Il modello chiede una chiamata",
    followUpTitle: "3. Restituisci il risultato",
    sdkTitle: "Lo stesso ciclo con l’SDK Python",
    streamingTitle: "Chiamate agli strumenti in streaming",
    streamingBody:
      "Con `stream: true`, le chiamate arrivano come chunk `delta.tool_calls`, identificati da un indice. Il primo chunk di un indice contiene l’id e `function.name`. I successivi completano `function.arguments`. Uniscili e leggi il JSON quando `finish_reason` è `tool_calls`. Tutti gli SDK di OpenAI lo fanno per te.",
    rules: {
      title: "Regole",
      support:
        "Il modello deve supportare gli strumenti: controlla `supports_tools` in `GET /v1/models`. Gli altri restituiscono 400 `tools_not_supported`.",
      choice:
        "In `tool_choice`, none, auto e required funzionano come in OpenAI. Se indichi una funzione che non è in `tools`, la risposta è 400.",
      names:
        "Nomi delle funzioni: lettere, cifre, trattino basso e trattino, fino a 64 caratteri.",
      billing:
        "Le definizioni e i risultati degli strumenti sono token di ingresso. Le chiamate sono token di uscita. Si pagano come tutti gli altri token.",
    },
  },
  billing: {
    title: "Crediti e fatturazione",
    intro:
      "L’API usa gli stessi crediti dell’app di chat e applica le stesse tariffe. Un solo saldo, una sola fattura.",
    points: {
      price:
        "Per sapere quanto può costare al massimo una chiamata, applica a ogni gruppo di token la sua tariffa per milione. Conta ogni token di ingresso una volta sola, come ingresso fuori cache, lettura o scrittura. Se il primo fornitore non funziona e ne risponde uno più caro, paghi comunque queste tariffe. Se il fornitore ci addebita meno, paghi meno.",
      usage:
        "Ogni risposta riporta `usage.credits_charged`. Trovi il saldo nell’app, alla voce Crediti. La cache dei prompt funziona anche tramite API: la risposta conta i token di ingresso letti dalla cache (`cached_tokens`, o `cache_read_input_tokens` nel formato Anthropic), addebitati alla tariffa di lettura della cache del modello, se ne ha una.",
      preflight:
        "Prima di eseguire una chiamata, verifichiamo se il tuo saldo copre il costo massimo stimato. Se non basta, restituiamo HTTP 402 con `insufficient_credits`. Non eseguiamo la chiamata e non addebitiamo nulla.",
      real: "Se il fornitore comunica il costo di una chiamata, paghi quel costo più il nostro ricarico, al massimo le tariffe per token indicate. Altrimenti valgono le tariffe indicate. L’addebito finale è in usage.credits_charged.",
      media:
        "Le chiamate multimediali si pagano per job: il costo reale del fornitore più il nostro ricarico quando il fornitore lo comunica, altrimenti il prezzo indicato per il modello. Immagini a immagine, voce a carattere, trascrizione a secondo di audio, video quando la clip è pronta, musica a clip.",
      keyCap:
        "Imposta un limite di spesa mensile per ogni chiave nella pagina delle chiavi API. Una volta esaurito, le chiamate a pagamento restituiscono HTTP 402 `key_spend_limit_reached`. Le nuove richieste di testo restituiscono lo stesso errore se il costo stimato supera l’importo residuo. Le richieste già avviate possono terminare e il costo finale può superare la stima. Il totale delle spese della chiave si azzera il primo giorno di ogni mese alle 00:00 UTC.",
      topup:
        "Hai finito i crediti? Ricarica con un pacchetto, rinnova l’abbonamento o passa a un piano superiore. Puoi fare subito un’altra chiamata.",
    },
  },
  limits: {
    title: "Limiti di richieste",
    body: "Nessun limite fisso di richieste per gli account a pagamento. L’utilizzo viene scalato per singola richiesta dal tuo saldo di crediti e si ferma con HTTP 402 quando il saldo finisce. Si applica una protezione anti-abuso generosa (soglia di picco molto alta e limite di stream simultanei) per evitare che loop fuori controllo sovraccarichino il servizio. Gli HTTP 429 dei fornitori di modelli vengono inoltrati con il loro header `Retry-After`. Se ricevi HTTP 429, attendi i secondi indicati in `Retry-After` e riprova.",
  },
  errors: {
    title: "Errori e limiti",
    intro:
      "Gli errori usano la struttura di OpenAI, quindi gli SDK sollevano le loro solite eccezioni. Nel codice controlla `error.code`, non il messaggio.",
    shapeTitle: "Corpo dell’errore",
    shapeOpenAi: "Formato OpenAI",
    shapeAnthropic: "Formato Anthropic",
    codesTitle: "Codici di errore",
    columns: { status: "HTTP", code: "code", meaning: "Significato" },
    rows: {
      missingKey:
        "Nessuna chiave inviata. Invia `Authorization: Bearer sk-unb-...` oppure `x-api-key`.",
      invalidKey: "La chiave è errata o revocata.",
      paid: "Un acquisto o i crediti assegnati dal nostro team attivano l’accesso all’API.",
      credits: "Saldo insufficiente per questa chiamata. Ricarica i crediti.",
      cap: "Hai esaurito i crediti a pagamento e raggiunto il limite giornaliero di crediti gratuiti. Ricarica i crediti.",
      keyCap:
        "Questa chiave ha esaurito il tetto mensile. Alzalo nella pagina delle chiavi API o aspetta il 1° (UTC).",
      notFound: "Il modello non esiste o non è disponibile per te.",
      invalid:
        "Richiesta errata: parametro non supportato, `tool_choice` non valido o URL dell’immagine errato.",
      contentPolicy:
        "Il fornitore multimediale ha rifiutato il prompt. Non paghi nulla. Riformulalo o scegli un altro modello.",
      consent:
        "I modelli senza censura richiedono di confermare una sola volta nel tuo account che hai almeno 18 anni. Fallo nella pagina delle chiavi API, poi riprova.",
      rate: "Protezione anti-abuso attivata (picco o stream simultanei) oppure 429 dal fornitore del modello. Leggi `Retry-After` e riprova.",
      upstream:
        "Il fornitore del modello non ha risposto correttamente. Puoi riprovare senza rischi. Gli stream si chiudono con un evento di errore.",
      balance:
        "Non siamo riusciti a leggere il tuo saldo. Non abbiamo eseguito la chiamata. Riprova.",
    },
    streamNote:
      "Gli errori a metà stream arrivano come evento `data:` con lo stesso oggetto di errore, seguito da `data: [DONE]`.",
  },
  responses: {
    title: "Responses API",
    intro:
      "La Responses API di OpenAI, il formato usato da Codex CLI. Stessi modelli, chiave, crediti e limiti di chat completions.",
    request: {
      title: "Richiesta",
      body: "`input` è una stringa o un elenco di elementi di input. `instructions` è il prompt di sistema. La risposta arriva come elementi di output. Tutti gli SDK di OpenAI ti danno anche `output_text`.",
    },
    stream: {
      title: "Streaming",
      body: "Con `stream: true` ricevi gli eventi di Responses: `response.created`, i frammenti di testo e infine `response.completed` con i consumi.",
    },
    points: {
      tools:
        "Strumenti: function, custom e `local_shell`. Le chiamate del modello arrivano come elementi di output. Rimanda ogni risultato in un elemento `function_call_output` con lo stesso `call_id`.",
      reasoning:
        "I modelli di ragionamento restituiscono elementi di ragionamento accanto alla risposta.",
      billing:
        "Fatturazione, id dei modelli, errori e limiti funzionano esattamente come in chat completions.",
    },
  },
  messages: {
    title: "Messages API",
    intro:
      "La Messages API di Anthropic, il formato usato da Claude Code e dagli SDK di Anthropic. Usa l’URL di base senza `/v1`: i client aggiungono da soli `/v1/messages`.",
    request: {
      title: "Richiesta",
      body: "Una richiesta Messages standard: `model`, `max_tokens`, `system` e `messages`. Entrano blocchi di testo e immagine, escono blocchi di testo e `tool_use`.",
    },
    stream: {
      title: "Streaming",
      body: "Con `stream: true` ricevi i server-sent events di Anthropic, da `message_start` a `message_stop`.",
    },
    points: {
      auth: "Autenticazione: `x-api-key` o `Authorization: Bearer`. Entrambi accettano la tua chiave sk-unb.",
      models:
        "Modello: qualsiasi id da `GET /v1/models`. Gli id Anthropic che Claude Code invia per impostazione predefinita, come `claude-sonnet-4-5-20250929`, passano al nostro modello Claude corrispondente.",
      tools:
        "Strumenti: ricevi blocchi `tool_use` e rimandi blocchi `tool_result`, come nell’API di Anthropic.",
      billing: "Stessi crediti, prezzi e limiti di tutti gli altri endpoint.",
    },
    countTokens: {
      title: "Conta i token",
      body: "`POST /v1/messages/count_tokens` conta i token di ingresso di una richiesta Messages senza eseguire il modello. Claude Code lo usa per gestire il proprio contesto.",
    },
  },
  images: {
    title: "Immagini",
    intro:
      "Il formato immagini di OpenAI. Va bene qualsiasi modello di `GET /v1/models` con modalità image. Funziona con il client immagini di tutti gli SDK di OpenAI.",
    generate: {
      title: "Genera",
      body: "Invia un JSON con questi campi. La risposta contiene un url per ogni immagine.",
    },
    params: {
      model:
        "Obbligatorio. Qualsiasi id di `GET /v1/models` con modalità `image`.",
      prompt: "Obbligatorio. Che cosa disegnare, fino a 2000 caratteri.",
      n: "Immagini per chiamata, da 1 a {{maxImages}}. Si paga ognuna.",
      size: "`WIDTHxHEIGHT`, come `1024x1024`, oppure `auto`. Scegliamo la dimensione più vicina che il modello sa generare.",
      aspectRatio:
        "Una nostra estensione: `1:1 | 16:9 | 9:16 | 4:3 | 3:4 | 3:2 | 2:3 | 21:9`. Ha la precedenza su `size`.",
      quality:
        "`standard | hd | low | medium | high | auto`. `hd` e `high` chiedono il livello dettagliato, se il modello ce l’ha.",
      responseFormat:
        "`url` (predefinito, un link firmato valido 7 giorni) o `b64_json`.",
    },
    edit: {
      title: "Modifica un’immagine",
      body: "Un’immagine di partenza e un prompt. Caricala nel campo multipart `image` oppure invia `image_url` (https o data URL in base64) in JSON. Il modello deve accettare immagini: `input_modalities` contiene image. Le maschere non sono supportate; descrivi la modifica nel prompt.",
    },
    points: {
      size: "Scegliamo la dimensione e le proporzioni più vicine che il modello sa generare.",
      format:
        "`url` è un link firmato al file salvato, valido 7 giorni senza chiave. `b64_json` restituisce i byte direttamente nella risposta.",
      billing:
        "Si paga per immagine. `credits_charged` nella risposta dice quanto è costata la chiamata.",
    },
  },
  speech: {
    title: "Sintesi vocale",
    intro:
      "Entra testo, escono byte audio. `model` è l’id di una voce da `GET /v1/models` (modalità speech), come `openai-nova`. Funziona anche lo stile OpenAI: modello `tts-1` con la voce nova.",
    points: {
      voices:
        "`input` accetta fino a {{maxChars}} caratteri. `speed` va da 0.25 a 4 con le voci di OpenAI, NanoGPT ed ElevenLabs.",
      formats:
        "`response_format`: mp3 (predefinito), opus, aac, flac, wav o pcm. I formati di una voce dipendono dal suo fornitore; gli altri rispondono 400 con l’elenco.",
      billing:
        "Si paga per carattere. L’header `X-Credits-Charged` dice quanto è costata la chiamata.",
    },
  },
  transcriptions: {
    title: "Trascrizione",
    intro:
      "Dalla voce al testo, nel formato Whisper di OpenAI. Upload multipart, con la stessa chiamata SDK che usi già.",
    transcribe: {
      title: "Trascrivi",
      body: "`file` fino a {{maxMb}} MB (mp3, mp4, m4a, wav, webm, ogg, flac), un `model` come `whisper-1`, `language` facoltativo. `response_format`: json, text, srt, `verbose_json` o vtt.",
    },
    translate: {
      title: "Traduci in inglese",
      body: "`POST /v1/audio/translations`: entra audio in qualsiasi lingua, esce testo in inglese. Usa `whisper-1`. Stessi formati della trascrizione.",
    },
    points: {
      billing: "Si paga per secondo di audio.",
    },
  },
  videos: {
    title: "Video",
    intro:
      "Asincrono, come l’API video di OpenAI. La chiamata risponde subito con un job. Controllane lo stato, poi scarica l’MP4.",
    create: {
      title: "Avvia un job",
      body: "`model`, `prompt`, `seconds`, `size` o `aspect_ratio`, `resolution`, `negative_prompt`. La risposta è un oggetto video con stato queued.",
    },
    poll: {
      title: "Controlla e scarica",
      body: "`GET /v1/videos/{id}` restituisce lo stato (queued, `in_progress`, completed, failed), l’avanzamento e, quando è pronto, un url firmato. Controllare lo stato è gratuito e non rientra nei limiti anti-abuso. `GET /v1/videos/{id}/content` trasmette l’MP4.",
    },
    points: {
      image:
        "Da immagine a video: invia `image_url` in JSON o `input_reference` come upload multipart. Diventa il primo fotogramma.",
      billing:
        "Si paga quando il video è pronto, per secondo di video. `credits_charged` mostra il costo.",
      failed: "Un job fallito non costa nulla. `error` dice perché.",
    },
  },
  music: {
    title: "Musica",
    intro:
      "Asincrono come il video. Avvia un job, controlla `GET /v1/music/{id}`, scarica `GET /v1/music/{id}/content`.",
    startTitle: "Avvia un job",
    pollTitle: "Controlla e scarica",
    points: {
      seconds:
        "`seconds`: circa 8, 20 o 30. Il modello può arrotondare. Descrivi in `prompt` stile, atmosfera, strumenti e tempo.",
      billing:
        "Si paga per clip, quando è pronta. Un job fallito non costa nulla.",
    },
  },
  embeddings: {
    title: "Embedding",
    intro:
      "Entra testo, escono vettori. Costruisci ricerca, RAG e deduplicazione con la stessa chiave che usi per la chat senza censura. Gli SDK OpenAI funzionano così come sono: `client.embeddings.create`.",
    points: {
      models:
        "model è un ID di embedding da `GET /v1/models` (modality embedding): OpenAI text-embedding-3 small e large, BGE-M3, Qwen3 Embedding, Gemini, Mistral, Voyage e altri. Funzionano anche i nomi OpenAI senza prefisso come `text-embedding-3-small`.",
      batch:
        "input è una stringa o un array fino a {{maxInputs}} stringhe. Un vettore per input, nello stesso ordine.",
      options:
        "`dimensions` accorcia i vettori sui modelli che lo supportano. `encoding_format` base64 restituisce byte float32 little-endian.",
      billing:
        "Addebitato per token di input al costo reale del fornitore più ricarico, mai per una chiamata fallita. `credits_charged` e l’header `X-Credits-Charged` dicono quanto è costata la chiamata.",
    },
  },
  mediaFiles: {
    title: "File multimediali",
    intro:
      "Tutti gli url delle risposte multimediali puntano qui. Il link firmato funziona 7 giorni senza chiave, quindi puoi aprirlo in un browser o darlo a un utente. Con la tua chiave API lo stesso percorso funziona sempre.",
  },
  codingTools: {
    title: "Strumenti di coding",
    intro:
      "Un solo URL di base, una sola chiave. Codex CLI e Claude Code si collegano in modo nativo. OpenCode, Continue, Aider e Cline usano chat completions. Scegli il tuo strumento, copia il blocco, eseguilo.",
    keyPage:
      "La pagina delle chiavi API mostra gli stessi blocchi con la tua chiave già inserita.",
    keyPageCta: "Copiali con la tua chiave",
    guide: "Leggi la guida agli strumenti di coding",
  },
  sdks: {
    title: "Esempi con gli SDK",
    intro:
      "Gli SDK ufficiali di OpenAI e Anthropic funzionano senza modifiche. Imposta l’URL di base e la chiave, lascia il resto del codice com’è.",
    chat: "Chat",
    stream: "Streaming",
    responses: "Responses API",
    anthropic: "SDK di Anthropic",
    images: "Immagini",
    speech: "Voce",
    transcription: "Trascrizione",
  },
  guides: {
    title: "Guide",
    intro:
      "Guide più approfondite: passare da OpenAI o OpenRouter, usare modelli senza censura via API e collegare la chiave agli strumenti di coding.",
  },
  cta: {
    title: "Sviluppa con tutti i modelli.",
    subtitle:
      "Crea una chiave, configura l’URL nel tuo SDK e inizia a fare richieste.",
    button: "Crea una chiave API",
    secondary: "Confronta i piani",
  },
};
