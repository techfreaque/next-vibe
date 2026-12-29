import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Príjemcovia newslettera",
  description:
    "Toto je spoločný zoznam platformy. Obsahuje overené adresy, ktoré súhlasili s odberom.",
  search: "Hľadať podľa e-mailovej adresy",
  loading: "Načítavajú sa príjemcovia…",
  total: "Adresy so súhlasom: {{total}}",
  matches: "{{matches}} z {{total}} adries so súhlasom",
  empty: "Žiadna adresa zatiaľ nemá súhlas s odberom.",
  noMatches: "Žiadne zodpovedajúce adresy",
  failed: "Príjemcov sa nepodarilo načítať. Skús to znova.",
};
