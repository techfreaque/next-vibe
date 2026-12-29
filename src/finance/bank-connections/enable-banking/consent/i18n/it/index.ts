import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Collega una banca",
  description:
    "Accesso in sola lettura. Scegli la banca, conferma il conto contabile e autorizza l'accesso in banca. L'importazione parte quando torni.",
  company: "Azienda",
  ledgerAccount: "Conto bancario nel libro mastro",
  bankCountry: "Paese della banca",
  bankName: "Nome della banca",
  psu: "Tipo di accesso alla banca",
  personal: "Conto bancario personale",
  business: "Aziendale",
  start: "Avvia l’autorizzazione bancaria",
  ready: "Autorizzazione pronta",
  continueDescription:
    "Verifica la banca e il conto contabile selezionati prima di continuare.",
  starting: "Avvio dell’autorizzazione…",
  authorize: "Continua verso la banca",
  unavailable:
    "Impossibile avviare l’autorizzazione bancaria. Riprova tra poco.",
  bankUnavailable:
    "La banca non è disponibile per il paese o il tipo di accesso selezionato. Torna indietro e verifica la tua scelta.",
  invalidAuthorizationResponse:
    "Enable Banking non ha restituito un link di autorizzazione valido. Riprova o contatta l’amministratore.",
  redirectNotRegistered:
    "L’URL di ritorno non è registrato in Enable Banking. Chiedi all’amministratore di aggiungerlo nel pannello di controllo.",
  applicationAccessDenied:
    "Enable Banking ha negato l’accesso all’applicazione. Chiedi all’amministratore di verificarne l’attivazione e i permessi nel pannello di controllo.",
  noLinkedAccounts:
    "Enable Banking richiede un conto collegato. Collega il tuo conto bancario all’applicazione nel pannello di controllo e riprova.",
  authorizationRequestRejected:
    "Enable Banking ha rifiutato la richiesta di autorizzazione. Chiedi all’amministratore di controllarne i dettagli nel pannello di controllo.",
  forbidden: "Non hai accesso a questa azienda e a questo conto bancario.",
  invalidAccount: "Il consenso bancario non è disponibile o è scaduto.",
  expiryTitle: "Il consenso bancario scadrà a breve",
  bankStep: "1 di 4 · Scegli la banca",
  ledgerStep: "2 di 4 · Scegli il conto contabile",
  authorizeStep: "3 di 4 · Autorizza la lettura",
  next: "Scegli il conto contabile",
  back: "Torna alla banca",
  createAccount: "Crea un nuovo conto bancario contabile",
  noLedger:
    "Questa azienda non ha ancora un conto bancario contabile. Ne abbiamo preparato uno.",
  search: "Cerca la tua banca",
  noBanks:
    "Nessuna banca corrispondente. Prova un altro nome, paese o tipo di conto.",
  loading: "Caricamento delle banche…",
  unconfigured:
    "Chiedi a chi amministra il server di configurare l’ID applicazione e la chiave di firma di Enable Banking.",
  directoryUnavailable:
    "L’elenco delle banche non è disponibile. Prova a ricaricarlo.",
  retry: "Riprova",
  newLedgerName: "Banca {{bank}}",
  ledgerHint:
    "Ogni movimento di questa banca viene registrato su questo conto.",
  ledgerSuggested:
    "Ti suggeriamo questo conto perché il nome corrisponde a quello della tua banca.",
  ledgerCode: "Codice conto",
  ledgerName: "Nome del conto",
  creatingLedger: "Creazione…",
  createLedgerAction: "Crea e usa",
  cancel: "Annulla",
  authorizeHint:
    "La banca si apre in questa scheda. Dopo aver autorizzato l'accesso in lettura torna qui e l'import parte da solo.",
  accountNumber: "Conto {{ordinal}}",
  accountTypes: {
    current: "Conto corrente",
    savings: "Conto di risparmio",
    card: "Conto carta",
    loan: "Conto di finanziamento",
  },
};
