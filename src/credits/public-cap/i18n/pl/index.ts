import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    publicCap: "public-cap",
    admin: "admin",
  },
  get: {
    perDayUnit: "kredytów/dzień",
    lead: "Odwiedzający",
    ip: "Adres IP",
    globalCap: "Dzienny limit osiągnięty",
    leadCap: "Limit odwiedzającego osiągnięty",
    ipCap: "Limit IP osiągnięty",
    singleRequest: "Zapytanie za drogie",
    taper: "Ograniczenie: zaproponowano lżejszy model",
    highDemandCap: "Limit przy dużym obciążeniu (stary)",
    tierLimit: "Dzienny limit poziomu osiągnięty",
    slotFull: "Godzinna pula wyczerpana",
    stagePrompt: "Godzina obciążona: komunikaty włączone",
    stageLimited: "Godzina obciążona: limity dzienne włączone",
    stageSlotFull: "Pula godzinowa zużyta",
    slotStepFull: "Etap godziny wyczerpany",
    slotReopenWait: "Czeka na swoją minutę startu",
    newcomersFirst: "Czeka za nowymi",
    planRoom: "Dzień poniżej planu: powracający czeka",
    planNewHour: "Nowi: dziesiąta część na tę godzinę wykorzystana",
    planEvening: "Odłożone na wieczór",
    newPeopleHour: "Nowi, ostatnie 60 minut: najwyżej dziesiąta część dnia",
    planHint:
      "Powracający mogą teraz wykorzystać {{percent}}% swojego limitu dziennego",
    newcomerOnly: "Zarezerwowane dla nowych",
    failClosed: "Zablokowane, sprawdzenie limitu nie powiodło się",
    poolReserved: "Kredyty zarezerwowane",
    threshold50: "Zużyto 50% limitu (stare)",
    threshold80: "Zużyto 80% limitu",
    threshold100: "Limit wyczerpany",
    other: "Inne",
    changeCap: "Zmień limit",
    limits: "Limity",
    capHint: "Wspólny dla wszystkich odwiedzających bez płatnego planu",
    usedOfCap: "Zużyto {{used}} z {{cap}}",
    exceededHint: "Darmowi odwiedzający są zablokowani do dziennego resetu.",
    resetAt: "Ostatni reset {{time}}",
    title: "Pobierz publiczny dzienny limit",
    titleShort: "Dzienny limit",
    description:
      "Wyświetl dzisiejsze globalne wydatki i limit darmowych kredytów",
    container: {
      title: "Publiczny dzienny limit darmowych kredytów",
      description:
        "Globalny dzienny limit wydatków dla użytkowników niepłacących",
    },
    spendToday: {
      content: "Wydano dziś",
    },
    capAmount: {
      content: "Dzienny limit",
    },
    allFreeUse: {
      content: "Wszystkie darmowe kredyty dziś, razem z kupującymi",
    },
    freeUseSplit: "Osoby bez planu {{people}}, kupujący {{buyers}}",
    poolReduced:
      "Kupujący zużyli tyle, że reszta ma dziś {{pool}} zamiast {{cap}}",
    remainingToday: {
      content: "Pozostało dziś",
    },
    percentUsed: {
      content: "wykorzystania",
    },
    lastResetAt: {
      content: "Ostatni reset",
    },
    capExceeded: {
      content: "Limit przekroczony",
    },
    perLeadCap: { content: "Limit na leada" },
    perIpCap: { content: "Limit na IP" },
    stage: { content: "Etap w tej godzinie" },
    slotHourUtc: { content: "Godzina puli (UTC)" },
    slotBudget: { content: "Budżet godzinowy" },
    slotCarryOver: { content: "Przeniesienie" },
    slotAvailable: { content: "Dostępne w tej godzinie" },
    slotSpend: { content: "Wydane w tej godzinie" },
    slotPressurePercent: { content: "Obciążenie puli" },
    nextSlotAt: { content: "Następna pula" },
    slotReleased: { content: "Dotąd udostępniono" },
    slotReleaseStep: { content: "Etap udostępniania" },
    nextReleaseAt: { content: "Następny etap" },
    stageSwitchedAt: { content: "Etap od" },
    stageThresholds: { content: "Progi etapów" },
    tierDailyLimits: { content: "Dzienne limity wg poziomu" },
    funnel: { content: "Konwersja wg etapu" },
    stages: {
      normal: "Normalny",
      prompt: "Obciążenie: komunikaty",
      limited: "Obciążenie: limity dzienne",
      slotFull: "Pula pełna",
      exhausted: "Dzień wykorzystany",
    },
    slotTitle: "Pula od {{from}} do {{to}}",
    slotUsed: "{{spend}} z {{available}} ({{percent}}%)",
    slotSplit: "Budżet {{budget}} + przeniesienie {{carry}}",
    slotRelease:
      "Etap {{step}} z {{steps}}: udostępniono {{released}}, następny o {{time}}",
    stageHint:
      "Komunikaty od {{prompt}}%, limity dzienne od {{limited}}%, pauza od {{full}}%",
    phaseSwitchedAt: "Etap od {{time}}",
    tierLimitsHint:
      "Limity dzienne przy obciążeniu: gość {{guest}}, konto {{account}}, newsletter {{newsletter}}",
    newcomersFirstHint:
      "Nowi mają pierwszeństwo od {{from}} do {{until}}: gdy godzina jest pełna, czeka ten, kto zużył dziś co najmniej {{credits}} kredytów",
    funnelCols: {
      stage: "Etap",
      visitors: "Odwiedzający",
      clicked: "Kliknięcia",
      dismissed: "Zamknięcia",
      notify: "Prośby o e-mail (wysłane)",
      signups: "Rejestracje",
      newsletter: "Newsletter",
      checkouts: "Przejścia do płatności",
    },
    funnelHint:
      "Odwiedzający, którzy w tym etapie zobaczyli komunikat lub kartę. Konwersja liczy się, gdy krok nastąpił po pierwszym komunikacie.",
    topSpenders: { content: "Najwięksi darmowi użytkownicy dziś" },
    recentEvents: { content: "Ostatnie zdarzenia limitu" },
    noData: "Dziś jeszcze nic.",
    success: {
      title: "Status limitu pobrany",
      description:
        "Status dziennego limitu darmowych kredytów pobrany pomyślnie",
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry żądania",
      },
      network: {
        title: "Błąd sieci",
        description: "Połączenie sieciowe nie powiodło się",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Wymagane uwierzytelnienie",
      },
      forbidden: {
        title: "Zabronione",
        description: "Wymagany dostęp administratora",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Konfiguracja limitu nie została znaleziona",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się pobrać statusu limitu",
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
        description: "Wystąpił konflikt zasobów",
      },
    },
  },
  settings: {
    rule: "Kto dostaje odpowiedź",
    ruleHint:
      "Najpierw nowi: pierwsza odpowiedź, dopóki dzień ma kredyty, pozostali według tego, co zostało. Według godzin: zasady do stycznia 2027.",
    rules: {
      plan: "Najpierw nowi",
      hours: "Według godzin (stare zasady)",
    },
    visitorLimits: "Limity na odwiedzającego i IP",
    pacing: "Rozkład budżetu",
    alerts: "Alerty e-mail",
    hourlyWeights: "Wagi godzinowe (UTC)",
    promptPercent: "Pokaż podpowiedzi przy (%)",
    limitedPercent: "Włącz limity poziomów przy (%)",
    slotFullPercent: "Wstrzymaj darmowy dostęp przy (%)",
    guestDailyLimit: "Gość (kredyty/dzień)",
    accountDailyLimit: "Konto (kredyty/dzień)",
    newsletterDailyLimit: "Newsletter (kredyty/dzień)",
    exhaustedPercent: "Pula wyczerpana, gdy zostaje (%)",
    taperStartPercent: "Zacznij ograniczać przy dziennym zużyciu (%)",
    taperRequestPercent: "Na żądanie po ograniczeniu (% reszty)",
    taperMinCredits: "Minimalny próg żądania (kredyty)",
    newcomersFirst: "Nowi mają pierwszeństwo",
    newcomersFirstNote:
      "Gdy godzina jest pełna, czeka ten, kto zużył już dziś tyle darmowych kredytów. Kupujący nigdy nie czekają. Zostaw obie daty puste, aby wyłączyć.",
    newcomersFirstFrom: "Początek",
    newcomersFirstUntil: "Koniec",
    newcomersFirstCredits: "Nowy poniżej (kredyty dzisiaj)",
    newcomersFirstError:
      "Podaj początek i koniec. Koniec musi być po początku.",
    hourlyAlertEnabled: "E-mail po wyczerpaniu puli godzinowej",
    hourlyDigestHours: "Godziny między podsumowaniami",
    pool: "Wspólna pula i ograniczanie",
    weightsHint:
      "Wagi są przeliczane na 100%. Każda godzina pokazuje faktyczny udział i kredyty przed przeniesieniem.",
    weightsError: "Co najmniej jedna waga musi być większa od zera.",
    weightRange: "Wpisz 24 wagi od 0 do 100.",
    stageError:
      "Próg podpowiedzi musi być niższy od progu limitów, a próg limitów nie może przekraczać progu wstrzymania.",
    hourPreview: "{{percent}}% · {{credits}} kredytów",
    reset: "Przywróć ustawienia domyślne",
    resetHint: "Zapisz, aby zastosować wartości domyślne.",
    saved: "Zapisano ustawienia darmowego dostępu",
  },
  post: {
    perDayUnit: "kredytów dziennie",
    back: "Wróć",
    decrease: "Zmniejsz o 100",
    increase: "Zwiększ o 100",
    title: "Zaktualizuj publiczny dzienny limit",
    titleShort: "Zmień limit",
    description:
      "Zaktualizuj globalny dzienny limit kredytów dla użytkowników niepłacących",
    capAmount: {
      label: "Dzienny limit (kredyty)",
      description:
        "Maksymalna liczba kredytów, które użytkownicy niepłacący mogą łącznie wydać dziennie",
      placeholder: "np. 500",
    },
    perLeadCap: {
      label: "Dzienny limit na leada (kredyty)",
      description: "Ile darmowych kredytów może zużyć jeden gość dziennie",
      placeholder: "np. 20",
    },
    perIpCap: {
      label: "Dzienny limit na IP (kredyty)",
      description: "Ile darmowych kredytów może zużyć jedno IP dziennie",
      placeholder: "np. 40",
    },
    message: {
      content: "Wynik",
    },
    success: {
      title: "Limit zaktualizowany",
      description: "Dzienny limit zaktualizowany pomyślnie",
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description:
          "Ustaw każdy limit powyżej 0 i poniżej 10 miliardów kredytów.",
      },
      network: {
        title: "Błąd sieci",
        description: "Połączenie sieciowe nie powiodło się",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Wymagane uwierzytelnienie",
      },
      forbidden: {
        title: "Zabronione",
        description: "Wymagany dostęp administratora",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Konfiguracja limitu nie została znaleziona",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się zaktualizować limitu",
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
        description: "Wystąpił konflikt zasobów",
      },
    },
  },
  repository: {
    capAmountOverflow: "Jeden z limitów jest za wysoki. Wpisz niższą wartość.",
    capUpdated: "Dzienny limit ustawiony na {{capAmount}} kredytów",
    heldByRunningReply:
      "Trwające żądania nadal blokują twoje kredyty. Poczekaj, aż się zakończą, i wyślij ponownie.",
    capUnavailable:
      "Darmowe kredyty są chwilowo niedostępne. Spróbuj ponownie później.",
    getCapFailed: "Nie udało się pobrać konfiguracji limitu darmowych kredytów",
    updateCapFailed: "Nie udało się zaktualizować limitu darmowych kredytów",
    incrementFailed: "Nie udało się zarejestrować wydatków darmowych kredytów",
  },
};
