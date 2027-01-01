import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Faktura korygująca dotarła",
  description:
    "Wpisz fakturę korygującą od dostawcy. VAT wróci wtedy we właściwym miesiącu.",
  billId: "Faktura",
  documentNumber: "Numer faktury korygującej",
  documentNumberPlaceholder: "Tak jak na dokumencie",
  receivedOn: "Data otrzymania",
  amount: "VAT do zwrotu",
  bookedOn: "Zaksięgowano",
  submit: "Zaksięguj korektę",
  back: "Wstecz",
  openBill: "Otwórz fakturę",
  success: {
    title: "Korekta VAT zaksięgowana",
    description:
      "Liczy się w deklaracji VAT za miesiąc, w którym ją zaksięgowano.",
  },
  waiting: {
    title: "Brakuje jeszcze faktury korygującej",
    text: "Rabat dostawcy zmniejsza odliczony VAT. {{amount}} wraca w miesiącu, w którym dotrze jego faktura korygująca. Jeśli nie dotrze, zaksięgujemy tę kwotę z datą {{date}}.",
  },
  booked: {
    withDocument:
      "Zwrócono {{amount}} VAT z datą {{date}} na podstawie faktury korygującej {{number}}.",
    withoutDocument:
      "Zwrócono {{amount}} VAT z datą {{date}}. Do tego dnia nie dotarła faktura korygująca.",
  },
  nothingWaiting: "Przy tej fakturze żadna korekta VAT nie czeka.",
  invalidDay: "Wybierz dzień od płatności z {{date}} do dziś.",
  closedPeriod:
    "Ten VAT należy do {{date}}, ale okres jest zamknięty. Otwórz go i zaksięguj korektę ponownie.",
  overdue: {
    title: "Zaksięguj zaległe korekty VAT",
    description:
      "Księguje VAT od skont i odpisów, do których faktura korygująca nie dotarła na czas.",
    booked: "Zaksięgowane korekty",
    blocked: "Wstrzymane przez zamknięty okres",
  },
  errors: {
    unauthorized: {
      title: "Brak autoryzacji",
      description: "Wymagane logowanie",
    },
    validation: {
      title: "Błąd walidacji",
      description: "Podaj numer i dzień, w którym dokument dotarł",
    },
    server: {
      title: "Błąd serwera",
      description: "Wystąpił wewnętrzny błąd serwera",
    },
    unknown: {
      title: "Nieznany błąd",
      description: "Wystąpił nieznany błąd",
    },
    network: {
      title: "Błąd sieci",
      description: "Wystąpił błąd sieci",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Do korekt VAT potrzebujesz roli księgowego",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nie znaleziono faktury",
    },
    conflict: {
      title: "Konflikt",
      description: "Przy tej fakturze żadna korekta VAT nie czeka",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Masz niezapisane zmiany",
    },
  },
  tags: {
    payment: "płatność",
    bill: "faktura kosztowa",
  },
};
