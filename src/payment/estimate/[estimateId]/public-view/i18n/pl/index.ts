import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Pozycja",
    section: "Dział",
    unit: "Jednostka",
  },
  category: "Oferty",
  tags: {
    payment: "płatność",
    estimate: "oferta",
  },
  get: {
    title: "Twoja oferta",
    titleShort: "Oferta",
    description: "Przeczytaj ofertę i zaakceptuj ją lub odrzuć online",
    response: {
      id: "ID oferty",
      estimateNumber: "Numer oferty",
      status: "Status",
      canRespond: "Czeka na odpowiedź",
      companyName: "Od",
      companyEmail: "E-mail kontaktowy",
      customerName: "Dla",
      title: "Temat",
      currency: "Waluta",
      validUntil: "Ważna do",
      sentAt: "Wysłana",
      notes: "Uwagi",
      terms: "Warunki",
      subtotal: "Kwota netto",
      taxAmount: "VAT",
      total: "Razem",
      acceptedName: "Zaakceptował(a)",
      acceptedAt: "Data akceptacji",
      declineReason: "Powód odrzucenia",
      declinedAt: "Data odrzucenia",
      lineId: "ID pozycji",
      lineDescription: "Opis",
      quantity: "Ilość",
      unitPrice: "Cena jedn.",
      taxRate: "Stawka VAT",
      lineTotal: "Kwota",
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
    },
    success: {
      title: "Oferta",
      description: "Twoja oferta",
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
  widget: {
    submit: "Otwórz ofertę",
    quote: "Oferta",
    preparedFor: "Dla",
    respondHint:
      "Zaakceptuj ofertę, aby złożyć zamówienie, albo ją odrzuć i napisz dlaczego.",
    accept: "Akceptuję ofertę",
    decline: "Odrzuć",
    accepted: "Zaakceptowano tę ofertę.",
    acceptedBy: "Zaakceptował(a) {{name}}, {{date}}.",
    declined: "Odrzucono tę ofertę.",
    declinedOn: "Odrzucono {{date}}.",
    expired: "Ta oferta wygasła.",
    expiredContact: "Potrzebujesz nowej? Napisz na {{email}}.",
  },
};
