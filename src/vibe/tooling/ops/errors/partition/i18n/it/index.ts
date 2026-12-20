import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  displayValue: "{{label}} · {{value}}",
  title: "Stato delle partizioni degli errori",
  description:
    "Mostra il numero di gruppi di log irrisolti per partizione e i commit pronti per il rilascio indicati nei registri.",
  error: "Impossibile leggere lo stato delle partizioni degli errori.",
  infra: "Infrastruttura",
  ai: "IA, fornitori e fatturazione",
  client: "Client",
  rest: "Altro",
  open: "Gruppi aperti",
  recent: "Rilevati nell’ultima ora",
  partitions: "Partizioni",
  registers: "Commit pronti per il rilascio",
  unavailable: "Registri non disponibili",
  empty: "Nessun commit pronto per il rilascio nei registri.",
  baseline: "Ultimo rilascio registrato",
  declared: "Voci contrassegnate come READY nei registri",
};
