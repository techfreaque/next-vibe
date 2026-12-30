import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  emailTemplate: {
    name: "Powiadomienie o płatności",
    description:
      "Maile o płatnościach, które wysyłamy sami: potwierdzenie z fakturą, zwrot z fakturą korygującą, nieudane odnowienie, anulowanie, koniec planu",
    category: "Płatności",
    preview: {
      kind: {
        planChangeScheduled: "Zaplanowano zmianę planu",
        planChangeReminder: "Zbliża się zmiana planu",
        partialCryptoCredit: "Rozliczenie płatności kryptowalutą",
        label: "Rodzaj",
        description: "Którego zdarzenia płatniczego dotyczy mail",
        receipt: "Potwierdzenie płatności",
        refund: "Zwrot",
        delayedPaymentFailed: "Płatność oczekująca nie powiodła się",
        paymentFailed: "Nieudana płatność za odnowienie",
        cancelScheduled: "Plan anulowany, aktywny do końca okresu",
        planEndsSoon: "Plan opłacony jednorazowo wkrótce się skończy",
        renewalReminder: "Przypomnienie o odnowieniu",
        planEnded: "Plan wygasł",
      },
      privateName: {
        label: "Imię",
        description: "Imię klienta",
      },
      itemName: {
        label: "Plan lub pakiet",
        description: "Za co klient zapłacił",
      },
      amount: {
        label: "Kwota",
        description: "Sformatowana kwota (potwierdzenie i zwrot)",
      },
      date: {
        label: "Data",
        description:
          "Dzień płatności, dzień zwrotu, koniec okresu karencji lub koniec dostępu",
      },
      processorName: {
        label: "Operator płatności",
        description: "Nazwa na wyciągu z karty",
      },
      documentUrl: {
        label: "Link do dokumentu",
        description: "Link do faktury lub korekty",
      },
      accountUrl: {
        label: "Link do konta",
        description: "Link do strony subskrypcji klienta",
      },
    },
  },

  email: {
    planChangeScheduled: {
      internalTitle: "Zaplanowana zmiana subskrypcji",
      subject: "Zaplanowano zmianę planu",
      headline: "Zaplanowano zmianę planu",
      previewText:
        "W dniu {{date}} przejdziesz na plan {{itemName}}. Tego dnia pobierzemy {{amount}}.",
      body: "W dniu {{date}} przejdziesz na plan {{itemName}}. Tego dnia pobierzemy {{amount}}.",
      next: "Dziś nic nie płacisz. Do czasu zmiany zachowasz obecny plan i kredyty. Możesz odwołać zmianę na stronie subskrypcji, zanim wejdzie w życie.",
      cta: "Zarządzaj subskrypcją",
    },
    planChangeReminder: {
      subject: "Zbliża się zmiana planu",
      headline: "Zbliża się zmiana planu",
      previewText:
        "W dniu {{date}} przejdziesz na plan {{itemName}}. Tego dnia pobierzemy {{amount}}.",
      body: "W dniu {{date}} przejdziesz na plan {{itemName}}. Tego dnia pobierzemy {{amount}}.",
      next: "Możesz odwołać zmianę na stronie subskrypcji, zanim wejdzie w życie.",
      cta: "Zarządzaj subskrypcją",
    },
    partialCryptoCredit: {
      reference: "Numer referencyjny NOWPayments {{itemName}}.",
      details:
        "Otrzymaliśmy {{received}} z {{expected}} {{currency}}. Brakuje {{shortfall}} {{currency}}. Za ten zakup przyznaliśmy {{amount}} z {{fullCredits}} kredytów.",
      active:
        "Twój plan został aktywowany na zwykły okres rozliczeniowy. Kolejne odnowienie będzie w pełnej cenie.",
      remainderHelp: "Skontaktuj się z pomocą, aby dopłacić",
      subject: "Za płatność kryptowalutą przyznano kredyty",
      previewText: "Dodano {{amount}} kredytów do salda.",
      headline: "Rozliczenie płatności kryptowalutą",
      body: "Otrzymaliśmy mniej niż kwotę podaną przy płatności. Przepraszamy za niedogodności. Za otrzymaną kwotę dodaliśmy {{amount}} kredytów.",
      next: "Pierwotny zakup jest nadal nieukończony. Możesz korzystać z kredytów na swoim koncie. Numer referencyjny NOWPayments {{itemName}}.",
      cta: "Zobacz kredyty",
    },
    greeting: "Cześć {{privateName}},",
    greetingNoName: "Cześć,",
    processor:
      "Płatności kartą obsługuje dla nas {{processorName}}, dlatego na wyciągu z karty zobaczysz obciążenie od {{processorName}}.",
    help: "Masz pytania? Po prostu odpowiedz na tego maila.",
    signoff: "Zespół {{appName}}",
    receipt: {
      subject: "Potwierdzenie płatności {{appName}}",
      previewText: "Otrzymaliśmy {{amount}} za {{itemName}}.",
      headline: "Płatność otrzymana",
      body: "{{date}} otrzymaliśmy {{amount}} za {{itemName}}. Dziękujemy!",
      next: "Faktura jest gotowa. Plan i kredyty znajdziesz na swoim koncie.",
      documentCta: "Zobacz fakturę",
      cta: "Przejdź do konta",
    },
    refund: {
      subject: "Zwrot pieniędzy od {{appName}}",
      previewText: "Zwróciliśmy {{amount}} za {{itemName}}.",
      headline: "Zwrot wykonany",
      body: "{{date}} zwróciliśmy {{amount}} za {{itemName}}.",
      next: "Pieniądze wracają na kartę użytą do płatności. Bank może potrzebować od 5 do 10 dni roboczych, żeby je pokazać.",
      documentCta: "Zobacz fakturę korygującą",
      cta: "Przejdź do konta",
    },
    delayedPaymentFailed: {
      subject: "Nie udało się zapłacić za {{appName}}",
      previewText: "Płatność nie przeszła. Możesz wybrać inną metodę.",
      headline: "Płatność nie przeszła",
      body: "Operator nie zrealizował oczekującej płatności.",
      next: "Zajrzyj na swoje konto, aby sprawdzić plan lub środki i wybrać inną metodę płatności.",
      cta: "Przejdź do konta",
    },
    paymentFailed: {
      subject: "Nie udało się pobrać opłaty za odnowienie {{appName}}",
      previewText: "Zaktualizuj kartę, żeby zachować {{itemName}}.",
      headline: "Płatność za odnowienie nie przeszła",
      body: "Nie udało się obciążyć Twojej karty za {{itemName}}. Plan pozostaje aktywny do {{date}}.",
      next: "Zaktualizuj metodę płatności na swoim koncie przed tym dniem, żeby zachować plan i miesięczne kredyty.",
      cta: "Zaktualizuj metodę płatności",
    },
    planCreditExpiry:
      "Kredyty z planu wygasają z końcem okresu, na który je przyznano. W planie rocznym każda miesięczna pula wygasa z końcem swojego miesiąca rozliczeniowego. Niewykorzystane kredyty z planu nie przechodzą na kolejny okres. Stałe kredyty, w tym te z osobno kupionych pakietów, zostają na Twoim koncie i nigdy nie wygasają.",
    cancelScheduled: {
      subject: "Twój plan {{appName}} nie zostanie odnowiony",
      previewText: "{{itemName}} pozostaje aktywny do {{date}}.",
      headline: "Plan anulowany",
      body: "{{itemName}} nie zostanie odnowiony i nie pobierzemy już żadnych opłat. Plan pozostaje aktywny do {{date}}.",
      next: "W każdej chwili możesz ponownie wybrać plan na tym samym koncie.",
      cta: "Przejdź do konta",
    },
    renewalReminder: {
      subject: "Twój plan {{appName}} odnowi się {{date}}",
      previewText:
        "{{itemName}} odnowi się {{date}}. Jeśli chcesz go zachować, nic nie musisz robić.",
      headline: "Twój plan wkrótce się odnowi",
      body: "{{itemName}} odnowi się {{date}}. Tego dnia ponownie obciążymy Twoją kartę, a miesięczne kredyty zostaną uzupełnione.",
      bodyWithAmount:
        "{{itemName}} odnowi się {{date}}. Tego dnia obciążymy Twoją kartę kwotą {{amount}}, a miesięczne kredyty zostaną uzupełnione.",
      next: "Zostajesz? Nic nie musisz robić. Jeśli chcesz zatrzymać odnowienie, otwórz stronę subskrypcji przed {{date}}.",
      cta: "Otwórz subskrypcję",
    },
    planEndsSoon: {
      subject: "Twój plan {{appName}} kończy się {{date}}",
      previewText:
        "{{itemName}} działa do {{date}}. Wystarczy jedna płatność, żeby go zachować.",
      headline: "Twój plan wkrótce się skończy",
      body: "{{itemName}} działa do {{date}}. Płatność była jednorazowa, więc nic nie pobierzemy automatycznie.",
      next: "Chcesz zostać? Opłać teraz kolejne 30 dni. Zaczną się, gdy miną obecne. Jeśli nie, po prostu pozwól planowi wygasnąć.",
      cta: "Zostaję przy planie",
    },
    planEnded: {
      subject: "Twój plan {{appName}} wygasł",
      previewText: "{{itemName}} wygasł.",
      headline: "Twój plan wygasł",
      body: "{{itemName}} wygasł {{date}} i nie pobierzemy już za niego opłat.",
      next: "W każdej chwili możesz ponownie wybrać plan na tym samym koncie.",
      cta: "Zobacz plany",
    },
  },
};
