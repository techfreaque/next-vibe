import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    customFields: "własne pola",
    settings: "ustawienia",
  },
  enums: {
    entity: {
      contactPartner: "Kontakty",
      product: "Produkty",
      project: "Projekty",
    },
    fieldType: {
      text: "Tekst",
      number: "Liczba",
      date: "Data",
      boolean: "Tak lub nie",
      choice: "Lista wyboru",
    },
    status: {
      active: "Aktywne",
      archived: "W archiwum",
      all: "Wszystkie",
    },
  },
  fields: {
    settings: "Ustawienia pola",
    companyId: "Firma",
    entity: "Rodzaj rekordu",
    entityHint:
      "Gdzie pojawi się pole: w kontaktach, produktach lub projektach.",
    status: "Status",
    label: "Nazwa pola",
    labelHint:
      "Widać ją w rekordzie i jako kolumnę listy, dokładnie tak, jak ją wpiszesz.",
    labelPlaceholder: "np. Województwo, Numer umowy, Typ maszyny",
    fieldType: "Typ",
    options: "Opcje",
    optionsHint: "Dla listy wyboru: jedna opcja w każdym wierszu.",
    optionsPlaceholder: "Północ\nPołudnie\nEksport",
    required: "Wymagane",
    requiredHint: "Wpisz wartość przed zapisaniem pól niestandardowych.",
    showInList: "Pokaż jako kolumnę listy",
    showInListHint: "Dodaje kolumnę do listy i filtr do wyszukiwania.",
    position: "Kolejność",
    isActive: "Aktywne",
    isActiveHint: "Pola w archiwum zachowują wartości, ale są ukryte.",
    fieldId: "Pole",
    recordId: "Rekord",
    values: "Wartości",
    key: "Klucz",
    createdAt: "Utworzono",
    updatedAt: "Zmieniono",
    usage: "Rekordy z wartością",
    canManage: "Może zarządzać polami",
    canEdit: "Może edytować wartości",
    fieldsTotal: "Pola",
  },
  list: {
    title: "Własne pola",
    titleShort: "Własne pola",
    description:
      "Dodatkowe pola Twojej firmy w kontaktach, produktach i projektach, z kolumnami na liście i filtrami.",
    empty: "Nie masz jeszcze własnych pól",
    emptyHint:
      "Dodaj pole, na przykład Województwo albo Numer umowy. Pojawi się przy każdym kontakcie, produkcie lub projekcie.",
    success: "Wczytano własne pola",
  },
  create: {
    title: "Dodaj własne pole",
    titleShort: "Dodaj pole",
    description:
      "Dodaj pole do wszystkich kontaktów, produktów lub projektów firmy. Nazwa pojawi się dokładnie tak, jak ją wpiszesz.",
    action: "Dodaj pole",
    success: "Pole dodane",
  },
  update: {
    title: "Edytuj własne pole",
    titleShort: "Edytuj pole",
    description:
      "Zmień nazwę pola, jego opcje albo przenieś je do archiwum. Zapisane wartości zostają.",
    action: "Zapisz pole",
    success: "Pole zapisane",
  },
  values: {
    title: "Wartości własnych pól",
    titleShort: "Własne pola",
    description:
      "Własne pola firmy dla jednego kontaktu, produktu lub projektu.",
    success: "Wczytano wartości",
    heading: "Własne pola",
    noFields: "Ten rodzaj rekordu nie ma jeszcze własnych pól.",
    manage: "Zarządzaj polami",
    readOnly:
      "Możesz przeglądać te wartości. Aby je zmienić, potrzebujesz uprawnień członka.",
    choose: "Wybierz",
    none: "Brak",
  },
  save: {
    title: "Zapisz wartości własnych pól",
    titleShort: "Zapisz wartości",
    description:
      "Zapisuje wartości własnych pól firmy dla jednego kontaktu, produktu lub projektu.",
    action: "Zapisz",
    success: "Wartości zapisane",
  },
  errors: {
    validation: {
      title: "Sprawdź pole",
      description: "Brakuje wartości albo ma ona zły format.",
    },
    network: {
      title: "Brak połączenia",
      description: "Nie udało się połączyć z serwerem. Spróbuj jeszcze raz.",
    },
    unauthorized: {
      title: "Najpierw się zaloguj",
      description: "Własne pola należą do konta firmy.",
    },
    forbidden: {
      title: "Brak uprawnień",
      description:
        "Polami zarządza właściciel lub administrator; wartości mogą edytować członkowie.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Tego pola lub rekordu nie ma w firmie.",
    },
    server: {
      title: "Błąd serwera",
      description: "Coś poszło nie tak po naszej stronie. Spróbuj jeszcze raz.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Spróbuj jeszcze raz albo odśwież stronę.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz albo odrzuć zmiany.",
    },
    conflict: {
      title: "Ta nazwa jest już zajęta",
      description: "Inne pole tego rodzaju rekordu ma już taką nazwę.",
    },
    optionsRequired: "Lista wyboru potrzebuje co najmniej jednej opcji.",
    tooManyFields:
      "Jeden rodzaj rekordu może mieć najwyżej {{max}} własnych pól.",
    invalidValue: "{{field}}: ta wartość nie pasuje do pola.",
    requiredValue: "{{field}}: to pole jest wymagane.",
    unknownField: "{{field}} nie jest polem tego rodzaju rekordu.",
    typeLocked: "Gdy pole ma zapisane wartości, nie można zmienić jego typu.",
  },
};
