import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { credits: "Kredyty", admin: "Administracja" },
  title: "Cofnij obciążenie gościa",
  description:
    "Przywróć środki z jednego obciążenia gościa do pierwotnego limitu miesięcznego.",
  fields: {
    debitId: "Identyfikator obciążenia",
    spendingLeadId: "Identyfikator leada, który wykorzystał kredyty",
    caseReference: "Numer sprawy",
  },
  submit: "Cofnij obciążenie",
  result: {
    restored: "Przywrócone darmowe kredyty",
    periodId: "Miesiąc rozliczeniowy",
    replayed: "Obciążenie zostało już cofnięte",
  },
  errors: {
    validation: {
      title: "Nieprawidłowe dane",
      description: "Sprawdź identyfikator obciążenia i leada.",
    },
    unauthorized: {
      title: "Nie zalogowano",
      description:
        "Przywróć środki z jednego obciążenia gościa do pierwotnego limitu miesięcznego.",
    },
    forbidden: {
      title: "Tylko dla adminów",
      description:
        "Przywróć środki z jednego obciążenia gościa do pierwotnego limitu miesięcznego.",
    },
    notFound: {
      title: "Nie znaleziono obciążenia",
      description: "Sprawdź identyfikator obciążenia i leada.",
    },
    conflict: {
      title: "Nie można cofnąć obciążenia",
      description:
        "Nie udało się potwierdzić pierwotnego portfela, wspólnej puli lub bieżącego miesiąca.",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie udało się cofnąć obciążenia.",
    },
    network: {
      title: "Błąd sieci",
      description: "Żądanie nie dotarło do serwera",
    },
    unknown: {
      title: "Nieznany błąd",
      description: "Coś poszło nie tak",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz albo odrzuć zmiany",
    },
  },
  success: {
    title: "Obciążenie cofnięte",
    description: "Cofnięcie zapisano w dzienniku audytu.",
  },
};
