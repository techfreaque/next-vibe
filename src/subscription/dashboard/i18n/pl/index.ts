import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    total: "Wszystkie subskrypcje",
  },
  get: {
    title: "Przegląd subskrypcji",
    titleShort: "Dashboard",
    description: "Aktywne, kończące się i próbne subskrypcje",
    period: "Okres",
    errors: {
      unauthorized: {
        title: "Wymagane logowanie",
        description: "Zaloguj się, aby zobaczyć swoją subskrypcję",
      },
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie masz uprawnień do tej strony",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się załadować danych subskrypcji",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Coś poszło nie tak",
      },
      conflict: { title: "Konflikt", description: "Konflikt danych" },
      network: {
        title: "Błąd połączenia",
        description: "Sprawdź swoje połączenie z internetem",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Nie znaleziono subskrypcji",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
    },
    success: {
      title: "Załadowano",
      description: "Dane subskrypcji załadowane",
    },
    response: {
      activeCount: "Subskrypcje aktywne teraz",
      cancelingCount: "Subskrypcje, które wkrótce się kończą",
      trialCount: "Subskrypcje próbne",
      totalCount: "Łącznie",
    },
  },
  widget: {
    renewalDiagnostics: "Odnowienia i nieudane płatności",
    mySubscription: "Moja subskrypcja",
    manage: "Zarządzaj",
  },
  figures: {
    title: "Liczby subskrypcji",
    description:
      "Subskrypcje aktywne, anulowane i próbne jako liczby do pulpitów.",
    only: "Tylko te liczby",
    byStatus: "Subskrypcje według statusu",
    byInterval: "Trwające subskrypcje według okresu rozliczenia",
    interval: "Okres rozliczenia",
    status: "Status",
    count: "Subskrypcje",
    canceledWithReason: "Rezygnacje z podanym powodem",
    cancelReasons: "Dlaczego rezygnowano z planów",
    cancelAnswers: "Odpowiedzi po rezygnacji",
    reason: "Powód",
    plans: "Plany",
    followUps: "Dalsze odpowiedzi",
    words: "Własnymi słowami",
    canceledAt: "Data rezygnacji",
    plan: "Plan",
    cancellations: "Rezygnacje",
    cancelCostly: "Modele uznane za za drogie",
    paidPerAnswer: "Zapłacone za odpowiedź",
    model: "Model",
  },
};
