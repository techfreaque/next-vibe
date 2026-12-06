import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Czat",
  tags: {
    threads: "Wątki",
    folders: "Foldery",
    files: "Pliki",
    messages: "Wiadomości",
    characters: "Skille",
    memories: "Wspomnienia",
    favorites: "Ulubione",
    credits: "Kredyty",
    balance: "Saldo",
    permissions: "Uprawnienia",
    hotkey: "Skrót klawiszowy",
    cli: "CLI",
    speech: "Mowa",
    sharing: "Udostępnianie",
    settings: "Ustawienia",
  },
  config: {
    appName: "unbottled.ai",
    folders: {
      private: "Prywatny",
      shared: "Udostępniony",
      public: "Publiczny",
      incognito: "Incognito",
      background: "W tle",
      remote: "Zdalne",
    },
    foldersShort: {
      private: "Prywatny",
      shared: "Udostępniony",
      public: "Publiczny",
      incognito: "Incognito",
      background: "W tle",
      remote: "Zdalne",
    },
  },
  enums: {
    role: {
      user: "Użytkownik",
      assistant: "Asystent",
      system: "System",
      tool: "Narzędzie",
      error: "Błąd",
    },
    threadModerationStatus: {
      visible: "Widoczny",
      underReview: "W weryfikacji",
      removed: "Usunięty",
    },
    threadReportReason: {
      spam: "Spam",
      illegal: "Treści nielegalne",
      abuse: "Nadużycie lub nękanie",
      csamFlag: "Zagrożenie bezpieczeństwa dzieci",
      other: "Inne",
    },
    threadModerationAction: {
      dismiss: "Odrzuć zgłoszenia (przywróć)",
      remove: "Usuń treść",
      banAuthor: "Usuń i zbanuj autora",
    },
    threadStatus: {
      active: "Aktywny",
      archived: "Zarchiwizowany",
      deleted: "Usunięty",
    },
    viewMode: {
      linear: "Liniowy",
      threaded: "Wątkowy",
      flat: "Płaski",
      debug: "Debug",
    },
  },
  components: {
    sidebar: {
      login: "Zaloguj się",
      logout: "Wyloguj się",
      footer: {
        account: "Konto",
        profile: "Profil",
        balance: "Saldo",
        buy: "Kup",
        freeCreditsLeft: "Darmowe kredyty",
      },
    },
    credits: {
      credit: "{{count}} kredyt",
      credits: "{{count}} kredytów",
    },
    navigation: {
      subscription: "Subskrypcja i Kredyty",
      referral: "Program Poleceń",
      help: "Pomoc",
      about: "O nas",
    },
    confirmations: {
      deleteMessage: "Czy na pewno chcesz usunąć tę wiadomość?",
    },
    welcomeTour: {
      authDialog: {
        title: "Odblokuj prywatne i udostępnione foldery",
        description:
          "Zarejestruj się lub zaloguj, aby uzyskać dostęp do prywatnych i udostępnionych folderów. Twoje czaty będą synchronizowane między urządzeniami.",
        continueTour: "Kontynuuj wycieczkę",
        signUp: "Zarejestruj się / Zaloguj",
      },
      buttons: {
        back: "Wstecz",
        close: "Zamknij",
        last: "Zakończ",
        next: "Dalej",
        skip: "Pomiń",
      },
      welcome: {
        title: "Witaj w {{appName}}!",
        description:
          "Twoja platforma AI zorientowana na prywatność z ponad {{modelCount}} modelami, kontrolą treści przez użytkownika i zasadami wolności słowa.",
        subtitle: "Zrób szybką wycieczkę, aby zacząć.",
      },
      aiCompanion: {
        title: "Wybierz swojego towarzysza AI",
        description:
          "Wybieraj spośród ponad {{modelCount}} modeli AI, w tym głównonurtowych, open-source i bez cenzury.",
        tip: "Kliknij, aby otworzyć selektor modeli i wybrać towarzysza.",
      },
      rootFolders: {
        title: "Twoje foldery czatów",
        description:
          "Organizuj swoje czaty w różnych folderach, każdy z unikalnymi ustawieniami prywatności:",
        private: {
          name: "Prywatny",
          suffix: "— tylko Ty możesz zobaczyć",
        },
        incognito: {
          name: "Incognito",
          suffix: "— historia nie jest zapisywana",
        },
        shared: {
          name: "Udostępniony",
          suffix: "— współpracuj z innymi",
        },
        public: {
          name: "Publiczny",
          suffix: "— widoczny dla wszystkich",
        },
      },
      privateFolder: {
        name: "Prywatny",
        suffix: "Folder",
        description:
          "Twoje prywatne czaty są widoczne tylko dla Ciebie. Idealne do wrażliwych tematów.",
      },
      incognitoFolder: {
        name: "Incognito",
        suffix: "Folder",
        description:
          "Rozmawiaj bez zapisywania historii na serwerze. Wiadomości są przechowywane lokalnie w przeglądarce i pozostają do momentu ich usunięcia.",
        note: "Żadne dane nie są przechowywane na naszych serwerach podczas sesji incognito (wygenerowane media przechowujemy tymczasowo ze względów technicznych).",
      },
      sharedFolder: {
        name: "Udostępniony",
        suffix: "Folder",
        description:
          "Współpracuj z konkretnymi osobami, udostępniając im dostęp do tego folderu.",
      },
      publicFolder: {
        name: "Publiczny",
        suffix: "Folder",
        description:
          "Udostępniaj swoje rozmowy AI światu. Inni mogą przeglądać i forkować Twoje wątki.",
        note: "Wszystko w folderze publicznym jest widoczne dla wszystkich użytkowników i wyszukiwarek.",
      },
      newChatButton: {
        title: "Rozpocznij nowy czat",
        description:
          "Kliknij tutaj, aby rozpocząć nową rozmowę w dowolnym folderze.",
      },
      sidebarLogin: {
        title: "Zaloguj się, aby odblokować więcej",
        description:
          "Utwórz darmowe konto, aby uzyskać dostęp do folderów prywatnych i udostępnionych, synchronizować historię rozmów między urządzeniami i pozwolić AI zapamiętywać informacje o Tobie.",
        tip: "Rejestracja jest bezpłatna!",
      },
      subscriptionButton: {
        title: "Kredyty i subskrypcja",
        description:
          "Otrzymuj {{credits}} kredytów/miesiąc z subskrypcją za jedyne {{price}}/miesiąc. Darmowe konta dostają {{freeCredits}} kredytów/miesiąc, z newsletterem {{freeCreditsMax}}.",
      },
      chatInput: {
        title: "Wpisz swoją wiadomość",
        description:
          "Wpisz swoją wiadomość tutaj i naciśnij Enter lub kliknij Wyślij, aby rozmawiać z towarzyszem AI.",
        tip: "Użyj Shift+Enter dla nowej linii. Możesz też załączać pliki i zdjęcia.",
      },
      voiceInput: {
        title: "Wprowadzanie głosowe",
        description: "Użyj mikrofonu, aby rozmawiać z towarzyszem AI:",
        options: {
          transcribe: "Transkrybuj mowę na tekst",
          sendAudio: "Wyślij audio bezpośrednio do AI",
          pauseResume: "Wstrzymaj i wznów nagrywanie",
        },
      },
      callMode: {
        title: "Tryb połączenia",
        description:
          "Włącz tryb połączenia dla bezobsługowej, głosowej rozmowy z odpowiedziami AI w czasie rzeczywistym.",
        tip: "Idealne, gdy jesteś w ruchu lub wolisz mówić niż pisać.",
      },
      complete: {
        title: "Gotowe!",
        description:
          "Ukończyłeś wycieczkę! Zacznij teraz rozmawiać z towarzyszem AI.",
        help: "Potrzebujesz pomocy? Kliknij ikonę znaku zapytania na pasku bocznym w dowolnym momencie.",
      },
      authUnlocked: {
        unlocked: "Odblokowany!",
        privateDescription:
          "Twój prywatny folder jest teraz dostępny. Wszystkie czaty są widoczne tylko dla Ciebie.",
        privateNote:
          "Prywatne czaty automatycznie synchronizują się na wszystkich Twoich urządzeniach.",
        sharedDescription:
          "Twój udostępniony folder jest teraz dostępny. Zaproś innych do współpracy przy rozmowach AI.",
        sharedNote:
          "Kontrolujesz, kto ma dostęp do Twoich udostępnionych folderów i wątków.",
      },
    },
  },
  selector: {
    loading: "Ładowanie...",
    best: "Najlepsze dopasowanie",
    free: "DARMOWE",
    creditsSingle: "1 kredyt",
    creditsExact: "{{cost}} kredytów",
    modelOnly: "Tylko model",
    editModelSettings: "Edytuj ustawienia modelu",
    editSettings: "Edytuj ustawienia",
    switchSkill: "Zmień skill",
    editSkill: "Edytuj skill",
    delete: "Usuń",
    autoSelectedModel: "FILTROWANE",
    manualSelectedModel: "WYBRANE RĘCZNIE",
    intelligence: "Inteligencja",
    contentFilter: "Treść",
    maxPrice: "Maksymalna cena",
    modelSelection: "Wybór modelu",
    autoModeDescription:
      "Najlepszy model jest wybierany na podstawie Twoich filtrów",
    manualModeDescription: "Wybierz konkretny model ręcznie",
    autoMode: "Filtrowanie",
    manualMode: "Ręczny",
    allModelsCount: "Wszystkie {{count}} modeli",
    filteredModelsCount: "{{count}} modeli pasuje do filtrów",
    showFiltered: "Pokaż przefiltrowane",
    showAllModels: "Pokaż wszystkie modele",
    showLess: "Pokaż mniej",
    showMore: "Pokaż {{remaining}} więcej",
    showLegacyModels_one: "Pokaż {{count}} Model Legacy",
    showLegacyModels_other: "Pokaż {{count}} Modeli Legacy",
    noMatchingModels: "Brak pasujących modeli",
    noModelsWarning: "Żaden model nie pasuje do Twoich filtrów",
    useOnce: "Użyj raz",
    saveAsDefault: "Dodaj do ulubionych",
    deleteSetup: "Usuń konfigurację",
    content: "Przeszukaj treść...",
    characterSetup: "Konfiguracja skilla",
    noResults: "Brak wyników",
    add: "Dodaj do ulubionych",
    added: "Dodano",
    addNew: "Dodaj nowy",
    searchSkills: "Szukaj person...",
    createCustom: "Utwórz własną",
    customizeSettings: "Dostosuj ustawienia",
    requirements: {
      characterConflict: "Konflikty wymagań skilla",
      tooLow: "zbyt niski",
      tooHigh: "zbyt wysoki",
      min: "min",
      max: "max",
    },
  },
  common: {
    newChat: "Nowy czat",
    privateChats: "Prywatne czaty",
    search: "Szukaj",
    delete: "Usuń",
    cancel: "Anuluj",
    save: "Zapisz",
    edit: "Edytuj",
    settings: "Ustawienia",
    close: "Zamknij",
    toggleSidebar: "Przełącz pasek boczny",
    lightMode: "Tryb jasny",
    darkMode: "Tryb ciemny",
    searchPlaceholder: "Szukaj...",
    searchThreadsPlaceholder: "Przeszukaj wątki...",
    searchResults: "Wyniki wyszukiwania",
    noChatsFound: "Nie znaleziono czatów",
    noThreadsFound: "Nie znaleziono wątków",
    enableTTSAutoplay: "Włącz autoodtwarzanie TTS",
    disableTTSAutoplay: "Wyłącz autoodtwarzanie TTS",
    selector: {
      country: "Kraj",
      language: "Język",
    },
    copyButton: {
      copied: "Skopiowano!",
      copyToClipboard: "Skopiuj do schowka",
      copyAsMarkdown: "Skopiuj jako Markdown",
      copyAsText: "Skopiuj jako tekst",
    },
    assistantMessageActions: {
      cancelLoading: "Anuluj ładowanie",
      stopAudio: "Zatrzymaj audio",
      playAudio: "Odtwórz audio",
      answerAsAI: "Odpowiedz jako model AI",
      deleteMessage: "Usuń wiadomość",
    },
    characterSelector: {
      placeholder: "Wybierz skill",
      addNewLabel: "Utwórz własny skill",
      grouping: {
        bySource: "Według źródła",
        byCategory: "Według kategorii",
        sourceLabels: {
          builtIn: "Wbudowane",
          my: "Moje skille",
          community: "Społeczność",
        },
        sourceIcons: {
          builtIn: "sparkles",
          my: "user",
          community: "people",
        },
      },
      addDialog: {
        title: "Utwórz własny skill",
        fields: {
          name: {
            label: "Nazwa",
            placeholder: "Wprowadź nazwę skilla",
          },
          icon: {
            label: "Ikona (emoji)",
            placeholder: "😊",
          },
          description: {
            label: "Opis",
            placeholder: "Krótki opis skilla",
          },
          systemPrompt: {
            label: "Prompt systemowy",
            placeholder: "Zdefiniuj, jak zachowuje się skill...",
          },
          category: {
            label: "Kategoria",
          },
        },
        createCategory: "Utwórz kategorię",
        cancel: "Anuluj",
        create: "Utwórz skill",
      },
      addCategoryDialog: {
        title: "Utwórz kategorię",
        fields: {
          name: {
            label: "Nazwa kategorii",
            placeholder: "Wprowadź nazwę kategorii",
          },
          icon: {
            label: "Ikona (emoji)",
            placeholder: "📁",
          },
        },
        cancel: "Anuluj",
        create: "Utwórz kategorię",
      },
    },
  },
  actions: {
    newChatInFolder: "Nowy czat w folderze",
    newFolder: "Nowy folder",
    deleteFolder: "Usuń folder",
    deleteMessage: "Usuń wiadomość",
    deleteThisMessage: "Usuń tę wiadomość",
    searchEnabled: "Wyszukiwanie włączone",
    searchDisabled: "Wyszukiwanie wyłączone",
    answerAsAI: "Odpowiedz jako model AI",
    retry: "Ponów z innym modelem/personą",
    branch: "Rozgałęź konwersację stąd",
    editMessage: "Edytuj wiadomość",
    stopAudio: "Zatrzymaj odtwarzanie audio",
    playAudio: "Odtwórz audio",
    copyContent: "Skopiuj do schowka",
  },
  dialogs: {
    searchAndCreate: "Szukaj i utwórz",
    deleteChat: 'Usunąć czat "{{title}}"?',
    deleteFolderConfirm:
      'Usunąć folder "{{name}}" i przenieść {{count}} czat(ów) do Ogólne?',
  },
  views: {
    linearView: "Widok liniowy (styl ChatGPT)",
    threadedView: "Widok wątkowy (styl Reddit/Discord)",
    flatView: "Widok płaski (styl 4chan)",
    debugView: "Widok debugowania (z promptami systemu)",
  },
  screenshot: {
    capturing: "Przechwytywanie...",
    capture: "Przechwyć zrzut ekranu",
    failed: "Nie udało się przechwycić zrzutu ekranu",
    failedWithMessage: "Nie udało się przechwycić zrzutu ekranu: {{message}}",
    tryAgain: "Nie udało się przechwycić zrzutu ekranu. Spróbuj ponownie.",
    noMessages:
      "Nie można znaleźć obszaru wiadomości czatu. Upewnij się, że masz wiadomości w czacie.",
    quotaExceeded: "Przekroczono limit miejsca. Zrzut ekranu jest za duży.",
    canvasError:
      "Nie udało się przekonwertować zrzutu ekranu na format obrazu.",
  },
  errors: {
    noResponse:
      "Nie otrzymano odpowiedzi od AI. Żądanie zostało zakończone, ale zwróciło pustą treść. Spróbuj ponownie.",
    noStream:
      "Nie udało się przesłać strumieniowo odpowiedzi: Brak dostępnego czytnika",
    saveFailed: "Nie udało się zapisać edycji",
    branchFailed: "Nie udało się rozgałęzić",
    retryFailed: "Nie udało się ponowić",
    answerFailed: "Nie udało się odpowiedzieć",
    deleteFailed: "Nie udało się usunąć",
  },
  errorTypes: {
    streamError: "Błąd strumienia",
  },
  hooks: {
    stt: {
      "endpoint-not-available": "Punkt końcowy mowy na tekst niedostępny",
      "failed-to-start": "Nie udało się rozpocząć nagrywania",
      "permission-denied":
        "Dostęp do mikrofonu zablokowany. Zezwól na mikrofon w ustawieniach przeglądarki i odśwież stronę.",
      "permission-denied-ios":
        "Mikrofon zablokowany. Przejdź do Ustawienia → Safari → Mikrofon i zezwól na dostęp dla tej strony.",
      "permission-denied-android":
        "Mikrofon zablokowany. Dotknij ikony kłódki na pasku adresu → Ustawienia witryny → Mikrofon → Zezwól.",
      "permission-denied-mac":
        "Mikrofon zablokowany. Otwórz Ustawienia systemowe → Prywatność i ochrona → Mikrofon i włącz przeglądarkę.",
      "permission-dismissed":
        "Okno dostępu do mikrofonu zamknięte. Kliknij mikrofon jeszcze raz i wybierz Zezwól.",
      "permission-denied-site":
        "Mikrofon zablokowany dla tej strony. Kliknij ikonę po lewej stronie paska adresu → Mikrofon → Zezwól i spróbuj ponownie.",
      "permission-denied-windows":
        "Mikrofon zablokowany. Otwórz Ustawienia → Prywatność → Mikrofon i upewnij się, że przeglądarka ma dostęp.",
      "no-microphone":
        "Nie znaleziono mikrofonu. Podłącz mikrofon lub słuchawki z mikrofonem i spróbuj ponownie.",
      "microphone-in-use":
        "Mikrofon jest używany przez inną aplikację. Zamknij ją i spróbuj ponownie.",
      "not-supported":
        "Twoja przeglądarka nie obsługuje dostępu do mikrofonu. Spróbuj Chrome, Firefox lub Safari.",
      "transcription-failed": "Nie udało się transkrybować audio",
      "audio-too-short":
        "Nagranie za krótkie. Trzymaj mikrofon i mów wyraźnie, a następnie spróbuj ponownie.",
    },
    tts: {
      "endpoint-not-available": "Punkt końcowy tekstu na mowę niedostępny",
      "failed-to-play": "Nie udało się odtworzyć audio",
      "conversion-failed": "Konwersja TTS nie powiodła się",
      "failed-to-generate": "Nie udało się wygenerować audio",
    },
  },
  post: {
    title: "Czat",
    description: "Interfejs czatu",
  },
  models: {
    descriptions: {
      uncensoredLmV11:
        "Niecenzurowany model AI dla kreatywnych i nieograniczonych rozmów",
      freedomgptLiberty:
        "FreedomGPT Liberty - Niecenzurowany model AI skoncentrowany na wolności wypowiedzi i treściach kreatywnych",
      gabAiArya:
        "Gab AI Arya - Niecenzurowany model konwersacyjny AI z wolnością wypowiedzi i kreatywnymi możliwościami",
      gemini31ProPreviewCustomTools:
        "Gemini 3.1 Pro Preview (Custom Tools) - Wariant Gemini 3.1 Pro z ulepszoną selekcją narzędzi dla agentów kodowania i złożonych przepływów wielonarzędziowych",
      gemini31FlashImagePreview:
        "Gemini 3.1 Flash Image Preview - Multimodalny model Google generujący obrazy bezpośrednio z promptów tekstowych przez czat, obsługujący tekst i obraz w tej samej rozmowie",
      gemini31FlashLitePreview:
        "Gemini 3.1 Flash Lite Preview - Wysokowydajny model Google zoptymalizowany dla dużych wolumenów z ulepszeniami w audio, rankingu RAG, tłumaczeniu i uzupełnianiu kodu",
      gemini3Pro:
        "Google Gemini 3 Pro - Zaawansowany multimodalny model AI z dużym oknem kontekstowym i potężnymi możliwościami rozumowania",
      gemini35Flash:
        "Gemini 3.5 Flash - Możliwości bliskie Pro przy koszcie Flash. Obsługuje tekst, obrazy, wideo, audio i PDF. Wbudowane równoległe pętle agentów. Poziomy myślenia od minimalnego do wysokiego dla precyzyjnej kontroli kosztów i wydajności.",
      gemini3Flash:
        "Google Gemini 3 Flash - Szybki, wydajny multimodalny model AI zoptymalizowany dla szybkich odpowiedzi",
      deepseekV32:
        "DeepSeek V3.2 - Wysokowydajny model rozumowania z zaawansowanymi możliwościami kodowania",
      deepseekV4Pro:
        "DeepSeek V4 Pro - 1,6T parametrów MoE z kontekstem 1M. Do analizy całych baz kodu, złożonego rozumowania i wieloetapowych agentów.",
      deepseekV4Flash:
        "DeepSeek V4 Flash - 284B MoE za grosze. Kontekst 1M, szybka inferecja, solidne kodowanie. Wydajny wybór do zadań wymagających wysokiej przepustowości.",
      gpt55:
        "GPT-5.5 - Frontier model OpenAI dla złożonych profesjonalnych zadań. Silniejsze rozumowanie, wyższa niezawodność, lepsza wydajność tokenów. Kontekst 1M+ z obsługą tekstu i obrazów.",
      gpt55Pro:
        "GPT-5.5 Pro - Najwydajniejszy model OpenAI do głębokiego rozumowania w złożonych, wysokostawkowych zadaniach. Kontekst 1M+, długohoryzontowe rozwiązywanie problemów, agentyczne kodowanie, precyzyjne wykonanie wieloetapowe.",
      gpt54Pro:
        "GPT-5.4 Pro - Najbardziej zaawansowany model OpenAI z ulepszonym rozumowaniem, oknem kontekstu 1M+ i doskonałą wydajnością dla złożonych zadań",
      gpt54:
        "GPT-5.4 - Najnowszy model frontier OpenAI łączący Codex i GPT, z oknem kontekstu 1M+ dla wielokontekstowego rozumowania i kodowania",
      gpt53Codex:
        "GPT-5.3-Codex - Najbardziej zaawansowany model agentyczny OpenAI do kodowania, zoptymalizowany dla długich przepływów z narzędziami i złożonych zadań deweloperskich",
      gpt53Chat:
        "GPT-5.3 Chat - Zaktualizowany model konwersacyjny ChatGPT z dokładniejszymi odpowiedziami i znacznie mniejszą liczbą zbędnych odmów",
      gpt52Pro:
        "GPT-5.2 Pro - Zaawansowany model OpenAI z ulepszonymi możliwościami rozumowania i kodowania",
      gpt52:
        "GPT-5.2 - Wysokowydajny model OpenAI do złożonych zadań i analizy",
      gpt52_chat:
        "GPT-5.2 Chat - Zoptymalizowany model OpenAI dla interakcji konwersacyjnych",
      dolphin3_0_r1_mistral_24b:
        "Dolphin 3.0 R1 Mistral 24B - Niecenzurowany duży model językowy oparty na Mistral",
      dolphinLlama3_70B:
        "Dolphin Llama 3 70B - Niecenzurowany duży model językowy oparty na Llama 3",
      veniceUncensored:
        "Venice Uncensored 1.1 - Najbardziej niecenzurowany model AI z obsługą wywoływania narzędzi. Zaprojektowany dla maksymalnej kreatywnej wolności i autentycznej interakcji. Idealny do otwartej eksploracji, gier fabularnych i dialogu bez cenzury z minimalnymi ograniczeniami treści.",
      claudeOpus45:
        "Claude Opus 4.5 - Najpotężniejszy model Claude z wyjątkowymi możliwościami rozumowania i kreatywnymi",
      claudeOpus46:
        "Claude Opus 4.6 - Potężny model Claude z wyjątkowymi możliwościami rozumowania i kreatywnymi",
      claudeOpus47:
        "Claude Opus 4.7 - Poprzednia generacja Opus. Zastąpiony przez 4.8.",
      claudeOpus48:
        "Claude Opus 4.8 - Najpotężniejszy ogólnodostępny model Opus od Anthropic. Stworzony do długotrwałych zadań agentowych, złożonego programowania i wieloetapowego rozumowania przy bardzo długich wynikach. Okno kontekstu 1M tokenów. Obsługuje tekst, obrazy i pliki.",
      claudeSonnet46:
        "Claude Sonnet 4.6 - Najpotężniejszy model Sonnet od Anthropic z najwyższą wydajnością w kodowaniu, agentach i pracy profesjonalnej",
      claudeHaiku45:
        "Claude Haiku 4.5 - Szybki i wydajny model Claude zoptymalizowany pod kątem szybkości i opłacalności",
      glm5_1:
        "GLM-5.1 - model kodowania nowej generacji Z.AI stworzony do zadań długoterminowych. Pracuje autonomicznie ponad 8 godzin nad jednym zadaniem - planuje, wykonuje i doskonali się, aż dostarczy wyniki klasy inżynieryjnej.",
      glm5: "GLM-5 - flagowy model open-source Z.AI zaprojektowany do projektowania złożonych systemów i długoterminowych przepływów agentów, dorównujący wiodącym modelom zamkniętym",
      glm5Turbo:
        "GLM-5 Turbo - model nowej generacji Z.AI głęboko zoptymalizowany dla środowisk agentycznych z szybką inferencją, ulepszoną dekompozycją instrukcji i stabilnością długich zadań",
      glm46:
        "GLM-4 6B - Wydajny dwujęzyczny model AI chińsko-angielski z silnymi ogólnymi możliwościami",
      glm47:
        "GLM-4 7B - Zaawansowany dwujęzyczny model chińsko-angielski z ulepszonymi możliwościami rozumowania i kodowania",
      glm47Flash:
        "GLM-4 7B Flash - Ultraszybki model chińsko-angielski zoptymalizowany dla szybkich odpowiedzi",
      kimiK2:
        "Kimi K2 - Potężny chiński model AI z doskonałym zrozumieniem kontekstu",
      kimiK2_5:
        "Kimi K2.5 - Poprzednia generacja modelu Moonshot AI z silnym rozumowaniem w długim kontekście i możliwościami kodowania",
      kimiK2_6:
        "Kimi K2.6 - Model multimodalny nowej generacji Moonshot AI do długoterminowego kodowania, generowania UI/UX z promptów i obrazów oraz orkiestracji wielu agentów z architekturą roju agentów skalującą do setek równoległych podsystemów",
      claudeSonnet45:
        "Claude Sonnet 4.5 - Poprzednia generacja modelu Sonnet od Anthropic z silnymi możliwościami kodowania i analizy",
      claudeAgentSonnet:
        "Claude Agent Sonnet - Autonomiczny agent AI z Claude Sonnet przez Anthropic Agent SDK. Samodzielnie wykonuje narzędzia z wbudowanym rozumowaniem.",
      claudeAgentHaiku:
        "Claude Agent Haiku - Szybki autonomiczny agent AI z Claude Haiku przez Anthropic Agent SDK. Zoptymalizowany pod kątem szybkości z wykonywaniem narzędzi.",
      claudeAgentOpus:
        "Claude Agent Opus - Najpotężniejszy autonomiczny agent AI z Claude Opus przez Anthropic Agent SDK. Maksymalna inteligencja z wykonywaniem narzędzi.",
      grok4:
        "Grok 4 - Flagowy model rozumowania xAI z możliwościami wizji i wyszukiwania w sieci",
      grok4Fast:
        "Grok 4 Fast - Szybki model xAI z kontekstem 2M tokenów zoptymalizowany dla szybkich odpowiedzi",
      grok43:
        "Grok 4.3 - Model rozumowania xAI z kontekstem 1M tokenów, wysoką dokładnością faktograficzną i stałym trybem rozumowania dla agentycznych przepływów pracy i głębokich badań",
      grok420Beta:
        "Grok 4.20 (Legacy) - Poprzedni flagowy model xAI z agentycznym wywoływaniem narzędzi, niskim wskaźnikiem halucynacji i kontekstem 2M tokenów",
      gpt5Pro:
        "GPT-5 Pro - Premium model OpenAI z najwyższym poziomem rozumowania i zaawansowanymi możliwościami kodowania",
      gpt5Codex:
        "GPT-5 Codex - Wyspecjalizowany model kodowania OpenAI z wyjątkowymi możliwościami programistycznymi i technicznymi",
      gpt51Codex:
        "GPT 5.1 Codex - Zaktualizowany model kodowania OpenAI z ulepszonymi możliwościami kreatywnymi i programistycznymi",
      gpt51:
        "GPT 5.1 - Wydajny model ogólnego przeznaczenia OpenAI z silnym rozumowaniem i analizą",
      gpt5: "GPT-5 - Flagowy model OpenAI z szeroką inteligencją i wszechstronnymi możliwościami",
      gpt54Mini:
        "GPT-5.4 Mini - Wydajny wariant GPT-5.4 OpenAI zoptymalizowany dla dużej przepustowości z silnym rozumowaniem, kodowaniem i użyciem narzędzi przy niższym koszcie",
      gpt54Nano:
        "GPT-5.4 Nano - Najlżejszy i najbardziej ekonomiczny model OpenAI zoptymalizowany dla krytycznych pod względem szybkości zadań takich jak klasyfikacja, ekstrakcja danych i wykonywanie sub-agentów",
      gpt5Mini: "GPT-5 Mini - Lekki szybki model OpenAI do codziennych zadań",
      gpt5Nano:
        "GPT-5 Nano - Najmniejszy i najbardziej przystępny cenowo model OpenAI do prostych rozmów",
      gptOss120b:
        "GPT-OSS 120B - Model open-source OpenAI z 120B parametrami z silnymi możliwościami kodowania",
      kimiK2Thinking:
        "Kimi K2 Thinking - Model Kimi skoncentrowany na rozumowaniu z ulepszoną analizą krok po kroku",
      minimaxM27:
        "MiniMax M2.7 - Agentyczny model nowej generacji MiniMax przeznaczony do autonomicznej produktywności, współpracy wielu agentów i przepływów produkcyjnych w tym debugowania kodu, modelowania finansowego i generowania dokumentów",
      mimoV2Pro:
        "MiMo V2 Pro - Flagowy model Xiaomi z 1T+ parametrami i kontekstem 1M, głęboko zoptymalizowany do orkiestracji agentów, automatyzacji złożonych przepływów i zadań inżynieryjnych",
      glm45Air:
        "GLM 4.5 AIR - Ultraszybki lekki model Z.AI do szybkich interakcji konwersacyjnych",
      glm45v:
        "GLM 4.5v - Model wizyjny Z.AI z rozumieniem obrazów i możliwościami czatu",
      geminiFlash25Lite:
        "Gemini 2.5 Flash Lite - Podstawowy model Gemini Google z dużym kontekstem i szybkimi odpowiedziami",
      geminiFlash25Flash:
        "Gemini 2.5 Flash - Wydajny multimodalny model Google z kontekstem 1M tokenów dla szybkich zadań",
      geminiFlash25Pro:
        "Gemini 2.5 Pro - Poprzedni model Pro Google z dużym kontekstem i silnym rozumowaniem",
      deepseekV31:
        "DeepSeek V3.1 - Poprzednia generacja modelu DeepSeek z silnymi możliwościami kodowania i analizy",
      deepseekR1:
        "DeepSeek R1 - Model DeepSeek skoncentrowany na rozumowaniu z zaawansowanym rozwiązywaniem problemów krok po kroku",
      qwen3235bFree:
        "Qwen3 235B - Duży otwarty model Alibaby z 235B parametrami do złożonych zadań kodowania i rozumowania",
      deepseekR1Distill:
        "DeepSeek R1 Distill - Kompaktowa zdestylowana wersja DeepSeek R1 z wydajnymi możliwościami rozumowania",
      qwen257b:
        "Qwen 2.5 7B - Kompaktowy model 7B Alibaby do szybkich i niedrogich zadań konwersacyjnych",
      dallE3:
        "DALL-E 3 - Model generowania obrazów OpenAI tworzący wysokiej jakości, szczegółowe obrazy z opisów tekstowych",
      gptImage1:
        "GPT-Image-1 - Szybki i przystępny cenowo model generowania obrazów OpenAI",
      fluxSchnell:
        "Flux Schnell - Szybki model generowania obrazów Black Forest Labs, zoptymalizowany pod kątem szybkości",
      fluxPro:
        "Flux Pro 1.1 - Profesjonalny model generowania obrazów Black Forest Labs z doskonałą jakością",
      flux2Max:
        "FLUX.2 Max - Flagowy model obrazów Black Forest Labs z najwyższą jakością obrazu, rozumieniem promptów i spójnością edycji",
      flux2Klein4b:
        "FLUX.2 Klein 4B - Najszybszy i najbardziej opłacalny model obrazów Black Forest Labs, zoptymalizowany pod kątem wysokiej przepustowości",
      riverflowV2Pro:
        "Riverflow V2 Pro - Najpotężniejszy model generowania obrazów Sourceful z najlepszą kontrolą i perfekcyjnym renderowaniem tekstu",
      riverflowV2Fast:
        "Riverflow V2 Fast - Najszybszy model generowania obrazów Sourceful, zoptymalizowany pod kątem wdrożeń produkcyjnych i przepływów wrażliwych na opóźnienia",
      riverflowV2MaxPreview:
        "Riverflow V2 Max Preview - Najpotężniejszy wariant podglądu Sourceful, zunifikowany model text-to-image i image-to-image",
      riverflowV2StandardPreview:
        "Riverflow V2 Standard Preview - Standardowy wariant podglądu Sourceful z ulepszoną wydajnością względem rodziny Riverflow 1",
      riverflowV2FastPreview:
        "Riverflow V2 Fast Preview - Najszybszy wariant podglądu Sourceful, zunifikowany model text-to-image i image-to-image w najniższej cenie",
      flux2Flex:
        "FLUX.2 Flex - Model obrazów Black Forest Labs doskonały w renderowaniu złożonego tekstu, typografii i edycji wielu referencji w jednolitej architekturze",
      flux2Pro:
        "FLUX.2 Pro - Zaawansowany model generowania i edycji obrazów Black Forest Labs z wysoką jakością wizualną, silną zgodnością z promptem i spójną reprodukcją postaci",
      gemini3ProImagePreview:
        "Nano Banana Pro (Gemini 3 Pro Image Preview) - Najbardziej zaawansowany model generowania obrazów Google z ulepszonym rozumowaniem multimodalnym, gruntowaniem w rzeczywistości i wiodącym renderowaniem tekstu",
      gpt5ImageMini:
        "GPT-5 Image Mini - Wydajny multimodalny model generowania obrazów OpenAI łączący możliwości językowe GPT-5 Mini z szybką i przystępną cenowo generacją obrazów",
      gpt5Image:
        "GPT-5 Image - Flagowy multimodalny model OpenAI łączący możliwości językowe GPT-5 z najnowocześniejszym generowaniem i edytowaniem obrazów",
      gpt54Image2:
        "GPT-5.4 Image 2 - Multimodalny model nowej generacji OpenAI łączący rozumowanie GPT-5.4 z generowaniem GPT Image 2. Płynnie przechodzi między kodowaniem, analizą i tworzeniem wizualnym w jednej rozmowie.",
      seedream45:
        "Seedream 4.5 - Najnowszy model generowania obrazów ByteDance z kompleksowymi ulepszeniami spójności edycji, retuszu portretów i kompozycji wielu obrazów",
      sdxl: "Stable Diffusion XL - Wysokiej jakości otwarty model generowania obrazów Stability AI",
      cassetteMusic:
        "CassetteAI Music - szybkie generowanie muzyki z tekstu przez Fal.ai, klipy do trzech minut",
      musicgenStereo:
        "MusicGen Stereo - Open-source'owy stereofoniczny model generowania muzyki Meta via Replicate",
      stableAudio:
        "Stable Audio - Model generowania muzyki i dźwięku Stability AI dla wysokiej jakości klipów",
      udioV2:
        "Udio v2 - Wysokiej jakości generowanie muzyki AI z wokalem i pełną jakością produkcji",
      modelsLabMusicGen:
        "ModelsLab Music Gen - Generowanie muzyki AI z opisów tekstowych, obsługuje MP3/WAV/FLAC",
      modelsLabElevenlabsMusic:
        "ElevenLabs Music - Wysokiej jakości generowanie muzyki z ElevenLabs przez ModelsLab",
      modelsLabSonautoSong:
        "Sonauto Song - Pełne generowanie piosenek z wokalem, różne gatunki do 4:45 min",
      modelsLabLyria3:
        "Lyria 3 - Zaawansowany model Google do generowania oryginalnych 30-sekundowych utworów z tekstu",
      modelsLabCogVideoX:
        "CogVideoX - Model tekst-na-wideo ModelsLab do generowania krótkich klipów",
      modelsLabWanx: "Wanx - Model generowania wideo z tekstu ModelsLab",
      modelsLabWan22:
        "Wan 2.2 Ultra - Wysokiej jakości model tekst-na-wideo ModelsLab",
      modelsLabWan21:
        "Wan 2.1 Ultra - Model tekst-na-wideo ModelsLab z ulepszoną jakością",
      modelsLabWan25T2V: "Wan 2.5 T2V - Model tekst-na-wideo Wan 2.5 ModelsLab",
      modelsLabWan25I2V: "Wan 2.5 I2V - Model obraz-na-wideo Wan 2.5 ModelsLab",
      modelsLabWan27T2V:
        "Wan 2.7 T2V - Najnowszy model tekst-na-wideo Wan 2.7 od Alibaba z elastycznymi proporcjami i wyjściem 1080p",
      modelsLabWan26T2V: "Wan 2.6 T2V - Model tekst-na-wideo Wan 2.6 ModelsLab",
      modelsLabWan26I2V: "Wan 2.6 I2V - Model obraz-na-wideo Wan 2.6 ModelsLab",
      modelsLabWan26I2VFlash:
        "Wan 2.6 I2V Flash - Szybki model obraz-na-wideo Wan 2.6 ModelsLab",
      modelsLabSeedanceT2V: "Seedance T2V - Model tekst-na-wideo BytePlus",
      modelsLabSeedanceI2V: "Seedance I2V - Model obraz-na-wideo BytePlus",
      modelsLabOmnihuman:
        "Omnihuman - Model generowania wideo z ludźmi BytePlus",
      modelsLabSeedance1ProI2V:
        "Seedance 1.0 Pro I2V - Profesjonalny model obraz-na-wideo BytePlus",
      modelsLabSeedance1ProFastI2V:
        "Seedance 1.0 Pro Fast I2V - Szybki profesjonalny model obraz-na-wideo BytePlus",
      modelsLabSeedance1ProFastT2V:
        "Seedance 1.0 Pro Fast T2V - Szybki profesjonalny model tekst-na-wideo BytePlus",
      modelsLabOmnihuman15:
        "Omnihuman 1.5 - Ulepszony model generowania wideo z ludźmi BytePlus",
      modelsLabSeedance15Pro:
        "Seedance 1.5 Pro - Zaawansowany model generowania wideo BytePlus",
      modelsLabVeo2:
        "Veo 2 - Wysokiej jakości model generowania wideo Google via ModelsLab",
      modelsLabVeo3:
        "Veo 3 - Najnowszy model generowania wideo Google via ModelsLab",
      modelsLabVeo3Fast:
        "Veo 3 Fast - Szybki model generowania wideo Google via ModelsLab",
      modelsLabVeo3FastPreview:
        "Veo 3 Fast Preview - Szybki model generowania wideo preview Google via ModelsLab",
      modelsLabVeo31:
        "Veo 3.1 - Ulepszony model generowania wideo Veo 3 Google via ModelsLab",
      modelsLabVeo31Fast:
        "Veo 3.1 Fast - Szybki model generowania wideo Veo 3.1 Google via ModelsLab",
      modelsLabKlingV21I2V:
        "Kling V2.1 I2V - Model obraz-na-wideo Kling AI wersja 2.1",
      modelsLabKlingV25TurboI2V:
        "Kling V2.5 Turbo I2V - Turbo model obraz-na-wideo Kling AI wersja 2.5",
      modelsLabKlingV25TurboT2V:
        "Kling V2.5 Turbo T2V - Turbo model tekst-na-wideo Kling AI wersja 2.5",
      modelsLabKlingV2MasterT2V:
        "Kling V2 Master T2V - Model tekst-na-wideo najwyższej jakości Kling AI",
      modelsLabKlingV2MasterI2V:
        "Kling V2 Master I2V - Model obraz-na-wideo najwyższej jakości Kling AI",
      modelsLabKlingV21MasterT2V:
        "Kling V2.1 Master T2V - Model tekst-na-wideo najwyższej jakości Kling AI v2.1",
      modelsLabKlingV21MasterI2V:
        "Kling V2.1 Master I2V - Model obraz-na-wideo najwyższej jakości Kling AI v2.1",
      modelsLabKlingV16MultiI2V:
        "Kling V1.6 Multi I2V - Model multi-obraz-na-wideo Kling AI wersja 1.6",
      modelsLabKling30T2V:
        "Kling 3.0 T2V - Model tekst-na-wideo Kling AI wersja 3.0",
      modelsLabLtx2ProT2V:
        "LTX 2 PRO T2V - Profesjonalny model tekst-na-wideo LTX",
      modelsLabLtx2ProI2V:
        "LTX 2 PRO I2V - Profesjonalny model obraz-na-wideo LTX",
      modelsLabLtx23ProI2V:
        "LTX 2.3 Pro I2V - Ulepszony profesjonalny model obraz-na-wideo LTX",
      modelsLabHailuo23T2V:
        "Hailuo 2.3 T2V - Model tekst-na-wideo MiniMax wersja 2.3",
      modelsLabHailuo02T2V: "Hailuo 02 T2V - Model tekst-na-wideo MiniMax 02",
      modelsLabHailuo23I2V:
        "Hailuo 2.3 I2V - Model obraz-na-wideo MiniMax wersja 2.3",
      modelsLabHailuo23FastI2V:
        "Hailuo 2.3 Fast I2V - Szybki model obraz-na-wideo MiniMax wersja 2.3",
      modelsLabHailuo02I2V: "Hailuo 02 I2V - Model obraz-na-wideo MiniMax 02",
      modelsLabHailuo02StartEnd:
        "Hailuo 02 Start/End - Model generowania wideo z klatkami początkowymi/końcowymi MiniMax",
      modelsLabSora2:
        "Sora 2 - Model generowania wideo Sora 2 OpenAI via ModelsLab",
      modelsLabSora2Pro:
        "Sora 2 Pro - Model generowania wideo Sora 2 Pro OpenAI via ModelsLab",
      modelsLabGen4Aleph:
        "Gen4 Aleph - Model generowania wideo Gen4 Aleph Runway via ModelsLab",
      modelsLabLipsync2:
        "Lipsync 2 - Model synchronizacji ust Sync do generowania wideo",
      modelsLabGrokT2V:
        "Grok T2V - Model tekst-na-wideo Grok xAI via ModelsLab",
      modelsLabGrokI2V:
        "Grok I2V - Model obraz-na-wideo Grok xAI via ModelsLab",
      klingV30Std:
        "Kling 3.0 Standard – model Kuaishou do generowania wideo z tekstu i obrazu via OpenRouter",
      klingVideoO1:
        "Kling Video O1 – model wideo Kuaishou z rozumowaniem via OpenRouter",
      veo31Lite:
        "Veo 3.1 Lite – ekonomiczny model wideo Google do masowej generacji via OpenRouter",
      seedance2:
        "Seedance 2.0 – model wideo ByteDance ze spójnością postaci i referencjami via OpenRouter",
      seedance2Fast:
        "Seedance 2.0 Fast – szybki model wideo ByteDance via OpenRouter",
      happyhorse11:
        "HappyHorse 1.1 – model wideo Alibaba z obsługą T2V, I2V i obrazów referencyjnych via OpenRouter",
      happyhorse10:
        "HappyHorse 1.0 – model wideo Alibaba z obsługą T2V, I2V i obrazów referencyjnych via OpenRouter",
      modelsLabGen4T2ITurbo:
        "Gen4 T2I Turbo - Szybki model tekst-na-obraz Runway via ModelsLab",
      modelsLabGen4Image:
        "Gen4 Image - Model tekst-na-obraz Runway Gen4 via ModelsLab",
      modelsLabWan27T2I:
        "Wan 2.7 T2I - Model tekst-na-obraz Alibaba Wan 2.7 via ModelsLab",
      modelsLabGrokT2I:
        "Grok Imagine T2I - Model tekst-na-obraz xAI Grok via ModelsLab",
      modelsLabZImageBase:
        "Z Image Base - Szybki i tani model tekst-na-obraz ModelsLab",
      modelsLabZImageTurbo:
        "Z Image Turbo - Ultraszybki model tekst-na-obraz ModelsLab",
      modelsLabFlux2MaxT2I:
        "Flux 2 Max T2I - Black Forest Labs Flux 2 Max tekst-na-obraz via ModelsLab",
      modelsLabFluxPro11Ultra:
        "Flux Pro 1.1 Ultra - Black Forest Labs Flux Pro Ultra via ModelsLab",
      modelsLabFluxPro11:
        "Flux Pro 1.1 - Black Forest Labs Flux Pro 1.1 tekst-na-obraz via ModelsLab",
      modelsLabFlux2ProT2I:
        "Flux 2 Pro T2I - Black Forest Labs Flux 2 Pro tekst-na-obraz via ModelsLab",
      modelsLabFlux2DevT2I:
        "Flux 2 Dev T2I - Black Forest Labs Flux 2 Dev tekst-na-obraz via ModelsLab",
      modelsLabFluxT2I:
        "Flux T2I - Black Forest Labs Flux tekst-na-obraz via ModelsLab",
      modelsLabSeedream45T2I:
        "Seedream 4.5 T2I - ByteDance Seedream 4.5 tekst-na-obraz via ModelsLab",
      modelsLabSeedream40T2I:
        "Seedream 4.0 T2I - ByteDance Seedream 4.0 tekst-na-obraz via ModelsLab",
      modelsLabSeedreamT2I:
        "Seedream T2I - ByteDance Seedream tekst-na-obraz via ModelsLab",
      modelsLabImagen4Ultra:
        "Imagen 4 Ultra - Najwyższa jakość generowania obrazów Google via ModelsLab",
      modelsLabImagen4:
        "Imagen 4 - Google Imagen 4 tekst-na-obraz via ModelsLab",
      modelsLabImagen4Fast:
        "Imagen 4 Fast - Szybki Google Imagen 4 tekst-na-obraz via ModelsLab",
      modelsLabImagen3:
        "Imagen 3 - Google Imagen 3 tekst-na-obraz via ModelsLab",
      modelsLabNanoBananaPro:
        "Nano Banana Pro - Wysokiej jakości generowanie obrazów via ModelsLab",
      modelsLabNanoBanana: "Nano Banana - Generowanie obrazów via ModelsLab",
      modelsLabQwenT2I: "Qwen T2I - Alibaba Qwen tekst-na-obraz via ModelsLab",
      modelsLabRealtimeT2I:
        "Realtime T2I - Ultraszybki model tekst-na-obraz ModelsLab w czasie rzeczywistym",
      claudeSonnet5:
        "Claude Sonnet 5 - Zrównoważony model Anthropic klasy Sonnet z mocnym działaniem w programowaniu, agentach i analizie. Kontekst 1M tokenów.",
      claudeOpus5:
        "Claude Opus 5 - Flagowy model Anthropic do najbardziej wymagających zadań agentowych i analitycznych. Kontekst 1M tokenów.",
      claudeOpus5Fast:
        "Claude Opus 5 Fast - Wariant Claude Opus 5 zoptymalizowany pod kątem wysokiej przepustowości i niskich opóźnień. Kontekst 1M tokenów.",
      claudeFable5:
        "Claude Fable 5 - Najnowszy model graniczny Anthropic łączący głęboki reasoning, syntezę twórczą i planowanie długoterminowe. Kontekst 1M tokenów.",
      grok45:
        "Grok 4.5 - Wydajny model reasoning xAI z obsługą obrazów i otwartą polityką treści. Kontekst 500K tokenów.",
      grok46:
        "Grok 4.6 - Najnowszy model Grok od xAI z lepszym reasoningiem i programowaniem. Kontekst 500K tokenów.",
      gpt56Luna:
        "GPT-5.6 Luna - Lekki, szybki model OpenAI do codziennych zadań. Bardzo oszczędny. Kontekst 1,05M tokenów.",
      gpt56LunaPro:
        "GPT-5.6 Luna Pro - Ulepszona wersja Luna z lepszym programowaniem i śledzeniem instrukcji. Kontekst 1,05M tokenów.",
      gpt56Terra:
        "GPT-5.6 Terra - Model śred niej klasy OpenAI łączący możliwości i koszty. Mocny w programowaniu i reasoningu. Kontekst 1,05M tokenów.",
      gpt56TerraPro:
        "GPT-5.6 Terra Pro - Zaawansowana wersja Terra z głębszym reasoningiem i analizą. Kontekst 1,05M tokenów.",
      gpt56Sol:
        "GPT-5.6 Sol - Premium model reasoning OpenAI do złożonych zadań. Najwyższa wydajność. Kontekst 1,05M tokenów.",
      gpt56SolPro:
        "GPT-5.6 Sol Pro - Topowy model GPT łączący zaawansowany reasoning z kreatywnością i głębią analityczną. Kontekst 1,05M tokenów.",
      gemini36Flash:
        "Gemini 3.6 Flash - Wydajny model Flash Google z multimodalnymi wejściami i mocnym programowaniem. Kontekst 1M tokenów.",
      gemini35FlashLite:
        "Gemini 3.5 Flash Lite - Najtańszy szybki model Google do prostych zadań. Kontekst 1M tokenów.",
      gemini37Flash:
        "Gemini 3.7 Flash - Najnowszy model serii Flash od Google z ulepszonym reasoningiem i możliwościami multimodalnymi. Kontekst 1,05M tokenów.",
      kimiK3:
        "Kimi K3 - Najnowszy model graniczny Moonshot AI z multimodalnym reasoningiem długokonkstowym i możliwościami agentowymi. Kontekst 1,05M tokenów.",
      glm52:
        "GLM-5.2 - Nowa generacja modelu bazowego Z.AI z mocnym reasoningiem i szybką inferencją. Kontekst 1,05M tokenów.",
      minimaxM3:
        "MiniMax M3 - Flagowy model MiniMax z mocnym programowaniem i reasoningiem w konkurencyjnej cenie. Kontekst 1,05M tokenów.",
      qwen37Flash:
        "Qwen 3.7 Flash - Ultraszybki model budżetowy Alibaba do zadań masowych. Kontekst 1M tokenów.",
      qwen38Max:
        "Qwen 3.8 Max - Topowy model reasoning Alibaba z granicznymi wynikami. Kontekst 1M tokenów.",
      mimoV25:
        "MiMo V2.5 - Wydajny model reasoning Xiaomi z mocnymi umiejętnościami programistycznymi. Kontekst 1,05M tokenów.",
      mimoV25Pro:
        "MiMo V2.5 Pro - Premium model reasoning Xiaomi z głębią analityczną i programistyczną. Kontekst 1,05M tokenów.",
      metaMuseSpark12:
        "Meta Muse Spark 1.2 - Multimodalny model reasoning Meta z wejściami obrazowymi, audio i wideo. Kontekst 1,05M tokenów.",
      mistralMedium35:
        "Mistral Medium 3.5 - Wydajny model klasy średniej Mistral AI z obsługą obrazów. Kontekst 262K tokenów.",
      claudeOpus55:
        "Claude Opus 5.5 - Najmocniejszy model Anthropic. Najtrudniejsze zadania agentowe, kod i analiza, o 20% taniej niż Opus 5. Kontekst 1M tokenów.",
      claudeSonnet55:
        "Claude Sonnet 5.5 - Koń pociągowy Anthropic. Kod i agenci prawie na poziomie Opus w cenie Sonneta. Kontekst 1M tokenów.",
      claudeHaiku55:
        "Claude Haiku 5.5 - Najszybszy model Anthropic. Obrazy, narzędzia i kontekst 1M za dziesiątą część ceny Haiku 4.5.",
      claudeFable51:
        "Claude Fable 5.1 - Graniczny model rozumujący Anthropic. Głęboka synteza, planowanie długoterminowe, ostrzejszy niż Fable 5. Kontekst 1M tokenów.",
      claudeFable52:
        "Claude Fable 5.2 - Graniczny model rozumujący Anthropic. Głębsza synteza i pewniejsze planowanie długoterminowe niż Fable 5.1, w niższej cenie. Kontekst 1M tokenów.",
      gpt6Astra:
        "Poprzedni flagowy model Astra obsługuje tekst, obrazy i narzędzia. Jego następcą jest GPT-6.2 Astra.",
      gpt6AstraPro:
        "GPT-6 Astra Pro - GPT-6 Astra z rozszerzonym rozumowaniem. Wolniej, ale dokładniej. Kontekst 1,05M tokenów.",
      gpt61Sol:
        "Poprzednia wersja Sol obsługuje tekst, obrazy i narzędzia. Jej następcą jest GPT-6.2 Sol.",
      gpt61SolPro:
        "GPT-6.1 Sol Pro - GPT-6.1 Sol z rozszerzonym rozumowaniem do złożonej analizy i kodu. Kontekst 1,05M tokenów.",
      gpt61Terra:
        "GPT-6.1 Terra - Zrównoważona średnia półka OpenAI. Mocny kod i rozumowanie w codziennej cenie. Kontekst 1,05M tokenów.",
      gpt61TerraPro:
        "GPT-6.1 Terra Pro - GPT-6.1 Terra z głębszym rozumowaniem do pracy analitycznej. Kontekst 1,05M tokenów.",
      gpt6Luna:
        "GPT-6 Luna - Lekki model OpenAI. Szybkie odpowiedzi za grosze. Kontekst 1,05M tokenów.",
      gpt6LunaPro:
        "GPT-6 Luna Pro - GPT-6 Luna z dodatkowym rozumowaniem. Lepszy kod i wykonywanie poleceń w tej samej niskiej cenie. Kontekst 1,05M tokenów.",
      gemini4Argon:
        "Gemini 4 Argon - Nowy flagowiec Google. Tekst, obraz, wideo i audio na wejściu, najwyższe rozumowanie na wyjściu. Kontekst 1M tokenów.",
      gemini38Flash:
        "Gemini 3.8 Flash - Najnowszy Flash od Google. Szybki model multimodalny z mocnym kodem. Kontekst 1M tokenów.",
      grok47:
        "Grok 4.7 - Najnowszy Grok od xAI. Ostrzejsze rozumowanie i kod, otwarta polityka treści, obrazy. Kontekst 500K tokenów.",
      kimiK31Pro:
        "Kimi K3.1 Pro - Najmocniejszy model Moonshot AI. Rozumowanie multimodalne i długie przebiegi agentów. Kontekst 1M tokenów.",
      gpt62Sol:
        "Sol analizuje tekst i obrazy, pisze kod i korzysta z narzędzi.",
      gpt62Astra:
        "Astra wykorzystuje tekst, obrazy i narzędzia do złożonych zadań inżynierskich i analitycznych.",
      superGemma426b:
        "Wersja Gemma 4 dostrojona przez Jiunsonga przyjmuje tekst z jednym obrazem i korzysta z narzędzi.",
      deepseekV41FlashCsf:
        "Wariant DeepSeek V4.1 Flash po abliteracji autorstwa jcartu analizuje tekst, rozumuje i korzysta z narzędzi.",
      maiImage27:
        "Model Microsoftu tworzy tu obrazy w rozdzielczości 1K na podstawie opisu.",
      maiImage27Flash:
        "Szybszy wariant MAI Image 2.7 tworzy obraz w rozdzielczości 1K na podstawie opisu.",
      qwen4Max:
        "Qwen 4 Max - Nowy flagowiec Alibaby. Rozumowanie, kod i analiza na najwyższym poziomie, czyta obrazy i wideo. Kontekst 1M tokenów.",
      kimiK31ProUncensored:
        "Kimi K3.1 Pro Uncensored - Najmocniejsze Kimi od Moonshot AI z usuniętymi odmowami (abliterowane). Topowe rozumowanie bez pouczania, z narzędziami. Kontekst 1M tokenów.",
      hy4: "Hy4 - Flagowiec Tencenta. Domyślnie rozumuje, programuje, czyta obrazy, wywołuje narzędzia. Niska cena jak na tę klasę. Kontekst 1M tokenów.",
      hy4Flash:
        "Hy4 Flash - Mały, szybki Hy4 od Tencenta. Tekst i obrazy na wejściu, kod i wywołania narzędzi prawie za darmo. Kontekst 1M tokenów.",
      step5:
        "Step 5 - Flagowy model StepFun. MoE 600B stworzony dla agentów: rozumuje, programuje, czyta obrazy i wideo, wywołuje narzędzia. Kontekst 1M tokenów.",
      hemmingway15:
        "Hemmingway 1.5 - Specjalista od pisania, który brzmi jak człowiek. Maile, artykuły, dialogi i fikcja. Wywołuje narzędzia. Kontekst 262K tokenów.",
      qwen3827bUncensored:
        "Qwen 3.8 27B Uncensored - Średni Qwen od Alibaby bez odmów. Czyta obrazy, wywołuje narzędzia, zero pouczania. Kontekst 1M tokenów.",
      glm54:
        "GLM-5.4 - Pierwszy flagowy model Z.AI, który widzi obrazy. Rozumuje, prowadzi długie sesje kodowania, czyta obrazy i wideo, wywołuje narzędzia. Kontekst 1M tokenów.",
      minimaxM4:
        "MiniMax M4 - Flagowy model MiniMax z otwartymi wagami. Myśli przed odpowiedzią, programuje, czyta obrazy i wideo, wywołuje narzędzia. Kontekst 1M tokenów.",
      amazonErgo1:
        "Amazon Ergo 1.0 - Model agentowy Amazona z otwartymi wagami. MoE 1,1T, które rozumuje, programuje i wywołuje narzędzia. Tylko tekst. Kontekst 1M tokenów.",
      qwen435b:
        "Qwen 4 35B - Mały, otwarty Qwen 4 od Alibaby. Przyjmuje tekst, obrazy i wideo, oddaje kod i wywołania narzędzi, prawie za darmo. Kontekst 1M tokenów.",
      qwen435bUncensored:
        "Qwen 4 35B Uncensored - Mały Qwen 4 od Alibaby z usuniętymi odmowami (abliterowany). Szybki, tani, z narzędziami, bez pouczania. Tylko tekst. Kontekst 262K tokenów.",
      deepseekV41Flash:
        "DeepSeek V4.1 Flash - Szybki otwarty model DeepSeek, teraz z obsługą obrazów. Poważny kod prawie za darmo. Kontekst 1M tokenów.",
      qwen38Flash:
        "Qwen 3.8 Flash - Szybki model multimodalny Alibaby. Tekst, obraz i wideo w budżetowej cenie. Kontekst 1M tokenów.",
      glm53:
        "GLM-5.3 - Tekstowy wół roboczy Z.AI. Mocne rozumowanie i kod za grosze. Kontekst 1M tokenów.",
      glm53Flash:
        "GLM-5.3 Flash - Szybki model multimodalny Z.AI. Tekst, obraz i wideo do pracy na dużą skalę. Kontekst 1M tokenów.",
      mimoV26Pro:
        "MiMo V2.6 Pro - Premium model rozumujący Xiaomi. Tekst, obraz, wideo i audio na wejściu, głęboka analiza na wyjściu. Kontekst 1,05M tokenów.",
      mimoV26Flash:
        "MiMo V2.6 Flash - Szybki model multimodalny Xiaomi. Bardzo tani, solidny w kodzie. Kontekst 1,05M tokenów.",
      metaMuseSpark13:
        "Meta Muse Spark 1.3 - Multimodalny model rozumujący Meta. Analiza tekstu, obrazu i wideo naraz. Kontekst 1M tokenów.",
      metaMuseWonder:
        "Meta Muse Wonder - Flagowiec Meta. Najwyższe rozumowanie, kod i praca twórcza we wszystkich modalnościach. Kontekst 1M tokenów.",
      mistralLarge4:
        "Mistral Large 4 - Nowy flagowiec Mistral AI. Europejski, rozumie obrazy, mocny w kodzie, tańszy niż Medium 3.5. Kontekst 1M tokenów.",
      gemini4Hydrogen:
        "Gemini 4 Hydrogen - Wół roboczy rodziny Gemini 4. Szybkie agentowe kodowanie i analiza, tekst, obraz, wideo i audio na wejściu. Kontekst 1M tokenów.",
      gemini4Carbon:
        "Gemini 4 Carbon - Najmocniejsze Gemini od Google. Do najtrudniejszego kodu, agentów i rozumowania, czyta każdy rodzaj mediów. Kontekst 1M tokenów.",
      minimaxM31Flash:
        "MiniMax M3.1 Flash - Szybki multimodalny model MiniMax. Lepszy od M3 w agentach i kodzie za połowę ceny albo mniej. Kontekst 1M tokenów.",
      metaMuseEmber:
        "Meta Muse Ember - Najmniejszy Muse od Meta. Szybkie wywołania narzędzi, routing i lekkie kodowanie za grosze, czyta każdy rodzaj mediów. Kontekst 1M tokenów.",
      veniceDeepseekV41FlashUncensored:
        "DeepSeek V4.1 Flash Uncensored - DeepSeek V4.1 Flash bez odmów, serwowany przez Venice.ai. Prawdziwe możliwości, zero moralizowania, z narzędziami. Kontekst 1M tokenów.",
      drummerArtemis31b:
        "Artemis 31B - Fine-tune Gemmy 4 od TheDrummera do roleplayu. Mroczne sceny, dosadna fikcja, postacie, które nie wypadają z roli. Tani, kontekst 262K, czyta obrazy, wywołuje narzędzia.",
      hermes4405b:
        "Hermes 4 405B - tuning Llama 3.1 405B od Nous Research. Słucha promptu systemowego, rzadko odmawia, rozumuje, gdy trzeba. Fikcja i roleplay, kontekst 131K, bez wywołań narzędzi.",
      grokImagineImage2:
        "Grok Imagine Image 2.0 - Najnowszy model generowania obrazów xAI z lepszą wiernością i jakością.",
      recraftV41:
        "Recraft V4.1 - Model Recraft stworzony do projektowania, z precyzyjnym tekstem na obrazie. Do logo, plakatów i grafik marki.",
      recraftV41Pro:
        "Recraft V4.1 Pro - Wersja premium Recraft w 2K do gotowych do druku grafik marki i zdjęć produktów.",
      recraftV41Flash:
        "Recraft V4.1 Flash - Szybka i tania wersja Recraft do szkiców i dużych serii, poniżej 1 kredytu za obraz.",
      qwenImage3:
        "Qwen Image 3 - Szybki model generowania obrazów Alibaba w niskiej cenie.",
      qwenImage3Pro:
        "Qwen Image 3 Pro - Premium model generowania obrazów Alibaba z ulepszoną jakością.",
      hailuo3:
        "Hailuo 3 - Najnowszy model generowania wideo MiniMax z kinematyczną jakością i płynnością ruchu.",
      seedance25:
        "Seedance 2.5 - Ulepszony model generowania wideo ByteDance z lepszym ruchem i wiernością wizualną.",
      flux3Video:
        "Flux 3 Video - Flagowy model generowania wideo Black Forest Labs z wyjątkową jakością.",
      grokImagineVideo15:
        "Grok Imagine Video 1.5 - Zaktualizowany model generowania wideo xAI z lepszą spójnością czasową.",
      lyria3ProPreview:
        "Lyria 3 Pro Preview - Premium model generowania muzyki Google do pełnych piosenek w jakości produkcyjnej.",
      lyria3ClipPreview:
        "Lyria 3 Clip Preview - Szybki generator klipów muzycznych Google do krótkich treści audio.",
      geminiNanoBanana21:
        "Nano Banana 2.1 - Generowanie i edycja obrazów w czacie od Google, za połowę ceny obrazu pierwszego Nano Banana.",
      seedream55:
        "Seedream 5.5 - Model ByteDance do generowania obrazów i edycji z wieloma referencjami, 2 kredyty za obraz.",
      flux3Image:
        "FLUX.3 - Flagowy model obrazów Black Forest Labs z ostrzejszymi detalami i czystszym tekstem niż FLUX.2.",
      flux3Klein:
        "FLUX.3 Klein - Mały, szybki model obrazów Black Forest Labs do szkiców i dużych serii, poniżej 1 kredytu za obraz.",
      flux31Image:
        "FLUX.3.1 - Najnowszy model obrazów od Black Forest Labs. Edytuje na podstawie do 10 obrazów referencyjnych za jedną trzecią ceny FLUX.3.",
      gptImage26Flare:
        "GPT Image 2.6 Flare - Szybki model OpenAI do generowania i edycji obrazów.",
      gptImage26Sunburst:
        "GPT Image 2.6 Sunburst - Model obrazów OpenAI nastawiony na detal, do gęstych kompozycji i układów pełnych tekstu.",
      geminiOmni12Flash:
        "Gemini Omni 1.2 Flash - Model wideo Google z dźwiękiem, klipy od 3 do 15 sekund, do 4K.",
      grokImagineVideo15Lite:
        "Grok Imagine Video 1.5 Lite - Szybki i tani model wideo xAI, do 1080p.",
      wan30:
        "Wan 3.0 - Model wideo Alibaby z dźwiękiem i klipami do 30 sekund.",
      seedance2Mini:
        "Seedance 2.0 Mini - Budżetowy model wideo ByteDance z dźwiękiem w 480p i 720p.",
      seedance25Flash:
        "Seedance 2.5 Flash - Szybki Seedance 2.5 od ByteDance z dźwiękiem, klipy do 30 sekund w 480p i 720p.",
      hailuo3Max:
        "Hailuo 3 Max - Szybsza i tańsza odmiana Hailuo 3 od MiniMax w 768p, bez dźwięku.",
      runwayGen45:
        "Runway Gen-4.5 - Filmowy model wideo Runway, tekst i obraz na wideo w 720p.",
    },
  },
  modelUtilities: {
    adultExplicit: "Treści dla dorosłych/Jednoznaczne",
    adultImplied: "Treści dla dorosłych/Sugerowane",
    analysis: "Analiza",
    chat: "Czat",
    coding: "Programowanie",
    conspiracy: "Teorie spiskowe",
    controversial: "Kontrowersyjne tematy",
    creative: "Twórcze pisanie",
    fast: "Szybki",
    harmful: "Potencjalnie szkodliwe treści",
    illegalInfo: "Nielegalne informacje",
    imageGen: "Generowanie obrazów",
    legacy: "Przestarzały",
    medicalAdvice: "Porady medyczne",
    offensiveLanguage: "Obraźliwy język",
    politicalLeft: "Lewicowe poglądy polityczne",
    politicalRight: "Prawicowe poglądy polityczne",
    reasoning: "Zaawansowane rozumowanie",
    roleplay: "Odgrywanie ról",
    roleplayDark: "Mroczne odgrywanie ról",
    smart: "Inteligentny",
    uncensored: "Niecenzurowany",
    violence: "Przemoc",
    vision: "Przetwarzanie obrazu",
  },
  input: {
    attachments: {
      uploadFile: "Załącz pliki",
      attachedFiles: "Załączone pliki",
      addMore: "Dodaj więcej",
    },
  },
};
