import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Utilizzo per fonte",
  description:
    "Esecuzioni del proprietario contabilizzate negli ultimi sette giorni.",
  runs: "Esecuzioni",
  listValue: "Valore di listino in USD",
  reported: "Costo comunicato in USD",
  estimated: "Costo stimato in USD",
  remoteCost: "Addebito al portafoglio remoto in USD",
  missingCash: "Addebiti senza costo registrato",
  missingValue: "Addebiti senza valore di listino",
  loading: "Caricamento dell’utilizzo per fonte",
  empty: "Nessuna esecuzione del proprietario negli ultimi sette giorni",
  unavailable: "Non disponibile",
  apiKey: "Chiave API",
  subscription: "Abbonamento",
  remoteSource: "Portafoglio remoto",
  failed: "Impossibile caricare l’utilizzo per fonte",
  forbidden:
    "Questo report è riservato agli amministratori dell’istanza locale",
  settings: "Impostazioni delle fonti",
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
