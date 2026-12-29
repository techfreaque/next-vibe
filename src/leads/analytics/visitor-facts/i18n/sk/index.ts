import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Aktualizovať údaje návštevníkov",
  description:
    "Udržiava čísla prehľadu akvizície aktuálne, aby sa otvoril hneď",
  tag: "Návštevníci",
  rebuild: "Prepočítať všetko",
  rebuildHint: "Prejde znova všetkých návštevníkov, nielen nových a zmenených",
  written: "Aktualizovaní návštevníci",
  removed: "Odstránení návštevníci",
  done: "Údaje návštevníkov sú aktuálne",
  errors: {
    title: "Aktualizácia sa zastavila",
    admin: "Na spustenie sa prihláste ako admin",
    input: "Skontrolujte hodnotu úplného prepočtu",
    server:
      "Návštevníkov sa nepodarilo načítať. Prehľad stále ukazuje správne čísla, len pomalšie.",
  },
};
