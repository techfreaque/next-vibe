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
      "Przenieś historię z ChatGPT lub Claude z pliku ZIP albo conversations.json. Rozmowy zachowają daty i trafią do prywatnego folderu. Ponowny import pominie rozmowy, które już masz.",
    intro:
      "Zabierz ze sobą historię z ChatGPT i Claude. I rozmawiaj dalej, bez cenzury.",
    supported: "Możesz użyć pliku ZIP albo conversations.json.",
    howTo: {
      title: "Jak zdobyć eksport",
      chatgpt:
        "ChatGPT: W ustawieniach zarządzania danymi zamów eksport i pobierz plik z linku w wiadomości e-mail.",
      claude:
        "Claude: Zamów eksport w ustawieniach prywatności i pobierz plik z linku w wiadomości e-mail.",
      privacy:
        "Rozmowy trafią do prywatnego folderu. W miejscu obrazów i załączników zobaczysz krótką informację. Po przetworzeniu usuniemy przesłany plik.",
    },
    conversations: {
      label: "Plik z historią rozmów",
      description:
        "Zarówno plik, jak i rozmowy po rozpakowaniu ZIP mogą mieć do {{limit}} MiB.",
      validation: {
        required: "Wybierz plik ZIP lub conversations.json.",
        tooLarge: "Plik lub rozpakowane rozmowy przekraczają {{limit}} MiB.",
      },
    },
    picker: {
      prompt: "Przeciągnij tu plik z historią lub go wybierz",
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
    uploading: "Przesyłanie pliku… {{percent}}%",
    result: {
      skippedNames: "Pominięte rozmowy",
      unnamed: "Rozmowa {{position}} bez tytułu",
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
      invalidZip:
        "Nie udało się otworzyć pliku ZIP. Pobierz eksport jeszcze raz lub wybierz conversations.json.",
      missingConversations:
        "W tym pliku ZIP brakuje conversations.json. Wybierz eksport z ChatGPT lub Claude.",
      validation: {
        title: "Nieprawidłowy plik",
        description: "Sprawdź plik i spróbuj ponownie",
      },
      tooLarge: "Plik lub rozpakowane rozmowy przekraczają {{limit}} MiB.",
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
