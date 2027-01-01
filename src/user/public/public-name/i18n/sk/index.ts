import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Overiť verejné meno",
  titleShort: "Verejné meno",
  description:
    "Zisti, či je verejné meno voľné. Ak je obsadené, dostaneš podobné voľné mená.",
  tag: "účet",
  fields: {
    name: {
      label: "Verejné meno",
      description: "Meno, pod ktorým ťa uvidia ostatní.",
      placeholder: "napr. alex_builds",
    },
    taken: "Obsadené",
    suggestions: "Voľné mená",
  },
  notice: {
    taken: "Toto meno je obsadené. Vyber si voľné alebo napíš iné.",
    takenNumbered:
      "Toto meno je obsadené. Vyber si voľné, inak k nemu pridáme číslo.",
    takenOnSave: "Toto verejné meno je obsadené. Vyber si iné.",
  },
  errors: {
    validation: {
      title: "Chyba overenia",
      description: "Neplatné parametre požiadavky",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Vyžaduje sa prihlásenie",
    },
    server: {
      title: "Chyba servera",
      description: "Vyskytla sa interná chyba servera",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Vyskytla sa neznáma chyba",
    },
    network: {
      title: "Chyba siete",
      description: "Vyskytla sa chyba siete",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Prístup zamietnutý",
    },
    notFound: {
      title: "Nenájdené",
      description: "Zdroj sa nenašiel",
    },
    conflict: {
      title: "Konflikt údajov",
      description: "Vyskytol sa konflikt údajov",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Zmeny sa neuložili",
    },
  },
  success: {
    title: "Overené",
    description: "Meno bolo overené",
  },
};
