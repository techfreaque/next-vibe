import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { compliance: "Conformità", tax: "Fisco" },
  enums: {
    vatTreatment: {
      domestic: "Vendita nazionale con IVA",
      reverseChargeDomestic: "Inversione contabile nazionale",
      euServices: "Servizi a imprese dell’UE (inversione contabile)",
      euGoods: "Cessione intracomunitaria di beni (non imponibile)",
      euTriangular: "Operazione triangolare intra-UE (operatore intermedio)",
      export: "Esportazione fuori UE (non imponibile)",
      servicesOutsideEu: "Servizi a clienti fuori UE (senza IVA del venditore)",
      euOss: "Vendita a un consumatore UE con l'IVA del suo paese (OSS)",
      exempt: "Operazione esente IVA",
    },
    severity: {
      error: "Blocca l'emissione",
      warning: "Da verificare",
      info: "Nota",
    },
  },
  issues: {
    issuerAddressMissing:
      "Inserisci via, città e CAP dell’azienda. L’indirizzo completo deve comparire in fattura.",
    issuerRegistrationMissing:
      "Inserisci il numero di registrazione dell’azienda (IČO). Deve comparire in ogni fattura.",
    issuerRegistrationInvalid:
      "Il numero di registrazione (IČO) non è valido. Ha 8 cifre, compresa una cifra di controllo.",
    issuerTaxIdMissing:
      "Inserisci il numero di identificazione fiscale (DIČ). Deve comparire in ogni fattura.",
    issuerTaxIdInvalid: "Il codice fiscale (DIČ) non è valido. Ha 10 cifre.",
    issuerVatIdMissing:
      "Inserisci la partita IVA (IČ DPH). Le aziende soggette a IVA devono indicarla in fattura.",
    issuerVatIdInvalid:
      "La partita IVA (IČ DPH) non è valida. È composta da SK seguito da 10 cifre.",
    customerVatIdMissing:
      "Inserisci la partita IVA del cliente nell’indirizzo di fatturazione. L’inversione contabile e le operazioni intracomunitarie la richiedono.",
    customerVatIdInvalid: "La partita IVA del cliente non è valida.",
    customerNotForeignEu:
      "Le operazioni intracomunitarie richiedono una partita IVA del cliente di un altro paese UE.",
    customerNotDomestic:
      "Per applicare l’inversione contabile nazionale ti serve una partita IVA del cliente del tuo Paese.",
    treatmentNotAllowed:
      "Questo trattamento IVA non è compatibile con il regime dell’azienda. Scegli un altro trattamento o aggiorna il regime.",
    treatmentRequiresZeroRate:
      "L’inversione contabile e le operazioni esenti non prevedono l’addebito dell’IVA. Imposta tutte le righe allo 0 %.",
    rateNotValidOnDate:
      "L’aliquota IVA del {{rate}} % non si applica il {{date}}. Usa un’aliquota valida alla data dell’operazione.",
    zeroRateWithoutReason:
      "Una riga di una vendita nazionale ha l’IVA allo 0 %. Scegli l’esenzione o l’inversione contabile applicabile.",
    issueDeadlinePassed:
      "Emessa {{days}} giorni dopo la cessione. Il termine di legge è di {{limit}} giorni.",
    regimeNotElected:
      "Non è registrato alcun regime IVA. Finché non ne scegli uno, il gestionale considera l’azienda soggetta a IVA.",
    chartTemplateMismatch:
      "Il piano dei conti non deriva dal modello per questo paese.",
    taxRatesMissing:
      "Mancano le aliquote per questo Paese. Aggiungile per poterle applicare ai documenti.",
    taxRatesOutdated:
      "Alcune aliquote attive non sono più in vigore. Disattivale o indica la data di fine validità.",
    fiscalProviderMissing:
      "Per le vendite in contanti e con carta serve un registratore di cassa eKasa certificato. Le vendite POS restano bloccate finché non ne colleghi uno.",
    eInvoicingUpcoming:
      "La fattura elettronica strutturata diventa obbligatoria dal {{date}}. L'esportazione Peppol UBL è pronta.",
    vatThresholdNear:
      "Il fatturato di quest'anno solare è {{turnover}}. Oltre {{threshold}} la registrazione IVA è obbligatoria.",
    vatThresholdExceeded:
      "Il fatturato di quest’anno solare è {{turnover}} e supera la soglia IVA di {{threshold}}. Registra l’azienda ai fini IVA.",
  },
  review: {
    title: "Verifica di conformità per paese",
    titleShort: "Verifica di conformità",
    description:
      "Verifica i dati aziendali configurati, il regime IVA, le aliquote e le impostazioni mancanti per questo paese.",
    company: {
      label: "Azienda",
      description: "L'azienda da verificare",
    },
    disclaimer:
      "Il programma serve a preparare le dichiarazioni. Rivolgiti al tuo commercialista per la verifica e la consulenza fiscale.",
    country: "Regole del paese",
    regime: "Regime IVA",
    findings: "Rilievi",
    findingCode: "Rilievo",
    findingSeverity: "Gravità",
    allClear:
      "Nessuna lacuna di configurazione rilevata per i controlli di questo paese.",
    countries: {
      SK: "Slovacchia",
      DE: "Germania",
      AT: "Austria",
      XX: "Generico (senza regole nazionali)",
    },
    facts: {
      title: "Cosa prepara l'ERP",
      vatReturn: "Bozza ed export dichiarazione IVA",
      statements: "Bozza bilancio d’esercizio nello schema nazionale",
      fiscal: "Scontrini fiscali",
      eInvoicing: "Fattura elettronica obbligatoria dal",
      yes: "Disponibile",
      no: "Non disponibile per questo paese",
      notRequired: "Non richiesto",
      required: "Richiesto, tramite un registratore di cassa eKasa certificato",
    },
    actions: {
      company: "Modifica dati aziendali",
      regime: "Scegli regime IVA",
      rates: "Verifica aliquote",
      chart: "Configura piano dei conti",
      vatReturn: "Apri dichiarazione IVA",
      fiscal: "Apri le impostazioni fiscali della cassa",
    },
    pickCompany: "Scegli l’azienda che vuoi verificare.",
    back: "Indietro",
    loading: "Verifica della configurazione in corso…",
    errors: {
      validation: {
        title: "Richiesta non valida",
        description: "Scegli un’azienda di cui fai parte.",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi per verificare la configurazione fiscale.",
      },
      forbidden: {
        title: "Nessun accesso",
        description: "Non fai parte di questa azienda.",
      },
      notFound: {
        title: "Azienda non trovata",
        description: "L'azienda non esiste o non è attiva.",
      },
      conflict: {
        title: "Conflitto",
        description:
          "I dati dell’azienda sono cambiati durante la verifica. Riprova.",
      },
      server: {
        title: "Verifica non riuscita",
        description: "Non è stato possibile completare la verifica. Riprova.",
      },
      network: {
        title: "Errore di rete",
        description: "Controlla la connessione e riprova.",
      },
      unknown: {
        title: "Errore imprevisto",
        description: "Qualcosa è andato storto. Riprova.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Salva o annulla prima le modifiche.",
      },
    },
    success: {
      title: "Conformità verificata",
      description: "I rilievi riflettono i dati aziendali attuali.",
    },
  },
};
