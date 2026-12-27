import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  toolsUnavailable: {
    title: "Narzędzia administratora są chwilowo niedostępne",
    description: "Odśwież stronę za chwilę.",
    reload: "Odśwież stronę",
  },
  pageRetry: {
    title: "Strona ładuje się dłużej niż zwykle",
    description: "Odświeży się sama. Nie musisz nic robić.",
    reload: "Załaduj teraz",
  },
  formNotSent: {
    title: "Formularz nie został wysłany",
    description:
      "Strona nie zdążyła się w pełni wczytać. Cofnij się w przeglądarce, żeby odzyskać wpisane dane, albo odśwież stronę i wypełnij formularz jeszcze raz.",
    reload: "Odśwież stronę",
  },
};
