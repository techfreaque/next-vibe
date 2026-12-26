import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Cosa hanno cambiato le segnalazioni di un solo utente",
    description:
      "Un utente, oltre 50 ticket in dieci giorni. Cosa abbiamo sistemato, dove ci sono voluti più tentativi, cosa resta aperto e quanto vale una segnalazione.",
    category: "Dietro le quinte",
    imageAlt: "Come le segnalazioni di un utente hanno cambiato {{appName}}",
    keywords:
      "segnalazione bug, feedback degli utenti, bug della chat IA, ticket di assistenza, agente IA, {{appName}}",
  },
  hero: {
    backToBlog: "Torna al blog",
    category: "Dietro le quinte",
    readTime: "5 min di lettura",
    title: "Oltre 50 ticket da un solo utente. E per fortuna.",
    subtitle:
      "A volte è bastato un tentativo. Per un problema siamo già al quinto. Qualche bug è ancora lì. Ecco com'è andata.",
  },
  intro: {
    lead: "Gestisco unbottled.ai. Tra il 17 e il 26 dicembre un solo utente ha aperto più di 50 ticket: bug, domande, idee. Si chiama Travis G. Dale e ci ha dato il permesso di dirlo.",
    p2: "Più di 40 modifiche al codice, oggi online, nascono da quei ticket. Thea, la nostra IA operativa, ha raccolto le segnalazioni e gli agenti di programmazione hanno cercato le cause. Questi sono i casi che vale la pena raccontare, compresi quelli in cui abbiamo sbagliato noi.",
  },
  quote: {
    title: "Cosa ne dice lui",
    translation:
      "In italiano: «Uso regolarmente unbottled.ai per mettere sotto stress flussi di lavoro, casi limite e strumenti che lavorano in più passaggi, quando mi servono risposte dirette e affidabili senza intoppi inutili. [...] diversi bug riproducibili che avevo segnalato nei ticket sono stati corretti nel giro di pochi giorni. Fa piacere vedere un team IA che pubblica davvero le correzioni e ascolta i suoi utenti più attivi.»",
    disclosure:
      "L'ha scritto Travis di suo pugno, e [...] indica un taglio. Non l'abbiamo pagato per la citazione. Per le sue segnalazioni invece ha ricevuto crediti. Più sotto spiego come funziona.",
  },
  queue: {
    title: "Il messaggio rimasto senza risposta",
    p1: "Ha inviato un messaggio mentre l'IA stava ancora rispondendo. L'app l'ha messo in coda, l'ha tirato fuori e l'ha perso. La chat continuava a dire che stava lavorando. In realtà era tutto fermo.",
    p2: "Ce l'eravamo cercata. Il 14 dicembre avevamo aggiunto un controllo per non salvare due volte lo stesso messaggio. Scambiava i messaggi in coda per doppioni, e la risposta non partiva.",
    p3: "È successo anche ad altri. Da 4-13 messaggi al giorno senza risposta eravamo passati a 23-53. La segnalazione è arrivata la mattina del 19 dicembre. Circa 70 minuti dopo la correzione era online.",
    p4: "Con la coda non era finita. Il 20 dicembre abbiamo sistemato i messaggi in attesa che finivano al vecchio modello anche se nel frattempo l'avevi cambiato. Il 25 quelli che restavano in grigio. Quest'ultimo ce l'ha segnalato un altro utente.",
  },
  selection: {
    title: "La chat che dimenticava il tuo modello",
    p1: "Sceglievi un modello per una chat nuova, tornavi su una vecchia e anche quella era cambiata. Il messaggio dopo andava al modello sbagliato, al prezzo di quel modello.",
    p2: "La prima correzione, del 19 dicembre, ricordava la scelta finché la scheda restava aperta. Altrimenti la indovinava dall'ultima risposta. Il giorno dopo l'abbiamo buttata e rifatta come si deve. Ora la scelta è salvata nella chat stessa.",
  },
  rules: {
    title: "Regole fisse: cinque correzioni, per ora",
    intro:
      "Una regola fissa la dici una volta e deve valere per tutta la chat. Per esempio, come si deve chiamare. Su nient'altro siamo dovuti tornare così spesso.",
    titles: {
      date: "18 dic",
      title: "Il tuo titolo resta",
      body: "L'app diceva al modello di rinominare la chat appena cambiava argomento. I titoli chiesti da te venivano sovrascritti. Ora non li tocca più.",
    },
    wording: {
      date: "21 dic",
      title: "Le regole sui nomi contano",
      body: "Una regola come «rinomina la chat a ogni versione» si perdeva ancora. Ora diciamo chiaramente al modello che quella regola vale.",
    },
    pinned: {
      date: "22 dic",
      title: "Le regole fissate vanno in testa",
      body: "Le regole fissate ora aprono anche ogni richiesta al modello. Così non spariscono quando una chat lunga viene accorciata.",
    },
    summary: {
      date: "23 dic",
      title: "Il riassunto conserva le tue regole",
      body: "Le chat lunghe vengono riassunte per farle entrare nel modello. Ora il riassunto deve riportare le tue regole. A farcelo notare è stato un altro utente.",
    },
    pin: {
      date: "26 dic",
      title: "La puntina che si staccava",
      body: "Quando l'IA riscriveva un file fissato, il file non era più fissato e la regola non veniva più inviata. Ora resta al suo posto.",
    },
    callout:
      "Risolto? Non lo dico. Possiamo fare in modo che la tua regola arrivi al modello. Non possiamo garantire che la rispetti. Il ticket resta aperto.",
  },
  runaway: {
    title: "Quando un modello si perde a metà risposta",
    p1: "Il 23 dicembre Travis ha segnalato una risposta che si era sfaldata in parole sparse e simili tra loro, senza più una frase. Abbiamo aggiunto un controllo che tagliava risposte così e teneva la parte buona.",
    p2: "La mattina dopo un modello ha ripetuto un solo carattere circa 12.000 volte. Il nuovo controllo guardava solo le parole e non se ne sarebbe accorto. Ne abbiamo aggiunto un altro.",
    p3: "Il 26 dicembre li abbiamo tolti entrambi. Nessun controllo distingue con certezza una risposta rotta da una solo insolita, e tagliarla non cura niente. Ora lavoriamo sulle cause. Non conosciamo ancora tutti i motivi per cui un modello si perde così.",
  },
  small: {
    title: "Contano anche le piccole cose",
    intro: "Nessuna impediva di lavorare. Tutte davano fastidio.",
    balance: "Sul telefono un saldo crediti lungo usciva dalla sua scheda.",
    toolCard:
      "Sugli schermi stretti le etichette di stato di uno strumento coprivano il testo.",
    picker:
      "L'elenco degli strumenti tornava in cima ogni volta che ne attivavi o disattivavi uno.",
    code: "Alcuni blocchi di codice avevano colori e numeri di riga, altri no.",
  },
  open: {
    title: "Cosa resta aperto",
    intro:
      "Al 26 dicembre. Se questa lista fosse vuota, non ci crederei neanch'io.",
    overloaded:
      "A volte, per una richiesta breve, la chat dice che il modello è sovraccarico. Il 21 dicembre un fornitore continuava a chiudere le richieste dopo circa un minuto, anche le più brevi. Se il modello gira anche altrove, ora la risposta prosegue lì. Altrimenti l'errore può ancora comparire.",
    repeats:
      "Alcune risposte arrivano due volte. Non siamo riusciti a riprodurlo.",
    continue:
      "Se un fornitore cade a metà lavoro, «Continua» non sempre riprende bene. Una parte è sistemata, l'altra no.",
  },
  report: {
    title: "Cosa rende utile una segnalazione",
    intro:
      "Non serve conoscere il nostro codice. Con quattro informazioni arriviamo prima alla causa:",
    steps: "Cosa hai fatto subito prima.",
    expected: "Cosa ti aspettavi e cosa è successo invece.",
    setup: "Quale skill e quale modello stavi usando.",
    time: "L'ora approssimativa, così troviamo l'errore nei nostri log.",
    privacy:
      "Non leggiamo le tue chat per cercare un bug. Se conta proprio la chat, allegala al ticket. Decidi tu.",
  },
  rewards: {
    title: "Quanto vale una segnalazione",
    intro:
      "Quando la segnalazione è confermata e la correzione è online, i crediti arrivano sul tuo account. Quanti, dipende dalla gravità:",
    critical: "crediti per un bug critico",
    bug: "crediti per un bug",
    feature: "crediti per un'idea che realizziamo",
    small: "crediti per una piccola correzione",
    p1: "Un ticket, una ricompensa. Quindi apri un ticket per ogni bug.",
  },
  cta: {
    title: "Qualcosa non va? Diccelo.",
    subtitle:
      "Leggiamo ogni segnalazione e ti avvisiamo quando la correzione è online.",
    report: "Segnala un bug",
    chat: "Apri una chat",
  },
};
