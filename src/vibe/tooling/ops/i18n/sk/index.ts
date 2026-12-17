import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Prevádzkový prehľad",
  description:
    "Skontrolujte otvorené projektové úlohy, programovacích agentov, limity a nevyriešené záznamy.",
  read: "Načítať prehľad",
  instance: "Produkčná inštancia",
  instanceDescription: "Prázdne pole použije nastavenú produkčnú inštanciu.",
  refresh: "Obnoviť limity",
  refreshDescription: "Ak sú uložené údaje zastarané, vyžiadajte nové merania.",
  snapshot: "Prehľad",
  tasks: "Otvorené projektové úlohy",
  agents: "Programovací agenti a najnovšie výsledky",
  quota: "Limity predplatného",
  errors: "Nevyriešené záznamy",
  errorDescription:
    "Spočítajte skupiny nevyriešených chýb a upozornení bez načítania ich obsahu.",
  open: "Otvorené skupiny",
  recent: "Zaznamenané za poslednú hodinu",
  unavailable: "Nedostupné",
  local: "Miestne",
  shown: "Zobrazených {{shown}} z {{total}}",
  recommendation: "Odporúčaný zdroj",
  error: "Prevádzkové údaje sa nepodarilo načítať.",
  deploy: "Verzia v produkcii",
  head: "Lokálny HEAD",
  deployed: "Spustená verzia",
  commitsAhead: "Commity od nasadenia",
  stale: "Zastarané meranie",
  started: "Spustené",
  readOnlyQuery: "Dotaz len na čítanie",
  quotaAge: "Meranie spred {{hours}} h",
};
