import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Il mio utilizzo per fornitore",
  total: "Totale {{amount}}",
  description:
    "Solo ciò che hai eseguito tu. L’uso di tutti è in Utilizzo e costi.",
  provider: "Fornitore",
  paidWith: "Pagato con",
  runs: "Richieste",
  cost: "Costo",
  costNote:
    "Comunicato dal fornitore, altrimenti stimato. Un abbonamento non costa nulla per richiesta.",
  listValue: "Valore di listino in USD",
  reported: "Costo comunicato in USD",
  estimated: "Costo stimato in USD",
  remoteCost: "Addebito al portafoglio remoto in USD",
  missingCash: "Addebiti senza costo registrato",
  missingValue: "Addebiti senza valore di listino",
  loading: "Caricamento dell’utilizzo per fonte",
  empty: "Nessun uso dell’IA in questo periodo",
  unavailable: "Non disponibile",
  noProvider: "Fornitore non registrato",
  apiKey: "Chiave API",
  subscription: "Abbonamento",
  remoteSource: "Portafoglio remoto",
  failed: "Impossibile caricare l’utilizzo per fonte",
  forbidden:
    "Questo report è riservato agli amministratori dell’istanza locale",
  settings: "Regole per i tuoi abbonamenti",
  footerVia: "tramite {{source}}",
  footerCost: "costo {{amount}}",
  footerValue: "valore {{amount}}",
  footerNoLocalCharge: "Nessun credito locale addebitato",
  footerObservedWeek:
    "l’account ha consumato il {{percent}} della quota settimanale",
  footerQuotaUnavailable: "consumo settimanale non disponibile",
  footerSubscription: "abbonamento {{provider}}",
  footerApiKey: "chiave API {{provider}}",
  footerRemoteWallet: "portafoglio su {{instance}}",
};
