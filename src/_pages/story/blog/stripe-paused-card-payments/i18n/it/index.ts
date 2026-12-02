import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Stripe ha sospeso le carte. Alle 01:19 erano di nuovo attive",
    description:
      "Stripe ha sospeso le carte per un'etichetta di contenuti per adulti. I nostri agenti IA hanno attivato Whop in una notte. Il log completo e i numeri.",
    category: "Dietro le quinte",
    imageAlt:
      "Come il team operativo IA di {{appName}} ha sostituito il processore di pagamento in una notte",
    keywords:
      "account Stripe sospeso, Stripe contenuti per adulti, processore di pagamento, pagamenti Whop, IA senza censura, agente IA operativo, NOWPayments, pagamenti in criptovalute, {{appName}}",
  },
  hero: {
    backToBlog: "Torna al blog",
    category: "Dietro le quinte",
    readTime: "6 min di lettura",
    title:
      "Stripe ha sospeso i pagamenti con carta. Alle 01:19 i miei agenti IA avevano già un nuovo provider.",
    subtitle:
      "Nessun modello rimosso, nessuna pagina ammorbidita. Come Thea e i suoi agenti di sviluppo hanno sostituito il processore delle carte in una notte, e cosa si è rotto per strada.",
  },
  intro: {
    lead: "La sera del 27 novembre Stripe ha sospeso tutti i pagamenti in entrata con carta per unbottled.ai. Motivo: contenuti per adulti, una categoria vietata. Alle 01:19 UTC del mattino dopo le carte funzionavano di nuovo, con un nuovo provider. Non ho scritto una riga di quel codice.",
    p2: "La risposta l'ha gestita Thea, la nostra IA operativa. Ha diviso il lavoro in compiti e li ha affidati ad agenti di sviluppo: cercare provider, tenere aperto il checkout in cripto, costruire la nuova integrazione per le carte, spostare gli abbonati esistenti. Io ho preso una decisione, ho verificato la mia identità con il nuovo provider e ho testato il risultato al mattino. Questo è il log di quei cinque giorni, con i numeri e gli errori.",
  },
  pause: {
    title: "Cosa è successo",
    p1: "Stripe ha classificato unbottled.ai come contenuto per adulti e ha smesso di accettare pagamenti. Nuovi abbonamenti, pacchetti di crediti e rinnovi con carta si sono fermati tutti insieme. Le criptovalute tramite NOWPayments hanno continuato a funzionare, perché non passavano mai da Stripe.",
    p2: "È una decisione di Stripe. Le loro regole sono le loro regole, e non ho intenzione di contestarle in un post del blog. Ecco cosa siamo: una piattaforma IA generalista con ben più di cento modelli per chat, immagini, video, musica e voce, più un'API. Alcuni di questi modelli sono senza censura. Gli adulti scelgono il proprio livello di filtro, e ogni modello senza censura richiede una conferma 18+ da dare una volta sola.",
    callout:
      "Per riavere i pagamenti con carta non abbiamo rimosso un solo modello, un'impostazione di filtro o una pagina. Senza censura resta senza censura.",
  },
  decision: {
    title: "L'unica decisione che serviva a un umano",
    p1: 'Quella sera un agente di ricerca ha confrontato 26 provider di pagamento con le loro stesse regole pubblicate. Il risultato era netto. Quasi tutti i processori tradizionali ci avrebbero accettato solo togliendo i modelli di immagini espliciti e riscrivendo i nostri testi. Alcuni vietano del tutto i "chatbot NSFW" o i "compagni IA". Uno vieta la parola "senza censura" nel marketing.',
    p2: "Quella parola è il prodotto. Quindi la scelta stava in una riga: cambiare cosa è unbottled.ai, oppure trovare un processore che lo accetti così com'è. Ho scelto la seconda. Una frase, e l'unica decisione di questa storia che posso prendermi.",
    p3: "Abbiamo scelto Whop. Si poteva configurare la notte stessa, aveva una sandbox per i test e la sua API copriva abbonamenti, pacchetti, rimborsi e contestazioni. Le società di pagamento che accettano contenuti per adulti restano in lista come riserva.",
  },
  timeline: {
    title: "Una notte, dall'inizio alla fine",
    intro: "Orari in UTC, dal log operativo.",
    pause: {
      time: "27 nov, 20:46",
      title: "Sospensione registrata",
      body: "I pagamenti con carta falliscono a livello di account. Thea apre un incidente e avvia tre agenti: ricerca di provider, alternativa in cripto e bozza di ricorso.",
    },
    fallback: {
      time: "27 nov, 21:02",
      title: "Alternativa in cripto pronta",
      body: "Finché le carte sono ferme, il checkout propone prima le criptovalute e spiega perché, in tutte le 8 lingue. Entro un'ora arrivano in tempo reale gli importi minimi di NOWPayments per ogni moneta, così nessuno sceglie una moneta con cui non può pagare.",
    },
    move: {
      time: "27 nov, 21:24",
      title: "Una via d'uscita per chi è già abbonato",
      body: "Un riquadro nella pagina dell'abbonamento che sposta un piano Stripe sul nuovo provider senza perdere i giorni già pagati. Costruito e testato. Non ancora annunciato.",
    },
    sandbox: {
      time: "27 nov, 22:52",
      title: "Whop funziona in sandbox",
      body: "Un piano e un pacchetto di crediti pagati con una carta di prova. Ogni webhook di pagamento rinviato due volte, crediti assegnati una volta sola. Webhook firmati, sincronizzazione del catalogo per tutti i 27 piani e pacchetti, disdetta a fine periodo.",
    },
    outage: {
      time: "28 nov, 00:39",
      title: "Un guasto tutto nostro",
      body: "Un deploy ha ricreato il container del database dall'immagine sbagliata. Il sito ha restituito errori per circa dieci minuti. Ripristinato, causa trovata e protezione aggiunta la notte stessa. Un deploy precedente non era partito all'avvio ed era stato annullato.",
    },
    live: {
      time: "28 nov, 01:19",
      title: "Le carte tornano",
      body: "Whop attivo su entrambi i server, Stripe nascosto dal checkout, tutti i 27 piani sincronizzati. Circa quattro ore e mezza dopo che la sospensione era comparsa nel log.",
    },
  },
  move: {
    title: "Spostare chi aveva già pagato",
    p1: 'I nuovi clienti erano la parte facile. Tredici abbonati pagavano ancora tramite Stripe, e Stripe non li avrebbe rinnovati. Così gli agenti hanno costruito "Sposta il mio piano". Paghi lo stesso piano con Whop o in cripto e tieni ogni giorno già pagato. Nessun giorno viene addebitato due volte. Il vecchio abbonamento Stripe viene annullato solo dopo che il nuovo è stato salvato.',
    p2: "L'ho testato la mattina dopo e ho trovato due bug. L'acquisto del mio pacchetto di crediti è andato a buon fine, ma il riquadro per lo spostamento mancava dalla vera pagina dell'abbonamento. Compariva solo dentro uno strumento di amministrazione. Corretto e online 37 minuti dopo la mia segnalazione. Poi il mio spostamento di prova ha assegnato subito i crediti del mese successivo invece che all'inizio del nuovo periodo. Thea ha trattenuto l'email di annuncio finché non è stato corretto anche quello.",
    p3: "L'email è partita verso tutti i 13 abbonati con carta il 28 novembre alle 15:19 UTC: cosa è successo, cosa fare, entro quando.",
    callout:
      "Numero onesto: al 1° dicembre uno solo dei 13 si era spostato. Un promemoria tre giorni prima di ogni rinnovo è pronto e aspetta il mio via libera. Un rinnovo fallito ottiene sette giorni di tolleranza con un link diretto per spostarsi.",
  },
  numbers: {
    title: "I numeri",
    intro:
      "Incassi con carta tramite Whop dal 28 novembre al 1° dicembre, a mezzogiorno UTC, dal recupero dei dati contabili.",
    stats: {
      charges: { value: "21", label: "pagamenti con carta" },
      gross: {
        value: "486,52 $",
        label: "lordi, prima di commissioni e tasse",
      },
      refund: { value: "8 $", label: "rimborsati, una vendita" },
      subs: {
        value: "24",
        label: "abbonamenti paganti al 1° dic, erano 11 il 28 nov",
      },
    },
    p1: "Nello stesso periodo le criptovalute hanno aggiunto 18 $, da due pagamenti. Con la carta i crediti arrivano da 5 a 11 secondi dopo la conferma del pagamento.",
    p2: "Per strada sono emersi altri due bug. Il rimborso di un abbonamento Whop non ritirava i crediti assegnati da quel piano. L'ha fatto emergere un rimborso vero il 30 novembre, e la correzione è uscita il giorno stesso. E i nostri report contabili mostravano zero incassi con carta per quattro giorni, perché i pagamenti Whop non arrivavano mai nelle tabelle dei ricavi. Un recupero dei dati il 1° dicembre ha inserito tutti i 21 pagamenti. Dal 2 dicembre un job giornaliero confronta ogni abbonamento Stripe e Whop con i registri del provider.",
    p3: "Dalla sospensione al 2 dicembre sono usciti 30 commit sui pagamenti. I nuovi abbonamenti con carta continuano ad arrivare: tre il 2 dicembre entro metà pomeriggio.",
  },
  lesson: {
    title: "Cosa dice questo di unbottled",
    p1: "Un solo processore può spegnerti gli incassi in una sera. Le criptovalute ci hanno retto per quattro ore e mezza. Ora tratto i pagamenti come i server: la seconda strada è pronta prima che serva.",
    p2: "Il punto più importante è quello che non abbiamo fatto. La via facile per tornare a un processore tradizionale era cancellare modelli e ammorbidire le pagine. Non l'abbiamo presa. Senza censura, su unbottled, significa che non aggiungiamo filtri sui contenuti né livelli di rifiuto nostri. E non cambia solo perché un provider di checkout preferirebbe così.",
    p3Before: "Se ti sei abbonato con carta prima del 28 novembre, nella tua",
    subscriptionLink: "pagina dell'abbonamento",
    p3After:
      "trovi il riquadro per spostarti. Nuovo qui? Funzionano sia la carta sia le criptovalute.",
    p4Before: "E se vuoi vedere cosa ci siamo rifiutati di cambiare, parti dai",
    uncensoredLink: "modelli senza censura",
    p4After:
      ". Il turno di notte l'hanno fatto gli agenti. Io al mattino ho fatto l'acquisto di prova.",
  },
  cta: {
    title: "Stessi modelli. Nuovo checkout.",
    subtitle:
      "Modelli senza censura e tradizionali fianco a fianco. Paga con carta o in cripto.",
    chat: "Inizia una chat",
    plans: "Vedi i piani",
  },
};
