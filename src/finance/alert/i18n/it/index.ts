import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  credits: "{{count}} crediti",
  unknown: "sconosciuto",
  more: "altri {{count}}",
  open: "Apri {{provider}}",
  nothingEarned: "nessun incasso",
  allModels: "Tutti i modelli",
  allProviders: "Tutti i fornitori",
  steps: {
    topUp: {
      title: "Ricarica {{amount}} su {{provider}}",
      effect:
        "Con quello che resta, basta per circa {{covers}} con l'uso attuale. Può pagare solo Max. I soldi versati restano lì.",
    },
    assign: {
      title: "Assegna {{unassigned}} alla chiave API su {{provider}}",
      effect:
        "I crediti sono comprati, ma le chiamate usano solo quelli sulla chiave. Non costa nulla.",
    },
    reread: {
      title: "Rileggi i saldi",
      effect:
        "Fallo dopo il pagamento. Il caso si chiude da solo entro un'ora quando i soldi bastano per {{enough}}.",
      link: "Leggi i saldi",
    },
    usage: {
      title: "Guarda chi usa {{provider}}",
      effect:
        "Mostra persone, modelli e costi degli ultimi 7 giorni. Non cambia nulla.",
      link: "Apri il rapporto d'uso",
    },
    compare: {
      title: "Confronta le chiamate elencate da {{provider}} con le nostre",
      effect:
        "Cerca orari e modelli che non conosciamo. Se ce ne sono, crea lì una nuova chiave, inseriscila in {{setting}} sui due server ed elimina la vecchia. Così una chiave rubata si ferma subito.",
    },
    key: {
      title: "Controlla l'accesso a {{provider}}",
      effect:
        "Entra e guarda se la chiave funziona ancora. Si trova in {{setting}}.",
    },
    write: {
      title: "Scrivi a {{provider}}",
      effect:
        "Avvisali che il loro credito presso {{hosts}} è finito. Solo loro possono ricaricarlo.",
    },
    absorbed: {
      title: "Guarda cosa abbiamo pagato senza addebitarlo a nessuno",
      effect:
        "Elenca le risposte fallite e interrotte per fornitore e giorno. Non cambia nulla.",
      link: "Apri i costi assorbiti",
    },
    margins: {
      title: "Ricalcola il margine di ogni modello",
      effect:
        "Mostra costi e incassi per fornitore e modello dell'ultimo giorno completo. Non cambia nulla.",
      link: "Apri il controllo dei margini",
    },
    prices: {
      title: "Confronta i nostri prezzi con quelli dei fornitori",
      effect:
        "Mostra i prezzi di listino superati. Con --write mette i nuovi nel codice, attivi dalla prossima versione.",
    },
    reconcile: {
      title: "Confronta di nuovo gli ultimi 3 giorni",
      effect:
        "Mostra importi fatturati e registrati per modello. Le registrazioni in ritardo spariscono dall'elenco. Non salva nulla.",
      link: "Apri il confronto",
    },
    refunds: {
      title: "Guarda i rimborsi degli ultimi 7 giorni",
      effect:
        "Mostra chi ha riavuto i soldi e per quale pagamento. Non cambia nulla.",
      link: "Apri i rimborsi",
    },
    disputes: {
      title: "Rispondi alle contestazioni",
      effect:
        "Mostra ogni contestazione aperta con il giorno entro cui la banca vuole la nostra risposta.",
      link: "Apri le contestazioni",
    },
    cancellations: {
      title: "Guarda i piani terminati",
      effect:
        "Mostra chi è andato via, con quale piano e come pagava. Non cambia nulla.",
      link: "Apri i piani terminati",
    },
    supplier: {
      title: "Trova i pagamenti di queste ricevute",
      effect:
        "Mostra le ricevute in attesa della banca. Importa l'ultimo estratto conto o abbina il pagamento a mano.",
      link: "Apri le ricevute",
    },
    checkout: {
      title: "Conta di nuovo gli acquisti",
      effect:
        "Mostra quanti acquirenti hanno provato e quanti hanno pagato. Non invia nulla.",
      link: "Conta di nuovo",
    },
    attempts: {
      title: "Guarda gli ultimi tentativi con carta",
      effect:
        "Mostra ogni tentativo con la risposta della banca. Non cambia nulla.",
      link: "Apri i tentativi",
    },
    topUpOpen: {
      title: "Ricarica su {{provider}}",
      effect: "Può pagare solo Max. I soldi versati restano lì.",
    },
    freeLimit: {
      title: "Guarda il limite di oggi per i crediti gratuiti",
      effect: "Mostra quanto è già stato usato e da chi. Non cambia nulla.",
      link: "Apri il limite",
    },
  },
  cause: {
    unassigned:
      "{{unassigned}} di crediti comprati non sono sulla chiave API, quindi le chiamate non possono usarli.",
    autoTopUpFailed:
      "Sotto {{trigger}} doveva partire la ricarica automatica, ma non è riuscita.",
    autoTopUpDue:
      "Il saldo è sotto {{trigger}} e la ricarica automatica non è ancora arrivata.",
    moreUse:
      "Più uso del solito: {{spend}} nelle ultime 24 ore invece di {{normal}}.",
    normalUse: "Uso normale. L'ultima ricarica è quasi finita.",
    unreadable: "Il fornitore ha risposto: {{reason}}",
    hosts:
      "{{provider}} passa le nostre chiamate ad altri host e il suo credito presso {{hosts}} è finito. Il nostro è a posto.",
    unexplained:
      "Chiamate che non abbiamo registrato, oppure qualcun altro usa la nostra chiave.",
    absorbed:
      "{{absorbed}} sono andati in risposte non addebitate a nessuno. I prezzi non c'entrano.",
    onePerson: "Un solo account ne fa il {{share}}.",
    manyPeople:
      "Più persone usano di più nello stesso momento. Account: {{accounts}}.",
    nothingBooked:
      "Quel giorno non abbiamo registrato nulla per questi modelli.",
    bookedLess: "Il fornitore ha fatturato più di quanto abbiamo registrato.",
    bookedMore: "Abbiamo registrato più di quanto il fornitore ha fatturato.",
    declined: "Le banche hanno rifiutato {{declines}} tentativi.",
    notReached:
      "Nessun tentativo è arrivato a una banca. Forse la pagina di pagamento è guasta o non arrivano i messaggi del gestore dei pagamenti.",
    usedUp: "Uso normale. L'ultima ricarica è finita.",
    free: "Il {{freeShare}} è passato per crediti gratuiti, e quelli li paghiamo noi.",
  },
  ifNothing: {
    bookedMore:
      "Nessuno perde soldi. Il margine che mostriamo è più basso di quello vero di questa cifra.",
    stop: "Modelli che smettono di rispondere perché nessun altro fornitore li ha ({{stopCount}}): {{stopNames}}.",
    noStop: "Nessun modello si ferma, altri fornitori li hanno tutti.",
    move: "Modelli che passano a un altro fornitore, che può costare di più: {{moveCount}}.",
    unreadable:
      "Non ci accorgeremmo se lì finissero i soldi, e le chiamate fallirebbero senza avviso.",
    hosts:
      "I modelli continuano a rispondere, ma ogni risposta ci costa di più.",
    covered:
      "Non si rompe nulla, gli incassi lo coprono. Il saldo di {{left}} finisce solo prima.",
    loss: "Perdiamo soldi con ognuna di queste risposte.",
    unexplained:
      "Se la chiave è rubata, si va avanti finché lì finiscono i soldi.",
    search:
      "La ricerca web continua con un altro motore. Solo chi ha scelto {{provider}} riceve un errore.",
    searchStops:
      "La ricerca web si ferma, perché non è configurato nessun altro motore.",
  },
  proof: {
    calls: "Chiamate: {{calls}}, account: {{accounts}}",
    split:
      "Spiegato dalle nostre registrazioni: {{explained}}. Ancora da registrare: {{timing}}. Non spiegato: {{unexplained}}",
    estimate:
      "Il costo è calcolato dalle nostre registrazioni, perché il fornitore non lo pubblica",
    read: "Saldo letto il {{time}}: {{left}}",
    prices: "Prezzi per 1 mln di token, ingresso/uscita: {{prices}}",
    lastPaid: "Ultimo pagamento: {{time}}",
  },
  over: {
    money: {
      subject: "{{provider}}: {{left}} bastano per {{lasts}}",
      summary: "È sufficiente con l'uso attuale. Non resta nulla da fare.",
    },
    subject: "{{provider}}: tutto di nuovo normale",
    named: "Finito: {{subject}}",
    summary: "I controlli non lo trovano più. Non resta nulla da fare.",
  },
  figures: {
    left: "Rimasti",
    lasts: "Basta per",
    daySpend: "Speso in 24 ore",
    stop: "Modelli che si fermerebbero",
    paid: "Pagato dai nostri utenti",
    loss: "Perdita",
    unexplained: "Non spiegato",
    limit: "Soglia di avviso",
    topAccount: "Account più attivo",
    window: "Periodo",
    missing: "Manca all'obiettivo",
    margin: "Margine di {{name}}",
    billed: "Fatturato dal fornitore",
    booked: "Registrato da noi",
    refunded: "Rimborsato ai clienti",
    sales: "Vendite di quel giorno",
    protective: "Rimborsi antifrode",
    disputes: "Contestazioni",
    atRisk: "Soldi a rischio",
    ended: "Piani terminati",
    receipts: "Ricevute senza pagamento",
    buyers: "Acquirenti che hanno provato",
    paying: "Acquirenti che hanno pagato",
    cost: "Pagato ai fornitori",
    earned: "Incassato",
  },
  tables: {
    below: "Sotto l'obiettivo",
    gaps: "Fatturato sopra il nostro listino",
    perModel: "Per modello",
    margin: "Margine",
    cost: "Costo",
    earned: "Incassato",
    why: "Perché",
    host: "Host",
    listed: "A listino",
    billed: "Fatturato",
    answers: "Risposte",
    difference: "Differenza",
  },
  cases: {
    low: {
      subject: "{{provider}} finisce tra {{lasts}}: restano {{left}}",
      summary:
        "Su {{provider}} restano {{left}} e se ne vanno {{rate}}. Basta per {{lasts}}.",
    },
    spent: {
      subject: "{{provider}} è senza credito",
      summary:
        "Il saldo su {{provider}} è {{left}}. Le chiamate falliscono finché non ricarichiamo.",
    },
    empty: {
      subject: "{{provider}} rifiuta le nostre chiamate: i soldi sono finiti",
      summary:
        "{{provider}} rifiuta chiamate dal {{since}} perché lì i nostri soldi sono finiti. Rimasti: {{left}}.",
    },
    unreadable: {
      subject: "{{provider}}: saldo non leggibile da {{stale}}",
      summary: "Da {{stale}} non riusciamo a leggere il saldo di {{provider}}.",
    },
    hosts: {
      subject:
        "{{provider}} senza credito presso un host: le risposte costano di più",
      summary:
        "{{provider}} non ha più credito presso {{hosts}} e usa host più cari per le nostre chiamate.",
    },
    covered: {
      subject: "{{provider}}: {{ratio}} volte la spesa solita, coperta",
      summary:
        "{{provider}} è costato {{spend}} in {{hours}}, di norma {{normal}}. I nostri utenti hanno pagato {{billed}}, quindi non perdiamo nulla.",
    },
    coveredNew: {
      subject: "{{provider}}: {{spend}} in {{hours}}, coperti",
      summary:
        "{{provider}} è costato {{spend}} in {{hours}}. La settimana prima non lo ha usato nessuno. I nostri utenti hanno pagato {{billed}}, quindi non perdiamo nulla.",
    },
    loss: {
      subject: "{{provider}}: {{loss}} persi in {{hours}}",
      summary:
        "{{provider}} è costato {{spend}} in {{hours}}, ma i nostri utenti hanno pagato solo {{billed}}.",
    },
    unexplained: {
      subject: "{{provider}}: {{unexplained}} spesi senza spiegazione",
      summary:
        "{{provider}} ha scalato {{spend}} dal nostro saldo in {{hours}}. Le nostre registrazioni non spiegano {{unexplained}}.",
    },
    margin: {
      subject: "{{name}} rende il {{margin}} invece del {{target}}",
      summary:
        "Il {{day}} mancano {{missing}} all'obiettivo del {{target}}. Fornitori o modelli sotto: {{count}}.",
      cause: "I prezzi non coprono il costo.",
      ifNothing:
        "La stessa perdita torna ogni giorno in cui si usano questi modelli.",
    },
    listPrice: {
      subject: "{{name}} costa più del nostro listino, {{missing}} al giorno",
      summary:
        "Host che il {{day}} hanno fatturato più del prezzo che mostriamo: {{count}}. Gli utenti pagano il prezzo mostrato, quindi abbiamo pagato noi {{missing}}.",
      cause:
        "Il fornitore ha cambiato prezzo e il nostro listino ha ancora il vecchio.",
      ifNothing: "Paghiamo la differenza a ogni risposta.",
    },
    dayMargin: {
      subject: "{{day}}: margine del {{margin}}",
      summary:
        "Il {{day}} i fornitori hanno preso una parte dei nostri incassi più alta del previsto. Sono rimasti {{amount}}.",
      cause:
        "Uso gratuito, risposte non addebitate a nessuno o prezzi troppo bassi.",
      ifNothing: "Domani può succedere di nuovo.",
    },
    billingGap: {
      subject: "{{provider}} e i nostri conti differiscono di {{amount}}",
      summary:
        "La fattura di {{provider}} del {{day}} e le nostre registrazioni non coincidono. Modelli: {{count}}. La differenza maggiore: {{name}}.",
      cause: "Alcune chiamate sono state fatturate ma non registrate.",
      ifNothing:
        "Il margine che mostriamo è sbagliato di questa cifra e quelle chiamate restano non pagate.",
    },
    refunds: {
      subject: "Rimborsato il {{rate}} dei pagamenti del {{day}}",
      summary:
        "{{refunded}} pagamenti su {{paid}} del {{day}} sono stati rimborsati, {{amount}} in tutto. I rimborsi antifrode non contano.",
      cause: "Non si sa ancora. I motivi sono nei rimborsi.",
      ifNothing:
        "Non si rompe nulla. Se c'è una causa comune, altri chiederanno i soldi indietro.",
    },
    disputes: {
      subject: "{{count}} contestazioni su carta il {{day}}: {{amount}}",
      summary:
        "Il {{day}}, {{count}} titolari hanno contestato un pagamento, {{amount}} in tutto.",
      cause: "Carte rubate o clienti che non hanno riconosciuto l'addebito.",
      ifNothing:
        "Senza risposta la banca di solito dà ragione al titolare. Troppe contestazioni possono toglierci il pagamento con carta.",
    },
    cancellations: {
      subject:
        "{{count}} piani a pagamento terminati il {{day}}, di norma {{normal}}",
      summary:
        "Il {{day}}, {{count}} clienti hanno perso il piano a pagamento. Di norma sono {{normal}} al giorno.",
      cause: "Piani disdetti arrivati all'ultimo giorno e rinnovi falliti.",
      ifNothing: "I clienti sono andati via e non sappiamo perché.",
    },
    supplier: {
      subject: "{{supplier}}: {{count}} ricevute senza pagamento",
      summary:
        "{{count}} ricevute di {{supplier}} non hanno un pagamento in banca, la più vecchia è del {{since}}.",
      cause:
        "L'estratto conto non è ancora importato, oppure il pagamento è partito da un altro conto.",
      ifNothing:
        "I conti restano aperti per queste ricevute e i costi mancano nella riconciliazione bancaria.",
    },
    checkout: {
      subject: "Nessuno paga con {{provider}} da {{lasts}}",
      summary:
        "{{buyers}} acquirenti hanno provato a pagare con {{provider}} e nessuno ha finito. Di norma paga il {{normal}}.",
      cause: "L'acquisto non arriva alla fine.",
      ifNothing: "Perdiamo ogni vendita finché il pagamento è guasto.",
    },
    lowUnknown: {
      subject: "{{provider}} sta finendo: restano {{left}}",
      summary:
        "Su {{provider}} restano {{left}}. La soglia di avviso è {{threshold}}.",
    },
  },
  marginCauses: {
    shownPrice: "Costo superiore al prezzo mostrato",
    paidPrice: "Il prezzo a pagamento non copre il margine obiettivo",
    ledgerMargin: "Utilizzo contabilizzato sotto il margine obiettivo",
    absorbed: "Richieste non riuscite o non addebitate",
    unsettled: "Addebiti del fornitore assenti dal registro",
    unexplained: "Addebiti del portafoglio senza riscontro",
  },
  perHour: "{{amount}} all'ora",
  perDay: "{{amount}} al giorno",
};
