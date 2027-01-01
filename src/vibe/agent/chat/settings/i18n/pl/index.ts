// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/pl";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    settings: "Ustawienia",
  },
  voices: {
    MALE: "Męski głos",
    FEMALE: "Damski głos",
  },
  enums: {
    viewMode: {
      linear: "Liniowy",
      threaded: "Wątkowy",
      flat: "Płaski",
      debug: "Debug",
    },
    detailsDisplay: {
      auto: "Automatycznie (rozwinięte, gdy AI pracuje)",
      compact: "Kompaktowo",
      expanded: "Zawsze rozwinięte",
      collapsed: "Zawsze zwinięte",
      answersOnly: "Tylko odpowiedzi",
      hidden: "Ukryte (tylko pytania i odpowiedzi)",
    },
    provider: {
      AUTO: "Automatyczny",
      BRAVE: "Brave",
      MOJEEK: "Mojeek",
      YEP: "Yep",
      KAGI: "Kagi",
    },
  },
  get: {
    automationTitle: "Automatyzacja w tle",
    fields: {
      section: {
        label: "Sekcja",
      },
    },
    title: "Ustawienia",
    titleShort: "Ustawienia chatu",
    description: "Pobierz ustawienia i preferencje użytkownika",
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry żądania",
      },
      network: {
        title: "Błąd sieci",
        description: "Nie udało się połączyć z serwerem",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Musisz być zalogowany, aby uzyskać dostęp do ustawień",
      },
      forbidden: {
        title: "Zabronione",
        description: "Nie masz uprawnień do tego zasobu",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Ustawienia nie znalezione",
      },
      server: {
        title: "Błąd serwera",
        description: "Wystąpił błąd podczas pobierania ustawień",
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
        title: "Konflikt",
        description: "Wystąpił konflikt z bieżącym stanem",
      },
    },
    success: {
      title: "Sukces",
      description: "Ustawienia pobrane pomyślnie",
    },
  },
  post: {
    title: "Zapisz ustawienia",
    titleShort: "Ustawienia",
    description: "Aktualizuj ustawienia i preferencje użytkownika",
    container: {
      title: "Ustawienia czatu",
    },
    selectedModel: {
      label: "Wybrany model",
    },
    selectedSkill: {
      label: "Wybrany charakter",
    },
    activeFavoriteId: {
      label: "Aktywny ulubiony",
    },
    ttsLanguage: "Język nagrania głosowego",
    sttLanguage: "Język transkrypcji",
    ttsAutoplay: {
      label: "Automatyczne odtwarzanie TTS",
    },
    viewMode: {
      label: "Tryb widoku",
    },
    conversationLength: {
      title: "Długość rozmowy",
      description:
        "Powyżej tego limitu starsze wiadomości są streszczane: wyższa wartość zachowuje więcej czatu słowo w słowo, ale każda odpowiedź kosztuje więcej.",
      tooltipTitle: "Co wlicza się do limitu",
      tooltipBody:
        "Wszystko, co AI czyta przed odpowiedzią, nie tylko Twoje wiadomości. Załączniki, skill i lista narzędzi też zajmują część limitu. Jeśli streszczenie zwolniłoby za mało miejsca, AI z nim czeka.",
      tooltipModelCap: "Aktualny model obsługuje do {cap} tokenów.",
      default: "domyślny",
      tokens: "tokeny",
      modelMax: "maks. modelu",
      resetToDefault: "Przywróć domyślne ({value})",
      cheaper: "taniej",
      longer: "dłużej",
      barCheap: "Niższy koszt · krótsza rozmowa",
      barBalanced: "Koszt i długość w równowadze",
      barRich: "Dłuższa rozmowa · wyższy koszt",
      barMax: "Najdłuższa rozmowa · najwyższy koszt",
    },
    detailsDisplay: {
      label: "Rozumowanie i narzędzia",
      description:
        "Jak w czacie pokazują się kroki rozumowania i wywołania narzędzi. Opcja „Kompaktowo” zbiera wszystkie kroki w jednej linijce nad odpowiedzią.",
    },
    turnStepLimit: {
      save: "Zapisz",
      label: "Kroki na odpowiedź",
      description:
        "Wybierz, po ilu rundach wywołań narzędzi AI ma się zatrzymać. Zakres: od 5 do 500.",
    },
    monthlyCreditLimit: {
      refused:
        "To żądanie przekroczyłoby Twój miesięczny limit kredytów. Zmień limit w ustawieniach, aby rozpocząć kolejne płatne zadania.",
      label: "Miesięczny limit kredytów",
      description:
        "Jeden limit obejmuje czaty, narzędzia, wywołania API i podagentów rozliczanych na tym koncie. Odnawia się pierwszego dnia miesiąca o 00:00 UTC.",
    },
    turnCreditLimit: {
      label: "Kredyty na odpowiedź",
      description:
        "Ile kredytów może zużyć jedna odpowiedź razem z wywołaniami narzędzi, zanim AI zrobi przerwę. 0 oznacza brak limitu.",
      save: "Zapisz",
      noLimit: "Bez limitu",
    },
    codingAgent: {
      label: "Agent programistyczny",
      description: "Pisze i zmienia kod, gdy czat go potrzebuje.",
      choose: "Wybierz agenta",
      skillDefault: "Domyślny model Vibe Coder",
      consentMissing: "Włącz „Modele bez cenzury”, aby używać tego modelu.",
      subscription: "Twoja subskrypcja {{name}}",
      signedOut:
        "{{name}}: wylogowano. Zaloguj się ponownie albo wybierz innego agenta.",
      usedNext: "następne w kolejce",
      accounts: "Konta",
      connect: "Połącz",
      notConnected: "Użyj planu {{plan}} zamiast kredytów.",
      favoriteGone: "Ten ulubiony został usunięty. Wybierz innego agenta.",
      modelGone: "Ten model nie jest już dostępny. Wybierz inny.",
      openCodeGone:
        "OpenCode nie ma już żadnego modelu. Wybierz innego agenta.",
      optionUnsupported: "Ten model nie obsługuje tego ustawienia.",
      folderMissing:
        "Na tym komputerze nie ma folderu {{folder}}. Sprawdź ścieżkę.",
      subscriptionsFailed: "Nie udało się odczytać Twoich subskrypcji.",
      retry: "Spróbuj ponownie",
      quota: {
        left: "w tym tygodniu zostało {{percent}}%",
        usedUp: "wyczerpane do {{time}}",
      },
      sections: {
        subscriptions: "Twoje subskrypcje",
        favorites: "Ulubione",
        credits: "Płatne kredytami",
      },
      options: {
        fromFavorite: "Tak jak w ulubionym",
        noFolder: "Bez folderu projektu",
      },
    },
    searchProvider: {
      label: "Dostawca wyszukiwania",
      description:
        "Preferowana wyszukiwarka. Auto próbuje Brave, potem Mojeek, Yep i Kagi i bierze pierwszego skonfigurowanego dostawcę, który zwróci wyniki.",
    },
    pulseCost: {
      last: "Ostatnia płatna sesja: {{last}} kredytów.",
      average:
        "Ostatnia płatna sesja: {{last}} kredytów. Średnia z ostatnich {{sessions}}: {{average}}.",
    },
    dreaming: {
      title: "Śnienie",
      description:
        "AI porządkuje twoją głowę podczas snu - scala wspomnienia, sprząta dokumenty, wyciąga to, co ważne.",
      toggle: {
        label: "Włącz śnienie",
      },
      schedule: {
        label: "Harmonogram",
        options: {
          nightlyAt2: "2:00 każdej nocy",
          weekdaysAt2: "2:00 w dni robocze",
          weekdaysAt8: "8:00 w dni robocze",
          every6h: "Co 6 godzin",
          every12h: "Co 12 godzin",
        },
      },
      favoriteId: {
        label: "Slot ulubiony",
        defaultOption: "Domyślny (Thea)",
      },
      prompt: {
        label: "Komunikat sesji",
        placeholder:
          "Na czym ma się skupić Thea w tej sesji? Pozostaw puste, aby użyć domyślnego.",
        defaultPrompt:
          "Uruchom sesję śnienia. Zreorganizuj i scal korteks - wspomnienia, dokumenty, wątki. Zostaw wszystko czystsze i lepiej uporządkowane.",
      },
      lastRun: "Ostatnie uruchomienie:",
      neverRun: "Nigdy nie uruchomiono",
      folderLink: "Otwórz folder Śnienia",
      nightCost: {
        one: "Ostatnia noc kosztowała {{credits}} kredytów.",
        usual:
          "Noc kosztuje Cię zwykle {{credits}} kredytów (liczba ostatnich nocy: {{nights}}).",
        none: "Cena zależy od tego, ile napiszesz w ciągu dnia. Po pierwszej nocy zobaczysz tu, ile kosztowała.",
        onlyNew: "Uruchamia się tylko wtedy, gdy jest coś nowego.",
      },
      sessionCost:
        "Na sesję: maks. {{steps}} kroków. Zatrzymuje się po przekroczeniu {{cap}} kredytów.",
      runNow: "Uruchom teraz",
    },
    autopilot: {
      title: "Autopilot",
      description:
        "AI pracuje nad twoją kolejką, gdy cię nie ma - kolejne kroki, projekty w toku, zaległe zadania.",
      toggle: {
        label: "Włącz autopilota",
      },
      schedule: {
        label: "Harmonogram",
        options: {
          nightlyAt2: "2:00 każdej nocy",
          weekdaysAt2: "2:00 w dni robocze",
          weekdaysAt8: "8:00 w dni robocze",
          every6h: "Co 6 godzin",
          every12h: "Co 12 godzin",
        },
      },
      favoriteId: {
        label: "Slot ulubiony",
        defaultOption: "Domyślny (Thea)",
      },
      prompt: {
        label: "Komunikat sesji",
        placeholder:
          "Na czym ma się skupić Hermes w tej sesji? Pozostaw puste, aby użyć domyślnego.",
        defaultPrompt:
          "Uruchom sesję autopilota. Kontynuuj aktywne projekty - realizuj kolejne kroki, obsługuj zaległą pracę, nie zatrzymuj się.",
      },
      lastRun: "Ostatnie uruchomienie:",
      neverRun: "Nigdy nie uruchomiono",
      folderLink: "Otwórz folder Autopilota",
      sessionCost:
        "Na sesję: maks. {{steps}} kroków. Zatrzymuje się po przekroczeniu {{cap}} kredytów.",
      runNow: "Uruchom teraz",
    },
    mama: {
      title: "Tętno platformy",
      description:
        "Thea monitoruje twoją instancję produkcyjną - sprawdza stan, posuwa funkcje do przodu, zajmuje się marketingiem, wysyła nowości. Jeden wspólny slot dla wszystkich adminów.",
      toggle: {
        label: "Włącz tryb Mama",
      },
      schedule: {
        label: "Harmonogram",
        options: {
          every4h: "Co 4 godziny",
          every6h: "Co 6 godzin",
          every12h: "Co 12 godzin",
          daily: "Codziennie o północy",
        },
      },
      prompt: {
        label: "Prompt sesji",
        placeholder:
          "Na czym ma skupić się Thea? Pozostaw puste dla domyślnego.",
        defaultPrompt:
          "Uruchom sesję mamy. Sprawdź stan platformy, przejrzyj logi błędów, posuń do przodu oczekujące prace nad funkcjami i przygotuj potrzebne ogłoszenia. Zostaw podsumowanie w /documents/mama/log/.",
      },
      lastRun: "Ostatnie uruchomienie:",
      neverRun: "Nigdy nie uruchomiono",
      runNow: "Uruchom teraz",
    },
    webPinnedTools: {
      label: "Przypięte narzędzia w panelu bocznym",
    },
    errors: {
      scheduleTooFrequent: {
        title: "Za częsty harmonogram",
        description:
          "Sesje w tle mogą działać najwyżej co {{minutes}} minut. Każde uruchomienie to płatna sesja AI. Wybierz harmonogram co godzinę albo codziennie.",
      },
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe ustawienia",
      },
      network: {
        title: "Błąd sieci",
        description: "Nie udało się zapisać ustawień",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Musisz być zalogowany, aby aktualizować ustawienia",
      },
      forbidden: {
        title: "Zabronione",
        description: "Nie masz uprawnień do aktualizacji ustawień",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Ustawienia nie znalezione",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się zapisać ustawień",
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
        title: "Konflikt",
        description: "Wystąpił konflikt ustawień",
      },
    },
    success: {
      title: "Ustawienia zapisane",
      description: "Twoje ustawienia zostały pomyślnie zapisane",
    },
  },
  patch: {
    chatModel: {
      label: "Model czatu",
      placeholder: "Domyślny systemowy",
    },
  },
  models: { names: modelTranslations.names },
};
