import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Stato operativo",
  description:
    "Consulta le attività aperte, gli agenti di sviluppo, le quote e le voci di registro irrisolte.",
  read: "Leggi stato",
  instance: "Istanza di progetti e registri",
  instanceDescription: "Lascia vuoto per interrogare questa istanza.",
  refresh: "Aggiorna quote",
  refreshDescription:
    "Richiedi nuove misurazioni se i dati in cache sono datati.",
  snapshot: "Stato",
  tasks: "Attività aperte dei progetti",
  agents: "Agenti di sviluppo attivi",
  quota: "Quote degli abbonamenti",
  errors: "Voci irrisolte",
  errorDescription:
    "Conta i gruppi di errori e avvisi irrisolti senza caricarne il contenuto.",
  open: "Gruppi aperti",
  recent: "Rilevati nell’ultima ora",
  unavailable: "Non disponibile",
  local: "Locale",
  shown: "{{shown}} di {{total}} visualizzati",
  recommendation: "Fonte suggerita",
  error: "Impossibile leggere i dati operativi.",
  deploy: "Revisione del rilascio",
  head: "HEAD locale",
  deployed: "Rilascio verificato",
  commitsAhead: "Commit successivi al rilascio",
  stale: "Misurazione datata",
};
