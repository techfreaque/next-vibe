/* eslint-disable i18next/no-literal-string */
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { cortex: "Cortex" },
  post: {
    title: "Overenie súborov v Cortexe",
    description:
      "Overte, ktoré súbory môžete otvoriť cez zadané cesty v Cortexe.",
    paths: "Cesty k súborom",
    submit: "Overiť súbory",
    available: "Dostupný",
    unavailable: "Súbor nie je dostupný",
    success: {
      title: "Overenie dokončené",
      description: "Cortex overil všetky cesty.",
    },
    errors: {
      validation: {
        title: "Neplatný vstup",
        description: "Skontroluj cestu.",
      },
      network: {
        title: "Offline",
        description: "So serverom sa nedá spojiť",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Najprv sa prihlás",
      },
      forbidden: {
        title: "Bez prístupu",
        description: "Nemáš oprávnenie na čítanie.",
      },
      notFound: {
        title: "Nenašlo sa",
        description: "Na tejto ceste sa nič nenašlo.",
      },
      server: {
        title: "Chyba servera",
        description: "Niečo sa pokazilo.",
      },
      unknown: {
        title: "Chyba",
        description: "Niečo sa pokazilo.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Najprv ulož alebo zahoď zmeny.",
      },
      conflict: {
        title: "Konflikt",
        description: "Verzie sa nezhodujú",
      },
    },
  },
};
