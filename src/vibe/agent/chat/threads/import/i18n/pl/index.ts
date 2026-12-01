import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Czat",
  tags: {
    threads: "Wątki",
    import: "Import",
  },
  enums: {
    source: {
      chatgpt: "ChatGPT",
      claude: "Claude",
    },
  },
  post: {
    title: "Importuj historię czatów",
    titleShort: "Importuj czaty",
    description:
      "Importuj historię z ChatGPT lub Claude z pliku eksportu (conversations.json). Każda rozmowa staje się prywatnym wątkiem w jednym folderze, z oryginalnymi datami. Ponowny import tego samego pliku pomija to, co już jest. Za darmo, bez wywołań AI.",
    intro:
      "Zabierz ze sobą historię z ChatGPT i Claude. I rozmawiaj dalej, bez cenzury.",
    supported:
      "Wgraj conversations.json ze swojego eksportu. Pliki ZIP nie są czytane: najpierw rozpakuj.",
    howTo: {
      title: "Jak zdobyć eksport",
      chatgpt:
        "ChatGPT: Ustawienia, Kontrola danych, Eksportuj dane. Otwórz link z maila, rozpakuj, wybierz conversations.json.",
      claude:
        "Claude: Ustawienia, Prywatność, Eksportuj dane. Otwórz link z maila, rozpakuj, wybierz conversations.json.",
      privacy:
        "Wszystko trafia do Twojego prywatnego folderu. Obrazy i pliki pojawiają się jako krótka notka, nic nie jest pobierane.",
    },
    conversations: {
      label: "Plik eksportu (conversations.json)",
      description:
        "conversations.json z ChatGPT lub Claude. Format rozpoznamy sami. Do 50 MB.",
      validation: {
        required: "Wybierz swój plik conversations.json",
        tooLarge: "Plik za duży. Limit to 50 MB.",
      },
    },
    picker: {
      prompt: "Upuść tutaj conversations.json lub wybierz plik",
      choose: "Wybierz plik",
      change: "Zmień plik",
      clear: "Usuń plik",
    },
    response: {
      source: { content: "Źródło" },
      folderId: { content: "ID folderu" },
      folderUrl: { content: "Otwórz folder" },
      imported: { content: "Zaimportowane rozmowy" },
      duplicates: { content: "Już zaimportowane" },
      messages: { content: "Zaimportowane wiadomości" },
      failed: { content: "Pominięte (puste lub błędne)" },
      remaining: { content: "Zostało na kolejny import" },
    },
    folderName: "Zaimportowane z {{source}}",
    untitled: "Zaimportowany czat",
    placeholders: {
      image: "[Obraz nie został zaimportowany]",
      attachment: "[Załącznik nie został zaimportowany: {{name}}]",
      attachmentUnnamed: "[Załącznik nie został zaimportowany]",
      truncated: "[Wiadomość skrócona przy imporcie]",
    },
    result: {
      imported: "Zaimportowano z {{source}}: {{count}}. Są już u Ciebie.",
      nothingNew: "Nic nowego. Wszystko z tego pliku {{source}} już tu jest.",
      stats:
        "Zaimportowane wiadomości: {{messages}}. Rozmowy, które już były: {{duplicates}}. Pominięte rozmowy: {{failed}}.",
      remaining:
        "Do zaimportowania zostało rozmów: {{remaining}}. Wgraj ten sam plik jeszcze raz, żeby zaimportować resztę.",
      openFolder: "Otwórz zaimportowane czaty",
      importAnother: "Importuj kolejny plik",
    },
    backButton: { label: "Wróć" },
    submitButton: {
      label: "Importuj",
      loadingText: "Importowanie...",
    },
    success: {
      title: "Import gotowy",
      description: "Twoja historia czatów jest w prywatnym folderze",
    },
    errors: {
      validation: {
        title: "Nieprawidłowy plik",
        description: "Sprawdź plik i spróbuj ponownie",
      },
      tooLarge: "Plik za duży. Limit to 50 MB.",
      zip: "To archiwum ZIP. Rozpakuj je i wgraj conversations.json.",
      invalidJson:
        "Ten plik nie jest poprawnym JSON-em. Wgraj conversations.json.",
      unknownFormat:
        "Nie znaleziono rozmów z ChatGPT ani Claude. Wgraj conversations.json z eksportu.",
      network: {
        title: "Błąd sieci",
        description: "Brak połączenia z serwerem. Spróbuj ponownie.",
      },
      unauthorized: {
        title: "Wymagane logowanie",
        description: "Zaloguj się, żeby zaimportować historię czatów",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie możesz tu importować czatów",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Nie znaleziono miejsca docelowego importu",
      },
      server: {
        title: "Import nieudany",
        description:
          "Nie udało się zaimportować Twoich czatów. Spróbuj później.",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
      conflict: {
        title: "Import w toku",
        description:
          "Dla Twojego konta trwa już import. Poczekaj, aż się skończy.",
      },
    },
  },
};
