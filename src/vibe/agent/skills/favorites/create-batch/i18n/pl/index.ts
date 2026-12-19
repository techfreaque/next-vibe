import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Czat",
  tags: {
    favorites: "Ulubione",
  },
  post: {
    title: "Dodaj ulubione",
    titleShort: "Dodaj",
    description: "Dodaj kilka ulubionych jednym żądaniem",
    favorites: {
      label: "Ulubione",
      description:
        "Jeden wpis na ulubiony: ID skilla lub skill__wariant i opcjonalny wybór modeli",
    },
    errors: {
      validation: {
        title: "Nieprawidłowe żądanie",
        description: "Sprawdź ulubione i spróbuj ponownie",
      },
      network: {
        title: "Błąd połączenia",
        description: "Ulubione nie zostały dodane. Spróbuj ponownie",
      },
      unauthorized: {
        title: "Zaloguj się",
        description: "Zaloguj się, żeby dodać ulubione",
      },
      forbidden: {
        title: "Brak uprawnień",
        description: "Nie możesz dodać tych ulubionych",
      },
      notFound: {
        title: "Nie znaleziono skilla",
        description: "Jeden z tych skilli już nie istnieje",
      },
      server: {
        title: "Coś poszło nie tak",
        description: "Ulubione nie zostały dodane. Spróbuj ponownie",
      },
      unknown: {
        title: "Nieoczekiwany błąd",
        description: "Stało się coś nieoczekiwanego. Spróbuj ponownie",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Twoje zmiany nie są jeszcze zapisane",
      },
      conflict: {
        title: "Już dodane",
        description: "Te ulubione się zmieniły. Odśwież i spróbuj ponownie",
      },
    },
    widget: {
      submit: "Dodaj ulubione",
      summary: "Dodano: {{created}}, nie dodano: {{failed}}",
      created: "Dodane",
      failed: "Niedodane",
    },
    success: {
      title: "Ulubione dodane",
      description: "Twoje ulubione czekają w selektorze",
    },
  },
};
