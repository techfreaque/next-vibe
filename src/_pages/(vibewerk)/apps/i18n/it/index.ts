import type { translations as enTranslations } from "../en";

/** Each app: the question it answers, the answer in one line, three things. */
export const translations: typeof enTranslations = {
  title: "{{count}} app.\nE posto per le Sue.",
  text: "Ci sono tutte dal primo giorno, senza costi in più. Quelle che non servono, le spegne.",
  metaTitle: "Tutte le app di {{name}}",
  metaDescription:
    "{{count}} app per fatture, contabilità, acquisti, magazzino, commesse e personale. Tutte comprese, per quante persone siate.",
  pageTitle: "{{app}}: {{question}}",
  /** On the note or button that opens the app to use it. */
  open: "Lo provi Lei",
  all: "Tutte le app",
  worksWith: "Funziona con",
  duties: "Da sapere",
  enquiry: "Ci interessa l’app {{app}}.",
  /** Takes the place of the texts below where a country has its own rules. */
  country: {
    accounting: {
      DE_HGB: {
        title: "Tutto al commercialista",
        text: "Un solo download in formato DATEV, con registrazioni e documenti. Prima Le dice cosa manca ancora.",
      },
    },
    tax: {
      DE_USTVA: {
        answer: "L’IVA dalla Sua contabilità, con le scadenze accanto.",
        title: "Preparare la liquidazione IVA",
        text: "IVA incassata, IVA pagata e la differenza. In più il file da caricare sul portale fiscale tedesco.",
      },
      AT_UVA: {
        answer: "L’IVA dalla Sua contabilità, con le scadenze accanto.",
        title: "Preparare la dichiarazione UVA",
        text: "IVA incassata, IVA pagata e la differenza, ognuna con il numero di casella per FinanzOnline.",
      },
      SK_DPH: {
        answer: "L’IVA dalla Sua contabilità, con le scadenze accanto.",
        title: "Preparare la dichiarazione IVA",
        text: "IVA incassata, IVA pagata e la differenza, riga per riga come sul modulo. In più il prospetto di controllo in un file.",
      },
    },
  },
  /** The note on the page of an app that lies on no desk. */
  notes: {
    cancel: {
      text: "Il contratto del telefono va disdetto.",
      done: "Disdetta annotata. La lettera va ancora spedita.",
    },
    cash: {
      text: "Panificio Solearco ha pagato in contanti.",
      done: "Incasso registrato.",
    },
    delivery: {
      text: "Il cavo è arrivato. Ma c’è tutto?",
      done: "Quello che è arrivato è in magazzino.",
    },
    expense: {
      text: "Giacomo ha pagato il gasolio di tasca sua.",
      done: "Gasolio approvato.",
    },
    handover: {
      text: "Il commercialista aspetta la contabilità.",
      done: "Il file per il commercialista è pronto.",
    },
    logHours: {
      text: "3 ore di Giacomo dalla sig.ra Bernardi, non segnate.",
      done: "3 ore registrate.",
    },
    newNumber: {
      text: "Cavi Tramontana ha un nuovo numero: {{phone}}.",
      done: "Nuovo numero salvato.",
    },
    nextCall: {
      text: "Ha chiamato Cascina Poggio Cavo. Prima di scordarlo …",
      done: "Chiamata annotata.",
    },
    payBill: {
      text: "Cavi Tramontana è pagata. Lo sa solo la banca.",
      done: "Segnata come pagata.",
    },
    price: {
      text: "La presa bianca rincara.",
      done: "Il nuovo prezzo è impostato.",
    },
    vatReturn: {
      text: "Il fisco aspetta la dichiarazione IVA.",
      done: "Il file per ELSTER è pronto.",
    },
  },
  items: {
    businessDocuments: {
      question: "Chi Le deve ancora dei soldi?",
      answer: "Fare fatture, vedere chi non ha pagato e sollecitare con garbo.",
      things: {
        first: {
          title: "Vedere cosa è aperto",
          text: "Ogni fattura con importo, scadenza e quanto resta da incassare. I ritardi saltano all’occhio.",
        },
        second: {
          title: "Sollecitare con garbo",
          text: "Lo scrive l’IA. Lei lo legge e dice sì.",
        },
        third: {
          title: "Sapere cosa è pagato",
          text: "Quando arrivano i soldi, li abbina alla fattura. Pagata in parte? Il resto rimane aperto.",
        },
      },
    },
    bills: {
      question: "Cosa c’è da pagare questa settimana?",
      answer:
        "Tutte le fatture dei fornitori, da quando arrivano a quando le paga.",
      things: {
        first: {
          title: "Nessuna fattura dimenticata",
          text: "Ogni fornitore, ogni importo, ogni data. La prossima scadenza è in vista.",
        },
        second: {
          title: "Partire dall’ordine",
          text: "Trasforma un ordine d’acquisto in fattura senza riscriverlo. Se i due non coincidono, lo vede.",
        },
        third: {
          title: "Abbinare i pagamenti",
          text: "Ogni pagamento appartiene a una fattura. Qui vede quale.",
        },
      },
    },
    bank: {
      question: "Per cos’era quel pagamento?",
      answer:
        "Da una parte i movimenti della banca, dall’altra le fatture. Qui si incontrano.",
      things: {
        first: {
          title: "Importare l’estratto conto",
          text: "Carica il file della banca e lo scorre riga per riga. Quello senza giustificativo si nota.",
        },
        second: {
          title: "Abbinare le entrate",
          text: "Un cliente ha pagato solo una parte? La sua fattura mostra quanto manca.",
        },
        third: {
          title: "Spiegare le uscite",
          text: "La fattura del grossista e il suo pagamento. Qui li vede entrambi.",
        },
      },
    },
    accounting: {
      question: "Cosa resta alla fine?",
      answer: "Ricavi, costi e utile, dalle registrazioni in contabilità.",
      things: {
        first: {
          title: "Vedere il conto economico",
          text: "Per il periodo che sceglie. I centri di costo mostrano dove vanno i soldi.",
        },
        second: {
          title: "Abbinare i movimenti bancari",
          text: "Scorre i movimenti e li abbina. La contabilità è fatta.",
        },
        third: {
          title: "Tutto al commercialista",
          text: "Il giornale esce in CSV. Ogni giustificativo è allegato alla sua fattura, così nessuno Glielo deve chiedere.",
        },
      },
    },
    tax: {
      question: "Cosa vuole ora il fisco?",
      answer: "L’IVA dalla Sua contabilità, sommata per aliquota.",
      things: {
        first: {
          title: "Sommare l’IVA",
          text: "IVA incassata, IVA pagata e la differenza. I numeri li riporta Lei nella dichiarazione.",
        },
        second: {
          title: "IVA delle Sue fatture",
          text: "Quella che addebita ai clienti è già contata.",
        },
        third: {
          title: "IVA delle fatture dei fornitori",
          text: "Anche quella che i fornitori addebitano a Lei.",
        },
      },
    },
    expenses: {
      question: "Chi ha pagato il gasolio?",
      answer: "Spese, trasferte e registro chilometrico in un solo posto.",
      things: {
        first: {
          title: "Riavere i propri soldi",
          text: "Gasolio, punte da trapano, parcheggio: si consegna lo scontrino, si approva, si rimborsa.",
        },
        second: {
          title: "Ritrovare i pagamenti con carta",
          text: "Il distributore è sull’estratto conto, ma lo scontrino? Qui vede cosa manca.",
        },
        third: {
          title: "Vedere cosa costa cosa",
          text: "Furgoni, materiale, paghe: la contabilità li tiene separati.",
        },
      },
    },
    sales: {
      question: "Chi non ha ancora risposto al preventivo?",
      answer: "Preventivo, ordine, consegna, fattura: uno porta all’altro.",
      things: {
        first: {
          title: "Seguire i preventivi",
          text: "Vede chi ha detto sì e quale preventivo sta per scadere. Il cliente può accettare direttamente dall’e-mail.",
        },
        second: {
          title: "Fatturare il consegnato",
          text: "L’ordine diventa fattura. Gli acconti si scalano dal saldo.",
        },
        third: {
          title: "Guardare il magazzino prima di promettere",
          text: "Vede cosa è libero e cosa è già impegnato per altri ordini.",
        },
      },
    },
    crm: {
      question: "Chi chiamare oggi?",
      answer: "Ogni richiesta con fase, valore e prossima data.",
      things: {
        first: {
          title: "Nessuna richiesta persa",
          text: "Dalla prima telefonata all’ordine. Vede anche quanto lavoro è in arrivo.",
        },
        second: {
          title: "Conoscere già il cliente",
          text: "Indirizzo e termini di pagamento sono salvati nel contatto: nel preventivo non li riscrive.",
        },
        third: {
          title: "Segnare il prossimo passo",
          text: "Chi si fa sentire, ed entro quando? Diventa un’attività con nome e data.",
        },
      },
    },
    contacts: {
      question: "Come si chiamava quel fornitore?",
      answer: "Clienti e fornitori. Li inserisce una volta, valgono ovunque.",
      things: {
        first: {
          title: "Inserire una volta",
          text: "Indirizzo, partita IVA e coordinate bancarie in un posto. Clienti e fornitori hanno elenchi separati.",
        },
        second: {
          title: "Sceglierlo nell’ordine",
          text: "Preventivi e ordini usano lo stesso contatto: niente si scrive due volte.",
        },
        third: {
          title: "Ritrovarlo in fattura",
          text: "Anche lì nome e indirizzo sono già compilati.",
        },
      },
    },
    messenger: {
      question: "Cosa c’è di nuovo oggi?",
      answer: "Le novità di tutte le app, in un elenco.",
      things: {
        first: {
          title: "Saperlo in tempo",
          text: "Quando un contratto sta per rinnovarsi, lo legge qui prima che scada il termine.",
        },
        second: {
          title: "Andare dritti al contratto",
          text: "Un tocco La porta a ciò di cui si tratta.",
        },
        third: {
          title: "Approvare i pagamenti",
          text: "Se una distinta di pagamento aspetta il Suo ok, riceve un messaggio.",
        },
      },
    },
    purchasing: {
      question: "Qualcuno ha ordinato il materiale?",
      answer:
        "Chiedere i prezzi, ordinare, ricevere la merce, controllare la fattura.",
      things: {
        first: {
          title: "Tenere d’occhio gli ordini",
          text: "Ogni ordine con fornitore, importo e data di consegna.",
        },
        second: {
          title: "Ordinare prima di restare senza",
          text: "Quando la scorta scende sotto il minimo, l’articolo compare qui con quantità, fornitore e prezzo.",
        },
        third: {
          title: "Trasformarlo in fattura",
          text: "L’ordine diventa la fattura del fornitore. Nessuno la riscrive.",
        },
      },
    },
    contracts: {
      question: "Qual è l’ultimo giorno per disdire?",
      answer: "Ogni contratto con durata, termine di disdetta e costo al mese.",
      things: {
        first: {
          title: "Vedere le scadenze",
          text: "L’ultimo giorno per disdire è scritto nel contratto. Anche quanto Le costa al mese.",
        },
        second: {
          title: "Ricevere il promemoria",
          text: "Arriva un avviso prima che il termine passi.",
        },
        third: {
          title: "Fatturare la manutenzione",
          text: "Se è uguale ogni mese, la scrive una volta. Poi parte come fattura ricorrente.",
        },
      },
    },
    inventory: {
      question: "Il cavo basta ancora?",
      answer: "Cosa c’è, cosa è impegnato e cosa è in arrivo.",
      things: {
        first: {
          title: "Sapere cosa si ha",
          text: "In magazzino e sul furgone. Quello impegnato per un lavoro non conta più come libero.",
        },
        second: {
          title: "Riordinare in tempo",
          text: "Quando qualcosa scarseggia, compare qui con quantità, fornitore e prezzo. Resta solo da ordinare.",
        },
        third: {
          title: "Sapere cosa è in viaggio",
          text: "L’ordine mostra la data di consegna. Quando la merce arriva, la carica a magazzino.",
        },
      },
    },
    products: {
      question: "Quanto costava, quello?",
      answer: "Articoli, prestazioni e prezzi, uguali per tutti.",
      things: {
        first: {
          title: "Fissare i prezzi una volta",
          text: "La tariffa oraria sta accanto alla presa. I clienti abituali possono avere un listino loro.",
        },
        second: {
          title: "Usarli in un ordine",
          text: "Sceglie l’articolo, scrive la quantità. Il prezzo si compila da solo.",
        },
        third: {
          title: "Vedere anche le scorte",
          text: "Per la merce vede anche quanta ce n’è in magazzino.",
        },
      },
    },
    projects: {
      question: "Chi fa cosa, ed entro quando?",
      answer: "Attività con un nome, una data e le ore lavorate.",
      things: {
        first: {
          title: "Distribuire il lavoro",
          text: "Ogni attività ha un nome e una data. Ore previste e ore fatte stanno una accanto all’altra.",
        },
        second: {
          title: "Segnare le ore",
          text: "Le segna il Suo team, anche dal telefono. In ufficio nessuno ricopia foglietti.",
        },
        third: {
          title: "Fatturare le ore",
          text: "Le ore non fatturate diventano una bozza di fattura. La controlla, poi parte.",
        },
      },
    },
    documents: {
      question: "Dov’è il documento di trasporto?",
      answer: "Al suo posto: con il suo ordine o la sua fattura.",
      things: {
        first: {
          title: "Trovare un file",
          text: "Scrive il nome ed eccolo, insieme alla pratica a cui appartiene.",
        },
        second: {
          title: "Giustificativi con la fattura",
          text: "Il DDT è allegato alla sua fattura.",
        },
        third: {
          title: "Archiviare il firmato",
          text: "La conferma d’ordine firmata è allegata all’ordine, non appesa al muro.",
        },
      },
    },
    hr: {
      question: "Chi c’è lunedì?",
      answer: "Ferie, giorni di scuola, nuove richieste: vede chi manca.",
      things: {
        first: {
          title: "Approvare le ferie",
          text: "Qualcuno chiede, Lei approva. Prima di fare i turni vede chi manca.",
        },
        second: {
          title: "Conoscere il Suo team",
          text: "Mansione, reparto e data di assunzione in un elenco. Chi può accedere lo decide Lei.",
        },
        third: {
          title: "Vedere anche le paghe",
          text: "Importa le paghe preparate dal consulente del lavoro. Lordo, netto e ancora da pagare, mese per mese.",
        },
      },
    },
    payroll: {
      question: "Quanto costa il team al mese?",
      answer:
        "Le paghe del consulente del lavoro e quanto resta ancora da versare.",
      things: {
        first: {
          title: "Importare le paghe",
          text: "Carica il file del consulente del lavoro invece di ricopiarlo. Il calcolo delle paghe resta a lui.",
        },
        second: {
          title: "Paghe accanto agli altri costi",
          text: "Nel conto economico stanno subito sotto il materiale.",
        },
        third: {
          title: "Sapere chi c’è nel team",
          text: "Chi entra e chi esce: è nell’elenco del personale.",
        },
      },
    },
    aiChat: {
      question: "Dov’era, quella cosa?",
      answer:
        "Chieda. L’IA cerca nelle app, risponde e fa quello che Lei approva.",
      things: {
        first: {
          title: "Basta chiedere",
          text: "Scriva come parla. L’IA cerca e Le mostra dove ha trovato la risposta.",
        },
        second: {
          title: "L’ultima parola è Sua",
          text: "Decide Lei dove l’IA deve prima chiedere. Qui aspetta il Suo sì. Provi.",
        },
        third: {
          title: "Ogni mattina, cosa c’è da fare",
          text: "Quello che si ripete segue un calendario, anche quando nessuno ci pensa.",
        },
      },
    },
  },
};
