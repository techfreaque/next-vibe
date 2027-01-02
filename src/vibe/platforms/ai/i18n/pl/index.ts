import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  executeTool: {
    post: {
      title: "Wykonaj narzędzie",
      titleShort: "Wykonaj narzędzie",
      dynamicTitle: "Execute: {{toolName}}",
      description:
        "Wykonuje dowolny zarejestrowany punkt końcowy według nazwy. Przekaż nazwę narzędzia i parametry wejściowe. Docelowa trasa egzekwuje własne uwierzytelnienie.",
      container: {
        title: "Wykonanie narzędzia",
        description: "Nazwa trasy i parametry wejściowe",
      },
      fields: {
        toolName: {
          label: "Nazwa narzędzia",
          description:
            "Zarejestrowana nazwa narzędzia lub alias (np. 'vibe_agent_skills_GET'). Użyj tool-help aby odkryć dostępne narzędzia. Nigdy samo 'execute-tool': podaj narzędzie, do którego należy input.",
          placeholder: "vibe_agent_skills_GET",
        },
        input: {
          label: "Dane wejściowe",
          description:
            "Obiekt JSON zawierający tylko argumenty wskazanego narzędzia. Wywołaj każde kolejne narzędzie osobno. Parametry ścieżki URL, takie jak id, są pobierane z tego obiektu.",
        },
        instanceId: {
          label: "ID instancji",
          description:
            'Opcjonalne ID zdalnej instancji. Gdy ustawione, tworzy asynchroniczne zadanie na zdalnej instancji. Wynik: {taskId, status:"pending"}.',
        },
        callbackMode: {
          label: "Tryb wywołania zwrotnego",
          description:
            '"wait": wykonaj od razu i zwróć wynik (domyślnie). "detach": uruchom w tle i od razu zwróć {taskId}, wynik w razie potrzeby odbierz później przez await-task. "wakeUp": uruchom w tle, gotowy wynik sam trafi do wątku; NIE wywołuj await-task. "endLoop": wykonaj narzędzie i zakończ nim swoją turę. Nigdy nie zobaczysz wyniku i nic już po nim nie napiszesz, więc użytkownik nie dostanie o nim żadnej odpowiedzi. Tylko do ostatniego wywołania po gotowej odpowiedzi. Pomiń callbackMode, gdy użytkownik czeka na coś z wyniku. "approve": przed wykonaniem poproś użytkownika o zgodę.',
        },
      },
      response: {
        result:
          "Dane wynikowe zwrócone przez docelową trasę. W przypadku błędu pole to jest nieobecne - sama odpowiedź zawiera błąd.",
        resultLabel: "Wynik",
      },
      errors: {
        validation: {
          title: "Błąd walidacji",
          description: "toolName lub parametry wejściowe są nieprawidłowe",
        },
        unauthorized: {
          title: "Nieautoryzowany",
          description: "Wymagane uwierzytelnienie",
        },
        forbidden: {
          title: "Zabronione",
          description: "Odmowa dostępu",
        },
        toolDeniedHere: {
          title:
            "{{toolName}} nie jest dostępne w tym wątku. Wywołuj bezpośrednio narzędzia z Twojej listy.",
        },
        toolPrivateChatOnly: {
          title:
            "Ten czat może czytać każdy, więc {{toolName}} tutaj nie działa. Powiedz użytkownikowi jednym zdaniem, że to działa tylko w prywatnym czacie.",
        },
        toolNotInSkill: {
          title:
            "{{toolName}} nie należy do narzędzi skilla {{skill}}, nawet jeśli wcześniej było użyte w tym czacie. Ten skill może używać: {{tools}}. Może to zmienić tylko użytkownik: wybrać inny skill albo edytować ten, włączyć narzędzie w sekcji „Narzędzia” i nacisnąć „Zapisz i Użyj”. Powiedz mu to, zamiast szukać obejścia.",
        },
        toolNotInSlot: {
          title:
            "{{toolName}} jest wyłączone w ustawieniach narzędzi, które użytkownik zapisał dla skilla {{skill}} („Nadpisz ustawienia narzędzi dla tego slotu”). Ten czat może używać: {{tools}}. Może to zmienić tylko użytkownik: edytować zapisany skill, włączyć narzędzie w sekcji „Narzędzia” i nacisnąć „Zapisz i Użyj”. Powiedz mu to, zamiast szukać obejścia.",
        },
        inputFixedForRun: {
          title:
            "W tym uruchomieniu {{toolName}} przyjmuje tylko ustalone wartości. Wywołaj ponownie z: {{values}}.",
        },
        toolNotInRun: {
          title:
            "{{toolName}} nie należy do narzędzi tego uruchomienia. Możesz tu używać: {{tools}}.",
        },
        guardrailForbiddenTool: {
          title:
            'Zablokowane przez regule skilla (zabronione narzedzie): nie mozna wywolac "{{toolName}}". Powod: {{reason}}',
          defaultReason: "To narzedzie jest zabronione w aktywnym skillu.",
        },
        guardrailRequiredOrder: {
          title:
            'Zablokowane przez regule skilla (wymagana kolejnosc): "{{toolName}}" moze uruchomic sie dopiero po udanym "{{requiredTool}}" w tej turze. Powod: {{reason}}',
          defaultReason:
            'Najpierw wywolaj "{{requiredTool}}" w tej turze, zanim uzyjesz tego narzedzia.',
        },
        guardrailForbiddenArgPattern: {
          title:
            'Zablokowane przez regule skilla (zabroniony wzorzec argumentu): "{{toolName}}" dopasowalo zabroniony wzorzec "{{pattern}}" w polu "{{field}}". Powod: {{reason}}',
          defaultReason:
            "Argumenty narzedzia naruszaja regule zabronionego wzorca w aktywnym skillu.",
        },
        guardrailVerbatimFragment: {
          title:
            'Zablokowane przez regule skilla (kontrola doslownosci): "{{toolName}}" musi zawierac chroniony fragment "{{label}}" bez zmian. Powod: {{reason}}',
          defaultReason:
            "Chronione fragmenty tekstu musza pojawic sie doslownie bez parafrazowania.",
        },
        pickedMediaModel: {
          title:
            "{{picked}} to model wybrany przez użytkownika i tylko on może go zmienić. Nic nie zostało uruchomione ani naliczone. Tutaj nikt nie może zgodzić się na zmianę, więc zakończ i nie używaj innego modelu: napisz w odpowiedzi, czego {{picked}} nie potrafi, i że {{requested}} zrobi to za około {{credits}} kredytów, jeśli użytkownik go wybierze.",
        },
        emptyInput: {
          title:
            '{{error}} Twoje wywołanie nie miało pola input. Argumenty dla {{toolName}} umieść w input: {"toolName": "{{toolName}}", "input": { ... }}.',
        },
        onConnectedInstance: {
          title:
            '{{error}} Twoja połączona instancja {{instanceId}} ma to narzędzie. Wywołaj je tam: {"toolName": "{{instanceId}}__{{toolName}}", "input": { ... }}.',
        },
        notFound: {
          title: "Narzędzie nie znalezione",
          description: "Brak zarejestrowanego narzędzia o podanej nazwie",
          detail:
            'Narzędzie "{{toolName}}" nie znalezione. Nie powtarzaj — sprawdź dostępne narzędzia przez tool-help.',
        },
        remoteFailed: {
          title: "Zdalne narzędzie zawiodło: {{message}}",
          description:
            "Zdalna instancja odrzuciła wywołanie lub zakończyło się błędem",
          detail: 'Zdalne narzędzie "{{toolName}}" zawiodło: {{message}}',
        },
        resultChannelLost: {
          detail:
            'Brak lokalnego serwera pod {{hubUrl}}, który odbierze wynik "{{toolName}}" z {{instanceId}} ({{detail}}). Najpierw go uruchom (`vibe dev`, dla Hermesa `vibe --hermes dev`) i spróbuj ponownie.',
        },
        peerOffline: {
          detail:
            'Instancja "{{instanceId}}" jest offline: nie ma otwartego połączenia z tym serwerem, więc "{{toolName}}" nie zostało wysłane. Uruchom ją albo połącz ponownie i spróbuj jeszcze raz.',
        },
        peerLost: {
          detail:
            'Instancja "{{instanceId}}" rozłączyła się, zanim "{{toolName}}" zwróciło wynik. Ten wynik już nie dotrze. Uruchom ją albo połącz ponownie i spróbuj jeszcze raz.',
        },
        remoteDeadline: {
          detail:
            'Instancja "{{instanceId}}" nie przysłała wyniku "{{toolName}}" przed terminem. Wywołanie zostało przerwane. Spróbuj ponownie albo sprawdź tę instancję.',
        },
        instanceNotConnected: {
          detail:
            'Brak połączonej instancji "{{instanceId}}". Pomiń instanceId, żeby uruchomić "{{toolName}}" tutaj, albo użyj id instancji z twoich połączeń.',
        },
        remoteToolNotFound: {
          detail:
            'Narzędzie "{{toolName}}" nie jest dostępne na instancji "{{instanceId}}". Sprawdź dostępne narzędzia na tej instancji przez tool-help (instanceId: "{{instanceId}}").',
        },
        server: {
          title: "Błąd wykonania",
          description: "Docelowa trasa napotkała błąd serwera",
        },
        network: {
          title: "Błąd sieci",
          description: "Błąd sieci podczas wykonania",
        },
        unknown: {
          title: "Nieznany błąd",
          description: "Wystąpił nieoczekiwany błąd",
          detail: "Nieznany błąd podczas wykonania: {{error}}",
        },
      },
      success: {
        title: "Narzędzie wykonane",
        description: "Narzędzie zostało wykonane pomyślnie",
      },
      widget: {
        enterToolName: "Wprowadź nazwę narzędzia, aby załadować formularz.",
        resolving: "Rozwiązywanie punktu końcowego…",
        unknownTool: "Nieznane narzędzie: {{toolName}}",
      },
      actions: {
        confirm: "Potwierdź",
        cancel: "Anuluj",
      },
    },
  },
  dismissTask: {
    post: {
      title: "Odrzuć zadanie",
      titleShort: "Odrzuć",
      description:
        "Anuluje oczekujące wznowienie wakeUp. Narzędzie działa dalej w tle, wątek zostaje natychmiast odblokowany. Wynik jest cicho odrzucany po zakończeniu.",
      errors: {
        validation: {
          title: "Błąd walidacji",
          description: "callId jest wymagany",
        },
        unauthorized: {
          title: "Nieautoryzowany",
          description: "Wymagane uwierzytelnienie",
        },
        forbidden: {
          title: "Zabronione",
          description: "Odmowa dostępu",
        },
        notFound: {
          title: "Nie znaleziono",
          description: "Brak oczekującego wywołania dla tego callId",
        },
        server: {
          title: "Błąd serwera",
          description: "Nie udało się odrzucić oczekującego wywołania",
        },
        network: {
          title: "Błąd sieci",
          description: "Błąd sieci podczas odrzucania zadania",
        },
        unknown: {
          title: "Nieznany błąd",
          description: "Wystąpił nieoczekiwany błąd",
        },
      },
      success: {
        title: "Zadanie odrzucone",
        description: "Wątek odblokowany. Narzędzie działa dalej w tle.",
      },
    },
  },
  cancelTool: {
    post: {
      title: "Anuluj wywołanie narzędzia",
      titleShort: "Anuluj narzędzie",
      description:
        "Przerywa trwające wywołanie narzędzia po callId. Wywołanie zatrzymuje się i zwraca błąd jako wynik; tura i równoległe wywołania narzędzi działają dalej.",
      errors: {
        validation: {
          title: "Błąd walidacji",
          description: "callId jest wymagane",
        },
        unauthorized: {
          title: "Brak autoryzacji",
          description: "Wymagane uwierzytelnienie",
        },
        forbidden: { title: "Zabronione", description: "Odmowa dostępu" },
        notFound: {
          title: "Nie znaleziono",
          description: "Brak trwającego wywołania dla tego callId",
        },
        server: {
          title: "Błąd serwera",
          description: "Nie udało się anulować wywołania narzędzia",
        },
        network: {
          title: "Błąd sieci",
          description: "Błąd sieci podczas anulowania",
        },
        unknown: {
          title: "Nieznany błąd",
          description: "Wystąpił nieoczekiwany błąd",
        },
      },
      success: {
        title: "Wywołanie narzędzia anulowane",
        description: "Trwające wywołanie narzędzia zostało przerwane.",
      },
    },
  },
  detachCall: {
    post: {
      title: "Odłącz wywołanie narzędzia",
      titleShort: "Odłącz wywołanie",
      description:
        "Podnosi trwające wywołanie narzędzia po callId do odłączonego: działa dalej w tle, jego wynik jest odrzucany, a tura zostaje natychmiast odblokowana. Użyj resume-when-done, jeśli potrzebujesz wyniku.",
      errors: {
        validation: {
          title: "Błąd walidacji",
          description: "callId jest wymagane",
        },
        unauthorized: {
          title: "Brak autoryzacji",
          description: "Wymagane uwierzytelnienie",
        },
        notOwner: {
          title:
            "To wywołanie należy do innego użytkownika. Możesz odłączać tylko własne wywołania.",
        },
        forbidden: { title: "Zabronione", description: "Odmowa dostępu" },
        notFound: {
          title: "Nie znaleziono",
          description: "Brak trwającego wywołania dla tego callId",
        },
        server: {
          title: "Błąd serwera",
          description: "Nie udało się odłączyć wywołania narzędzia",
        },
        network: {
          title: "Błąd sieci",
          description: "Błąd sieci podczas odłączania",
        },
        unknown: {
          title: "Nieznany błąd",
          description: "Wystąpił nieoczekiwany błąd",
        },
      },
      success: {
        title: "Wywołanie narzędzia odłączone",
        description: "Wywołanie działa dalej w tle; jego wynik jest odrzucany.",
      },
    },
  },
  resumeWhenDone: {
    post: {
      title: "Przenieś wywołanie narzędzia w tło",
      titleShort: "Narzędzie w tle",
      description:
        "Pozwala trwającemu wywołaniu narzędzia dokończyć w tle po callId. Tura się kończy, a wątek budzi się z wynikiem po zakończeniu pracy.",
      errors: {
        validation: {
          title: "Błąd walidacji",
          description: "callId jest wymagane",
        },
        unauthorized: {
          title: "Brak autoryzacji",
          description: "Wymagane uwierzytelnienie",
        },
        forbidden: { title: "Zabronione", description: "Odmowa dostępu" },
        notFound: {
          title: "Nie znaleziono",
          description: "Brak trwającego wywołania dla tego callId",
        },
        server: {
          title: "Błąd serwera",
          description: "Nie udało się przenieść wywołania w tło",
        },
        network: {
          title: "Błąd sieci",
          description: "Błąd sieci podczas przenoszenia",
        },
        unknown: {
          title: "Nieznany błąd",
          description: "Wystąpił nieoczekiwany błąd",
        },
      },
      success: {
        title: "Wywołanie narzędzia w tle",
        description: "Wywołanie narzędzia działa dalej w tle.",
      },
    },
  },
  tools: {
    get: {
      title: "Pomoc narzędzi - odkryj dostępne narzędzia AI",
      description:
        "Wyszukuj i odkrywaj wszystkie dostępne narzędzia AI. Użyj query do wyszukiwania, category do filtrowania.",
      category: "Narzędzia AI",
      tags: {
        tools: "narzędzia",
      },
    },
  },
  executor: {
    errors: {
      toolNotFound: "Narzędzie nie znalezione: {{toolName}}",
      paymentRefusedStop:
        "{{refusal}} Nie wywołuj ponownie {{toolName}} w tej odpowiedzi. Powiedz użytkownikowi, że potrzeba więcej kredytów, i dokończ odpowiedź bez tego narzędzia.",
      paymentRefusedSkip:
        "Nie uruchomiono: {{toolName}} został już w tej odpowiedzi odrzucony z powodu braku kredytów. Powiedz użytkownikowi, że potrzeba więcej kredytów, i dokończ odpowiedź bez tego narzędzia.",
      parameterValidationFailed:
        "Walidacja parametrów nie powiodła się: {{errors}}",
      executionFailed: "Wykonanie narzędzia nie powiodło się",
    },
  },
  factory: {
    errors: {
      executionFailed: "Wykonanie narzędzia nie powiodło się",
    },
    descriptions: {
      noParametersRequired:
        "Brak wymaganych parametrów dla tego punktu końcowego",
    },
  },
  converter: {
    constants: {
      examplePrefix: "\n\nPrzykład: ",
      underscore: "_",
      dollarOne: "$1",
      dollarTwo: "$2",
      space: " ",
      endpointForPrefix: "Punkt końcowy dla ",
      hiddenPlaceholder: "[ukryty]",
    },
  },
  discovery: {
    constants: {
      underscore: "_",
      dollarOne: "$1",
      dollarTwo: "$2",
    },
  },
  registry: {
    errors: {
      initializationFailed: "Inicjalizacja rejestru narzędzi nie powiodła się",
    },
  },
};
