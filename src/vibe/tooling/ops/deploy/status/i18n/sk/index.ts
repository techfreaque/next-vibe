import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  displayValue: "{{label}} · {{value}}",
  title: "Stav nasadenia",
  description:
    "Zobrazuje aktívne revízie, čakajúce commity, priebeh nasadenia a uložené výsledky základných testov v prehliadači.",
  error: "Stav nasadenia sa nepodarilo načítať.",
  head: "Lokálny HEAD",
  nodes: "Produkčné uzly",
  activity: "Lokálna aktivita nasadenia",
  smoke: "Uložené výsledky základných testov v prehliadači",
  s1: "S1",
  s2: "S2",
  combined: "Oba uzly",
  unavailable: "Nedostupné",
  pending: "Čakajúce commity",
  target: "Cieľová revízia",
  checked: "Čas kontroly",
  passed: "Úspešný",
  failed: "Neúspešný",
  gate: "Prebiehajú kontroly pred nasadením",
  testsRunning: "Čaká sa na testy na GitHube",
  testRun: "Testy na GitHube",
  push: "Prebieha zostavenie alebo odoslanie obrazu",
  running: "Prebieha nasadenie",
  idle: "Na tomto hostiteľovi sa nenašiel žiadny proces nasadenia",
  smokeRunning: "Prebiehajú základné testy v prehliadači",
};
