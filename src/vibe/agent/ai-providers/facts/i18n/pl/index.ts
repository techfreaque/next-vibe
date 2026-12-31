import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Lokalizacja i umowa",
  description:
    "Zapisz, gdzie dostawca przetwarza dane i czy podpisano umowę powierzenia. To Twoje własne wpisy.",
  hint: "Wpisz to, co dostawca potwierdził na piśmie. Niczego tu nie sprawdzamy ani nie uzupełniamy.",
  submit: "Zapisz",
  saved: "Zapisano.",
  provider: "Dostawca",
  providerHint:
    "Ustawienie klucza, na przykład OPENROUTER_API_KEY, albo identyfikator własnego serwera.",
  country: "Kraj, w którym dane są przetwarzane",
  notEntered: "Nie podano",
  agreement: "Umowa powierzenia przetwarzania danych",
  agreementStates: {
    none: "Brak",
    requested: "Wysłano prośbę",
    signed: "Podpisana",
  },
  agreementShort: {
    none: "Brak umowy powierzenia",
    requested: "Wysłano prośbę o umowę powierzenia",
    signed: "Umowa powierzenia podpisana",
    signedOn: "Umowa powierzenia podpisana {{date}}",
  },
  agreementDate: "Data podpisania",
  agreementUrl: "Link do umowy",
  agreementUrlHint: "Gdzie przechowuje ją Twoja organizacja.",
  note: "Notatka",
  noteHint: "Na przykład osoba kontaktowa lub koniec umowy.",
  openAgreement: "Otwórz umowę",
  edit: "Lokalizacja i umowa",
  back: "Wstecz",
  errors: {
    invalid: "Sprawdź wpisane dane.",
    failed: "Nie udało się zapisać wpisów. Spróbuj ponownie.",
    adminsOnly: "Tylko administratorzy mogą to zmienić.",
    unknownProvider: "Nie ma tu takiego dostawcy.",
    unsaved: "Masz niezapisane zmiany.",
  },
};
