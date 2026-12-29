import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "płatność", invoice: "faktura" },
  title: "Rozlicz nadpłatę klienta",
  description:
    "Oddaj klientowi to, co zapłacił ponad fakturę, na przykład po korekcie, albo zostaw na jego następną fakturę.",
  invoiceId: {
    label: "Faktura",
    description: "Opłacona faktura, na której klient ma nadpłatę",
  },
  use: {
    label: "Co zrobić z pieniędzmi?",
    description: "Oddaj je albo zostaw na następną fakturę klienta",
  },
  enums: {
    use: {
      payBack: "Oddaj pieniądze",
      nextInvoice: "Zostaw na następną fakturę",
    },
  },
  amount: {
    label: "Kwota",
    description: "Zostaw puste, aby rozliczyć całą nadpłatę",
  },
  date: {
    label: "Data zwrotu",
    description: "Dzień, w którym pieniądze schodzą z twojego konta",
  },
  accountNodeId: {
    label: "Z konta",
    description: "Zostaw puste, aby użyć głównego konta bankowego",
  },
  response: {
    settledAmount: "Rozliczona kwota",
    remainingCredit: "Pozostała nadpłata",
    currency: "Waluta",
  },
  success: {
    title: "Nadpłata rozliczona",
    description: "Nadpłata klienta jest rozliczona w księgach.",
  },
  widget: {
    owed: "Klient zapłacił o {{amount}} za dużo.",
    back: "Wróć do faktury",
    payBack: "Zaksięguj zwrot",
    keep: "Zostaw nadpłatę",
    paidBack:
      "Zaksięgowano zwrot {{amount}}. Jeśli pieniądze jeszcze nie wyszły, zrób teraz przelew ze swojego konta.",
    kept: "Zostaje {{amount}}. Możesz rozliczyć tę kwotę z następną otwartą fakturą klienta.",
  },
  problems: {
    amount: "Podaj kwotę od jednego grosza do wysokości nadpłaty.",
    date: "Data zwrotu nie może być w przyszłości.",
    bankAccount: "Wybierz aktywne konto bankowe lub kasowe tej firmy.",
    advanceAccount:
      "Ta firma nie ma konta otrzymanych zaliczek. Dodaj je w planie kont albo oddaj pieniądze.",
    noCustomer:
      "Na fakturze nie ma klienta, więc nadpłata nie może czekać na następną. Oddaj ją.",
    missingRate: "Brakuje kursu waluty na ten dzień. Dodaj go w kursach walut.",
    posting: "Sprawdź datę, otwarty okres księgowy i konta faktury.",
  },
  errors: {
    validation: {
      title: "Sprawdź dane",
      description: "Niektóre pola są nieprawidłowe",
    },
    network: { title: "Błąd sieci", description: "Sprawdź połączenie" },
    unauthorized: {
      title: "Nie jesteś zalogowany",
      description: "Zaloguj się, aby zarządzać fakturami",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Potrzebujesz uprawnień do tej faktury",
    },
    notFound: {
      title: "Nie znaleziono faktury",
      description: "Ta faktura nie istnieje",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie udało się rozliczyć nadpłaty",
    },
    unknown: {
      title: "Nieznany błąd",
      description: "Stało się coś nieoczekiwanego",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Twoje zmiany nie są jeszcze zapisane",
    },
    conflict: {
      title: "Na tej fakturze klient nie ma nadpłaty",
      description: "Rozliczyć można tylko to, co zapłacono ponad fakturę",
    },
  },
};
