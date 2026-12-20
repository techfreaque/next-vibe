import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Riziko minulých platieb",
    titleShort: "Riziko platieb",
    description:
      "Vyhodnoťte minulé platby kartou cez Whop podľa aktuálnych pravidiel.",
    tag: "Platby",
    submit: "Vyhodnotiť dávku",
    fields: {
      limit: {
        label: "Veľkosť dávky",
        description: "Najvyšší počet platieb na jedno spustenie",
      },
    },
    response: {
      rulesVersion: "Verzia pravidiel",
      scored: "Vyhodnotené v tomto behu",
      remaining: "Zostáva",
      low: "Nízke",
      highUnclear: "Overenie totožnosti",
      clear: "Zjavné riziko",
    },
    errors: {
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Prihláste sa ako správca.",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Vyžadujú sa oprávnenia správcu.",
      },
      server: {
        title: "Vyhodnotenie zlyhalo",
        description: "Vyhodnotenie rizika platieb sa nepodarilo dokončiť.",
      },
      unknown: {
        title: "Neočakávaná chyba",
        description: "Spustite spracovanie dávky znova.",
      },
      validation: {
        title: "Neplatné údaje",
        description: "Skontrolujte veľkosť dávky.",
      },
    },
    success: {
      title: "Dávka dokončená",
      description: "Hodnotenia minulých platieb sú pripravené na kontrolu.",
    },
  },
  task: {
    name: "Riziko minulých platieb",
    description:
      "Vyhodnoťte minulé platby kartou cez Whop podľa aktuálnych pravidiel.",
  },
};
