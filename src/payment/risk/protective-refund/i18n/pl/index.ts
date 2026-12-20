import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Zwrot w ramach ochrony płatności",
  description:
    "Zwróć wszystkie płatności z konta lub wybrane płatności. Zakończ powiązane subskrypcje i usuń niewykorzystane kredyty z tych zakupów.",
  account: "Identyfikator konta",
  payments: "Identyfikatory płatności",
  resume: "Identyfikator sprawy do wznowienia",
  validation: "Podaj konto, listę płatności lub sprawę do wznowienia.",
  confirm: "Potwierdź zwrot",
  case: "Sprawa zwrotu",
  complete: "Zwrot zakończony",
  pending: "Niektóre działania są jeszcze w toku",
  mailSent: "Wiadomość do klienta wysłana",
  mailPending: "Wiadomość do klienta oczekuje",
  mailUnconfirmed: "Dostarczenie wiadomości niepotwierdzone",
  email: {
    subject: "Zwróciliśmy pieniądze za płatność kartą",
    refunded:
      "Sprawdzamy każdą płatność kartą, by chronić posiadaczy kart przed oszustwami. Tym razem nie udało się potwierdzić, że płaciła osoba, do której należy karta. Dlatego zwróciliśmy całą kwotę: {{amount}}.",
    refundedAndEnded:
      "Sprawdzamy każdą płatność kartą, by chronić posiadaczy kart przed oszustwami. Tym razem nie udało się potwierdzić, że płaciła osoba, do której należy karta. Zwróciliśmy więc całą kwotę, {{amount}}, i zakończyliśmy abonament opłacony tą kartą.",
    options:
      "Nie jest to oskarżenie. Jeśli to Twoja karta, możesz się odwołać i potwierdzić swoją tożsamość w ustawieniach konta. Możesz od razu zapłacić kryptowalutą i nadal korzystać z bezpłatnego planu.",
    crypto: "Zapłać kryptowalutą",
    appeal: "Odwołaj się i potwierdź tożsamość",
  },
};
