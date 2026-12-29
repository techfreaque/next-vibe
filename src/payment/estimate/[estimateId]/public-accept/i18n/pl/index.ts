import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Oferty",
  tags: {
    payment: "płatność",
    estimate: "oferta",
  },
  post: {
    title: "Akceptacja oferty",
    titleShort: "Akceptacja oferty",
    description:
      "Wpisz imię i nazwisko, aby zaakceptować ofertę i złożyć zamówienie.",
    response: {
      status: "Status",
      acceptedName: "Zaakceptował(a)",
      acceptedAt: "Data akceptacji",
      orderNumber: "Numer zamówienia",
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
      declined: "Ta oferta została odrzucona i nie można jej już zaakceptować.",
      expired: "Ta oferta wygasła i nie można jej już zaakceptować.",
    },
    success: {
      title: "Oferta zaakceptowana",
      description: "Dziękujemy. Zamówienie jest potwierdzone.",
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
  name: {
    label: "Imię i nazwisko",
    description: "Wpisane imię i nazwisko jest Twoim podpisem pod ofertą",
    placeholder: "Jan Kowalski",
  },
  confirmTerms: {
    label: "Akceptuję ofertę i jej warunki",
    description: "Akceptacja oznacza wiążące zamówienie po podanych cenach",
  },
  widget: {
    intro:
      "Wpisz imię i nazwisko jako podpis. Akceptacja oznacza wiążące zamówienie po podanych cenach.",
    submit: "Akceptuję i zamawiam",
    cancel: "Wróć",
    doneTitle: "Oferta zaakceptowana",
    doneBy: "Zaakceptował(a) {{name}}, {{date}}. Dziękujemy.",
    doneDescription: "Dziękujemy. Zamówienie jest potwierdzone.",
    orderNumber: "Numer zamówienia: {{number}}",
  },
};
