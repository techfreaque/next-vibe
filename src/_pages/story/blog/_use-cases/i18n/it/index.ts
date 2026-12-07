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
  },
  posts: {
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
      title: "Generatore di testi con IA senza censura",
      description:
        "Scrivi saggi, appunti o articoli d’opinione con un’IA senza censura. Parti dalle tue fonti e verifica ogni affermazione della bozza.",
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
