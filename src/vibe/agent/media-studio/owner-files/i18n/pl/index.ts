import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    support: "Wsparcie",
  },
  fields: {
    owner: {
      label: "Właściciel",
      description: "ID użytkownika lub leada, do którego należy plik.",
    },
    file: {
      label: "Plik",
      description: "Oznaczenie pliku z listy: folder/nazwa.",
    },
  },
  get: {
    title: "Znajdź wygenerowane pliki użytkownika",
    titleShort: "Pliki użytkownika",
    description:
      "Pokazuje zapisane obrazy, wideo i audio użytkownika lub gościa: czas, model, rozmiar i koszt. Bez promptów i podglądu. Dla osób, które zapłaciły, a nie mogą dostać się do pliku.",
    fields: {
      owner: {
        label: "Użytkownik, gość lub obciążenie",
        description:
          "ID użytkownika, e-mail, ID leada, ID generacji lub ID obciążenia.",
      },
      page: "Strona",
      lookup: "Znaleziono przez",
      userId: "ID użytkownika",
      leadId: "ID leada",
      sharedLeads: "Wspólne przeglądarki",
      createdAt: "Utworzono",
      kind: "Typ",
      size: "Rozmiar",
      model: "Model",
      credits: "Kredyty",
      hidden: "Pominięte",
    },
    success: {
      title: "Znaleziono pliki",
      description: "Zapisane pliki właściciela są poniżej.",
    },
  },
  post: {
    title: "Utwórz link do pliku użytkownika",
    titleShort: "Link do pliku",
    description:
      "Tworzy link do pobrania jednego zapisanego pliku, ważny 7 dni, który wyślesz właścicielowi. Każdy link trafia do rejestru z adminem, właścicielem i plikiem.",
    fields: {
      url: "Link do pobrania",
      expiresAt: "Ważny do",
    },
    success: {
      title: "Link gotowy",
      description:
        "Wyślij go tylko właścicielowi. Każdy, kto ma link, otworzy plik.",
    },
  },
  widget: {
    search: "Szukaj plików",
    previous: "Wstecz",
    next: "Dalej",
    pageOf: "Strona {{page}} z {{count}}",
    empty: {
      title: "Brak wygenerowanych plików",
      message:
        "Dla tego właściciela lub obciążenia nic nie zapisano. Starsze pliki mogą nie pojawić się po obciążeniu: szukaj po ID użytkownika lub leada.",
    },
    sharedHint:
      "W tych przeglądarkach logowało się kilka kont, więc ich plików tu nie ma. Wyszukaj ID leada albo samo obciążenie:",
    hidden: "Pominięte przesłane lub usunięte pliki na tej stronie: {{count}}.",
    createLink: "Utwórz link na 7 dni",
    copy: "Kopiuj link",
    copied: "Skopiowano",
    copyFailed: "Nie udało się skopiować. Zaznacz link i skopiuj go ręcznie.",
    validUntil: "Ważny do {{date}}",
    byTime: "dopasowano po czasie",
    credits: "Kredyty: {{credits}}",
    unknownModel: "Model nieznany",
    privacy: "Tylko metadane. To, co tworzą użytkownicy, pozostaje prywatne.",
    allFiles: "Wszystkie pliki właściciela",
    lookup: {
      user: "Użytkownik",
      lead: "Gość lub przeglądarka",
      generation: "Generacja",
      charge: "Obciążenie",
    },
    kind: {
      image: "Obraz",
      video: "Wideo",
      audio: "Audio",
      other: "Inne",
    },
  },
  errors: {
    unauthorized: {
      title: "Wymagane logowanie",
      description: "Zaloguj się na konto administratora.",
    },
    forbidden: {
      title: "Tylko dla adminów",
      description: "Tylko administratorzy mogą szukać plików i tworzyć linki.",
    },
    server: {
      title: "Wyszukiwanie nie powiodło się",
      description: "Przyczynę znajdziesz w logach serwera.",
    },
    unknown: {
      title: "Coś poszło nie tak",
      description: "Przyczynę znajdziesz w logach serwera.",
    },
    validation: {
      title: "Sprawdź dane",
      description:
        "Podaj ID użytkownika, leada, generacji lub obciążenia albo adres e-mail.",
    },
    notFound: {
      title: "Nie znaleziono właściciela",
      description:
        "Nie pasuje żaden użytkownik, lead, generacja ani obciążenie.",
    },
    conflict: {
      title: "Plik się zmienił",
      description: "Wyszukaj ponownie, żeby zobaczyć aktualne pliki.",
    },
    network: {
      title: "Błąd sieci",
      description: "Żądanie nie dotarło do serwera. Spróbuj ponownie.",
    },
    unsaved: {
      title: "Niezapisane zmiany",
      description: "Najpierw wyślij lub odrzuć formularz.",
    },
    fileNotFound:
      "Tego wygenerowanego pliku nie ma w magazynie. Mógł zostać usunięty.",
    ownerMismatch: "Ten plik nie należy do tego właściciela. Link nie powstał.",
  },
};
