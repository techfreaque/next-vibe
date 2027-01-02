// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/pl";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    selectEndpoint: "Wybierz endpoint...",
    searchEndpoints: "Szukaj endpointów...",
    value: "{{value}}",
    selectEndpointHint: "Wybierz endpoint, aby skonfigurować parametry.",
    resolvingEndpoint: "Rozwiązywanie endpointu...",
    preCallsDescription:
      "Wywołania narzędzi przed promptem. Wyniki wstrzykiwane jako kontekst.",
    addPreCall: "Dodaj Pre-Call",
    preCalls: "Pre-calle",
    instructions: "Instrukcje",
    instructionsTooltip: "Nadpisz instrukcje systemowe",
    preCallsTooltip: "Wywołania narzędzi przed wykonaniem",
    more: "Więcej",
    moreTooltip: "Zaawansowane opcje",
    ownPlan: "Własny abonament",
    ownPlanTooltip: "Uruchom na własnym abonamencie Claude, ChatGPT lub Gemini",
    emptyState: {
      title: "Wybierz skill lub ulubiony",
      description:
        "Użyj selektora poniżej, aby wybrać skill lub załadować zapisany ulubiony. Model zostanie automatycznie dobrany.",
    },
    noResponse: "Brak odpowiedzi",
    steps: "Kroki: {{steps}}",
    notSaved: "Nie zapisano: {{path}}. {{reason}}",
    cli: {
      submitting: "…",
      promptPrefix: "› ",
      skillPrefix: "skill ",
      promptHint: "Enter: wyślij  ·  Esc: wyjdź  ·  Tab: zmień pole",
      promptPlaceholder: "Wpisz prompt...",
      skillLabel: "skill: {{skill}}",
    },
  },
  answered: "Jest odpowiedź",
  noFinalAnswer: "Brak końcowej odpowiedzi",
  stoppedByProvider: "Przerwane przez dostawcę",
  idle: "Bezczynny",
  running: "W toku",
  completed: "Ukończono",
  interrupted: "Przerwano",
  failed: "Niepowodzenie",
  start: "Start",
  message: "Wiadomość",
  tool: "Działanie narzędzia",
  category: "Agent",
  tags: {
    tasks: "Zadania",
  },
  agent: {
    name: {
      label: "Nazwa agenta",
      description:
        "Opcjonalna trwała nazwa agenta (od 1 do 40 liter, cyfr, myślników lub podkreśleń). Użycie tej samej nazwy wznawia rozmowę.",
    },
    title: "Tytuł",
    status: "Stan",
    cwd: "Katalog roboczy",
    threadId: "ID rozmowy",
    model: "Model",
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Sprawdź nazwę, zadanie i opcje.",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Zaloguj się, aby pracować ze swoimi agentami.",
      },
      internal: {
        title: "Wykonanie nie powiodło się",
        description: "Agent nie wystartował albo nieoczekiwanie się zakończył.",
      },
      forbidden: {
        title: "Zabronione",
        description: "Ci agenci należą do kogoś innego.",
      },
      notFound: {
        title: "Nie znaleziono",
        description:
          "Nie znaleziono agenta, pliku z zadaniem ani katalogu roboczego.",
      },
      network: {
        title: "Błąd sieci",
        description: "Model albo jego dostawca jest teraz niedostępny.",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Nieoczekiwany błąd podczas wykonania.",
      },
      unsaved: {
        title: "Niezapisane zmiany",
        description: "Wykryto konflikt niezapisanych zmian.",
      },
      conflict: {
        title: "Konflikt",
        description:
          "Agent jeszcze działa albo nie potwierdził ostatniego żądania.",
      },
      confined:
        "To uruchomienie pracuje w {{folder}}. Agent, którego uruchomi, dostaje ten sam folder i dostęp albo mniejszy. Podawaj tylko ścieżki w tym folderze, bez szerszego sandboxa i bez terminala.",
      busy: "{{name}} jeszcze działa. Wyślij mu wiadomość przez agent-say, zatrzymaj go albo użyj innej nazwy.",
      missing:
        "Na tej instancji nie ma agenta o nazwie {{name}}. Nazwa działa tylko na instancji, która uruchomiła agenta.",
      missingSimilar:
        "Na tej instancji nie ma agenta o nazwie {{name}}. Podobne nazwy tutaj: {{names}}.",
      outOfPublicReach:
        "{{name}} to nie agent uruchomiony przez ten czat. Inni mogą czytać jego odpowiedzi, więc sięga tylko do własnych agentów.",
      outOfReach:
        "Ten przebieg nie uruchomił agenta {{name}}. Przebieg pracujący w {{folder}} ma dostęp tylko do własnych agentów, i to tych z tym samym folderem i dostępem albo mniejszym.",
      stopPending:
        "{{name}} nie potwierdził jeszcze zatrzymania. Zatrzymaj go ponownie.",
      message:
        "Napisz wiadomość albo podaj plik, nie jedno i drugie. Wiadomość może mieć najwyżej 16 384 znaki.",
    },
  },
  say: {
    title: "Napisz do działającego agenta",
    titleShort: "Napisz do agenta",
    description:
      "Napisz do jednego ze swoich agentów, podając jego nazwę albo identyfikator rozmowy. Działający agent przeczyta wiadomość zaraz po bieżącym wywołaniu narzędzia i się do niej zastosuje. Jeśli nie działa, wiadomość zostanie zapisana, a on przeczyta ją, gdy uruchomisz go ponownie przez ai-run.",
    notRunning:
      "{{name}} teraz nie działa. Twoja wiadomość jest zapisana w jego czacie. Uruchom go przez ai-run, żeby ją przeczytał i odpowiedział.",
    success: {
      title: "Wiadomość dostarczona",
      description: "Działający agent ma już wiadomość.",
    },
    fields: {
      message: {
        label: "Wiadomość",
        description: "Wskazówka do wstrzyknięcia w bieżącą turę.",
      },
      messageFile: {
        label: "Plik z wiadomością",
        description:
          "Ścieżka do pliku z wiadomością względem bieżącego katalogu roboczego.",
      },
      queued: {
        label: "Czeka na następny krok lub uruchomienie agenta",
      },
      hint: {
        label: "Uwaga",
      },
      delivered: {
        label: "Dostarczono",
      },
    },
  },
  stop: {
    title: "Zatrzymaj agenta",
    titleShort: "Zatrzymaj agenta",
    description:
      "Zatrzymaj turę agenta razem z poleceniami, które właśnie wykonuje. Aby ją wznowić, użyj tej samej nazwy.",
    success: {
      title: "Agent zatrzymany",
      description: "Tura i jej polecenia są zakończone.",
    },
    fields: {
      interrupted: {
        label: "Zatrzymano",
      },
      noInterrupt: {
        label: "Brak aktywnej tury",
      },
    },
  },
  list: {
    title: "Agenci AI",
    titleShort: "Agenci AI",
    description:
      "Wyświetl aktywnych i zapisanych agentów. Podaj --name=<name> --lines=0, aby pobrać ostatnią odpowiedź końcową bez dziennika.",
    success: {
      title: "Lista agentów gotowa",
      description: "Wczytano działających i zapisanych agentów.",
    },
    fields: {
      agents: {
        label: "Agenci",
      },
      noAgents: {
        label: "Nie ma jeszcze nazwanych agentów.",
      },
      lines: {
        label: "Wiersze dziennika",
        description:
          "Ustaw 0 i podaj nazwę agenta, aby pobrać ostatnią odpowiedź końcową bez dziennika.",
      },
      tail: {
        label: "Ostatnie wpisy",
      },
      emptyTail: {
        label: "Dziennik jest pusty.",
      },
      lastMessage: {
        label: "Ostatnia odpowiedź",
      },
      lastError: {
        label: "Ostatni błąd",
      },
      startedAt: {
        label: "Rozpoczęto",
      },
      finishedAt: {
        label: "Zakończono",
      },
    },
  },
  follow: {
    title: "Śledź agentów",
    description:
      "CLI przesyła zdarzenia w wierszach JSON. Każdy interfejs pozwala odczytać kolejne zdarzenia od kursora.",
    since: "Po kursorze",
    sinceDescription:
      "Aby wznowić odczyt, podaj ostatni zwrócony kursor. Wpisz 0, aby zacząć od początku.",
    before: "Przed kursorem",
    beforeDescription:
      "Odczytuje zdarzenia sprzed tego kursora. Wpisz „end”, aby zobaczyć najnowsze.",
    earlierCursor: "Kursor starszych zdarzeń",
    showEarlier: "Pokaż wcześniejsze",
    noEvents: "Nie ma jeszcze zdarzeń.",
    poll: "Odczytaj jedną stronę",
    pollDescription: "Zwróć jedną stronę i kursor do następnego odczytu.",
    events: "Zdarzenia",
    cursor: "Kursor",
    nextCursor: "Następny kursor",
    more: "Są kolejne zdarzenia",
    at: "Czas",
    type: "Zdarzenie",
    text: "Wiadomość lub działanie narzędzia",
    readFailed: "Nie udało się odczytać czatów agentów.",
  },
  models: { names: modelTranslations.names },
};
