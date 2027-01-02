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
      description: "L'azienda per cui riordini la merce.",
      placeholder: "Scegli un'azienda",
    },
    warehouseId: {
      label: "Magazzino",
      description: "Il magazzino per cui si ordina la merce.",
      placeholder: "Scegli un magazzino",
    },
    productId: {
      label: "Prodotto",
      description: "Il prodotto a cui si applica la regola.",
      placeholder: "Scegli un prodotto",
    },
    vendorId: {
      label: "Fornitore",
      description: "Mostra solo i prodotti ordinati a questo fornitore.",
      placeholder: "Scegli un fornitore",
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
    onOrder: "Ordinato o in arrivo",
    projected: "Dopo le consegne",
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
    title: "Da riordinare",
    titleShort: "Da riordinare",
    description: "Prodotti sotto la scorta minima, quanto ordinare e da chi.",
    success: {
      title: "Riapprovvigionamento caricato",
      description: "Questi prodotti vanno riordinati.",
    },
    widget: {
      configuredQuantity: "Quantità di riordino impostata: {{quantity}}",
      orderAll: "Ordina tutto",
      order: "Ordina",
      empty:
        "Niente da riordinare. Ogni prodotto con una regola è sopra la sua scorta minima.",
      noVendor: "Nessun fornitore",
      noCompany: "Non fa ancora parte di nessuna azienda.",
      onOrderNote:
        "Qui vedi i prodotti con una scorta minima. Contano gli ordini aperti, le bozze e i trasferimenti in arrivo.",
      presetNoVendor: "Senza fornitore",
      rules: "Regole di riordino",
      vendorPrices: "Listini fornitori",
      leadTime: "{{days}} giorni",
      addPrice: "Aggiungi prezzo fornitore",
    },
  },
  order: {
    title: "Ordina questi prodotti",
    titleShort: "Ordina",
    description: "Ricevi una bozza d'ordine per fornitore e magazzino.",
    consequence:
      "Le bozze non vengono inviate. Controllale e inviale da Acquisti.",
    success: {
      title: "Bozze di ordini d'acquisto create",
      description: "Prossimo passo: controllare e inviare da Acquisti.",
    },
    response: {
      orders: "Bozze di ordini d'acquisto",
      poId: "Ordine d'acquisto",
      poNumber: "Numero ordine",
      vendorName: "Fornitore",
      warehouseName: "Magazzino",
      lineCount: "prodotti",
      total: "Totale",
      currency: "Valuta",
      withoutVendor: "Non ordinato: nessun fornitore",
    },
    widget: {
      net: "{{amount}} + IVA",
      gross: "{{amount}} IVA inclusa",
      createdOne: "Una bozza d'ordine è pronta",
      created: "Bozze d'ordine create: {{count}}",
      none: "Niente da ordinare. Ogni prodotto con una regola è coperto.",
      open: "Apri",
      skipped: "Prodotti saltati. Aggiungi prima un prezzo del fornitore:",
      submit: "Crea bozze d'ordine",
      submitOne: "Crea bozza d'ordine",
      products: {
        one: "{{count}} prodotto",
        few: "{{count}} prodotti",
        many: "{{count}} prodotti",
        other: "{{count}} prodotti",
      },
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
        "Nessuna regola di riordino. Aggiungine una, così il sistema sa quando proporre un ordine.",
      noCompany: "Non fa ancora parte di nessuna azienda.",
      below: "Sotto la scorta minima",
    },
  },
  reorderRuleSet: {
    title: "Imposta regola di riordino",
    titleShort: "Regola di riordino",
    description:
      "Imposta la scorta minima e la quantità da ordinare di un prodotto in un magazzino.",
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
      title: "Controlla i dati",
      description: "Uno o più campi mancano o non sono validi.",
    },
    network: {
      title: "Problema di connessione",
      description: "Il server non è raggiungibile. Riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per gestire il riapprovvigionamento.",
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
      description: "La richiesta non è andata a buon fine. Riprova.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Qualcosa è andato storto. Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Prima salva o scarta le modifiche.",
    },
    conflict: {
      title: "Conflitto",
      description:
        "I dati sono cambiati nel frattempo. Ricarica i dati e riprova.",
    },
    noVendor:
      "Manca il prezzo del fornitore per {{products}}. Aggiungilo e poi riprova a ordinare.",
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
