import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    forecastDays: "Cassa giorno per giorno",
    reserveStatus: "Stato della riserva di cassa",
  },
  enums: {
    state: {
      ok: "La riserva tiene",
      tight: "La riserva salta nel periodo",
      short: "Oggi sotto la riserva",
    },
  },
  tags: {
    cash: "liquidità",
    reserve: "riserva di liquidità",
  },
  reserve: {
    title: "Liquidità minima",
    titleShort: "Riserva di liquidità",
    description:
      "Quanto denaro deve restare in banca e se i pagamenti che hai in programma ne lasciano abbastanza. Calcolato su saldi bancari, costi fissi medi e piano dei pagamenti.",
    success: "Riserva di liquidità calcolata",
    show: "Calcola",
    editPolicy: "Modifica la regola",
    openPlan: "Apri il piano dei pagamenti",
    ok: "Fino al {{date}} puoi spendere {{free}} senza toccare la riserva.",
    tight:
      "Il {{date}} il saldo scende sotto la riserva. Saldo minimo previsto: {{lowest}}. Posticipa o sospendi i pagamenti delle fatture fornitori nel piano dei pagamenti.",
    short:
      "In banca ci sono {{cash}}, la riserva ne chiede {{required}}. Sospendi fatture o fai entrare liquidità.",
    defaultPolicyTitle: "Regola standard",
    defaultPolicy:
      "Un mese di costi fissi, 10 % di margine sulle fatture previste, crediti verso clienti esclusi. Adatta la regola alla tua attività.",
    costBasis:
      "{{amount}} al mese (ultimi {{months}} mesi), riserva di {{reserveMonths}} mesi",
    withBuffer: "{{amount}}, con margine {{buffered}}",
    counted: "{{amount}} da incassare, {{counted}} conteggiati",
    excluded:
      "Le fatture in {{currencies}} restano fuori dal calcolo. Conta solo la valuta dell'azienda.",
    belowReserve: "sotto la riserva",
  },
  policy: {
    title: "Regola della riserva di liquidità",
    titleShort: "Regola",
    description:
      "Quanta liquidità l'azienda tiene come cuscinetto. Vale il valore più alto tra importo minimo e mesi di costi fissi.",
    success: "Regola salvata",
    submit: "Salva la regola",
    saved:
      "{{months}} mesi di costi fissi, almeno {{minimum}}, previsione a {{days}} giorni.",
    reserveSection: "Riserva",
    horizonSection: "Previsione",
  },
  fields: {
    companyId: "Azienda",
    currency: "Valuta",
    horizonEnd: "Previsione fino al",
    policy: "Regola",
    state: "Stato",
    cash: "Banca e cassa oggi",
    cashAccounts: "Conti banca e cassa",
    monthlyCosts: "Costi fissi",
    costMonths: "Costi fissi al mese",
    requiredReserve: "Riserva necessaria",
    plannedPayments: "Pagamenti fatture previsti",
    plannedPaymentsBuffered: "Pagamenti previsti con margine",
    heldBills: "Fatture sospese (non conteggiate)",
    receivablesDue: "Fatture clienti in scadenza",
    receivablesCounted: "Incassi clienti conteggiati",
    projectedCash: "Liquidità a fine periodo",
    lowestBalance: "Saldo più basso",
    lowestDate: "Minimo il",
    headroom: "Margine disponibile",
    freeCash: "Spendibile",
    breachDate: "Sotto la riserva dal",
    days: "Giorno per giorno",
    excludedCurrencies: "Altre valute",
    date: "Data",
    outflow: "Uscite",
    inflow: "Entrate",
    balance: "Saldo",
    account: "Conto",
    reserveMonths: "Mesi di costi fissi",
    reserveMonthsHint:
      "Per quanti mesi l'azienda potrebbe pagare i costi fissi senza incassi. Di solito da 1 a 3.",
    minimumAmount: "Importo minimo",
    minimumAmountHint:
      "Mai sotto questa soglia, qualunque siano i costi fissi.",
    horizonDays: "Giorni di previsione",
    horizonDaysHint:
      "Fin dove si guardano il piano dei pagamenti e le fatture clienti.",
    outflowBufferPercent: "Margine sulle fatture (%)",
    outflowBufferPercentHint:
      "Extra sui pagamenti previsti per costi non ancora fatturati.",
    receivablesPercent: "Incassi clienti conteggiati (%)",
    receivablesPercentHint:
      "Quota delle fatture clienti in scadenza su cui fai affidamento. 0 vuol dire nessuna.",
    averageMonths: "Mesi per la media",
    averageMonthsHint: "Mesi completi usati per la media dei costi fissi.",
  },
  errors: {
    validation: {
      title: "Controlla i dati",
      description: "Alcuni campi mancano o non sono validi.",
    },
    network: {
      title: "Errore di rete",
      description: "Impossibile raggiungere il server. Riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per continuare.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Per modificare la regola servono i permessi di contabile, amministratore o titolare in questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description: "Questa azienda non esiste.",
    },
    server: {
      title: "Qualcosa è andato storto",
      description: "Il calcolo non è riuscito. Riprova.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "È successo qualcosa di imprevisto. Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non ancora salvate.",
    },
    conflict: {
      title: "Non possibile ora",
      description: "I dati sono cambiati. Ricarica e riprova.",
    },
  },
};
