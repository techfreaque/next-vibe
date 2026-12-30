import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    favorites: "Ulubione",
  },
  voices: {
    MALE: "Męski głos",
    FEMALE: "Damski głos",
  },

  get: {
    title: "Pobierz ulubiony",
    titleShort: "Ulubiony",
    description: "Pobierz konkretną ulubioną konfigurację",
    container: {
      title: "Szczegóły ulubionego",
    },
    editButton: {
      label: "Edytuj ulubiony",
    },
    deleteButton: {
      label: "Usuń ulubiony",
    },
    viewSkillButton: {
      label: "Zobacz skill",
    },
    signupPrompt: {
      title: "Dostosuj osobowość skilla",
      description:
        "Edytuj prompt systemowy i zachowanie skilla. Zarejestruj się, aby rozpocząć.",
      backButton: "Wstecz",
      signupButton: "Utwórz konto",
      loginButton: "Zaloguj się",
    },
    id: {
      label: "ID ulubionego",
    },
    response: {
      skillId: {
        content: "Skill: {{value}}",
      },
      customVariantName: {
        content: "Nazwa niestandardowa: {{value}}",
      },
      customIcon: {
        content: "Ikona niestandardowa: {{value}}",
      },
      voice: {
        content: "Głos: {{value}}",
      },
      mode: {
        content: "Tryb: {{value}}",
      },
      intelligence: {
        content: "Inteligencja: {{value}}",
      },
      modelSelection: {
        title: "Wybór modelu",
      },
      selectionType: {
        content: "Typ wyboru: {{value}}",
      },
      minIntelligence: {
        content: "Min. inteligencja: {{value}}",
      },
      maxIntelligence: {
        content: "Maks. inteligencja: {{value}}",
      },
      minPrice: {
        content: "Minimalna cena: {{value}}",
      },
      maxPrice: {
        content: "Maksymalna cena: {{value}}",
      },
      minContent: {
        content: "Min. poziom treści: {{value}}",
      },
      maxContent: {
        content: "Maks. poziom treści: {{value}}",
      },
      content: {
        content: "Poziom treści: {{value}}",
      },
      preferredStrengths: {
        content: "Preferowane mocne strony: {{value}}",
      },
      ignoredWeaknesses: {
        content: "Ignorowane słabe strony: {{value}}",
      },
      manualModelId: {
        content: "Model ręczny: {{value}}",
      },
      position: {
        content: "Pozycja: {{value}}",
      },
      color: {
        content: "Kolor: {{value}}",
      },
      isActive: {
        content: "Aktywny: {{value}}",
      },
      useCount: {
        content: "Użycia: {{value}}",
      },
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe ID ulubionego",
      },
      network: {
        title: "Błąd sieci",
        description: "Nie można połączyć się z serwerem",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Musisz być zalogowany, aby wyświetlić ten ulubiony",
      },
      forbidden: {
        title: "Zabronione",
        description: "Nie masz uprawnień do wyświetlenia tego ulubionego",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Ulubiony nie znaleziony",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się załadować ulubionego",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany, które zostaną utracone",
      },
      conflict: {
        title: "Konflikt",
        description: "Wystąpił konflikt podczas przetwarzania żądania",
      },
    },
    success: {
      title: "Sukces",
      description: "Ulubiony załadowany pomyślnie",
    },
  },
  patch: {
    title: "Aktualizuj ulubiony",
    titleShort: "Edytuj ulubiony",
    description: "Aktualizuj istniejącą ulubioną konfigurację",
    container: {
      title: "Edytuj ustawienia skilla",
    },
    backButton: {
      label: "Wróć do ulubionego",
    },
    deleteButton: {
      label: "Usuń ulubiony",
    },
    viewSkillButton: {
      label: "Zobacz skill",
    },
    reportButton: {
      label: "Zgłoś",
    },
    useThisSkillButton: {
      label: "Użyj tego skilla",
    },
    useThisModelButton: {
      label: "Użyj tego modelu",
    },
    currentlyActiveButton: {
      label: "Obecnie aktywne",
    },
    signupPrompt: {
      title: "Dostosuj osobowość skilla",
      description:
        "Edytuj prompt systemowy i zachowanie skilla. Zarejestruj się, aby rozpocząć.",
      backButton: "Wstecz",
      signupButton: "Utwórz konto",
      loginButton: "Zaloguj się",
    },
    saveButton: {
      label: "Zapisz",
      loadingText: "Zapisywanie...",
    },
    saveAndUseButton: {
      label: "Zapisz i Użyj",
      loadingText: "Zapisywanie i aktywacja...",
      notSaved:
        "Nie udało się zapisać, więc ten tryb nie jest jeszcze włączony. Twoje zmiany nadal tu są. Spróbuj ponownie.",
    },
    id: {
      label: "ID ulubionego",
    },
    skillId: {
      label: "Skill",
      description:
        'ID umiejętności. „skillSlug" dla domyślnego wariantu, „skillSlug__variantId" dla konkretnego wariantu.',
    },
    customVariantName: {
      label: "Etykieta",
      description:
        "Własna nazwa dla tego wariantu (pozostaw puste, aby użyć domyślnej)",
    },
    chatModel: {
      label: "Model czatu",
      placeholder: "Jak w skillu",
    },
    voice: {
      label: "Głos AI",
      description: "Wybierz głos dla swojego asystenta AI",
      placeholder: "Jak w skillu",
    },
    sttModel: {
      label: "Model mowy na tekst",
      description: "Model używany do rozpoznawania mowy",
      placeholder: "Jak w skillu",
    },
    imageVisionModel: {
      label: "Model wizji obrazu",
      description: "Model używany do analizy obrazów",
      placeholder: "Jak w skillu",
    },
    videoVisionModel: {
      label: "Model wizji wideo",
      description: "Model używany do analizy wideo",
      placeholder: "Jak w skillu",
    },
    audioVisionModel: {
      label: "Model wizji audio",
      description: "Model używany do analizy audio",
      placeholder: "Jak w skillu",
    },
    imageGenModel: {
      label: "Model generowania obrazów",
      description: "Model do generowania obrazów",
      placeholder: "Jak w skillu",
    },
    musicGenModel: {
      label: "Model generowania muzyki",
      description: "Model do generowania muzyki",
      placeholder: "Jak w skillu",
    },
    videoGenModel: {
      label: "Model generowania wideo",
      description: "Model do generowania wideo",
      placeholder: "Jak w skillu",
    },
    mode: {
      label: "Tryb wyboru",
    },
    modelSelection: {
      title: "Wybór modelu",
      label: "Wybór modelu",
      description:
        "Wybierz sposób wyboru modelu AI - wybierz konkretny model lub pozwól systemowi wybrać na podstawie filtrów",
    },
    selectionType: {
      label: "Typ wyboru",
      characterBased: "Na podstawie skilla",
      manual: "Konkretny model",
      filters: "Kryteria filtrowania",
    },
    intelligence: {
      label: "Poziom inteligencji",
    },
    minIntelligence: {
      label: "Minimalna inteligencja",
      description:
        "Minimalny poziom inteligencji/możliwości wymagany dla modelu",
    },
    maxIntelligence: {
      label: "Maksymalna inteligencja",
      description:
        "Maksymalny poziom inteligencji/możliwości dozwolony dla modelu",
    },
    minPrice: {
      label: "Minimalna cena",
      description: "Minimalny koszt kredytów na wiadomość",
    },
    maxPrice: {
      label: "Maksymalna cena",
    },
    minContent: {
      label: "Minimalny poziom treści",
      description: "Minimalny poziom moderacji treści dla modelu",
    },
    maxContent: {
      label: "Maksymalny poziom treści",
      description: "Maksymalny poziom moderacji treści dla modelu",
    },
    content: {
      label: "Poziom treści",
    },
    preferredStrengths: {
      label: "Preferowane mocne strony",
      description: "Możliwości i mocne strony modelu do preferowania",
    },
    ignoredWeaknesses: {
      label: "Ignorowane słabe strony",
      description: "Słabe strony modelu do ignorowania lub akceptowania",
    },
    manualModelId: {
      label: "Model ręczny",
    },
    isActive: {
      label: "Aktywny",
    },
    position: {
      label: "Pozycja",
    },
    color: {
      label: "Kolor",
      description: "Niestandardowy kolor dla tego ulubionego",
    },
    customIcon: {
      label: "Niestandardowa ikona",
      description: "Niestandardowa ikona dla tego ulubionego",
    },
    icon: {
      label: "Niestandardowa ikona",
      description: "Zastąp domyślną ikonę skilla dla tego slotu ulubionych",
    },
    compactTrigger: {
      label: "Próg kompresji (tokeny)",
      description:
        "Liczba tokenów wyzwalająca automatyczną kompresję rozmowy. Null = skill lub domyślna globalna.",
    },
    availableTools: {
      label: "Dozwolone narzędzia",
      description:
        "Zastąp narzędzia dla tego slotu. Każdy wpis wymaga toolId. Null = skill lub ustawienia globalne.",
    },
    pinnedTools: {
      label: "Przypięte narzędzia",
      description:
        "Zastąp przypięte narzędzia paska narzędzi dla tego slotu. Null = skill lub ustawienia globalne.",
    },
    deniedTools: {
      label: "Zablokowane narzędzia",
      description:
        "Zablokuj określone narzędzia dla tego slotu - dodatkowo do listy blokad skilla. Te narzędzia nie mogą być wywoływane niezależnie od innych ustawień.",
      clearAll: "Wyczyść wszystko",
      noToolsFound: "Nie znaleziono narzędzi",
      blockedNote:
        "Zablokowane narzędzia nie mogą być wywoływane niezależnie od innych ustawień.",
      searchPlaceholder: "Szukaj narzędzi...",
      blocked: "zablokowane",
    },
    promptAppend: {
      label: "Dołączenie do promptu",
      description:
        "Dodatkowe instrukcje dołączane do systemowego promptu skilla tylko dla tego slotu. Pozwala spersonalizować zachowanie AI bez zmiany wspólnego skilla.",
      placeholder: "np. Zawsze odpowiadaj w przyjaznym, swobodnym tonie.",
    },
    memoryEnabled: {
      label: "Pamięć",
      description:
        "AI korzysta z tego, co wie o Tobie z innych czatów, i zapamiętuje nowe rzeczy.",
      offDescription:
        "AI nie używa tu ani nie zapisuje niczego o Tobie. To, co już zapisane, zostaje.",
    },
    memoryLimit: {
      label: "Pamięć na odpowiedź (tokeny)",
      description:
        "Ile tokenów z zapisanych notatek trafia do każdej odpowiedzi. Model i długość rozmowy mogą to ograniczyć. Null oznacza domyślne 7500.",
    },
    changeSkill: {
      label: "Zmień skill",
    },
    modifySkill: {
      label: "Modyfikuj skill",
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Sprawdź wprowadzone dane i spróbuj ponownie",
      },
      network: {
        title: "Błąd sieci",
        description: "Nie można połączyć się z serwerem",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Musisz być zalogowany, aby zaktualizować ten ulubiony",
      },
      forbidden: {
        title: "Zabronione",
        description: "Nie masz uprawnień do aktualizacji tego ulubionego",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Ulubiony nie znaleziony",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się zaktualizować ulubionego",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany, które zostaną utracone",
      },
      conflict: {
        title: "Konflikt",
        description: "Wystąpił konflikt podczas aktualizacji ulubionego",
      },
    },
    slotOverride: {
      label: "Nadpisanie dla tego slotu",
    },
    globalDefault: {
      label: "Mój domyślny (zapasowy)",
    },
    success: {
      title: "Sukces",
      description: "Ulubiony zaktualizowany pomyślnie",
    },
  },
  delete: {
    title: "Usuń ulubiony",
    titleShort: "Usuń ulubiony",
    description: "Usuń ulubioną konfigurację",
    container: {
      title: "Usuń ulubiony",
      description: "Trwale usuń tę ulubioną konfigurację",
    },
    backButton: {
      label: "Anuluj",
    },
    actions: {
      delete: "Usuń ulubiony",
      deleting: "Usuwanie ulubionego...",
    },
    id: {
      label: "ID ulubionego",
      description: "Slug lub przyjazne ID ulubionego do usunięcia",
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe ID ulubionego",
      },
      network: {
        title: "Błąd sieci",
        description: "Nie można połączyć się z serwerem",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Musisz być zalogowany, aby usunąć ten ulubiony",
      },
      forbidden: {
        title: "Zabronione",
        description: "Nie masz uprawnień do usunięcia tego ulubionego",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Ulubiony nie znaleziony",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się usunąć ulubionego",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany, które zostaną utracone",
      },
      conflict: {
        title: "Konflikt",
        description: "Nie można usunąć ulubionego z powodu konfliktu",
      },
    },
    success: {
      title: "Sukces",
      description: "Ulubiony usunięty pomyślnie",
    },
  },
};
