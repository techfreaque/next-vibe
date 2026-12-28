import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "acquisti",
    vendorPrice: "listino fornitore",
  },
  fields: {
    companyId: {
      label: "Azienda",
      description: "L'azienda di cui gestisce i listini fornitori.",
      placeholder: "Selezioni un'azienda",
    },
    vendorId: {
      label: "Fornitore",
      description: "Il fornitore da cui acquista questo prodotto.",
      placeholder: "Selezioni un fornitore",
    },
    productId: {
      label: "Prodotto",
      description: "Il prodotto che acquista da questo fornitore.",
      placeholder: "Selezioni un prodotto",
    },
    vendorProductCode: {
      label: "Codice articolo fornitore",
      description: "Il codice articolo del fornitore, riportato sull'ordine.",
      placeholder: "es. ACM-4711",
    },
    vendorProductName: {
      label: "Descrizione articolo fornitore",
      description: "Il nome che il fornitore usa per questo prodotto.",
      placeholder: "es. Sedia da ufficio, nera",
    },
    currency: {
      label: "Valuta",
      description: "Valuta del prezzo. Di default quella del fornitore.",
      placeholder: "EUR",
    },
    price: {
      label: "Prezzo unitario",
      description: "Prezzo netto per unità a partire da questa quantità.",
      placeholder: "0.00",
    },
    minQuantity: {
      label: "Quantità minima",
      description:
        "Il prezzo vale da questa quantità in su. Il riapprovvigionamento non ordina mai di meno.",
      placeholder: "1",
    },
    leadTimeDays: {
      label: "Tempo di consegna (giorni)",
      description: "Giorni dall'ordine alla consegna.",
      placeholder: "0",
    },
    isPreferred: {
      label: "Fornitore preferito",
      description:
        "Il riapprovvigionamento ordina prima da questo fornitore. Per ogni prodotto può esserci un solo fornitore preferito.",
    },
    validFrom: {
      label: "Valido dal",
      description: "Primo giorno di validità del prezzo. Vuoto: già valido.",
    },
    validTo: {
      label: "Valido fino al",
      description:
        "Ultimo giorno di validità del prezzo. Vuoto: senza scadenza.",
    },
    search: {
      label: "Cerca",
      description: "Fornitore, prodotto o codice articolo fornitore.",
      placeholder: "Cerca prezzi",
    },
    includeArchived: {
      label: "Mostra archiviati",
      description: "Includa anche i prezzi archiviati.",
    },
    priceId: {
      label: "Prezzo fornitore",
      description: "Il prezzo fornitore da modificare.",
    },
  },
  response: {
    id: "ID",
    vendorName: "Fornitore",
    productName: "Prodotto",
    isActive: "Attivo",
    canWrite: "Modificabile",
    total: "Prezzi",
  },
  list: {
    title: "Listini fornitori",
    titleShort: "Listini fornitori",
    description:
      "Quanto chiede ogni fornitore per prodotto, da quale quantità e in quanto tempo consegna.",
    success: {
      title: "Listini fornitori caricati",
      description: "I prezzi dei fornitori sono aggiornati.",
    },
    widget: {
      add: "Aggiungi prezzo fornitore",
      edit: "Modifica",
      archive: "Archivia",
      empty:
        "Nessun prezzo fornitore. Ne aggiunga uno, così ordini d'acquisto e riapprovvigionamento sanno quanto pagare.",
      preferred: "Preferito",
      archived: "Archiviato",
      expired: "Scaduto",
      fromQuantity: "da {{quantity}}",
      leadTime: "{{days}} giorni",
      validRange: "dal {{from}} al {{to}}",
      validFromOnly: "dal {{from}}",
      validToOnly: "fino al {{to}}",
      always: "Sempre valido",
      noCompany: "Non fa ancora parte di nessuna azienda.",
      panelTitle: "Listini fornitori",
    },
  },
  create: {
    title: "Aggiungi prezzo fornitore",
    titleShort: "Nuovo prezzo fornitore",
    description:
      "Registri quanto chiede un fornitore per un prodotto. Lo usano le righe degli ordini d'acquisto e il riapprovvigionamento.",
    success: {
      title: "Prezzo fornitore salvato",
      description:
        "Le nuove righe d'ordine per questo prodotto usano questo prezzo.",
    },
  },
  update: {
    title: "Modifica prezzo fornitore",
    titleShort: "Modifica prezzo",
    description: "Cambi prezzo, quantità, tempo di consegna o validità.",
    success: {
      title: "Prezzo fornitore aggiornato",
      description: "La modifica vale per le nuove righe d'ordine.",
    },
  },
  archive: {
    title: "Archivia prezzo fornitore",
    titleShort: "Archivia",
    description: "Non usare più questo prezzo per i nuovi ordini.",
    consequence:
      "Gli ordini d'acquisto esistenti mantengono i loro prezzi. Le nuove righe e il riapprovvigionamento ignorano questo prezzo.",
    success: {
      title: "Prezzo fornitore archiviato",
      description: "I nuovi ordini non usano più questo prezzo.",
    },
  },
  widget: {
    back: "Indietro",
    cancel: "Annulla",
    create: "Salva prezzo",
    save: "Salva modifiche",
    more: "Codice fornitore, quantità minima e date",
  },
  errors: {
    validation: {
      title: "Controlli il prezzo",
      description: "Uno o più campi mancano o non sono validi.",
    },
    network: {
      title: "Problema di connessione",
      description: "Il server non è raggiungibile. Riprovi.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Acceda per gestire i prezzi dei fornitori.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Serve il permesso di scrittura sugli acquisti di questa azienda.",
    },
    notFound: {
      title: "Prezzo fornitore non trovato",
      description:
        "Questo prezzo fornitore non esiste o appartiene a un'altra azienda.",
    },
    server: {
      title: "Errore del server",
      description:
        "Non è stato possibile salvare il prezzo fornitore. Riprovi.",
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
      description:
        "Il prezzo fornitore è stato modificato nel frattempo. Ricarichi e riprovi.",
    },
    vendorNotFound:
      "Questo fornitore non esiste, è inattivo o appartiene a un'altra azienda.",
    productNotFound:
      "Questo prodotto non esiste o appartiene a un'altra azienda.",
    invalidValidity:
      "La data di fine deve essere uguale o successiva alla data di inizio.",
    noCompany: "Non fa ancora parte di nessuna azienda.",
  },
};
