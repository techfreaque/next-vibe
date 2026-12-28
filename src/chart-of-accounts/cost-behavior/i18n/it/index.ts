import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Contabilità",
    reports: "Report",
    costs: "Costi",
  },
  enums: {
    costBehavior: {
      variable: "Costo variabile",
      fixed: "Costo fisso",
      excluded: "Escluso",
    },
    costClass: {
      direct: "Costo diretto",
      indirect: "Costo indiretto",
    },
    choice: {
      automatic: "Automatico (dal tipo di conto)",
    },
    role: {
      revenue: "Ricavi",
    },
    status: {
      reached: "Punto di pareggio raggiunto",
      notReached: "Sotto il punto di pareggio",
      noContribution: "I costi variabili assorbono tutti i ricavi",
      noRevenue: "Nessun ricavo in questo periodo",
    },
  },
  report: {
    title: "Punto di pareggio e margine di contribuzione",
    titleShort: "Punto di pareggio",
    description:
      "Quanti ricavi coprono i costi fissi, quanto rende ogni vendita e quanto sei sopra o sotto quella soglia.",
    submit: "Calcola",
    success: "Punto di pareggio calcolato",
    suggestedNote:
      "{{count}} conti usano la classificazione automatica. Controllali perché i numeri rispecchino come si comportano davvero i tuoi costi.",
    noMovements: "Nessuna registrazione di ricavi o costi in questo periodo.",
    accountsTitle: "Conti del periodo",
    automatic: "automatico",
  },
  classify: {
    title: "Classifica un conto di costo",
    titleShort: "Classifica costo",
    description:
      "Indica se un conto è un costo variabile, fisso o escluso dal punto di pareggio, e se è un costo diretto o indiretto.",
    submit: "Salva classificazione",
    success: "Classificazione salvata",
    revenueRule:
      "I conti di ricavo si contano o si escludono e non hanno una natura di costo.",
  },
  fields: {
    currencyPlaceholder: "Valuta dell'azienda",
    moreOptions: "Altre opzioni",
    companyId: "Azienda",
    from: "Dal",
    to: "Al",
    currency: "Valuta",
    currencyHelp: "Lascia vuoto per la valuta aziendale.",
    dimensionId: "Centro di costo o progetto",
    dimensionHelp:
      "Solo le registrazioni assegnate a questa dimensione, pesate per la loro quota.",
    unitsSold: "Unità vendute",
    unitsSoldHelp:
      "Facoltativo. Aggiunge ricavo, costo variabile e margine per unità e il pareggio in unità.",
    accountId: "Conto",
    costBehavior: "Comportamento del costo",
    costBehaviorHelp:
      "I costi variabili crescono con le vendite (merci, spedizioni, commissioni di pagamento). I costi fissi restano (affitto, stipendi, software). Escluso: fuori dalla gestione operativa, come le imposte sul reddito.",
    costClass: "Natura del costo",
    costClassHelp:
      "I costi diretti appartengono a un prodotto o a una commessa. Quelli indiretti tengono in piedi l'azienda.",
    reportCompanyName: "Azienda",
    reportCurrency: "Valuta",
    fromResponse: "Dal",
    toResponse: "Al",
    revenue: "Ricavi",
    variableCosts: "Costi variabili",
    contributionMargin: "Margine di contribuzione",
    contributionMarginPercent: "Margine di contribuzione in %",
    fixedCosts: "Costi fissi",
    operatingResult: "Risultato operativo",
    breakEvenRevenue: "Ricavi di pareggio",
    marginOfSafety: "Margine di sicurezza",
    marginOfSafetyPercent: "Margine di sicurezza in % dei ricavi",
    status: "Stato",
    directCosts: "Costi diretti",
    indirectCosts: "Costi indiretti",
    excludedNet: "Escluso (netto)",
    unclassifiedAccounts: "Conti in automatico",
    perUnit: "Per unità",
    revenuePerUnit: "Ricavo per unità",
    variableCostPerUnit: "Costo variabile per unità",
    contributionPerUnit: "Margine per unità",
    breakEvenUnits: "Pareggio in unità",
    accounts: "Conti",
    code: "Codice",
    name: "Conto",
    role: "Trattato come",
    amount: "Importo",
    account: "Conto",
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
      description: "Accedi per usare la contabilità.",
    },
    forbidden: {
      title: "Nessun accesso",
      description: "Il tuo ruolo in questa azienda non lo consente.",
    },
    notFound: {
      title: "Non trovato",
      description: "Azienda, conto o dimensione non esistono qui.",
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
      description: "Salva o annulla prima le modifiche.",
    },
    conflict: {
      title: "Valute miste",
      description:
        "Registrazioni in più valute senza valore nella valuta aziendale. Scegli una valuta.",
    },
    invalidRange: "La data di fine è prima di quella di inizio.",
    selectCompany: "Scegli un'azienda.",
  },
};
