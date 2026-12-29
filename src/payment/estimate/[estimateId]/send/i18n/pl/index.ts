import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Oferty",
  tags: { payment: "płatność", estimate: "oferta" },
  post: {
    title: "Wyślij ofertę lub odnotuj wysłanie",
    titleShort: "Wyślij ofertę",
    description:
      "Wyślij ofertę klientowi e-mailem albo zaznacz, że już ją wysłano.",
    form: {
      title: "Wyślij ofertę",
      description:
        "Wyślij ofertę klientowi e-mailem albo zaznacz, że już ją wysłano.",
    },
    response: { success: "Sukces", message: "Komunikat statusu" },
    errors: {
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Wymagane uwierzytelnienie",
      },
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry",
      },
      server: { title: "Błąd serwera", description: "Wewnętrzny błąd serwera" },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieznany błąd",
      },
      network: { title: "Błąd sieci", description: "Wystąpił błąd sieci" },
      forbidden: { title: "Zabronione", description: "Dostęp zabroniony" },
      notFound: {
        title: "Nie znaleziono",
        description: "Oferta nie znaleziona",
      },
      conflict: {
        title: "Konflikt",
        description: "Akcja niemożliwa w bieżącym statusie",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Są niezapisane zmiany",
      },
    },
    success: {
      title: "Oferta wysłana",
      description: "Oferta wysłana",
    },
  },
  estimateId: {
    label: "ID oferty",
    description: "Oferta, na której wykonywana jest akcja",
  },
  widget: {
    markOnly: "Oznacz jako wysłaną, bez e-maila",
    back: "Wróć",
    submit: "Wyślij e-mailem",
    sent: "Oferta wysłana",
    sendNote:
      "Klient dostaje link, pod którym przeczyta ofertę i przyjmie ją albo odrzuci online. Potem nie można jej już zmienić.",
  },
  share: {
    emailFailed:
      "Oferta jest oznaczona jako wysłana, ale e-mail nie wyszedł. Skopiuj link i wyślij go samodzielnie.",
    emailTo: "Wyślij na adres",
    viewUrl: "Link dla klienta",
    emailedTo: "Wysłano do",
    emailed:
      "Oferta wysłana na {{email}} z linkiem do akceptacji lub odrzucenia online.",
    noEmail:
      "Żaden e-mail nie wyszedł. Skopiuj link, jeśli klient ma odpowiedzieć online.",
    copyLink: "Kopiuj link dla klienta",
    linkCopied: "Link skopiowany",
  },
  email: {
    subject: "Oferta {{number}} od {{company}}",
    text: "{{company}} przesyła ofertę {{number}}.\n\nPrzeczytaj ją i zaakceptuj lub odrzuć online:\n{{url}}",
  },
};
