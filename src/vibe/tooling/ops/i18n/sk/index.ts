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
  release: {
    title: "Nasadenie do produkcie",
    description:
      "Skontrolujte commit, aktualizujte oba produkčné uzly a overte nasadenie cez oba vstupné body.",
    commit: "Commit",
    mode: "Akcia",
    modeDescription:
      "Overte živé nasadenie, skontrolujte alebo nasaďte commit, prípadne pokračujte v overovaní.",
    checked: "Commit prešiel kontrolou nasadenia",
    verified: "Oba uzly aj vstupné body boli overené",
    complete: "Nasadenie je hotové",
    blocked: "Nasadenie vyžaduje pozornosť",
    nodeMismatch: "Spustené uzly nezodpovedajú cieľovému commitu.",
    browserFailed:
      "Kontrola v prehliadači zlyhala na aspoň jednom vstupnom bode.",
    edgeReportFailed: "Nepodarilo sa prečítať hlásenie chýb vstupných bodov.",
    rollFailed: "Nasadenie zlyhalo. Pozrite si záznam image-push.",
    interruptedRoll:
      "Nasadenie sa začalo. Pred ďalším pokusom skontrolujte oba uzly.",
    browser: "Úspešné kontroly v prehliadači · S1 {{s1}} · S2 {{s2}}",
    edge: "Odpovede používateľom · 502 {{user502}} · 503 {{user503}} · 504 {{user504}}",
    configMissing: "Nakonfigurujte oba HA uzly a overovacie príkazy.",
    locked: "Prebieha iná operácia nasadenia.",
    noCheckpoint: "Pre tento commit nie je uložené nasadenie.",
  },
};
