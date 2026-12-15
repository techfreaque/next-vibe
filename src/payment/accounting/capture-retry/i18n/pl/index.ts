import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Ponów księgowanie płatności",
    titleShort: "Ponów księgowanie",
    description:
      "Księguje ponownie płatności, których webhook przyszedł, zanim pojawiły się w rejestrze dostawcy. Whop, Stripe i NOWPayments, z coraz dłuższymi przerwami między próbami.",
    tag: "Płatności",
    submit: "Uruchom teraz",
    yes: "Tak",
    no: "Nie",
    fields: {
      limit: {
        label: "Maks. płatności",
        description: "Górny limit płatności na jedno uruchomienie",
      },
      dryRun: {
        label: "Próba",
        description: "Tylko policz zaległe, nic nie księguj",
      },
    },
    response: {
      dueCount: "Do zrobienia teraz",
      postedCount: "Zaksięgowane",
      pendingCount: "Nadal czeka",
      abandonedCount: "Porzucone, zaksięguj ręcznie",
      dryRun: "Próba",
    },
    errors: {
      unauthorized: {
        title: "Brak logowania",
        description: "Zaloguj się jako admin, aby to uruchomić",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Tylko admini mogą ponawiać księgowanie płatności",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się ponowić księgowania płatności",
      },
      unknown: { title: "Nieznany błąd", description: "Coś poszło nie tak" },
      validation: { title: "Błędne dane", description: "Sprawdź limit" },
    },
    success: {
      title: "Ponowienie zakończone",
      description: "Zaległe płatności sprawdzono u dostawcy",
    },
  },
  task: {
    name: "Ponów księgowanie płatności",
    description:
      "Co 10 minut: księguje płatności, których webhook przyszedł przed rejestrem dostawcy",
  },
};
