import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "Magazyn",
    dashboard: "pulpit",
  },
  get: {
    title: "Przegląd magazynu",
    titleShort: "Przegląd",
    description:
      "Co jest na stanie, co się kończy i jakie przesunięcia są w drodze.",
    companyId: {
      label: "Firma",
      description: "Firma do wyświetlenia danych pulpitu",
    },
    period: "Okres",
    noCompany:
      "Nie należysz jeszcze do żadnej firmy. Załóż własną albo poproś o zaproszenie.",
    noWarehouses: {
      title: "Brak magazynów",
      message: "Utwórz magazyn, aby przyjmować i przesuwać towar.",
    },
    actions: {
      createProduct: "Dodaj produkt",
      reorder: "Zamów ponownie",
      newTransfer: "Nowe przesunięcie",
      receiveStock: "Przyjmij towar",
      createWarehouse: "Utwórz magazyn",
    },
    links: {
      stock: "Stany magazynowe",
      transfers: "Przesunięcia",
      warehouses: "Magazyny",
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
