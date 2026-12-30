import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  savePreference: "Uložiť voľbu odberateľa",
  email: "E-mailová adresa",
  consent: "Táto osoba súhlasila s odberom tvojich noviniek",
  preferenceHelp:
    "Políčko zaškrtni len so súhlasom osoby. Ak už novinky nechce, nechaj ho prázdne.",
  preferenceSaved: "Voľba pre {{email}} je uložená.",
  companyRequired: "Najskôr vyber firmu.",
  companyReadersUnavailable:
    "Výber čitateľov svojej firmy môžeš uložiť po dokončení aktualizácie newslettera.",
  companyDescription: "Títo ľudia súhlasili s odberom noviniek tvojej firmy.",
  title: "Príjemcovia newslettera",
  description: "Pozri, kto súhlasil s odberom noviniek.",
  search: "Hľadať podľa e-mailovej adresy",
  loading: "Načítavajú sa príjemcovia…",
  total: "Adresy so súhlasom: {{total}}",
  matches: "{{matches}} z {{total}} adries so súhlasom",
  empty: "Žiadna adresa zatiaľ nemá súhlas s odberom.",
  noMatches: "Žiadne zodpovedajúce adresy",
  failed: "Príjemcov sa nepodarilo načítať. Skús to znova.",
};
