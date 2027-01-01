import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Zwrot w ramach ochrony płatności",
  description:
    "Zwróć wszystkie płatności z konta lub wybrane płatności. Zakończ powiązane subskrypcje i usuń niewykorzystane kredyty z tych zakupów.",
  account: "Identyfikator konta",
  payments: "Identyfikatory płatności",
  reason: "Powód",
  reasonHint: "Dlaczego pieniądze wracają. Powód zostaje zapisany w sprawie.",
  reasonMissing: "Napisz, dlaczego pieniądze wracają.",
  reasons: {
    threeCountries:
      "Karta, adres rozliczeniowy i IP pochodziły z trzech krajów, bez 3D Secure.",
    newBuyerAccounts:
      "Po tym zakupie ktoś próbował innej karty z innego profilu Whop.",
    cardTesting:
      "Po tym zakupie na koncie próbowano kilku innych kart na różne nazwiska.",
    unusedPlanPack:
      "Do nowej, prawie nieużywanej subskrypcji kupiono pakiet kredytów.",
    blockedCard: "Karta należy do konta, które ma zablokowane płatności kartą.",
    issuerFlag: "Bank lub posiadacz karty zgłosił płatność z tego konta.",
  },
  resume: "Identyfikator sprawy do wznowienia",
  validation: "Podaj konto, listę płatności lub sprawę do wznowienia.",
  confirm: "Potwierdź zwrot",
  case: "Sprawa zwrotu",
  complete: "Zwrot zakończony",
  pending: "Niektóre działania są jeszcze w toku",
  mailSent: "Wiadomość do klienta wysłana",
  mailPending: "Wiadomość do klienta oczekuje",
  mailUnconfirmed: "Dostarczenie wiadomości niepotwierdzone",
  byHand: {
    title: "Zwrócone ręcznie",
    description:
      "Zapisz zwrot w kryptowalucie, który już wysłano z portfela. Zwrot zostanie zaksięgowany, kredyty odebrane, a sprawa zamknięta. Stąd nie wychodzą żadne pieniądze.",
    payment: "Identyfikator płatności",
    amount: "Zwrócona kwota",
    amountHint: "W walucie płatności.",
    reference: "Identyfikator transakcji",
    referenceHint: "Identyfikator przelewu w blockchainie.",
    submit: "Zapisz zwrot",
    saved: "Zwrot zapisany",
    recordedBy: "Zapisane przez",
    errorTitle: "Zwrot nie został zapisany",
    notOpen:
      "Pod tym identyfikatorem nie ma płatności kryptowalutą, która czeka na zapobiegawczy zwrot.",
    tooMuch: "Kwota jest wyższa niż płatność.",
    referenceUsed: "Ten identyfikator transakcji należy już do innego zwrotu.",
    notSaved:
      "Nie udało się zapisać zwrotu. Spróbuj ponownie z tym samym identyfikatorem transakcji.",
  },
  email: {
    paymentSubject: "Zwróciliśmy twoją płatność",
    paymentRefunded: "Odesłaliśmy ci {{amount}}.",
    paymentRefundedAndEnded:
      "Odesłaliśmy ci {{amount}} i zakończyliśmy opłacony w ten sposób abonament.",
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
