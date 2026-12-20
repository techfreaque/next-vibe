import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  displayValue: "{{label}} · {{value}}",
  title: "Stav oddielov chýb",
  description:
    "Zobrazuje počty nevyriešených skupín záznamov podľa oddielu a commity pripravené na nasadenie podľa registrov.",
  error: "Stav oddielov chýb sa nepodarilo načítať.",
  infra: "Infraštruktúra",
  ai: "AI, poskytovatelia a fakturácia",
  client: "Klient",
  rest: "Ostatné",
  open: "Otvorené skupiny",
  recent: "Zaznamenané za poslednú hodinu",
  partitions: "Oddiely",
  registers: "Commity pripravené na nasadenie",
  unavailable: "Registre nie sú dostupné",
  empty: "V registroch sa nenašli žiadne commity pripravené na nasadenie.",
  baseline: "Posledné zaznamenané nasadenie",
  declared: "Položky označené v registroch ako READY",
};
