import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "magazzino",
    replenishment: "riapprovvigionamento",
    reorderRule: "punto di riordino",
  },
  fields: {
    companyId: {
      label: "Azienda",
      description: "L'azienda di cui riassortisce le scorte.",
      placeholder: "Selezioni un'azienda",
    },
    warehouseId: {
      label: "Magazzino",
      description: "Il magazzino per cui si ordina la merce.",
      placeholder: "Selezioni un magazzino",
    },
    productId: {
      label: "Prodotto",
      description: "Il prodotto a cui si applica la regola.",
      placeholder: "Selezioni un prodotto",
    },
    vendorId: {
      label: "Fornitore",
      description: "Mostra solo i prodotti ordinati a questo fornitore.",
      placeholder: "Selezioni un fornitore",
    },
    noVendor: {
      label: "Senza fornitore",
      description: "Mostra solo i prodotti senza un prezzo fornitore valido.",
    },
    search: {
      label: "Cerca",
      description: "Nome prodotto, SKU o magazzino.",
      placeholder: "Cerca prodotti",
    },
    reorderPoint: {
      label: "Scorta minima",
      description:
        "Riordina quando la giacenza prevista (disponibile meno impegnato più in ordine) scende sotto questo valore. Vuoto elimina la regola.",
      placeholder: "20",
    },
    reorderQuantity: {
      label: "Quantità da ordinare",
      description:
        "Quantità minima per ogni ordine. Se manca di più per arrivare alla scorta minima, il riapprovvigionamento ordina di più.",
      placeholder: "50",
    },
    stockLevelIds: {
      label: "Righe da ordinare",
      description:
        "Le righe del report da ordinare. Vuoto ordina tutte le righe con un fornitore.",
    },
  },
  response: {
    id: "ID",
    productName: "Prodotto",
    sku: "SKU",
    warehouseName: "Magazzino",
    onHand: "Giacenza",
    reserved: "Impegnato",
    onOrder: "In ordine",
    projected: "Previsto",
    reorderPoint: "Minimo",
    reorderQuantity: "Quantità da ordinare",
    suggestedQuantity: "Da ordinare",
    vendorName: "Fornitore",
    unitPrice: "Prezzo unitario",
    currency: "Valuta",
    leadTimeDays: "Tempo di consegna (giorni)",
    expectedDate: "Arrivo previsto",
    noVendor: "Nessun fornitore",
    canWrite: "Modificabile",
    hasRule: "Regola impostata",
  },
  report: {
    title: "Riapprovvigionamento",
    titleShort: "Riapprovvigionamento",
    description:
      "I prodotti con giacenza prevista sotto la scorta minima, con quantità da ordinare, fornitore e arrivo previsto.",
    success: {
      title: "Riapprovvigionamento caricato",
      description: "Questi prodotti vanno riordinati.",
    },
    widget: {
      orderAll: "Ordina tutto",
      order: "Ordina",
      empty:
        "Niente da riordinare. Ogni prodotto con una regola è sopra la sua scorta minima.",
      noVendor: "Nessun fornitore",
      noCompany: "Non fa ancora parte di nessuna azienda.",
      onOrderNote:
        "«In ordine» conta gli ordini d'acquisto aperti, bozze comprese: ordinare due volte non raddoppia la quantità.",
      presetNoVendor: "Senza fornitore",
      rules: "Regole di riordino",
      vendorPrices: "Listini fornitori",
      leadTime: "{{days}} giorni",
    },
  },
  order: {
    title: "Ordina il riapprovvigionamento",
    titleShort: "Ordina",
    description:
      "Crea bozze di ordini d'acquisto per le quantità suggerite: una per fornitore, magazzino e valuta, al prezzo del fornitore.",
    consequence:
      "Le bozze non vengono inviate. Le controlli e le invii da Acquisti.",
    success: {
      title: "Bozze di ordini d'acquisto create",
      description: "Le controlli e le invii da Acquisti.",
    },
    response: {
      orders: "Bozze di ordini d'acquisto",
      poId: "Ordine d'acquisto",
      poNumber: "Numero ordine",
      vendorName: "Fornitore",
      warehouseName: "Magazzino",
      lineCount: "Righe",
      total: "Totale",
      currency: "Valuta",
      withoutVendor: "Non ordinato: nessun fornitore",
    },
    widget: {
      created: "{{count}} bozze di ordini d'acquisto create",
      none: "Niente da ordinare. Ogni prodotto con una regola è coperto.",
      open: "Apri",
      skipped: "Saltati, aggiunga prima un prezzo fornitore:",
    },
  },
  reorderRuleList: {
    title: "Regole di riordino",
    titleShort: "Regole di riordino",
    description:
      "Scorta minima e quantità da ordinare per prodotto e magazzino. Il riapprovvigionamento propone gli ordini in base a queste regole.",
    success: {
      title: "Regole di riordino caricate",
      description: "Le regole di riordino sono aggiornate.",
    },
    widget: {
      add: "Aggiungi regola",
      edit: "Modifica",
      remove: "Rimuovi",
      empty:
        "Nessuna regola di riordino. Ne aggiunga una, così il riapprovvigionamento sa quando ordinare.",
      noCompany: "Non fa ancora parte di nessuna azienda.",
      below: "Sotto la scorta minima",
    },
  },
  reorderRuleSet: {
    title: "Imposta regola di riordino",
    titleShort: "Regola di riordino",
    description:
      "Imposti scorta minima e quantità da ordinare di un prodotto in un magazzino.",
    success: {
      title: "Regola di riordino salvata",
      description:
        "Il riapprovvigionamento usa la nuova scorta minima e la nuova quantità da ordinare.",
    },
  },
  widget: {
    back: "Indietro",
    cancel: "Annulla",
    save: "Salva regola",
  },
  errors: {
    validation: {
      title: "Controlli i dati",
      description: "Uno o più campi mancano o non sono validi.",
    },
    network: {
      title: "Problema di connessione",
      description: "Il server non è raggiungibile. Riprovi.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Acceda per gestire il riapprovvigionamento.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Serve il permesso di scrittura sul magazzino di questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description: "Questo record non esiste o appartiene a un'altra azienda.",
    },
    server: {
      title: "Errore del server",
      description: "La richiesta non è andata a buon fine. Riprovi.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Qualcosa è andato storto. Riprovi.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Prima salvi o annulli le modifiche.",
    },
    conflict: {
      title: "Conflitto",
      description: "I dati sono cambiati nel frattempo. Ricarichi e riprovi.",
    },
    noVendor:
      "Nessun prezzo fornitore per: {{products}}. Aggiunga prima un prezzo fornitore, poi ordini di nuovo.",
    warehouseNotFound:
      "Questo magazzino non esiste, è inattivo o appartiene a un'altra azienda.",
    productNotFound:
      "Questo prodotto non esiste o appartiene a un'altra azienda.",
    invalidRule: "Per la quantità da ordinare serve una scorta minima.",
    noCompany: "Non fa ancora parte di nessuna azienda.",
    orderFailed:
      "Impossibile creare la bozza d'ordine per {{vendor}}: {{reason}}",
  },
};
