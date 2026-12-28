import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "Zakupy",
    dashboard: "pulpit",
  },
  get: {
    title: "Przegląd zakupów",
    titleShort: "Przegląd",
    description:
      "Płatności dla dostawców, najnowsze faktury, otwarte zamówienia i dostawy Twojej firmy.",
    companyId: {
      label: "Firma",
      description: "Firma do wyświetlenia danych pulpitu",
    },
    period: "Okres",
    noCompany:
      "Nie należysz jeszcze do żadnej firmy. Załóż własną albo poproś o zaproszenie.",
    actions: {
      newOrder: "Nowe zamówienie",
      newSupplier: "Nowy dostawca",
    },
    links: {
      orders: "Wszystkie zamówienia",
      suppliers: "Dostawcy",
      bills: "Faktury od dostawców",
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
