import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Narzędzia AI",
  tags: {
    skills: "skille",
  },
  get: {
    title: "Eksportuj kartę postaci",
    titleShort: "Eksportuj kartę",
    description:
      "Eksportuje skill jako kartę postaci V2 w formacie PNG (z osadzonymi metadanymi chara) oraz plik JSON. Zaimportujesz ją w SillyTavern, RisuAI, Chub i każdej aplikacji zgodnej z formatem Tavern albo zachowasz jako kopię zapasową. Działa dla Twoich skilli, publicznych skilli społeczności i publicznych skilli wbudowanych. Karta podaje autora i link do strony skilla.",
    dynamicTitle: "Eksport: {{name}}",
    id: {
      label: "Skill",
      description: "Skill do eksportu",
    },
    widget: {
      intro:
        "Twoja postać jako plik, który należy do Ciebie. Karta postaci V2 w PNG i JSON, gotowa do SillyTavern, RisuAI i Chub.",
      included:
        "W środku: imię, pełny prompt postaci, tagline, opis, autor i link tutaj.",
      pngHint:
        "Karta PNG z osadzonymi danymi postaci V2. Wrzuć prosto do SillyTavern, RisuAI albo Chub.",
      downloadPng: "Pobierz kartę PNG",
      downloadJson: "Pobierz JSON",
      copy: "Kopiuj JSON",
      copied: "Skopiowano",
    },
    card: {
      skillPage: "Strona skilla: {{url}}",
    },
    response: {
      name: { content: "Nazwa" },
      fileName: { content: "Nazwa pliku JSON" },
      card: { content: "JSON karty" },
      pngFileName: { content: "Nazwa pliku PNG" },
      pngBase64: { content: "PNG karty (base64)" },
    },
    errors: {
      validation: {
        title: "Nieprawidłowe żądanie",
        description: "Sprawdź ID skilla.",
      },
      network: {
        title: "Błąd sieci",
        description: "Nie udało się połączyć z serwerem.",
      },
      unauthorized: {
        title: "Wymagane logowanie",
        description: "Zaloguj się, aby wyeksportować ten skill.",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie możesz wyeksportować tego skilla.",
      },
      notFound: {
        title: "Nie znaleziono skilla",
        description:
          "Ten skill nie istnieje albo nie jest dla Ciebie widoczny.",
      },
      server: {
        title: "Eksport się nie udał",
        description:
          "Coś poszło nie tak przy tworzeniu karty. Spróbuj ponownie.",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd.",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany.",
      },
      conflict: {
        title: "Konflikt",
        description: "Skill zmienił się podczas eksportu. Spróbuj ponownie.",
      },
    },
    success: {
      title: "Karta gotowa",
      description: "Pobierz kartę PNG, zapisz JSON albo go skopiuj.",
    },
  },
};
