import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Oferty",
  tags: {
    payment: "płatność",
    estimate: "oferta",
  },
  post: {
    title: "Odrzucenie oferty",
    titleShort: "Odrzucenie oferty",
    description: "Odrzuć ofertę i napisz sprzedawcy dlaczego",
    response: {
      status: "Status",
      declineReason: "Powód",
      declinedAt: "Data odrzucenia",
    },
    errors: {
      unauthorized: {
        title: "Wymagane logowanie",
        description: "Ta czynność wymaga zalogowania",
      },
      validation: {
        title: "Sprawdź dane",
        description: "Brakuje niektórych pól lub są nieprawidłowe",
      },
      server: {
        title: "Błąd serwera",
        description:
          "Coś poszło nie tak po naszej stronie. Spróbuj ponownie za minutę",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wydarzyło się coś nieoczekiwanego",
      },
      network: {
        title: "Problem z połączeniem",
        description: "Sprawdź połączenie z internetem i spróbuj ponownie",
      },
      forbidden: {
        title: "Nieprawidłowy link",
        description:
          "Ten link do oferty jest błędny lub niepełny. Użyj linku z e-maila",
      },
      notFound: {
        title: "Nie znaleziono oferty",
        description: "Ta oferta nie istnieje albo nie została jeszcze wysłana",
      },
      conflict: {
        title: "Oferta ma już odpowiedź",
        description: "Tej oferty nie można już zmienić",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz zmiany, które nie zostały zapisane",
      },
      accepted:
        "Ta oferta została już zaakceptowana. W sprawie zmian w zamówieniu skontaktuj się ze sprzedawcą.",
      expired: "Ta oferta wygasła. Nie trzeba jej odrzucać.",
    },
    success: {
      title: "Oferta odrzucona",
      description: "Dziękujemy za informację.",
    },
  },
  estimateId: {
    label: "Oferta",
    description: "Oferta otwierana tym linkiem",
  },
  token: {
    label: "Kod dostępu",
    description: "Kod z linku w e-mailu z ofertą",
  },
  reason: {
    label: "Dlaczego odrzucasz ofertę?",
    description: "Krótki powód pomoże sprzedawcy przygotować lepszą ofertę",
    placeholder: "Cena przekracza nasz budżet",
  },
  widget: {
    intro: "Napisz krótko dlaczego. Sprzedawca od razu zobaczy odpowiedź.",
    submit: "Odrzuć ofertę",
    cancel: "Wróć",
    doneTitle: "Oferta odrzucona",
    doneDescription: "Dziękujemy za informację. Sprzedawca widzi podany powód.",
  },
};
