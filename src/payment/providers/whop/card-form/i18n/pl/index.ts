import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Dokończ płatność",
  back: "Wróć do planów",
  loading: "Wczytujemy formularz płatności",
  failed: "Formularz płatności się nie wczytał.",
  openHosted: "Zapłać na stronie Whop",
  pay: "Zapłać {{price}}",
  paying: "Trwa płatność…",
  perMonth: "{{price}} miesięcznie, odnawia się do czasu rezygnacji",
  perYear: "{{price}} rocznie, odnawia się do czasu rezygnacji",
  once: "{{price}} jednorazowo",
  declined: "Płatność nie przeszła. Sprawdź dane albo użyj innej karty.",
  endpointTitle: "Płatność kartą",
  description: "Opłaca otwarte zamówienie danymi z formularza płatności",
  closed: "To zamówienie jest już zamknięte. Wybierz plan jeszcze raz.",
  signIn: "Zaloguj się, aby zapłacić.",
  notStarted:
    "Nie udało się rozpocząć płatności. Nic nie pobraliśmy. Spróbuj ponownie.",
  paid: "Opłacone",
};
