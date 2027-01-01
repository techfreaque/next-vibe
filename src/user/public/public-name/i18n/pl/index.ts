import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Sprawdź nazwę publiczną",
  titleShort: "Nazwa publiczna",
  description:
    "Sprawdź, czy nazwa publiczna jest wolna. Jeśli jest zajęta, pokażemy podobne wolne nazwy.",
  tag: "konto",
  fields: {
    name: {
      label: "Nazwa publiczna",
      description: "Nazwa, pod którą mają Cię widzieć inni.",
      placeholder: "np. ola_tworzy",
    },
    taken: "Zajęta",
    suggestions: "Wolne nazwy",
  },
  notice: {
    taken: "Ta nazwa jest zajęta. Wybierz wolną albo wpisz inną.",
    takenNumbered:
      "Ta nazwa jest zajęta. Wybierz wolną albo dodamy do niej liczbę.",
    takenOnSave: "Ta nazwa publiczna jest zajęta. Wybierz inną.",
  },
  errors: {
    validation: {
      title: "Błąd Walidacji",
      description: "Nieprawidłowe parametry żądania",
    },
    unauthorized: {
      title: "Nieautoryzowany",
      description: "Wymagane uwierzytelnienie",
    },
    server: {
      title: "Błąd Serwera",
      description: "Wystąpił wewnętrzny błąd serwera",
    },
    unknown: {
      title: "Nieznany Błąd",
      description: "Wystąpił nieznany błąd",
    },
    network: {
      title: "Błąd Sieci",
      description: "Wystąpił błąd sieci",
    },
    forbidden: {
      title: "Zabronione",
      description: "Dostęp zabroniony",
    },
    notFound: {
      title: "Nie Znaleziono",
      description: "Zasób nie został znaleziony",
    },
    conflict: {
      title: "Konflikt",
      description: "Wystąpił konflikt danych",
    },
    unsavedChanges: {
      title: "Niezapisane Zmiany",
      description: "Zmiany nie zostały zapisane",
    },
  },
  success: {
    title: "Sprawdzono",
    description: "Nazwa została sprawdzona",
  },
};
