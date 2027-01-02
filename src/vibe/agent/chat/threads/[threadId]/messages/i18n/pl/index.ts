import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  messageRestore: {
    title: "Przywróć publiczną wiadomość",
    description:
      "Przywróć usuniętą wiadomość użytkownika na podstawie zweryfikowanych danych i ponownie powiąż ją z odpowiedzią.",
    authorId: "Pierwotny identyfikator autora",
    authorName: "Pierwotna publiczna nazwa autora",
    createdAt: "Pierwotna data i godzina (ISO 8601)",
    parentId:
      "Identyfikator pierwotnej wiadomości nadrzędnej (puste dla wiadomości początkowej)",
    childId: "Odpowiedź do ponownego powiązania",
    attachmentId: "Identyfikator zapisanego obrazu (opcjonalnie)",
    auditReference: "Numer sprawy do audytu",
    conflict:
      "Wątek, odpowiedź lub zapisany obraz nie odpowiada danym przywracania.",
    failed: "Nie udało się przywrócić wiadomości.",
    success: "Przywrócono wiadomość",
  },
  attachmentModeration: {
    messageId: "Identyfikator wiadomości",
    removeImage: "Usuń obraz",
    imageRemoved: "Obraz usunięty przez moderatorów",
    attachmentRemoved: "Załącznik usunięty przez moderatorów",
    illegal: "Nielegalne treści",
    sexualMinors: "Treści seksualne z udziałem małoletnich",
    copyright: "Prawa autorskie",
    privacy: "Prywatność",
    other: "Inny powód",
    title: "Usuń załączniki",
    description:
      "Trwale usuwa pliki z publicznej wiadomości. Wiadomość i wątek pozostają dostępne.",
    attachment: "Załącznik",
    all: "Wszystkie załączniki",
    reason: "Powód",
    note: "Notatka (opcjonalna, widoczna w danych wiadomości)",
    submit: "Usuń",
    submitting: "Usuwanie…",
    success: "Załączniki usunięte",
    successDescription: "Wybrane załączniki zostały usunięte.",
    notFound: "Nie znaleziono wiadomości lub załącznika.",
    forbidden: "Nie masz uprawnień do moderowania tej wiadomości.",
    failed: "Nie udało się usunąć załączników.",
    canModerate: "Moderowanie wiadomości publicznych",
  },
  category: "Chat",
  config: {
    folders: {
      private: "Prywatne czaty",
      shared: "Udostępnione czaty",
      public: "Publiczne czaty",
      incognito: "Czaty incognito",
      background: "Wątki w tle",
      remote: "Czaty zdalne",
    },
  },
  tags: {
    messages: "Wiadomości",
  },
  generationProgress: {
    thinking: "Trwa analiza…",
    waitsForChoice: "Wstrzymano. Czeka na Twój wybór poniżej.",
    notArrived:
      "Twoja wiadomość jeszcze nie dotarła. Połączenie nie odpowiada, próbujemy dalej.",
    receiving: "Odpowiedź napływa…",
    spentSoFar: "Dotychczas zużyto: {{cost}} kredytów",
  },
  loadingOlderMessages: "Ładowanie starszych wiadomości...",
  loadingNewerMessages: "Ładowanie nowszych wiadomości...",
  scrollUpForOlderMessages: "Przewiń w górę po starsze wiadomości",
  showOlderMessages: "Pokaż starsze wiadomości",
  showNewerMessages: "Pokaż nowsze wiadomości",
  transcribing: "Transkrypcja audio...",
  uploadingAttachments: "Przesyłanie plików...",
  attachmentNotStored:
    "Nie jest już zapisany na tym urządzeniu (pamięć przeglądarki jest pełna)",
  gapFill: {
    transcribingAudio: "Transkrypcja audio…",
    analyzingImage: "Analizowanie obrazu…",
    describingVideo: "Opisywanie wideo…",
    processingMedia: "Przetwarzanie mediów…",
    variantUsing: "przez {{model}}",
    variantCost: "{{cost}} kredytów",
    transcription: "Transkrypcja",
    imageDescription: "Opis obrazu",
    videoDescription: "Opis wideo",
    showTranscription: "Pokaż transkrypcję",
    hideTranscription: "Ukryj transkrypcję",
    showImageDescription: "Pokaż opis obrazu",
    hideImageDescription: "Ukryj opis obrazu",
    showVideoDescription: "Pokaż opis wideo",
    hideVideoDescription: "Ukryj opis wideo",
  },
  errorCode: "Kod błędu",
  errorActions: {
    busyAfterOutput:
      "Model został przeciążony w trakcie odpowiedzi. Dotychczasowy postęp został zapisany. Wybierz Kontynuuj, aby wznowić odpowiedź.",
    retry: "Ponów",
    tryAnotherModel: "Wybierz inny model",
    continue: "Kontynuuj",
    /** Sent as the user message when Continue is pressed */
    continuePrompt: "Kontynuuj",
    /** Sent instead when the turn ended right after tools: no replay */
    continueAfterToolsPrompt:
      "Ostatnią turę zakończyłeś zaraz po uruchomieniu narzędzi. Ich wyniki są zapisane wyżej. Nie uruchamiaj ich ponownie. Odpowiedz na podstawie tych wyników, a potem przejdź do następnego kroku.",
  },
  answerNotStarted: {
    label: "Odpowiedź nie ruszyła",
    hint: "Twoja wiadomość jest zapisana. Ponów, żeby uruchomić odpowiedź.",
  },
  streamInterrupted: {
    label: "Generowanie zatrzymane",
    hint: "Częściowa odpowiedź zapisana. Wyślij nową wiadomość, aby kontynuować.",
  },
  contentFiltered: {
    label: "Filtr treści dostawcy",
  },
  errorFeedback: {
    autoReported: "Błąd zgłoszony automatycznie",
    helpFix: "Pomóż nam to naprawić",
    autoContext: "[Automatycznie wygenerowany raport błędu]",
    errorLabel: "Błąd",
    causeLabel: "Przyczyna",
    userContextLabel: "Dodaj więcej kontekstu (opcjonalnie)",
    separator: "·",
  },
  compacting: {
    title: "Historia skompresowana",
    loading: "Kompresowanie historii...",
    summarizing: "Podsumowywanie rozmowy...",
  },
  get: {
    title: "List Thread Messages",
    titleShort: "Wiadomości",
    description:
      "Czyta stronę wiadomości z czatu, od najnowszych. content to treść odpowiedzi, reasoning to rozumowanie modelu przed nią.",
    pagination: {
      before: "Przed wiadomością o tym ID",
      after: "Po wiadomości o tym ID",
      limit: "Wiadomości na stronę",
    },
    container: {
      title: "Messages",
      description: "Thread message list",
    },
    threadId: {
      label: "Thread ID",
      description: "ID of the thread to retrieve messages from",
    },
    rootFolderId: {
      label: "Folder główny",
      description:
        "Folder główny wątku. Czaty incognito nigdy nie trafiają na serwer, więc ich wiadomości nie da się wyświetlić.",
    },
    leafMessageId: {
      label: "ID wiadomości liścia",
      description: "ID wiadomości liścia aktywnej gałęzi",
    },
    response: {
      title: "Messages Response",
      description: "List of messages in the thread",
      messages: {
        message: {
          title: "Message",
          id: {
            content: "Message ID",
          },
          threadId: {
            content: "Thread ID",
          },
          role: {
            content: "Role",
          },
          content: {
            content: "Content",
          },
          parentId: {
            content: "Parent Message ID",
          },
          authorId: {
            content: "Author ID",
          },
          isAI: {
            content: "Is AI",
          },
          model: {
            content: "Model",
          },
          skill: {
            content: "Postać",
          },
          tokens: {
            content: "Tokens",
          },
          sequenceId: {
            content: "ID sekwencji",
          },
          toolCalls: {
            content: "Wywołania narzędzi",
          },
          createdAt: {
            content: "Created At",
          },
          updatedAt: {
            content: "Updated At",
          },
        },
      },
    },
    errors: {
      storedUnreadable: {
        title:
          "Twoja przeglądarka nie może teraz odczytać zapisanych wiadomości z tego czatu. Spróbuj uruchomić ją ponownie. Możesz dalej tu pisać: stare wiadomości nie zostaną nadpisane.",
      },
      validation: {
        title: "Validation Error",
        description: "Invalid request parameters",
      },
      network: {
        title: "Network Error",
        description: "Unable to connect to the server",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "You must be logged in to view messages",
      },
      forbidden: {
        title: "Zabronione",
        description: "Nie masz uprawnień do przeglądania tych wiadomości",
        incognitoNotAllowed:
          "Historia trybu incognito jest zapisana lokalnie. Otwórz rozmowę na urządzeniu i w aplikacji lub przeglądarce, w której ją rozpoczęto.",
      },
      notFound: {
        title: "Not Found",
        description: "Thread not found",
      },
      server: {
        title: "Server Error",
        description: "An internal server error occurred",
        detail: "Błąd serwera: {{error}}",
      },
      unknown: {
        title: "Unknown Error",
        description: "An unexpected error occurred",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "You have unsaved changes",
      },
      conflict: {
        title: "Conflict",
        description: "A conflict occurred",
      },
    },
    success: {
      title: "Success",
      description: "Messages retrieved successfully",
    },
  },
  post: {
    title: "Napisz wiadomość",
    titleShort: "Utwórz wiadomość",
    description: "Create a new message in a chat thread",
    form: {
      title: "New Message",
      description: "Create a message in the thread",
    },
    sections: {
      message: {
        title: "Message Details",
        description: "Message content and settings",
      },
    },
    threadId: {
      label: "Thread ID",
      description: "ID of the thread to add message to",
    },
    rootFolderId: {
      label: "Folder główny",
      description:
        "Folder główny wątku (używany do routingu po stronie klienta)",
    },
    id: {
      label: "ID wiadomości",
      description: "ID wiadomości wygenerowane przez klienta",
    },
    content: {
      label: "Content",
      description: "Message content",
      placeholder: "Enter message content...",
    },
    role: {
      label: "Role",
      description: "Message role (user, assistant, system)",
    },
    parentId: {
      label: "Parent Message",
      description: "Parent message ID for branching",
    },
    model: {
      label: "Model",
      description: "AI model to use for response",
    },
    skill: {
      label: "Postać",
      description: "Skill/persona AI dla wiadomości",
    },
    metadata: {
      label: "Metadane",
      description: "Metadane wiadomości (załączniki, tokeny, itp.)",
    },
    response: {
      title: "Created Message",
      description: "Newly created message details",
      message: {
        title: "Message",
        id: {
          content: "Message ID",
        },
        threadId: {
          content: "Thread ID",
        },
        role: {
          content: "Role",
        },
        content: {
          content: "Content",
        },
        parentId: {
          content: "Parent Message ID",
        },
        createdAt: {
          content: "Created At",
        },
        updatedAt: {
          content: "Updated At",
        },
      },
    },
    errors: {
      validation: {
        title: "Validation Error",
        description: "Invalid message data provided",
        parentNotFound: "Nie znaleziono wiadomości nadrzędnej",
      },
      network: {
        title: "Network Error",
        description: "Unable to connect to the server",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "You must be logged in to create messages",
      },
      forbidden: {
        title: "Forbidden",
        description: "You don't have permission to create messages",
        incognitoNotAllowed:
          "Wątki incognito nie mogą być dostępne na serwerze",
      },
      notFound: {
        title: "Not Found",
        description: "Thread not found",
      },
      server: {
        title: "Server Error",
        description: "An internal server error occurred",
        detail: "Błąd serwera: {{error}}",
      },
      unknown: {
        title: "Unknown Error",
        description: "An unexpected error occurred",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "You have unsaved changes",
      },
      conflict: {
        title: "Conflict",
        description: "A conflict occurred",
      },
      createFailed: {
        title: "Nie udało się utworzyć wiadomości",
        description: "Błąd podczas tworzenia wiadomości",
      },
    },
    success: {
      title: "Success",
      description: "Message created successfully",
    },
  },
  enums: {
    role: {
      user: "Użytkownik",
      assistant: "Asystent",
    },
  },
  debugView: {
    systemPromptTitle: "Systemowy monit",
    copied: "Skopiowano!",
    systemMessageHint: "Wiadomość systemowa (ukryta przed użytkownikami)",
    systemPromptLabel: "monit systemowy · wiodący · buforowany",
    upcomingContextLabel: "nadchodzący kontekst asystenta · ostatnia wiadomość",
  },
  widget: {
    common: {
      send: "Wyślij",
      sending: "Wysyłanie...",
      cancel: "Anuluj",
      close: "Zamknij",
      copyButton: {
        copied: "Skopiowano!",
        copyFailed: "Kopiowanie zablokowane",
        copyToClipboard: "Kopiuj do schowka",
        copyAsMarkdown: "Kopiuj jako Markdown",
        copyAsText: "Kopiuj jako zwykły tekst",
      },
      viewModeToggle: {
        linearView: "Widok liniowy",
        threadedView: "Widok wątkowy",
        flatView: "Widok płaski",
        debugView: "Widok debugowania",
      },
      userMessageActions: {
        branch: "Rozgałęzienie",
        retry: "Ponów",
        deleteMessage: "Usuń wiadomość",
        cancelLoading: "Anuluj ładowanie",
        stopAudio: "Zatrzymaj audio",
        playAudio: "Odtwórz audio ({{cost}} kredytów)",
      },
      assistantMessageActions: {
        answerAsAI: "Odpowiedz jako AI",
        cancelLoading: "Anuluj ładowanie",
        stopAudio: "Zatrzymaj audio",
        playAudio: "Odtwórz audio ({{cost}} kredytów)",
        actualCostUsed: "Rzeczywisty koszt",
        credits: "Kredyty",
        creditsAcrossTurns: "kredytów za kilka wiadomości",
        tokens: "Tokeny",
        tokensUsed: "Użyte tokeny",
        inputTokens: "Wejście",
        outputTokens: "Wyjście",
        cachedTokens: "Cache",
        cachedPercent: "{{percent}}% z cache",
        cachedPercentTitle:
          "{{percent}}% tokenów wejściowych pobrano z cache, co obniżyło koszt",
        cached: "z cache",
        pipeline: "Pipeline",
        timeToFirstToken: "{{seconds}}s do pierwszego tokenu",
        timeToFirstTokenTitle: "Czas do pierwszego tokenu",
        streamingTime: "{{seconds}}s streaming",
        streamingTimeTitle: "Łączny czas strumieniowania",
        cacheWriteTokens: "Zapis do cache",
        cacheWrite: "{{tokens}} zapisano do cache",
        cacheWriteTitle:
          "{{tokens}} tokenów zapisano do cache w tym żądaniu (rozliczane wg stawki zapisu cache)",
        deleteMessage: "Usuń wiadomość",
        upvote: "Głosuj za",
        downvote: "Głosuj przeciw",
      },
      generatedMediaActions: {
        copy: "Kopiuj",
        copied: "Skopiowano",
        download: "Pobierz",
        showPrompt: "Pokaż prompt",
        hidePrompt: "Ukryj prompt",
      },
    },
    messages: {
      assistant: "Asystent",
      anonymous: "Anonimowy",
      you: "Ty",
      edited: "edytowano",
      branch: {
        previous: "Poprzednie rozgałęzienie",
        next: "Następne rozgałęzienie",
      },
      authorWithId: "{{name}} ({{id}})",
    },
    linearView: {
      answerModal: {
        title: "Odpowiedz jako AI",
        description: "Wygeneruj odpowiedź AI na tę wiadomość",
        inputPlaceholder: "Dodaj kontekst dla AI...",
        confirmLabel: "Generuj",
      },
      retryModal: {
        title: "Ponów z innym modelem",
        description: "Wygeneruj tę odpowiedź ponownie z innym modelem",
        confirmLabel: "Ponów",
      },
    },
    threadedView: {
      replyModal: {
        title: "Odpowiedz",
        description: "Wyślij wiadomość w odpowiedzi na ten post",
        inputPlaceholder: "Napisz odpowiedź...",
        confirmLabel: "Odpowiedz",
      },
      actions: {
        reply: "Odpowiedz",
        replyToMessage: "Odpowiedz na tę wiadomość",
        branch: "Rozgałęź",
        branchMessage: "Edytuj i rozgałęź",
        retry: "Ponów",
        retryWithDifferent: "Ponów z innym modelem",
        answerAsAI: "Odpowiedz jako AI",
        generateAIResponse: "Wygeneruj odpowiedź AI",
        cancelLoading: "Anuluj ładowanie",
        stop: "Zatrzymaj",
        stopAudio: "Zatrzymaj audio",
        playAudio: "Odtwórz audio ({{cost}} kredytów)",
        delete: "Usuń",
        deleteMessage: "Usuń wiadomość",
        share: "Udostępnij",
        copyPermalink: "Kopiuj permalink",
        upvote: "Głosuj za",
        downvote: "Głosuj przeciw",
        play: "Odtwórz",
        cancel: "Anuluj",
        parent: "Przejdź do rodzica",
      },
      answerModal: {
        title: "Odpowiedz jako AI",
        description: "Wygeneruj odpowiedź AI na tę wiadomość",
        inputPlaceholder: "Dodaj kontekst dla AI...",
        confirmLabel: "Generuj",
      },
      retryModal: {
        title: "Ponów z innym modelem",
        description: "Wygeneruj tę odpowiedź ponownie z innym modelem",
        confirmLabel: "Ponów",
      },
      anonymous: "Anonimowy",
      assistantFallback: "Asystent",
      userFallback: "Użytkownik",
      youLabel: "Ty",
      authorWithId: "{{name}} ({{id}})",
      reply: "odpowiedź",
      replies: "odpowiedzi",
      expandReplies: "Rozwiń odpowiedzi",
      collapseReplies: "Zwiń odpowiedzi",
      continueThread: "Kontynuuj wątek ({{count}} {{replyText}})",
    },
    flatView: {
      replyModal: {
        title: "Odpowiedz",
        description: "Wyślij wiadomość w odpowiedzi na ten post",
        inputPlaceholder: "Napisz odpowiedź...",
        confirmLabel: "Odpowiedz",
      },
      actions: {
        reply: "Odpowiedz",
        replyToMessage: "Odpowiedz na tę wiadomość",
        branch: "Rozgałęź",
        branchMessage: "Edytuj i rozgałęź",
        retry: "Ponów",
        retryWithDifferent: "Ponów z innym modelem",
        answerAsAI: "Odpowiedz jako AI",
        generateAIResponse: "Wygeneruj odpowiedź AI",
        delete: "Usuń",
        deleteMessage: "Usuń wiadomość",
        copyReference: "Kopiuj referencję",
        upvote: "Głosuj za",
        downvote: "Głosuj przeciw",
      },
      answerModal: {
        title: "Odpowiedz jako AI",
        description: "Wygeneruj odpowiedź AI na tę wiadomość",
        inputPlaceholder: "Dodaj kontekst dla AI...",
        confirmLabel: "Generuj",
      },
      retryModal: {
        title: "Ponów z innym modelem",
        description: "Wygeneruj tę odpowiedź ponownie z innym modelem",
        confirmLabel: "Ponów",
      },
      anonymous: "Anonimowy",
      assistantFallback: "Asystent",
      youLabel: "Ty",
      replyingTo: "Odpowiada na",
      replies: "Odpowiedzi:",
      clickToCopyRef: "Kliknij, aby skopiować referencję",
      postsById: "{{count}} postów tego ID",
      idLabel: "ID: {{id}}",
    },
    debugView: {
      systemMessageHint: "Wiadomość systemowa (ukryta przed użytkownikami)",
    },
    userProfile: {
      recentPosts: "Ostatnie posty",
      noPostsYet: "Brak postów",
      postCount: "{{count}} postów",
    },
    screenshot: {
      capture: "Zrób zrzut ekranu",
      capturing: "Wykonywanie...",
    },
    shareDialog: {
      title: "Udostępnij wątek",
    },
    messageEditor: {
      filesMissingRetry:
        "Nie udało się wczytać pliku z tej wiadomości. Ponowna próba pójdzie bez niego.",
      filesMissing:
        "Nie udało się wczytać pliku z tej wiadomości. Dodaj go ponownie albo wyślij jeszcze raz, żeby kontynuować bez niego.",
      titles: {
        branch: "Edytuj i rozgałęź",
        reply: "Odpowiedz",
        cancel: "Anuluj",
      },
      hint: {
        branch: "Edycja tworzy nowe rozgałęzienie",
        reply: "Napisz odpowiedź",
      },
    },
    input: {
      keyboardShortcuts: {
        press: "Naciśnij",
        enter: "Enter",
        shiftEnter: "Shift+Enter",
        forNewLine: "dla nowej linii",
      },
    },
    voiceMode: {
      callMode: "Tryb połączenia",
      callModeDescription: "AI odpowie głosem",
      tapToRecord: "Stuknij, aby nagrać",
    },
    steps: {
      thinking: "Myśli",
      working: "Pracuje",
      runningTool: "Używa: {{tool}}",
      thoughtProcess: "Tok myślenia",
      thoughtFor: "Namysł: {{duration}}",
      usedTools_one: "Użyto {{count}} narzędzia",
      usedTools_other: "Użyte narzędzia: {{count}}",
      usedToolsIn_one: "Użyto {{count}} narzędzia w {{duration}}",
      usedToolsIn_other: "Użyte narzędzia: {{count}}, czas: {{duration}}",
      failed_one: "nieudane: {{count}}",
      failed_other: "nieudane: {{count}}",
      declined_one: "odrzucone: {{count}}",
      declined_other: "odrzucone: {{count}}",
      stopped_one: "zatrzymane: {{count}}",
      stopped_other: "zatrzymane: {{count}}",
      // What a run of tool calls did, by kind and plural form.
      results: {
        filesChecked: {
          one: "{{count}} plik sprawdzony",
          few: "{{count}} pliki sprawdzone",
          other: "{{count}} plików sprawdzonych",
        },
        findings: {
          one: "{{count}} uwaga",
          few: "{{count}} uwagi",
          other: "{{count}} uwag",
        },
        filesChanged: {
          one: "{{count}} plik zmieniony",
          few: "{{count}} pliki zmienione",
          other: "{{count}} plików zmienionych",
        },
        deleted: {
          one: "{{count}} element usunięty",
          few: "{{count}} elementy usunięte",
          other: "{{count}} elementów usuniętych",
        },
        moved: {
          one: "{{count}} element przeniesiony",
          few: "{{count}} elementy przeniesione",
          other: "{{count}} elementów przeniesionych",
        },
        images: {
          one: "{{count}} obraz",
          few: "{{count}} obrazy",
          other: "{{count}} obrazów",
        },
        videos: {
          one: "{{count}} film",
          few: "{{count}} filmy",
          other: "{{count}} filmów",
        },
        tracks: {
          one: "{{count}} utwór",
          few: "{{count}} utwory",
          other: "{{count}} utworów",
        },
        filesRead: {
          one: "{{count}} plik przeczytany",
          few: "{{count}} pliki przeczytane",
          other: "{{count}} plików przeczytanych",
        },
        pagesRead: {
          one: "{{count}} strona przeczytana",
          few: "{{count}} strony przeczytane",
          other: "{{count}} stron przeczytanych",
        },
        searches: {
          one: "{{count}} wyszukiwanie",
          few: "{{count}} wyszukiwania",
          other: "{{count}} wyszukiwań",
        },
        codeRuns: {
          one: "{{count}} uruchomienie kodu",
          few: "{{count}} uruchomienia kodu",
          other: "{{count}} uruchomień kodu",
        },
      },
      done: "Gotowe",
      show: "Pokaż kroki",
      hide: "Ukryj kroki",
      durationSeconds: "{{seconds}} s",
      durationMinutes: "{{minutes}} min {{seconds}} s",
    },
    batchToolConfirmation: {
      title: "Potwierdź wywołania narzędzi wsadowych",
    },
    queue: {
      badge: "W kolejce",
      cancelTooltip: "Usuń z kolejki i przywróć do pola tekstowego",
      nextStep: "Model przeczyta to w następnym kroku",
      afterReply: "Ruszy po tej odpowiedzi",
      addedToReply: "Dołączone do odpowiedzi",
    },
  },
  flatView: {
    timestamp: {
      sun: "Nie",
      mon: "Pon",
      tue: "Wt",
      wed: "Śr",
      thu: "Czw",
      fri: "Pt",
      sat: "Sob",
      format:
        "{{month}}/{{day}}/{{year}}({{dayName}}){{hours}}:{{mins}}:{{secs}}",
    },
  },
};
