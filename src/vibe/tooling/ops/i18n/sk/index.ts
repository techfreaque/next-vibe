import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Prevádzkový prehľad",
  description:
    "Skontrolujte otvorené projektové úlohy, programovacích agentov, limity a nevyriešené záznamy.",
  read: "Načítať prehľad",
  instance: "Inštancia projektov a záznamov",
  instanceDescription:
    "Ak chcete čítať z tejto inštancie, pole nechajte prázdne.",
  refresh: "Obnoviť limity",
  refreshDescription: "Ak sú uložené údaje zastarané, vyžiadajte nové merania.",
  snapshot: "Prehľad",
  tasks: "Otvorené projektové úlohy",
  agents: "Aktívni programovací agenti",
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
  deploy: "Revízia nasadenia",
  head: "Lokálny HEAD",
  deployed: "Overené nasadenie",
  commitsAhead: "Commity od nasadenia",
  stale: "Zastarané meranie",
};
