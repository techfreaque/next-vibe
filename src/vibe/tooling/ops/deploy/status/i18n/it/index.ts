import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  displayValue: "{{label}} · {{value}}",
  title: "Stato del rilascio",
  description:
    "Mostra le revisioni attive, i commit in attesa, lo stato di avanzamento del rilascio e i risultati salvati dei test di base nel browser.",
  error: "Impossibile leggere lo stato del rilascio.",
  head: "HEAD locale",
  nodes: "Nodi di produzione",
  activity: "Attività di rilascio locale",
  smoke: "Risultati salvati dei test di base nel browser",
  s1: "S1",
  s2: "S2",
  combined: "Entrambi i nodi",
  unavailable: "Non disponibile",
  pending: "Commit in attesa",
  target: "Revisione di destinazione",
  checked: "Verificato alle",
  passed: "Superato",
  failed: "Non superato",
  gate: "Verifiche preliminari al rilascio in corso",
  testsRunning: "In attesa dei test su GitHub",
  testRun: "Test su GitHub",
  push: "Compilazione o pubblicazione dell’immagine in corso",
  running: "Processo di rilascio in corso",
  idle: "Nessun processo di rilascio trovato su questo host",
  smokeRunning: "Test di base nel browser in corso",
};
