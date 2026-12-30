import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    sales: "Vendite",
    commission: "Provvigioni",
  },
  enums: {
    basis: {
      invoiced: "Alla fatturazione",
      paid: "All'incasso",
    },
    source: {
      opportunity: "Responsabile dell'opportunità CRM",
      salesOrder: "Autore dell'ordine di vendita",
      none: "Nessun venditore",
    },
    action: {
      save: "Salva piano",
      remove: "Rimuovi piano",
    },
  },
  report: {
    title: "Provvigioni di vendita",
    titleShort: "Provvigioni",
    description:
      "Scopri quanto ha maturato ogni venditore nel periodo: sottrai le note di credito per resi dalle vendite nette fatturate e moltiplica il risultato per la sua percentuale di provvigione.",
    submit: "Calcola provvigioni",
    success: "Provvigioni calcolate",
    howItWorks:
      "Il venditore è il responsabile dell'opportunità CRM, altrimenti chi ha creato l'ordine di vendita. Le note di credito riducono la provvigione del venditore originale nel mese di emissione. Importi al netto dell'IVA.",
    ownOnly: "Vedi solo la tua provvigione.",
    unattributedNote:
      "{{count}} fatture non hanno un venditore. Creale da un'opportunità CRM o da un ordine di vendita per assegnarne uno.",
    withoutPlanNote:
      "{{count}} venditori non hanno un piano provvigionale né un'aliquota predefinita aziendale. La loro provvigione risulta 0.",
    noSales: "Nessuna fattura o nota di credito in questo periodo.",
    unattributed: "Nessun venditore",
    noPlan: "Nessun piano",
    creditNote: "nota di credito",
  },
  plan: {
    title: "Piano provvigionale",
    titleShort: "Piano",
    description:
      "Imposta l'aliquota provvigionale di un venditore, oppure quella predefinita dell'azienda per chi non ha un piano proprio.",
    submit: "Salva",
    success: "Piani provvigionali aggiornati",
    companyDefault: "Predefinito aziendale",
    noPlans: "Ancora nessun piano provvigionale.",
    everyone: "Tutti quelli senza una percentuale propria",
  },
  fields: {
    currency: "Valuta",
    invoiceCount: "Numero di fatture",
    creditNoteCount: "Numero di note di credito",
    plan: "Piano commissioni",
    companyId: "Azienda",
    from: "Dal",
    fromHelp: "Vuoto: primo giorno del mese corrente.",
    to: "Al",
    reportCompanyName: "Azienda",
    ownOnly: "Solo la propria provvigione",
    salespeople: "Provvigioni per venditore",
    totals: "Totale",
    unattributedCount: "Fatture senza venditore",
    withoutPlanCount: "Venditori senza piano",
    documents: "Fatture e note di credito",
    salesperson: "Venditore",
    salespersonUserId: "Venditore (ID utente)",
    salespersonHelp:
      "Scegli un membro dell'azienda. Lascia il campo vuoto per impostare la percentuale aziendale per chi non ha un piano proprio.",
    action: "Azione",
    ratePercent: "Aliquota",
    ratePercentHelp:
      "Percentuale delle vendite nette (IVA esclusa), da 0 a 100.",
    basis: "Maturata",
    basisHelp:
      "Alla fatturazione: conta nel mese della data fattura. All'incasso: conta nel mese in cui la fattura è pagata per intero.",
    plans: "Piani provvigionali",
    updatedAt: "Ultima modifica",
    invoicedNet: "Fatturato (netto)",
    creditedNet: "Note di credito (netto)",
    commissionBase: "Base provvigionale",
    commission: "Provvigione",
    invoiceNumber: "Numero",
    invoiceDate: "Data",
    paidDate: "Pagata il",
    source: "Assegnato da",
    net: "Netto",
  },
  errors: {
    validation: {
      title: "Controlla i dati",
      description: "Alcuni valori mancano o non sono validi.",
    },
    network: {
      title: "Problema di connessione",
      description: "La richiesta non ha raggiunto il server. Riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per vedere le provvigioni.",
    },
    forbidden: {
      title: "Nessun accesso",
      description: "Il tuo ruolo in questa azienda non lo consente.",
    },
    notFound: {
      title: "Non trovato",
      description: "L'azienda non esiste qui.",
    },
    server: {
      title: "Errore del server",
      description: "Il calcolo non è riuscito. Riprova più tardi.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Qualcosa è andato storto. Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Prima salva o annulla le modifiche.",
    },
    conflict: {
      title: "Conflitto",
      description:
        "Qualcuno l'ha modificato nello stesso momento. Ricarica e riprova.",
    },
    invalidRange: "La data di fine è precedente a quella di inizio.",
    rateRequired: "Inserisci un'aliquota per salvare il piano.",
    notMember: "Questa persona non è un membro attivo dell'azienda.",
  },
};
