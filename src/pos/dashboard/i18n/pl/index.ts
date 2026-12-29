import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    pos: "POS",
    dashboard: "pulpit",
  },
  get: {
    title: "Kasy i sprzedaż dnia",
    titleShort: "Przegląd",
    description:
      "Otwieraj i zamykaj kasy, sprawdzaj zmiany oraz kwoty sprzedaży i zwrotów w każdej walucie.",
    companyId: {
      label: "Firma",
      description: "Firma do wyświetlenia danych pulpitu",
    },
    period: "Okres",
    noCompany:
      "Nie należysz jeszcze do żadnej firmy. Załóż własną albo poproś o zaproszenie.",
    noTills: {
      title: "Brak kas",
      message: "Dodaj kasę, aby sprzedawać przy ladzie.",
    },
    actions: {
      salesHistory: "Sprzedaż i paragony",
      newTill: "Nowa kasa",
      createTill: "Dodaj kasę",
    },
    links: {
      sales: "Sprzedaż i paragony",
      tills: "Zarządzaj kasami",
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry żądania",
      },
      network: {
        title: "Błąd sieci",
        description: "Błąd połączenia sieciowego",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Wymagana autoryzacja",
      },
      forbidden: {
        title: "Zabronione",
        description: "Musisz być członkiem tej firmy",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Firma nie została znaleziona",
      },
      server: {
        title: "Błąd serwera",
        description: "Wystąpił błąd wewnętrzny serwera",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Są niezapisane zmiany",
      },
      conflict: {
        title: "Konflikt",
        description: "Wystąpił konflikt",
      },
    },
    success: {
      title: "Sukces",
      description: "Dane pulpitu załadowane",
    },
  },
};
