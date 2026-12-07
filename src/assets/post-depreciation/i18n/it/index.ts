import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Ammortamento civilistico",
  description:
    "Controlla un cespite e un mese. La conferma imputa il costo al libro mastro. L’ammortamento fiscale e le proiezioni restano separati.",
  company: "Azienda",
  asset: "Cespite",
  month: "Mese di ammortamento",
  monthHelp: "Inserisci il mese nel formato AAAA-MM.",
  from: "Competenza dal",
  through: "Competenza al",
  bookingDate: "Data di registrazione",
  amount: "Quota di ammortamento",
  receiptAmount: "Quota originaria",
  currency: "Valuta funzionale",
  debit: "Dare · Costo di ammortamento",
  credit: "Avere · Fondo ammortamento",
  approvalReference: "Riferimento dell’approvazione contabile",
  preview: "Controlla scrittura",
  post: "Registra ammortamento",
  confirmHelp: "Controlla importo, conti e data prima di registrare.",
  confirm: "Approvo queste righe per la registrazione nel libro mastro.",
  token: "Riferimento dell’anteprima",
  blocked: "Registrazione bloccata",
  receipt: "Storico delle scritture",
  status: "Stato",
  posted: "Registrata",
  reversed: "Stornata",
  journal: "Scrittura originaria",
  reversal: "Scrittura di storno",
  blockers: {
    currency:
      "Il cespite e l’approvazione devono usare la valuta funzionale configurata per l’azienda.",
    precision:
      "Il costo di acquisto e il valore residuo devono essere espressi in unità frazionarie intere della valuta funzionale.",
    unsupported:
      "Per questo mese manca un piano civilistico supportato per il cespite entrato in funzione.",
    zero: "La quota del mese si azzera con l’arrotondamento.",
    future: "Puoi registrare il mese a partire dal suo ultimo giorno.",
    period:
      "La data di registrazione deve rientrare in un periodo aperto, senza sovrapporsi a periodi chiusi o bloccati.",
    year: "Una chiusura d’esercizio copre questa data o una data successiva. Concorda la rettifica con la contabilità.",
    approval:
      "La contabilità deve approvare una coppia di conti valida per cespite, azienda, paese e mese.",
    accounts:
      "I conti approvati devono essere ancora attivi, movimentabili e correttamente classificati nel piano dei conti aziendale.",
  },
  errors: {
    validation: "Controlla il mese, il cespite e la conferma.",
    signIn: "Accedi per controllare l’ammortamento civilistico.",
    forbidden:
      "Per questa azienda serve il ruolo di contabile, amministratore o titolare.",
    notFound: "Cespite non trovato in questa azienda.",
    stale: "Apri una nuova anteprima prima di registrare.",
    posted:
      "Esiste già una scrittura per questo cespite e mese. Apri l’anteprima per consultare lo storico.",
    history:
      "I collegamenti dello storico non sono coerenti. Chiedi alla contabilità di verificarli.",
    server: "Impossibile completare l’operazione di ammortamento.",
    network: "Il servizio contabile non è raggiungibile.",
    unsaved: "La conferma non è ancora stata inviata.",
  },
};
