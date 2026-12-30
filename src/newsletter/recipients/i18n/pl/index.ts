import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  savePreference: "Zapisz decyzję odbiorcy",
  email: "Adres e-mail",
  consent: "Ta osoba zgodziła się na Twój newsletter",
  preferenceHelp:
    "Zaznacz pole tylko za zgodą tej osoby. Pozostaw je puste, aby przestać wysyłać na ten adres.",
  preferenceSaved: "Zapisano decyzję dla {{email}}.",
  companyRequired: "Najpierw wybierz firmę.",
  companyReadersUnavailable:
    "Zapiszesz wybory czytelników swojej firmy po zakończeniu aktualizacji newslettera.",
  companyDescription: "Te osoby zgodziły się na newsletter Twojej firmy.",
  title: "Odbiorcy newslettera",
  description: "Sprawdź, kto zgodził się na newsletter.",
  search: "Szukaj po adresie e-mail",
  loading: "Wczytujemy odbiorców…",
  total: "Liczba adresów ze zgodą: {{total}}",
  matches: "Pasujące adresy: {{matches}} z {{total}}",
  empty: "Nie ma jeszcze adresów ze zgodą na newsletter.",
  noMatches: "Brak pasujących adresów",
  failed: "Nie udało się wczytać odbiorców. Spróbuj ponownie.",
};
