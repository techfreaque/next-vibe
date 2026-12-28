// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/pl";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  "claude-code": "Claude Code",
  codex: "Codex",
  antigravity: "Antigravity",
  "open-code": "OpenCode",
  inferenceAccess: {
    idTitle: "Potwierdź tożsamość u dostawcy",
    capTitle: "Limit kredytów u dostawcy został osiągnięty",
    idReason:
      "Skradzionych kart używano do kupowania kredytów. Połączony dostawca sprawdzi Twoją tożsamość, zanim obsłuży to żądanie.",
    capReason:
      "Połączony dostawca tymczasowo ogranicza wydawanie kredytów, by zapobiegać nadużyciom z użyciem skradzionych kart. Pozostały limit jest za niski na to żądanie.",
    remaining: "Do wykorzystania w ramach limitu: {{credits}} kredytów",
    unlocks: "Limit wygasa {{date}}",
    text: "{{details}}\n{{action}}\n{{url}}",
  },
  guestTerms: {
    before: "Wysyłając wiadomość, akceptujesz",
    link: "regulamin",
    after: ".",
  },
  category: "Agent",
  tags: {
    streaming: "Strumieniowanie",
    chat: "Czat",
    ai: "AI",
  },

  run: {
    task: {
      name: "Puls AI",
      description:
        "Agent AI w tle, który sprawdza stan systemu, realizuje zadania i kontaktuje się z człowiekiem w razie potrzeby",
    },
    post: {
      title: "Uruchom agenta AI",
      titleShort: "Uruchom agenta",
      dynamicTitle: "AI Run{{suffix}}: {{prompt}}",
      description:
        "Deleguje zadanie do wyspecjalizowanego agenta AI i zwraca jego odpowiedź. Do tworzenia lub edycji umiejętności/person AI zawsze deleguj do skill='skill-creator' – nigdy nie próbuj samodzielnie. Podaj skill + prompt; agent zajmie się resztą. Kredyty zależne od modelu.",
      container: {
        title: "Uruchomienie agenta AI",
        description:
          "Konfiguracja wywołań wstępnych i promptu dla headless wykonania AI",
      },
      fields: {
        provider: {
          label: "Własna subskrypcja",
          description:
            "Działa na subskrypcji, do której jesteś zalogowany na tym komputerze, zamiast na kredytach. Nazwa modelu oznacza wtedy model tej subskrypcji.",
        },
        cwd: {
          missing: "Folder {{cwd}} nie istnieje.",
          label: "Folder projektu",
          description:
            "Folder, w którym pracuje agent z twojej własnej subskrypcji. Puste: osobny folder roboczy. Agent z nazwą go zachowuje.",
        },
        sandbox: {
          label: "Co może robić",
          description:
            "Co agent z twojej własnej subskrypcji może robić na tym komputerze. Agent z nazwą zachowuje to ustawienie.",
          options: {
            readOnly: "Tylko czytać",
            workspaceWrite: "Zmieniać pliki w folderze",
            fullAccess: "Wszystko na tym komputerze",
          },
        },
        effort: {
          label: "Wysiłek myślenia",
          description:
            "Jak długo model myśli, zanim zacznie działać. Więcej trwa dłużej i zużywa więcej z twojej subskrypcji.",
          options: {
            low: "Niski",
            medium: "Średni",
            high: "Wysoki",
            xhigh: "Bardzo wysoki",
            max: "Maksymalny",
            ultra: "Ultra",
          },
        },
        promptFile: {
          label: "Zadanie z pliku",
          description:
            "Plik na tym komputerze z treścią zadania, na przykład długi opis.",
          invalid: "Napisz zadanie albo podaj plik, nie jedno i drugie.",
        },
        interactiveMode: {
          opened:
            "{{cli}} jest otwarty w terminalu. Jeśli wywołanie ma zadanie, wynik przyjdzie sam.",
          label: "Otwórz w terminalu",
          description:
            "Otwiera agenta w oknie terminala na tym komputerze. Tam rozmawiasz z nim bezpośrednio.",
        },
        sessionName: "Nazwa sesji",
        freshSession: "Rozpocznij nową sesję",
        taskTitle: "Tytuł zadania",
        favoriteId: {
          label: "ID ulubionego",
          description:
            "Slug zapisanego ulubionego (np. 'thea-cheap'). Nie slug skilla – do tego użyj pola skill. Ładuje skill, model i konfigurację narzędzi jednym wywołaniem. Priorytet: model > favoriteId > skill.",
          placeholder: "thea-cheap",
        },
        model: {
          auto: "Automatycznie według dostępnego limitu",
          label: "Model (tylko CLI)",
          description:
            "Bezpośrednie nadpisanie LLM. Tylko przez CLI – inne platformy używają favoriteId lub skill. Szybki: claude-haiku-4.5, gemini-2.5-flash. Zbalansowany: claude-sonnet-4.6, gpt-5. Potężny: claude-opus-4.7. Darmowy: qwen3_235b-free.",
        },
        skill: {
          label: "Umiejętność",
          description:
            "Slug umiejętności (np. 'thea', 'thea__uncensored'). Nie slug ulubionego – do tego użyj favoriteId. Definiuje personę AI i prompt systemowy. Użyj 'skill-creator' do tworzenia/edycji.",
          placeholder: "default",
        },
        prompt: {
          label: "Prompt",
          description:
            "Główna instrukcja lub pytanie do AI. Bądź konkretny - AI użyje wyników wywołań wstępnych jako kontekstu jeśli podano. Linki do potrzebnych plików wpisz w tym tekście.",
          placeholder: "Wpisz prompt...",
        },
        instructions: {
          label: "Dodatkowe instrukcje systemowe",
          description:
            "Opcjonalne dodatkowe instrukcje dołączane do promptu systemowego. Użyj do ograniczenia formatu, tonu lub długości (np. 'Bądź zwięzły. Tylko JSON.').",
          placeholder: "Bądź zwięzły. Maksymalnie jeden akapit.",
        },
        preCalls: {
          label: "Wywołania wstępne",
          description:
            "Wywołania narzędzi do wykonania przed promptem. Wyniki są wstrzykiwane jako kontekst. Użyj tool-help do odkrywania dostępnych narzędzi i ich argumentów.",
          routeId: {
            label: "ID narzędzia",
            description:
              "Alias lub pełna nazwa narzędzia do wywołania (np. 'web-search', 'agent_skills_GET'). Użyj tool-help do odkrywania.",
            placeholder: "web-search",
          },
          args: {
            label: "Argumenty",
            description:
              'Płaskie argumenty klucz-wartość - urlPathParams i pola body połączone w jeden obiekt (np. {"query": "najnowsze wiadomości", "maxResults": 5}).',
          },
        },
        availableTools: {
          label: "Może wykonywać",
          description:
            "Narzędzia dozwolone do wykonania w tym uruchomieniu. [] = tylko tekst: bez narzędzi, model tylko pisze (do szkiców). Lista = ogranicz wykonanie do tych narzędzi (oraz przypiętych). Pomiń lub null, aby użyć narzędzi skilla lub ulubionego.",
          toolId: {
            label: "ID narzędzia",
            description:
              "Alias lub pełna nazwa narzędzia (np. 'execute-tool', 'tool-help', 'web-search')",
          },
          requiresConfirmation: {
            label: "Wymaga potwierdzenia",
            description:
              "Wstrzymaj wykonanie do potwierdzenia przez użytkownika",
          },
        },
        pinnedTools: {
          label: "W kontekście (AI to widzi)",
          description:
            "Narzędzia zawsze ładowane do kontekstu modelu. Lista = załaduj dokładnie te narzędzia do kontekstu (zawsze wykonywalne). Pomiń lub null, aby użyć domyślnego zestawu skilla lub ulubionego albo podanych availableTools.",
          toolId: {
            label: "ID narzędzia",
            description: "Alias lub pełna nazwa narzędzia do kontekstu",
          },
          requiresConfirmation: {
            label: "Wymaga potwierdzenia",
            description:
              "Czy to narzędzie wymaga potwierdzenia użytkownika przed wykonaniem",
          },
        },
        maxTurns: {
          label: "Maks. tury",
          description:
            "Maksymalna liczba kroków modelu w tym uruchomieniu. Puste pole oznacza limit z ustawień czatu.",
        },
        appendThreadId: {
          label: "ID wątku (kontynuuj)",
          description:
            "UUID istniejącego wątku do kontynuacji. Nowa wiadomość jest dołączana do konwersacji. Pomiń aby rozpocząć nowy wątek.",
          placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
        },
        rootFolderId: {
          label: "Folder zapisu",
          description:
            "Gdzie zapisać wątek. Wartości: cron (W tle, domyślnie) zbiera wszystkie automatyczne uruchomienia (Dreamer, Autopilot, zaplanowane zadania). private to twój folder, shared folder zespołu, public folder publiczny, incognito niczego nie zapisuje.",
          placeholder: "cron",
          options: {
            background: "W tle",
            private: "Prywatny",
            shared: "Udostępniony",
            public: "Publiczny",
            incognito: "Incognito (bez zapisu)",
          },
        },
        subFolderId: {
          label: "ID podfolderu",
          description:
            "Opcjonalne UUID podfolderu w folderze głównym do organizacji uruchomień.",
          placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
        },
        excludeMemories: {
          label: "Wyklucz wspomnienia",
          description:
            "Pomiń ładowanie wspomnień do kontekstu. Dla publicznych botów lub izolowanych zadań. Domyślnie: false.",
        },
      },
      response: {
        text: "Tekst odpowiedzi AI (tagi think usunięte). Null jeśli model nie wygenerował wyjścia.",
        promptTokens: "Zużyte tokeny promptu (koszt wejścia)",
        memoryRun: "Przebieg pamięci",
        completionTokens: "Wygenerowane tokeny odpowiedzi (koszt wyjścia)",
        creditCost:
          "Naliczone kredyty za to uruchomienie. Null dla trybów incognito.",
        threadId:
          "UUID wątku gdzie uruchomienie zostało zapisane. Null jeśli rootFolderId to 'incognito'. Użyj do kontynuacji konwersacji przez appendThreadId.",
        lastAiMessageId:
          "UUID ostatniej wiadomości asystenta. Przydatne do rozgałęzień lub referencji.",
        threadTitle: "Automatycznie wygenerowany tytuł wątku",
        threadCreatedAt: "Znacznik czasu utworzenia wątku (ISO 8601)",
        preCallResults: {
          title: "Wyniki wywołań wstępnych",
          routeId: "Wywołane narzędzie",
          succeeded: "Czy wywołanie się powiodło",
          errorMessage: "Komunikat błędu jeśli wywołanie się nie powiodło",
        },
      },
      errors: {
        validation: {
          title: "Błąd walidacji",
          description: "Nieprawidłowe parametry",
        },
        unauthorized: {
          title: "Nieautoryzowany",
          description: "Wymagane uwierzytelnienie",
        },
        forbidden: { title: "Zabronione", description: "Odmowa dostępu" },
        notFound: {
          title: "Nie znaleziono",
          description: "Trasa nie znaleziona",
        },
        internal: {
          title: "Błąd serwera",
          description: "Wewnętrzny błąd serwera",
        },
        network: { title: "Błąd sieci", description: "Błąd sieci" },
        unknown: { title: "Nieznany błąd", description: "Nieoczekiwany błąd" },
        unsaved: { title: "Niezapisane", description: "Niezapisane zmiany" },
        conflict: { title: "Konflikt", description: "Konflikt danych" },
      },
      requireFavOrSkill:
        "Podaj co najmniej jedno z: favoriteId, skill lub model (tylko CLI). Nie można uruchomić bez rozwiązywalnego modelu i skilla.",
      skillNotFound:
        "Nie ma skilla '{{skill}}'. Możesz użyć na przykład: {{skills}}. Wszystkie pokazuje narzędzie {{skillsTool}}. Zapisany ulubiony podaj w favoriteId, nie w skill.",
      success: {
        title: "Wykonanie AI zakończone",
        description: "Zakończono pomyślnie",
      },
      backButton: {
        label: "Wstecz",
      },
    },
  },
  words: "Tylko to, co powiedziano",
  everything: "Posłuchaj wszystkiego",
  post: {
    storedAttachments: {
      label: "Zapisane pliki wideo i audio",
      description: "Linki do dużych plików już przesłanych do tego czatu.",
    },
    attachmentAudioModes: {
      label: "Co odsłuchać w każdym pliku",
      description:
        "Zachowaj kolejność załączników. Jeśli nic nie wybierzesz, odsłuchamy całość.",
    },
    title: "Czat strumieniowy AI",
    titleShort: "Chat AI",
    description:
      "Strumieniuj odpowiedzi czatu wspierane przez AI używając OpenAI GPT-4o",
    form: {
      title: "Konfiguracja czatu AI",
      description: "Skonfiguruj parametry czatu AI i wiadomości",
    },
    operation: {
      label: "Operacja",
      description: "Typ operacji wiadomości",
      options: {
        send: "Wyślij wiadomość",
        retry: "Ponów wiadomość",
        edit: "Edytuj wiadomość",
        answerAsAi: "Odpowiedz jako AI",
      },
    },
    rootFolderId: {
      label: "Folder główny",
      description: "Kontekst folderu głównego dla wiadomości",
      options: {
        private: "Prywatny",
        shared: "Udostępniony",
        public: "Publiczny",
        incognito: "Incognito (bez zapisu)",
        background: "Tło",
      },
    },
    subFolderId: {
      label: "Podfolder",
      description: "Opcjonalny podfolder w folderze głównym",
    },
    threadId: {
      label: "ID wątku",
      description: "ID wątku (null dla nowego wątku)",
    },
    userMessageId: {
      label: "ID wiadomości użytkownika",
      description: "ID wiadomości użytkownika wygenerowane przez klienta",
    },
    parentMessageId: {
      label: "ID wiadomości nadrzędnej",
      description: "ID wiadomości nadrzędnej dla rozgałęzienia/wątku",
    },
    replacesMessageIds: {
      label: "Zastąpione wiadomości",
      description:
        "Wiadomości, które nie dotarły i które zastępuje ta wiadomość. Jeśli dotrą później, zostaną bez odpowiedzi",
    },
    leafMessageId: {
      label: "ID wiadomości liścia",
      description: "ID wiadomości liścia aktywnej gałęzi",
    },
    incognitoThreadTitle: {
      label: "Tytuł wątku incognito",
      description:
        "Aktualny tytuł wątku incognito - wysyłany przez klienta, ponieważ wątki incognito nie mają wiersza na serwerze",
    },
    incognitoThreadDescription: {
      label: "Opis wątku incognito",
      description: "Aktualny opis wątku incognito",
    },
    messageHistory: {
      label: "Historia wiadomości",
      description: "Opcjonalna historia wiadomości dla trybu incognito",
      item: {
        title: "Wiadomość",
        description: "Wiadomość czatu w historii",
        role: {
          label: "Rola",
        },
        content: {
          label: "Treść",
        },
        metadata: {
          toolCall: {
            toolName: {
              label: "Nazwa narzędzia",
            },
            args: {
              label: "Argumenty narzędzia",
            },
            result: {
              label: "Wynik narzędzia",
            },
            error: {
              label: "Błąd narzędzia",
            },
            executionTime: {
              label: "Czas wykonania (ms)",
            },
            creditsUsed: {
              label: "Użyte kredyty",
            },
          },
        },
      },
    },
    content: {
      label: "Treść wiadomości",
      description: "Treść wiadomości do wysłania",
      placeholder: "Wprowadź swoją wiadomość...",
    },
    role: {
      label: "Rola",
      description: "Rola nadawcy wiadomości",
      options: {
        user: "Użytkownik",
        assistant: "Asystent",
        system: "System",
        tool: "Narzędzie",
        error: "Błąd",
      },
    },
    model: {
      label: "Model",
      description: "Model AI do użycia podczas generowania",
    },
    skill: {
      label: "Umiejętność",
      description:
        'ID lub slug umiejętności z listy umiejętności (opcjonalnie slug__variant). Pomiń albo wpisz "default", jeśli bez umiejętności. Nieznane ID przechodzą na domyślną.',
    },
    systemPrompt: {
      label: "Prompt systemowy",
      description: "Opcjonalne instrukcje systemowe",
      placeholder: "Wprowadź prompt systemowy...",
      now: "teraz",
      minutesAgo: "{{minutes}}m temu",
      hoursAgo: "{{hours}}h temu",
      daysAgo: "{{days}}d temu",
    },
    enableSearch: {
      label: "Włącz wyszukiwanie internetowe",
      description:
        "Zezwól AI na przeszukiwanie sieci w poszukiwaniu aktualnych informacji",
    },
    timezone: {
      label: "Strefa czasowa",
      description: "Strefa czasowa użytkownika dla stabilnych znaczników czasu",
    },
    imageSize: {
      label: "Rozmiar obrazu",
      description:
        "Rozmiar generowanego obrazu (np. kwadratowy, poziomy, pionowy)",
    },
    imageQuality: {
      label: "Jakość obrazu",
      description: "Ustawienie jakości generowanego obrazu (standard lub hd)",
    },
    musicDuration: {
      label: "Czas trwania muzyki",
      description: "Czas trwania generowanego klipu audio",
    },
    favoriteConfig: {
      label: "Konfiguracja ulubionego",
      description:
        "Pełna konfiguracja aktywnego ulubionego - wybór modeli, konfiguracja narzędzi, ustawienia kontekstu. null = brak aktywnego ulubionego, używane domyślne ustawienia skilla/systemu.",
    },
    resumeToken: {
      label: "Token wznowienia",
      description: "Token do wznowienia przerwanych strumieni",
    },
    voiceMode: {
      language: "Język nagrania głosowego",
      label: "Tryb głosowy",
      description: "Konfiguracja interakcji głosowej",
      enabled: {
        label: "Włącz tryb głosowy",
        description: "Włącz interakcję głosową z syntezą mowy",
      },
      voice: {
        label: "Głos",
        description: "Wybierz typ głosu dla syntezy mowy",
        male: "Głos męski",
        female: "Głos żeński",
      },
    },
    audioInput: {
      language: "Język transkrypcji",
      title: "Wejście audio",
      description: "Prześlij plik audio dla trybu głos-do-głosu",
      file: {
        label: "Plik audio",
        description: "Plik audio do transkrypcji i przetwarzania",
      },
    },
    attachments: {
      label: "Załączniki",
      description: "Pliki załączone do wiadomości (obrazy, dokumenty, itp.)",
    },
    executionContext: {
      label: "Kontekst wykonania",
      description:
        "Sposób wykonania strumienia: lokalnie, zdalny przekaźnik lub inference-provider. Normalne żądania czatu używają lokalnie (domyślnie).",
    },
    enabledToolIds: {
      label: "ID włączonych narzędzi",
      description: "Lista ID narzędzi AI do włączenia dla tej konwersacji",
    },
    toolConfirmation: {
      label: "Potwierdzenie narzędzia",
      description: "Odpowiedź potwierdzająca narzędzie od użytkownika",
      success: "Potwierdzenie narzędzia zostało pomyślnie przetworzone",
      messageId: {
        label: "ID wiadomości",
        description: "ID wiadomości zawierającej wywołanie narzędzia",
      },
      confirmed: {
        label: "Potwierdzone",
        description: "Czy użytkownik potwierdził wykonanie narzędzia",
      },
      updatedArgs: {
        label: "Zaktualizowane argumenty",
        description:
          "Opcjonalne zaktualizowane argumenty dla wywołania narzędzia",
      },
      errors: {
        messageNotFound: "Wiadomość narzędzia nie została znaleziona",
        toolCallMissing: "Brak metadanych ToolCall",
        toolNotFound: "Narzędzie nie znalezione",
      },
    },
    response: {
      title: "Odpowiedź strumieniowa",
      description: "Odpowiedź strumieniowa wygenerowana przez AI",
      success: "Strumień zakończony pomyślnie",
      messageId: "ID wiadomości",
      threadId: "ID wątku",
      totalTokens: "Łączna liczba użytych tokenów",
      finishReason: "Powód zakończenia",
      lastAiMessageContent: "Treść ostatniej wiadomości AI",
      lastGeneratedMediaUrl: "URL wygenerowanych mediów",
      totalCreditsDeducted: "Potrącone kredyty",
    },
    errors: {
      unauthorized: {
        title: "Nieautoryzowany",
        description: "Wymagana autoryzacja do strumieniowania AI",
      },
      validation: {
        title: "Błąd walidacji",
        description: "Podano nieprawidłowe parametry żądania",
      },
      server: {
        title: "Błąd serwera",
        description: "Wystąpił wewnętrzny błąd serwera",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieznany błąd",
      },
      network: {
        title: "Błąd sieci",
        description: "Wystąpił błąd sieci podczas strumieniowania",
      },
      connectionGone: {
        title: "Brak połączenia",
        description:
          "Twoja wiadomość nie dotarła: połączenie z serwerem zostało zerwane. Sprawdź internet i wyślij ją jeszcze raz.",
      },
      serviceUnavailable: {
        title: "Zdalna instancja niedostępna",
        description:
          "Połączona instancja, od której zależy ten wątek, była nieosiągalna",
      },
      forbidden: {
        title: "Zabronione",
        description: "Dostęp do strumieniowania AI jest zabroniony",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Nie znaleziono punktu końcowego strumieniowania AI",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description:
          "Istnieją niezapisane zmiany, które należy najpierw zapisać",
      },
      conflict: {
        title: "Konflikt",
        description: "Wystąpił konflikt danych podczas strumieniowania",
      },
    },
    success: {
      title: "Sukces",
      description: "Strumień AI wygenerowany pomyślnie",
    },
  },
  enums: {
    role: {
      user: "Użytkownik",
      assistant: "Asystent",
      system: "System",
    },
  },
  streamingErrors: {
    aiStream: {
      error: {
        apiKey: {
          missing: "Brak klucza API OpenAI",
          invalid: "Klucz API OpenAI jest nieprawidłowy",
        },
        configuration: "Błąd konfiguracji strumieniowania AI",
        processing: "Błąd przetwarzania strumienia AI",
      },
    },
  },
  route: {
    debug: {
      userObject: "AI Stream Route: Obiekt użytkownika",
      extracted: "AI Stream Route: Wyodrębnione wartości",
    },
    errors: {
      invalidJson: "Nieprawidłowy JSON w treści żądania",
      invalidRequestData: "Nieprawidłowe dane żądania ({{issue}})",
      nativeAgentLocalOnly:
        "{{model}} działa tylko na tym komputerze, w zwykłym czacie. Nie zadziała w trybie incognito ani przez połączenie zdalne.",
      noNativeQuota:
        "Żaden z zainstalowanych agentów nie ma potwierdzonego zapasu w limicie subskrypcji. Odśwież dane o zużyciu lub wybierz model.",
      nativeAgentQuotaExhausted:
        "Limit subskrypcji dla {{model}} wyczerpał się do {{resetsAt}}. Wybierz inny model albo poczekaj na odnowienie.",
      modelAdminOnly:
        "{{model}} nie jest dostępny na Twoim koncie. Wybierz inny model.",
      unknownLinkedModel:
        "Wybierz inny model, aby kontynuować, ponieważ nie rozpoznajemy nazwy „{{model}}”.",
      modelUnavailableHere:
        "{{model}} jest teraz niedostępny. Wybierz inny model i pisz dalej.",
      threadPostForbidden:
        "Nie masz uprawnień do pisania w tym czacie. Zacznij nowy czat, żeby kontynuować.",
      fileTypeNotAllowed: "Niedozwolony typ pliku: {{fileType}}",
      storedAttachmentUnavailable:
        "Załączony plik nie jest już dostępny. Dołącz go ponownie i wyślij.",
      uncensoredApiKeyMissing:
        "Klucz API Uncensored.ai nie został skonfigurowany",
      openrouterApiKeyMissing: "Klucz API OpenRouter nie został skonfigurowany",
      fileNotSaved:
        "Nie udało się zapisać pliku, więc nic nie zostało wysłane. Twój tekst nadal jest w polu wiadomości.",
      messageNotSaved:
        "Nie udało się zapisać wiadomości, więc nic nie zostało wysłane. Twój tekst nadal jest w polu wiadomości. Spróbuj ponownie.",
      streamCreationFailed:
        "Nie udało się połączyć z usługą AI. Spróbuj ponownie.",
      unknownError: "Wystąpił błąd",
      creditValidationFailed: "Nie udało się zweryfikować salda kredytów",
      authenticationRequired:
        "Zaloguj się, aby korzystać z trwałych folderów. Użyj trybu incognito dla anonimowych czatów.",
      noIdentifier: "Nie podano identyfikatora użytkownika lub leada",
      insufficientCredits:
        "Za mało kredytów: to żądanie kosztuje {{cost}}, masz {{balance}}. Doładuj albo wybierz tańszy model.",
      noResponseBody: "Nie otrzymano treści odpowiedzi ze strumienia",
    },
  },
  debugView: {
    systemPromptTitle: "Systemowy monit",
    copied: "Skopiowano!",
  },
  errorTypes: {
    streamError: "Błąd strumienia",
  },
  errorThread: {
    title: "Błąd",
  },
  error: {
    title: "Błąd strumienia",
  },
  errors: {
    toolExecutionError:
      "Narzędzie nie zostało poprawnie wykonane. Spróbuj ponownie.",
    toolExecutionErrorDetail: "Błąd narzędzia: {{error}}",
    toolExecutionFailed:
      "Wykonanie narzędzia nie powiodło się. Spróbuj ponownie.",
    toolDisabledByUser:
      "To narzędzie zostało wyłączone przez użytkownika. Nie próbuj go ponownie wywoływać.",
    userDeclinedTool: "Wykonanie narzędzia zostało anulowane.",
    userRefusedTool:
      "Odrzucono. Nic nie zostało wykonane ani zmienione. Nie próbować ponownie bez wyraźnej prośby.",
    pendingToolCall:
      "Narzędzie jest nadal uruchomione w tle. Poczekaj na jego zakończenie przed kontynuowaniem.",
    streamError: "Odpowiedź AI nie mogła zostać ukończona. Spróbuj ponownie.",
    streamProcessingError:
      "Nie udało się przetworzyć odpowiedzi AI. Spróbuj ponownie.",
    timeout: "AI przestała odpowiadać. Spróbuj ponownie.",
    providerFirstTokenTimeout:
      "{{model}} odpowiada teraz zbyt wolno. Spróbuj ponownie albo wybierz inny model.",
    providerStallTimeout:
      "{{model}} przestał odpowiadać. Spróbuj ponownie albo wybierz inny model.",
    providerStallTimeoutPartial:
      "{{model}} zatrzymał się w połowie odpowiedzi. Częściowa odpowiedź jest zapisana: kontynuuj ją, spróbuj ponownie albo wybierz inny model.",
    antigravityToolPermissionDenied:
      "Antigravity przerwało zadanie, bo narzędzie nie otrzymało uprawnień.",
    noResponse: "AI nie wygenerowało odpowiedzi. Spróbuj ponownie.",
    creditBudgetReached:
      "Kredyty się skończyły. Odpowiedź urwała się tam, gdzie zabrakło salda. Doładuj konto, żeby kontynuować.",
    emptyAnswer:
      "Model zakończył bez odpowiedzi. Płacisz tylko koszt dostawcy, bez opłaty platformy. Spróbuj ponownie albo wybierz inny model.",
    contentFiltered:
      "Ta odpowiedź została zablokowana przez filtr treści dostawcy. Spróbuj innego modelu.",
    contentFilteredByHost:
      "{{host}} obsługuje {{model}} i odrzucił tę prośbę według własnych zasad dotyczących treści. My niczego nie filtrujemy. Te modele działają u innych dostawców i ją przyjmą: {{models}}.",
    contentFilteredByHostRetry:
      "{{host}} obsługuje {{model}} i odrzucił tę prośbę według własnych zasad dotyczących treści. My niczego nie filtrujemy. Spróbuj ponownie, sformułuj prośbę inaczej albo wybierz inny model.",
    contextTooLong:
      "Za długie dla okna kontekstu tego modelu. Skróć wiadomość, zacznij nowy czat albo wybierz model z większym oknem kontekstu.",
    providerRequestTextFirewall: "Zapora dostawcy zablokowała treść żądania.",
    providerRequestTooLarge:
      "Żądanie jest za duże dla tego dostawcy. Skróć rozmowę, usuń duże załączniki lub zmień model.",
    providerInvalidImage:
      "Ten model nie mógł odczytać obrazu w rozmowie. Prześlij go ponownie w formacie JPEG lub PNG albo rozpocznij nowy czat.",
    imageTooLarge:
      "Ten obraz jest za duży dla tego modelu. Zmniejsz go i wyślij ponownie.",
    tooManyImages:
      "W tym czacie jest więcej obrazów, niż model przyjmuje w jednym zapytaniu. Kliknij „Kontynuuj”: najnowsze obrazy dostanie bez zmian, starsze jako opisy tekstowe.",
    malformedToolCall:
      "Model wysłał uszkodzone wywołanie narzędzia, więc nie zostało wykonane. Kliknij „Kontynuuj”, a spróbuje ponownie.",
    providerDurationLimit:
      "Dostawca przerywa każde zapytanie po określonym czasie i ta odpowiedź dobiła do limitu. Napisany dotąd tekst został zapisany. Kliknij „Kontynuuj”, żeby ją dokończyć, albo poproś o krótszą odpowiedź.",
    providerBusy:
      "Ten model jest teraz przeciążony. Spróbuj ponownie za kilka sekund albo wybierz inny model.",
    modelRetired:
      "Model {{model}} został wycofany. Wybierz inny model, aby kontynuować rozmowę.",
    modelUnavailable:
      "Wybrany model AI jest obecnie niedostępny. Spróbuj innego modelu.",
    providerBillingUncertain:
      "Dostawca przerwał odpowiedź bez potwierdzenia kosztu zapytania. Sprawdź zużycie przed ponowną próbą.",
    providerCreditsUnavailable:
      "Dostawca tego modelu wykorzystał wszystkie kredyty API. Wybierz inny model, aby kontynuować.",
    providerAccountHeld:
      "{{model}} jest teraz niedostępny. Wybierz inny model albo spróbuj później. Nie pobraliśmy za to kredytów.",
    providerModelFamilyPaused:
      "Nasz dostawca wstrzymał modele {{family}} do {{until}}. Wybierz inny model, żeby kontynuować. Nie pobraliśmy za to kredytów.",
    providerModelDown:
      "Według naszego dostawcy {{model}} chwilowo nie działa. Może wrócić po {{until}}. Wybierz inny model, żeby kontynuować. Nie pobraliśmy za to kredytów.",
    rateLimitExceeded: "Zbyt wiele żądań. Poczekaj chwilę i spróbuj ponownie.",
    insufficientCredits:
      "Niewystarczająca liczba kredytów do wykonania tego żądania.",
    balanceStoppedBeforeAnswer:
      "Kredyty skończyły się przed odpowiedzią. Potrzeba {{cost}} kredytów, a masz {{balance}}. Doładuj konto albo wybierz tańszy model i wyślij jeszcze raz.",
    balanceAnsweredEarly:
      "Twoje saldo prawie się wyczerpało, więc AI przestała uruchamiać narzędzia i odpowiedziała na podstawie tego, co już znalazła. Doładuj konto, a potem napisz „Kontynuuj”, żeby poszła dalej od tego miejsca.",
    connectionFailed:
      "Nie udało się połączyć z usługą AI. Sprawdź połączenie i spróbuj ponownie.",
    upstreamConnectionClosed:
      "Dostawca AI przerwał w połowie odpowiedzi: zerwał połączenie albo się zrestartował. To, co dotarło, zostaje powyżej. Ponów, aby wysłać prośbę jeszcze raz, albo wybierz inny model.",
    outputLimitBeforeAnswer:
      "Model osiągnął limit generowania, zanim napisał odpowiedź. Nie pobieramy opłaty platformowej za użycie modelu. Skróć wiadomość lub wybierz inny model.",
    outputLimitBeforeAnswerBilled:
      "Model wyczerpał limit odpowiedzi, zanim zdążył ją napisać. Za tę próbę zostały pobrane kredyty. Skróć polecenie albo wybierz inny model.",
    emptyAnswerBilled:
      "Model zatrzymał się przed udzieleniem odpowiedzi. Naliczono opłatę za ukończone kroki. Spróbuj ponownie albo wybierz inny model.",
    emptyAnswerFree:
      "Model zakończył bez odpowiedzi. Nic nie zapłaciłeś. Spróbuj ponownie albo wybierz inny model.",
    outputLimitBeforeAnswerFree:
      "Model osiągnął limit generowania, zanim napisał odpowiedź. Nic nie zapłaciłeś. Skróć wiadomość lub wybierz inny model.",
    reasoningBudgetExhausted:
      "Model zużył cały limit odpowiedzi na myślenie i nie zdążył nic napisać. Spróbuj jeszcze raz, poproś o krótszą odpowiedź albo wybierz model z większym limitem.",
    invalidRequest:
      "Nieprawidłowe żądanie. Sprawdź swoje dane i spróbuj ponownie.",
    compactingStreamError:
      "Osiągnięto limit kontekstu - rozmowa jest zbyt długa do automatycznej kompresji. Spróbuj rozgałęzić się od wcześniejszej wiadomości, wybrać model z większym oknem kontekstowym lub dostosować okno kontekstowe w ustawieniach ulubionych.",
    compactingStreamErrorExpensive:
      "Osiągnięto limit kontekstu ({{tokens}} tokenów). Rozszerzenie okna kontekstowego jest możliwe, ale może być kosztowne. Najpierw spróbuj rozgałęzić się od wcześniejszej wiadomości lub zmienić model.",
    compactingException:
      "Nie udało się skompresować historii rozmowy. Spróbuj rozgałęzić się od wcześniejszego punktu w rozmowie lub przełącz na inny model.",
    compactingRebuildFailed:
      "Nie udało się odbudować rozmowy po kompresji. Spróbuj rozgałęzić się od wcześniejszej wiadomości.",
    unexpectedError:
      "Wystąpił nieoczekiwany błąd: {{error}}. Spróbuj ponownie.",
  },
  info: {
    turnEndedAfterTools:
      "Model zakończył tę turę po użyciu narzędzi. Wybierz „Kontynuuj”, aby rozpocząć nową turę z zapisanymi wynikami.",
    streamInterrupted:
      "Generowanie zostało zatrzymane. Częściowa odpowiedź została zapisana.",
    billingFailed:
      "Zatrzymano: nie udało się pobrać kredytów za tę odpowiedź. Nic nie przepadło - wyślij wiadomość ponownie za chwilę.",
    budgetExceeded:
      "Zatrzymano: to zadanie w tle osiągnęło limit kredytów. Podnieś limit w Limitach budżetu zadań, aby mogło działać dalej.",
    taskWatchdog:
      "Zatrzymano: strażnik zadań zakończył to uruchomienie, bo przekroczyło limit czasu, tur lub wywołań narzędzi.",
    turnOutputLimit:
      "Odpowiedź osiągnęła limit długości. Wybierz „Kontynuuj”, aby dokończyć ją od miejsca przerwania.",
    turnStepLimit:
      "AI zrobiła przerwę po {{steps}} krokach. Wpisz „Kontynuuj”, by wrócić do tego miejsca.",
    raiseTurnStepLimit: "Zwiększ limit kroków w ustawieniach czatu",
    turnCreditLimit:
      "AI zrobiła przerwę: ta odpowiedź zużyła {{used}} kredytów (limit: {{limit}}). Wpisz „Kontynuuj”, by wrócić do tego miejsca.",
    raiseTurnCreditLimit: "Zmień limit kredytów w ustawieniach czatu",
    truncatedToolCall:
      "AI zrobiła przerwę: wywołanie „{{tool}}” dwa razy z rzędu urwało się na limicie odpowiedzi modelu, więc nic nie zapisano. Wpisz „Kontynuuj”, a napisze to w mniejszych częściach.",
    unavailableNextStep:
      "AI zatrzymała się przed kolejnym krokiem: sprawdzenie kredytów nie zostało dokończone. Nic nie zginęło. Napisz „kontynuuj”, a wróci do miejsca, w którym przerwała.",
  },
  modelRetiredNotice:
    "Model {{model}} został wycofany. Zastąpił go {{successor}}. Historia rozmowy pozostaje dostępna.",
  headless: {
    errors: {
      providerReason: "{{message}}: {{reason}}",
      unknownModel:
        "Ta instalacja nie ma modelu o nazwie {{model}}. Dostępne w twoich subskrypcjach: {{models}}.",
      missingModelOrSkill:
        "Wymagany model, charakter lub provider - podaj bezpośrednio lub podaj favoriteId z rozwiązywalnym wyborem modelu",
      favoriteNotFound:
        "Ulubiony jest niedostępny. Użyj ulubionego z tego konta lub usuń favoriteId i podaj umiejętność albo model.",
      ambiguousModel:
        "Podaj ALBO jawny model, ALBO ulubiony/charakter - nie oba naraz",
    },
  },
  providers: {
    uncensoredHandler: {
      errors: {
        apiError: "Błąd API Uncensored.ai ({{status}}): {{errorText}}",
      },
    },
  },
  onboarding: {
    signin: {
      title: "Zachowaj swoją konfigurację",
      subtitle: "Zaloguj się raz. Wszystko, co tu zbudujesz, zostaje z Tobą.",
      benefits: {
        sync: {
          title: "Synchronizacja na wszystkich urządzeniach",
          body: "Twój towarzysz, specjaliści i rozmowy na każdym urządzeniu.",
        },
        keep: {
          title: "Nic nie przepada",
          body: "W trybie gościa wszystko zostaje tylko w tej przeglądarce. Po zalogowaniu zostaje z Tobą.",
        },
        private: {
          title: "Prywatność od początku",
          body: "Ty decydujesz o swoich danych i poziomie filtrowania. Zawsze.",
        },
      },
      cta: "Zaloguj się lub załóż konto",
      continueAsGuest: "Kontynuuj jako gość",
      note: "Możesz zalogować się później z menu w dowolnej chwili.",
    },
    setup: {
      title: "Skonfiguruj swoje AI",
      subtitle:
        "Wybierz, z kim rozmawiasz. Specjaliści, jeśli chcesz. Wszystko zmienisz później.",
      arrivalTitle: "Zacznij z: {{skill}}",
      arrivalSubtitle:
        "{{skill}} prowadzi ten czat. Twój towarzysz zajmie się resztą.",
      arrivalLabel: "Twój skill",
      arrivalBadge: "Dodany",
      companionLabel: "Twój towarzysz",
      specialistsLabel: "Dodaj specjalistów",
      optional: "opcjonalnie",
      start: "Zacznij rozmowę",
      saving: "Konfiguruję...",
      failed:
        "Nie udało się zapisać ustawień. Sprawdź połączenie i spróbuj ponownie.",
      retry: "Spróbuj ponownie",
      noProviderAvailable:
        "Brak skonfigurowanego dostawcy AI. Dodaj OPENROUTER_API_KEY lub włącz Claude Code (CLAUDE_CODE_ENABLED=true), aby kontynuować.",
    },
    usecases: {
      coding: "Kodowanie i technika",
      research: "Badania i analiza",
      writing: "Pisanie i redakcja",
      business: "Biznes i strategia",
      creative: "Kreatywność i historie",
      learning: "Nauka",
      health: "Zdrowie i kariera",
      controversial: "Wolne myślenie",
      roleplay: "Roleplay i postacie",
    },
  },
  mediaCompatibility: {
    attachmentBridge:
      "{{model}} może skorzystać z opisu załączników. Zmień model, jeśli ma dostać oryginalne pliki.",
    attachmentUnsupported: "{{model}} nie otworzy tych załączników.",
    imageTool:
      "{{model}} może tworzyć obrazy za pomocą generatora. Możesz też przełączyć się na model graficzny.",
    imageUnsupported:
      "{{model}} nie może tutaj tworzyć obrazów. Przełącz się na model graficzny.",
    switchModel: "Przełącz na {{model}}",
    openImageGenerator: "Otwórz generator obrazów",
    providerMediaUnsupported:
      "Dostawca nie mógł przekazać załączników do tego modelu. Zmień model i spróbuj ponownie.",
  },
  input: {
    placeholder: "Wyślij wiadomość...",
    imagePlaceholder: "Opisz obraz do wygenerowania...",
    audioPlaceholder: "Opisz dźwięk lub muzykę do wygenerowania...",
    noPermission: "Nie masz uprawnień do publikowania tutaj",
    signInToPost: {
      title: "Darmowe konto, żeby pisać",
      description:
        "Publiczne wątki czyta każdy. Żeby założyć własny albo odpowiedzieć, wystarczy darmowe konto. Potem wracasz prosto tutaj.",
    },
    noCredits: {
      title: "Skończyły się kredyty",
      addCredits: "Doładuj kredyty",
      description: "Saldo jest puste. Doładuj i rozmawiaj dalej.",
    },
    creditsLoadFailed: {
      title: "Nie udało się wczytać salda.",
      retry: "Ponów",
    },
    insufficientCredits: {
      title: "Za mało kredytów (potrzeba {{cost}}, masz {{balance}})",
      description: "Doładuj kredyty albo wybierz tańszy model.",
    },
    noModel: {
      title: "Nie wybrano modelu",
      description: "Wybierz model w polu wiadomości i spróbuj jeszcze raz.",
    },
    keyboardShortcuts: {
      enter: "Enter",
      toSend: "aby wysłać",
      shiftEnter: "Shift+Enter",
      forNewLine: "dla nowej linii",
      ctrlV: "Ctrl+V",
      orPasteFiles: "lub wklej pliki",
    },
    speechInput: {
      transcribing: "Transkrybuję...",
    },
    stopTask: "Zatrzymaj {{name}}",
    attachments: {
      uploadFile: "Załącz pliki",
      attachedFiles: "Załączone pliki",
      addMore: "Dodaj więcej",
      removeFile: "Usuń {{name}}",
      unreadable:
        "Przeglądarka nie mogła odczytać załącznika. Usuń go i wybierz plik ponownie.",
      unreadableAtPick:
        "Przeglądarka nie mogła otworzyć pliku. Wybierz go jeszcze raz albo otwórz tę stronę w swojej zwykłej przeglądarce.",
    },
  },
  outOfCredits: {
    dismiss: "Zamknij",
    dailyLimit: {
      title: "Dzisiejszy darmowy limit wykorzystany",
      requestTitle: "Na tę wiadomość nie wystarczy darmowy limit",
      whyRequest:
        "Na tę wiadomość potrzeba około {{required}} kredytów. Teraz możesz wykorzystać jeszcze {{remaining}} darmowych kredytów.",
      whyCaller: "Darmowe kredyty mają dzienny limit na urządzenie i sieć.",
      whyPool:
        "Wszyscy odwiedzający dzielą jeden dzienny limit darmowych kredytów, a dzisiejszy już się skończył.",
      whyHighDemand:
        "Godzina szczytu: darmowe korzystanie jest teraz ograniczone do {{limit}} kredytów dziennie. Limit resetuje się o 00:00 UTC.",
      whyHighDemandRequest:
        "Godzina szczytu: darmowe korzystanie jest teraz ograniczone do {{limit}} kredytów dziennie (reset o 00:00 UTC). Ta wiadomość wymaga około {{required}} kredytów, a na dziś zostało Ci jeszcze {{remaining}}.",
      raiseGuest:
        "Z darmowym kontem Twój dzienny limit rośnie do {{next}} kredytów.",
      raiseAccount:
        "Zapisz się do newslettera, a Twój dzienny limit wzrośnie do {{next}} kredytów.",
      poolExhaustedTitle: "Dzisiejsza darmowa pula się skończyła",
      whyPoolExhausted:
        "Z powodu dużego ruchu dzisiejsza darmowa pula całej platformy się skończyła. To nie dotyczy Twojego salda. Reset nastąpi o 00:00 UTC. Płatne plany działają bez zmian.",
      kept: "Twoje darmowe kredyty ({{balance}}) zostają na koncie i znów działają od {{time}} ({{relative}}).",
      keptNoBalance:
        "Twoje darmowe kredyty zostają na koncie i znów działają od {{time}} ({{relative}}).",
      lighterFits: "Dzisiejszy limit wystarczy jeszcze na {{model}}.",
      pickLighter: "Wybierz lżejszy model",
      guestPlan:
        "Nie chcesz czekać? Plan wymaga darmowego konta. Płatne kredyty działają od razu.",
    },
    slotFull: {
      title: "Darmowe kredyty wracają o {{time}}",
      description:
        "Darmowe kredyty na tę godzinę skończyły się dla wszystkich. To nie Twoje saldo: kolejna godzina startuje {{relative}}.",
      kept: "Twoje darmowe kredyty ({{balance}}) zostają na koncie.",
      backTitle: "Darmowe kredyty wróciły",
      backDescription:
        "Nowa godzina właśnie ruszyła. Wyślij wiadomość jeszcze raz.",
      pacedDescription:
        "Darmowe kredyty trafiają do puli etapami przez całą godzinę i obecny etap już się skończył. To nie Twoje saldo: kolejny ruszy {{relative}}.",
      pacedBackDescription:
        "Kolejny etap właśnie ruszył. Wyślij wiadomość jeszcze raz.",
      notify: "Daj mi znać mailem",
      notifyBooked: "Gotowe. Napiszemy do Ciebie o {{time}}.",
      planLine:
        "Nie chcesz czekać? Płatne kredyty nie czekają na darmowe limity.",
    },
    inFlight: {
      title: "Odpowiedź wciąż się generuje",
      description:
        "Twoje darmowe kredyty ją pokrywają. Poczekaj, aż skończy, i wyślij ponownie.",
    },
    guest: {
      title: "Darmowe kredyty się skończyły",
      description:
        "Darmowe konto: {{signedIn}} kredytów co miesiąc, {{max}} z newsletterem. Wrócisz prosto do tego czatu.",
      privacy:
        "E-mail tylko do logowania. Bez telefonu, bez karty, bez zewnętrznych trackerów.",
      signUp: "Załóż darmowe konto",
      haveAccount: "Masz już konto?",
      logIn: "Zaloguj się",
    },
    member: {
      title: "Skończyły Ci się kredyty",
      shortTitle: "Za mało kredytów na tę wiadomość",
      shortDescription:
        "Masz {{balance}} kredytów. Długi czat kosztuje więcej za wiadomość: zacznij nowy czat albo wybierz tańszy model. Albo doładuj:",
      description:
        "Darmowe kredyty odnowią się {{date}}. Albo wybierz plan i pisz dalej już teraz:",
      subscriberDescription:
        "Kredyty z planu odnowią się {{date}}. Potrzebujesz więcej wcześniej? Doładuj albo weź większy plan:",
      orTopUp: "Albo nie czekaj:",
      newsletter: {
        title: "+{{bonus}} darmowych kredytów co miesiąc",
        consent:
          "Newsletter na {{email}}: nowości i nowe modele, wypiszesz się w każdej chwili. Najpierw wyślemy link potwierdzający.",
        claim: "Zapisz się: +{{bonus}}/mies.",
        claiming: "Wysyłanie...",
        pending:
          "Sprawdź {{email}} i kliknij link potwierdzający, żeby odblokować +{{bonus}} kredytów/mies.",
      },
    },
  },
  imageGen: {
    sizeSquare: "Kwadrat (1024×1024)",
    sizeLandscape: "Poziomy (1792×1024)",
    sizePortrait: "Pionowy (1024×1792)",
    qualityStandard: "Standard",
    qualityHD: "HD",
  },
  audioGen: {
    durationShort: "Krótki (~8s)",
    durationMedium: "Średni (~15s)",
    durationLong: "Długi (~30s)",
  },
  voiceMode: {
    unconfiguredTitle: "Głos niekonfigurowany",
    unconfiguredDescription:
      "Zamiana tekstu na mowę nie jest dostępna dla tej umiejętności.",
    callMode: "Tryb rozmowy",
    callModeDescription: "AI odpowie głosem",
    tapToRecord: "Dotknij, aby nagrać",
    tapToPlay: "Dotknij, aby odtworzyć odpowiedź",
    recording: {
      paused: "Wstrzymano",
      resume: "Wznów",
      pause: "Pauza",
    },
    callOverlay: {
      listening: "Słucham...",
    },
    actions: {
      cancel: "Anuluj",
      toInput: "Do wpisywania",
      sendVoice: "Wyślij głos",
      retry: "Spróbuj ponownie",
      download: "Pobierz audio",
      downloadHint: "Pobierz plik i dołącz go do następnej wiadomości.",
    },
  },
  actions: {
    cancellingGeneration: "Anulowanie...",
    stopGeneration: "Stop",
    sendMessage: "Wyślij",
    openThread: "Otwórz wątek",
  },
  toolsButton: {
    title: "Narzędzia AI",
    tools: "Narzędzia",
  },
  config: {
    folders: {
      private: "Prywatny",
      shared: "Udostępniony",
      public: "Publiczny",
      background: "Tło",
      incognito: "Incognito",
      remote: "Zdalny",
    },
  },
  models: { names: modelTranslations.names },
};
