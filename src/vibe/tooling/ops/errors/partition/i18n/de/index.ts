import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  displayValue: "{{label}} · {{value}}",
  title: "Status der Fehlerpartitionen",
  description:
    "Offene Protokollgruppen je Partition und auslieferungsbereite Commits aus den Registern anzeigen.",
  error: "Der Status der Fehlerpartitionen konnte nicht gelesen werden.",
  infra: "Infrastruktur",
  ai: "KI, Anbieter und Abrechnung",
  client: "Client",
  rest: "Sonstige",
  open: "Offene Gruppen",
  recent: "In der letzten Stunde erfasst",
  partitions: "Partitionen",
  registers: "Auslieferungsbereite Commits",
  unavailable: "Register nicht verfügbar",
  empty: "Keine auslieferungsbereiten Commits in den Registern gefunden.",
  baseline: "Letzte erfasste Auslieferung",
  declared: "Als READY markierte Registereinträge",
};
