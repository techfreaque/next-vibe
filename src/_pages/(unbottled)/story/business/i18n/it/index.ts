import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Contabilità e gestione aziendale con {{appName}}",
    category: "Software aziendale",
    description:
      "Fatture, acquisti, riconciliazione bancaria, contabilità, IVA, CRM, cassa, magazzino, progetti e personale in un’unica suite next-vibe sul tuo server.",
  },
  hero: {
    label: "Contabilità e gestione aziendale",
    title: "Riprenditi le serate dopo il lavoro",
    subtitle:
      "Chiudi il negozio e ti restano da emettere le fatture, sistemare quelle dei fornitori, controllare i bonifici e preparare i dati per le imposte.",
    demo: "Esplora l’azienda di esempio",
    start: "Scopri come iniziare",
  },
  launcher: {
    hint: "Tocca un’app per andarci",
  },
  workflow: {
    title: "Dalla vendita alla contabilità",
    intro:
      "Tutte le app del launcher qui sopra, ordinate per il lavoro che svolgono. Gli esempi mostrano le schermate vere con i dati di una falegnameria immaginaria.",
    sample: "Dati di esempio · Sola lettura",
  },
  features: {
    contracts: {
      title: "Controlla le scadenze di preavviso",
      subline:
        "Contratti con clienti e fornitori, con scadenza, preavviso e costi mensili.",
      body: "Apri il contratto dall’elenco quando devi rinnovarlo o disdirlo.",
      cta: "Vedi i contratti",
    },
    payroll: {
      title: "Controlla gli stipendi ancora da pagare",
      subline:
        "I prospetti paga importati mostrano l’importo netto e il saldo da pagare.",
      body: "Controlla ogni prospetto e registra i pagamenti man mano che li effettui.",
      cta: "Vedi i prospetti paga",
    },
    invoices: {
      title: "Scopri chi deve ancora pagare",
      subline: "Emetti fatture e controlla i pagamenti ancora in sospeso.",
      body: "Trasforma un preventivo in fattura e registra gli incassi man mano che arrivano. Nell’elenco trovi scadenza e importo residuo di ogni fattura.",
      cta: "Vedi le fatture da incassare",
    },
    bills: {
      title: "Tieni d’occhio le scadenze",
      subline:
        "Controlla fatture, date di scadenza e importi da pagare in un’unica vista.",
      body: "Registra la fattura del fornitore e approvala prima di contabilizzarla. Prima del bonifico verifica quanto resta da pagare.",
      cta: "Controlla i saldi dei fornitori",
    },
    bank: {
      title: "Abbina movimenti e fatture",
      subline:
        "Collega i movimenti bancari alle fatture di clienti e fornitori.",
      body: "Importa un estratto conto o sincronizza i movimenti di una banca supportata. Confronta gli abbinamenti proposti con i documenti prima di confermarli.",
      cta: "Esamina i movimenti di esempio",
    },
    reports: {
      title: "Calcola quanto ti resta",
      subline:
        "Consulta ricavi, costi e risultato del periodo che ti interessa.",
      body: "I report utilizzano le registrazioni già contabilizzate. A fine mese puoi consultare lo stato patrimoniale o il riepilogo IVA.",
      cta: "Apri il conto economico",
    },
    crm: {
      title: "Ricontatta il cliente al momento giusto",
      subline:
        "Vedi quali trattative sono in corso e quando risentire ciascun cliente.",
      body: "Annota quello che cerca il cliente e aggiorna la fase della trattativa. Quando è il momento, genera il preventivo a partire dall’opportunità.",
      cta: "Controlla le trattative aperte",
    },
    pos: {
      title: "Ritrova le vendite in cassa",
      subline: "Registra gli articoli, incassa e consulta le vendite concluse.",
      body: "Apri una sessione di cassa e aggiungi i prodotti all’ordine. Dopo l’incasso ritrovi la vendita nello storico tramite il numero della ricevuta.",
      cta: "Vedi le vendite concluse",
    },
    projects: {
      title: "Scopri dove vanno le ore",
      subline:
        "Ogni attività mostra chi ci lavora, la scadenza e le ore registrate rispetto a quelle previste.",
      body: "Organizza il lavoro su una bacheca delle attività e registra il tempo mentre lavori. A lavoro finito, fattura le ore direttamente dal progetto.",
      cta: "Vedi l’elenco attività",
    },
    employees: {
      title: "Tutta la squadra in un elenco",
      subline: "Mansione, reparto e tipo di contratto di chi lavora per te.",
      body: "Inserisci il personale, raggruppalo per reparto e approva le richieste di ferie. L’accesso lo riceve solo chi ne ha bisogno.",
      cta: "Vedi l’elenco del personale",
    },
    salesOrders: {
      title: "Venduto ma non ancora fatturato?",
      subline: "Ogni ordine mostra la data di consegna e se è già fatturato.",
      body: "Trasforma un preventivo accettato in ordine, consegna e fattura ciò che è uscito. Nessuna consegna resta senza fattura.",
      cta: "Vedi gli ordini aperti",
    },
    contacts: {
      title: "Ogni cliente e fornitore, una volta sola",
      subline:
        "Un elenco con indirizzo, partita IVA, termini di pagamento e coordinate bancarie.",
      body: "Clienti e fornitori stanno nello stesso elenco, così fatture attive e passive usano sempre gli stessi dati. Un filtro mostra solo una parte.",
      cta: "Sfoglia la rubrica",
    },
    purchasing: {
      title: "Ordina ai fornitori, segui la consegna",
      subline:
        "Ogni ordine d’acquisto mostra fornitore, totale e data di arrivo della merce.",
      body: "Invia l’ordine, registra l’arrivo della merce e abbina la fattura del fornitore. Vedi subito cosa è ancora in viaggio.",
      cta: "Vedi gli ordini d’acquisto",
    },
    expenses: {
      title: "Entrano gli scontrini, esce il rimborso",
      subline:
        "Il personale consegna gli scontrini, tu approvi, contabilità e rimborso seguono.",
      body: "Un dipendente raccoglie gli scontrini in una nota spese. Tu la approvi o la rifiuti, la registri e la segni come rimborsata.",
      cta: "Vedi le note spese",
    },
    tax: {
      title: "La liquidazione IVA, già sommata",
      subline:
        "IVA sulle vendite, IVA sugli acquisti e quanto devi, dalle registrazioni fatte.",
      body: "Scegli il periodo e i numeri ci sono. I paesi con un profilo integrato hanno il modulo ufficiale, gli altri un riepilogo chiaro per aliquota.",
      cta: "Controlla i numeri IVA",
    },
    products: {
      title: "Un solo listino per tutto",
      subline: "Prodotti, servizi e prezzi, uguali in fattura e in cassa.",
      body: "Imposta il prezzo una volta e compare su preventivo, fattura e al banco. I servizi come il montaggio si fatturano a ore.",
      cta: "Vedi i prodotti",
    },
    inventory: {
      title: "Guarda cosa resta prima di promettere",
      subline:
        "Giacenza, riservato, ordinato e disponibile per ogni articolo, con avviso di scorta bassa.",
      body: "Le giacenze si muovono a ogni arrivo, vendita o trasferimento. Gli articoli sotto il punto di riordino saltano subito all’occhio.",
      cta: "Vedi le giacenze",
    },
    documents: {
      title: "Ogni carta accanto alla sua pratica",
      subline:
        "Ordini firmati, documenti di trasporto e fatture fornitori, archiviati con il record giusto.",
      body: "Allega un file a un ordine, una fattura o un contatto e ritrovalo in un unico elenco. Se il commercialista chiede qualcosa, filtri per tipo di record.",
      cta: "Vedi l’elenco dei file",
    },
    notifications: {
      title: "Un promemoria prima della scadenza",
      subline:
        "Un avviso prima che un contratto con un cliente finisca o inizi il preavviso.",
      body: "Le notifiche raccolgono ciò che richiede la tua attenzione, le non lette in cima. Decidi in tempo, non a cose fatte.",
      cta: "Vedi le notifiche",
    },
    newsletter: {
      title: "Chi riceve la tua newsletter?",
      subline: "Trova chi si è iscritto alla newsletter della tua azienda.",
      body: "Prima di preparare una campagna, controlla il numero dei destinatari e la loro lingua.",
      cta: "Guarda la lista dei destinatari",
    },
    support: {
      title: "Aiuto quando ti blocchi",
      subline:
        "Fai una domanda al nostro team e segui il ticket fino alla soluzione.",
      body: "Ogni domanda diventa un ticket con tutta la cronologia. Vedi subito quando una risposta ti aspetta.",
      cta: "Vedi l’elenco dei ticket",
    },
    settings: {
      title: "I dati aziendali in un solo posto",
      subline:
        "Ragione sociale, partita IVA, paese, valuta e contatti usati dai tuoi documenti.",
      body: "Compila il profilo aziendale una volta e ogni fattura e report lo userà. Membri del team e campi personalizzati sono nella stessa app.",
      cta: "Vedi il profilo aziendale",
    },
    chat: {
      title: "Chiedi invece di cliccare",
      subline:
        "Chiedi con parole tue e l’IA avvia lo strumento giusto al posto tuo.",
      body: "Qui qualcuno chiede quali fatture sono ancora aperte e riceve il vero elenco delle fatture. Scegli modelli tradizionali, aperti o senza censura, con il filtro che vuoi.",
      cta: "Vedi la chat",
    },
  },
  groups: {
    sell: {
      label: "Vendite",
      title: "Prendi il lavoro, incassa",
      intro:
        "Segui ogni trattativa, tieni tutti i clienti in un’unica rubrica e trasforma gli ordini consegnati in fatture.",
    },
    buy: {
      label: "Acquisti",
      title: "Ordina, ricevi, paga",
      intro:
        "Manda gli ordini ai fornitori, registra le loro fatture e rimborsa gli scontrini che ti consegna il personale.",
    },
    books: {
      label: "Soldi e contabilità",
      title: "Numeri pronti per il fisco",
      intro:
        "Abbina i movimenti bancari a fatture e bollette, leggi il conto economico e controlla l’IVA dalle stesse registrazioni.",
    },
    shop: {
      label: "Negozio e magazzino",
      title: "Cassa e giacenze che tornano",
      intro:
        "Batti le vendite in cassa, tieni un solo elenco prodotti per negozio e fatture e guarda cosa resta in magazzino.",
    },
    team: {
      label: "Squadra e progetti",
      title: "Pianifica il lavoro, aggiorna la squadra",
      intro:
        "Attività e ore per progetto, schede del personale con le ferie, tutti i documenti allegati e le richieste dei clienti in attesa.",
    },
    workspace: {
      label: "Sempre a portata di mano",
      title: "Chat e impostazioni incluse",
      intro:
        "Chiedi a un modello di IA quando ti blocchi e gestisci profilo, accesso e pagamenti in un unico posto.",
    },
  },
  coverage: {
    title: "Disponibilità per paese",
    tax: {
      title: "Profili fiscali nazionali",
      body: "Sono disponibili profili con regole IVA e formati di report locali per {{countries}}. Negli altri paesi si usa un profilo generico.",
    },
    einvoice: {
      title: "Fatture elettroniche",
      body: "Esporta i file XML in formato Peppol o XRechnung. Puoi provare l’invio Peppol in locale. Per consegnare una fattura sulla rete Peppol serve un fornitore attivo.",
    },
    banks: {
      title: "Collegamenti bancari",
      body: "Enable Banking mostra le banche disponibili per paese e tipo di conto. Cerca il tuo conto aziendale o personale nel menu di collegamento. Se non è disponibile, importa un estratto conto.",
    },
  },
  start: {
    title: "Prepara il sistema per la tua impresa",
    intro:
      "Installa il programma sul tuo server. Se ti interessano anche la chat e gli strumenti di IA di unbottled.ai, consulta i piani a crediti dedicati.",
    selfHostTitle: "Software sul tuo server",
    selfHostBody:
      "Installare il programma sul proprio server non comporta costi di licenza. L’hosting e gli eventuali servizi esterni possono avere costi propri.",
    selfHostCta: "Consulta la guida all’installazione",
    plansTitle: "Piani IA facoltativi",
    plansBody:
      "Il piano IA {{plan}} costa {{price}} al mese. Nella pagina delle tariffe trovi i crediti inclusi e le opzioni di fatturazione.",
    plansCta: "Confronta i piani IA",
  },
  help: {
    title: "Dubbi sull’installazione?",
    body: "Dicci in quale paese lavori e quali fatture, estratti conto o report devi gestire.",
  },
  sample: {
    account: "Conto aziendale",
    sales: "Vendita mobili",
    materials: "Materiali e forniture",
    stage: "Preventivo inviato",
    opportunity: "Mobili da sala da pranzo",
    terminal: "Cassa del negozio",
    project: "Showroom Casa Riva",
    taskTable: "Costruire il tavolo in rovere",
    taskDelivery: "Consegna e montaggio",
    carpenter: "Falegname",
    shopAssistant: "Commessa",
    workshop: "Laboratorio",
    shop: "Negozio",
    expenseTrip: "Fiera del legno, treno e hotel",
    expenseSupplies: "Colla e carta vetrata",
    productTable: "Tavolo da pranzo in rovere",
    productBench: "Panca in rovere",
    unitPiece: "pezzo",
    unitHour: "ora",
    stockBoards: "Tavole di rovere, 27 mm",
    warehouse: "Magazzino del laboratorio",
    documentSigned: "Firmato dal cliente",
    documentDelivery: "DDT allegato",
    notifyEndingTitle:
      "Il contratto di assistenza con Casa Riva sta per scadere",
    notifyEndingBody: "Scade il 31 gennaio. Rinnovalo o lascialo scadere.",
    notifyNoticeTitle: "Inizia il preavviso per Atelier Nora",
    notifyNoticeBody: "Disdici entro il 15 gennaio se non vuoi che si rinnovi.",
    ticketTitle: "Come aggiungo un secondo magazzino?",
    ticketReply:
      "Apri Inventario, poi Impostazioni e Magazzini, e aggiungi lì quello nuovo.",
    chatQuestion: "Quali fatture ai clienti sono ancora aperte?",
  },
};
