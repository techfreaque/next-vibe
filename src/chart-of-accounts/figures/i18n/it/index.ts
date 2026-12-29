import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Contabilità",
  },
  get: {
    title: "Cifre della contabilità",
    titleShort: "Cifre",
    description:
      "Saldo di cassa e banche, utile e stato dei libri, come cifre per le panoramiche.",
    fields: {
      companyId: {
        label: "Azienda",
        description: "Azienda di cui caricare la panoramica contabile",
      },
      range: "Periodo",
      figures: "Solo questi dati",
    },
    figures: {
      cashBalance: {
        label: "Cassa e banche",
        description: "Saldo registrato oggi di tutti i conti cassa e banca",
        lastPosted: "Ultima registrazione cassa/banca del {{timestamp}}",
      },
      profit: {
        label: "Utile",
        description: "Ricavi meno costi delle scritture registrate fino a oggi",
      },
      income: {
        label: "Ricavi",
        description: "Ricavi registrati fino a oggi",
      },
      costs: {
        label: "Costi",
        description: "Costi registrati fino a oggi",
      },
      resultByMonth: {
        label: "Ricavi e costi per mese",
        description: "Ricavi, costi e utile registrati per mese",
      },
      receivablesByAge: {
        label: "Fatture aperte per scadenza",
        description: "Quanto devono i clienti, per giorni di ritardo",
        age: "Ritardo",
        amount: "Importo",
      },
      payablesByAge: {
        label: "Fatture fornitori per scadenza",
        description: "Fatture approvate da pagare, per giorni di ritardo",
      },
      cashIn30Days: {
        label: "Liquidità tra 30 giorni",
        description: "Cassa e banca oggi, più incassi e pagamenti previsti",
      },
      cashForecast: {
        label: "Liquidità prevista",
        description: "Cassa e banca oggi e tra 30, 60 e 90 giorni",
        date: "Data",
        cash: "Liquidità",
      },
      planAndActual: {
        label: "Piano e consuntivo",
        description: "Ricavi, costi e utile del budget attivo",
        plan: "Piano",
        actual: "Consuntivo",
        difference: "Scostamento",
      },
      cashFlow: {
        label: "Flusso di cassa",
        description:
          "Denaro in entrata e in uscita da attività, investimenti e finanziamenti",
        operating: "Attività corrente",
        investing: "Investimenti",
        financing: "Finanziamenti",
        other: "Non assegnato",
        change: "Variazione di cassa",
      },
      auditFindings: {
        label: "Anomalie da verificare",
        description:
          "Registrazioni e pagamenti segnalati che nessuno ha ancora controllato",
      },
      expensesToApprove: {
        label: "Spese da approvare",
        description: "Note spese che aspettano la tua decisione",
        link: "Note spese",
      },
      expensesToReimburse: {
        label: "Spese da rimborsare",
        description:
          "Note spese registrate che il dipendente non ha ancora incassato",
      },
      debtLeft: {
        label: "Debito residuo",
        description:
          "Quanto resta da rimborsare su prestiti e leasing, senza interessi",
      },
      nextInstalments: {
        label: "Prossime rate",
        description: "La prossima rata di ogni prestito e leasing",
        loan: "Prestito",
        due: "Scadenza",
      },
      quickRatio: {
        label: "Indice di liquidità",
        description:
          "Liquidità e crediti rispetto ai debiti a breve. Sotto 1 è critico",
      },
      grossMargin: {
        label: "Margine lordo",
        description: "Quota delle vendite dopo il costo della merce",
      },
      netMargin: {
        label: "Margine netto",
        description: "Quota delle vendite che resta come utile",
      },
      equityRatio: {
        label: "Indice di patrimonio netto",
        description: "Quota delle attività di proprietà dell’azienda",
      },
      books: {
        label: "Stato dei libri",
        description:
          "Il periodo aperto oggi e le scritture ancora da registrare",
        currentPeriod: "Periodo attuale",
        noPeriod: "Nessun periodo aperto",
        noPeriodHint:
          "Apra un periodo contabile prima di registrare le scritture.",
        reviewPeriods: "Verifica e chiudi",
        drafts: "Scritture in bozza",
      },
    },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Login richiesto",
      },
      validation: {
        title: "Errore di convalida",
        description: "Controlla i tuoi input",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Nessun accesso a questa azienda",
      },
      server: {
        title: "Errore del server",
        description: "Non poteva caricare la dashboard",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      conflict: {
        title: "Conflitto",
        description: "Conflittuale dei dati",
      },
      network: {
        title: "Errore di rete",
        description: "Non è possibile raggiungere il server",
      },
      notFound: {
        title: "Non trovato",
        description: "Società non trovata",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Operazione riuscita",
      description: "Dati di Dashboard caricato",
    },
  },
};
