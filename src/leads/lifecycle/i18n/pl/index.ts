import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Lifecycle",
  enums: {
    journey: {
      unpaidSignup: "Rejestracja bez płatności",
      firstChat: "Zarejestrowany, bez czatu",
      outOfCredits: "Darmowe kredyty zużyte",
      whatsNew: "7 dni bez aktywności",
      winBack: "30 dni bez aktywności",
      customerCheckin: "Aktywna subskrypcja: pytania o feedback",
      lapsedWinback: "Płacił wcześniej, 14 dni ciszy",
      newsletterInvite: "Newsletter, bez konta",
    },
    enrollmentStatus: {
      active: "Aktywny",
      completed: "Ukończony",
      exited: "Zakończony",
    },
    exitReason: {
      goalMet: "Cel osiągnięty",
      unsubscribed: "Wypisany",
      suppressed: "Zablokowany",
      ineligible: "Już niekwalifikujący się",
      sendFailed: "Wysyłka nieudana",
    },
    sendStatus: {
      pending: "Oczekuje",
      sent: "Wysłano",
    },
    template: {
      signupDay7: "Dopytaj, aż dostaniesz konkret",
      signupDay3: "To samo pytanie, inny model",
      signupDay1: "Zapytaj o to, o co zwykle nie pytasz",
      firstChatPrompts: "Pierwszy czat: trzy prompty",
      firstChatSkills: "Pierwszy czat: zaczyna umiejętność",
      outOfCredits: "Brak kredytów: plany",
      whatsNew: "Co nowego",
      winBack: "Powrót: ostatni mail",
      paymentFailed: "Płatność nieudana",
      customerLikes: "Klient: co działa",
      customerBuildNext: "Klient: co budować",
      lapsedWinback: "Były klient: dlaczego przestał",
      inviteSignup: "Zaproszenie: załóż konto",
      inviteReminder: "Zaproszenie: przypomnienie",
    },
  },
  errors: {
    unauthorized: {
      title: "Brak autoryzacji",
      description: "Wymagany dostęp administratora",
    },
    forbidden: { title: "Zabronione", description: "Brak uprawnień" },
    server: {
      title: "Błąd serwera",
      description: "Operacja lifecycle nie powiodła się",
    },
    unknown: {
      title: "Nieznany błąd",
      description: "Wystąpił nieznany błąd",
    },
    validation: {
      title: "Nieprawidłowe dane",
      description: "Sprawdź wartości i spróbuj ponownie",
    },
    notFound: { title: "Nie znaleziono", description: "Nie znaleziono" },
    conflict: { title: "Konflikt", description: "Konflikt" },
    network: { title: "Błąd sieci", description: "Błąd sieci" },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Niezapisane zmiany",
    },
  },
  emails: {
    signupDay7: {
      subject: "Dopytaj, aż dostaniesz konkret",
      preview: "Wróć do rozmowy i drąż temat.",
      intro:
        "Otwórz jeden ze swoich czatów i zapytaj: „Co pomijasz? Co mogłoby zmienić twoją odpowiedź?” Najlepiej z modelem bez cenzury.",
      cta: "Otwórz moje czaty",
    },
    signupDay3: {
      subject: "To samo pytanie, inny model",
      preview: "Porównaj dwie odpowiedzi w jednym czacie.",
      intro:
        "Zapytaj model bez cenzury: „Co najmocniej przemawia przeciwko mojemu pomysłowi?” Potem zmień model w tym samym czacie i powtórz pytanie. Zobacz, co wyłapie jeden, a co przeoczy drugi.",
      cta: "Porównaj modele",
    },
    signupDay1: {
      subject: "Zapytaj o to, o co zwykle nie pytasz",
      preview: "Model bez cenzury odpowie wprost.",
      intro:
        "Wybierz w czacie model bez cenzury i zadaj pytanie, które zwykle zostawiasz dla siebie. Darmowe kredyty już czekają na Twoim koncie.",
      cta: "Otwórz czat",
    },
    greeting: "Cześć,",
    greetingNamed: "Cześć {{name}},",
    signoff: "Zespół unbottled.ai",
    senderName: "unbottled.ai",
    unsubscribeText: "Wypisz się:",
    ctaLine: "{{text}}: {{url}}",
    footerAccount: "Dostajesz tę wiadomość, bo masz konto w unbottled.ai.",
    footerAccountLink: "Nie chcę więcej tych maili",
    footerBilling: "To powiadomienie o płatności za Twoją subskrypcję.",
    newModels: {
      one: "nowy model",
      few: "nowe modele",
      many: "nowych modeli",
      other: "nowego modelu",
    },
    tier: {
      mainstream: "Mainstream",
      open: "Open source",
      uncensored: "Bez cenzury",
    },
    firstChatPrompts: {
      subject: "Zadaj pytanie, którego inne AI nie ruszą",
      preview: "Trzy pierwsze wiadomości. Skopiuj, wklej, wyślij. Bez karty.",
      intro:
        "Twoje konto działa, a czat wciąż stoi pusty. Weź jedną z tych wiadomości, wklej i wyślij.",
      uncensoredTitle: "1. Zapytaj o to, przed czym wielkie AI uciekają",
      uncensoredPrompt:
        "„Broń stanowiska, którego nigdy nie odważyłbyś się bronić. Na całego, bez zastrzeżeń.” Wybierz jeden z {{uncensoredCount}} modeli bez cenzury. Raz potwierdzasz, że masz ukończone 18 lat, a dalej decydujesz Ty.",
      mainstreamTitle: "2. Niech giganci się zmierzą",
      mainstreamPrompt:
        "„Zaplanuj tani weekend w Lizbonie. Gdzie zjeść, co sobie odpuścić.” Zapytaj GPT, potem w tym samym wątku przełącz na Claude albo Gemini. Porównaj.",
      mediaTitle: "3. Stwórz obraz",
      mediaPrompt:
        "„Lis w czerwonym szaliku na zaśnieżonej ulicy Tokio nocą, zdjęcie analogowe.” Jeden prompt, jeden obraz.",
      body: "Darmowe kredyty już czekają na Twoim koncie i odnawiają się co miesiąc. Bez karty.",
      cta: "Zaczynam pierwszy czat",
      ps: "P.S. Utknąłeś? Odpisz na tego maila. Każdą wiadomość czyta człowiek.",
    },
    firstChatSkills: {
      subject: "Pusty czat? Niech skill zacznie pierwszy.",
      preview: "Postacie i specjaliści gotowi, zanim napiszesz choć słowo.",
      intro:
        "Puste okno to najtrudniejszy moment. Skill daje czatowi zadanie, głos i model, zanim napiszesz choć słowo.",
      characterTitle: "Postacie",
      characterBody:
        "Towarzysze, partnerzy do roleplayu, bezlitośnie szczerzy krytycy. Każda postać trzyma się własnego głosu i żadna nie prawi Ci kazań.",
      specialistTitle: "Specjaliści",
      specialistBody:
        "Programista, redaktor, researcher. Każdy ma własne instrukcje, model i narzędzia.",
      body: "Wybierz jeden. Napisz „cześć”. Zobacz, dokąd Cię to zaprowadzi.",
      cta: "Wybierz skilla",
    },
    outOfCredits: {
      subject: "Kredyty na wyczerpaniu. Darmowe wracają {{resetDate}}.",
      preview:
        "Nic nie przepada. Twoje wątki czekają tam, gdzie je zostawiłeś.",
      intro:
        "Zużyłeś prawie wszystkie kredyty. Darmowe kredyty na nowy miesiąc wracają {{resetDate}}. Wątki, skille i ustawienia zostają dokładnie tak, jak są.",
      body: "Najtańsze modele mogą jeszcze pociągnąć na tym, co zostało.",
      cta: "Zobacz moje kredyty",
      plansLink: "Zobacz plany",
    },
    paymentFailed: {
      subject: "Płatność nie przeszła. Plan działa do {{graceDate}}.",
      preview:
        "Naprawisz to w minutę: zatwierdź płatność, użyj innej karty albo zapłać kryptowalutą.",
      intro:
        "Ostatnia płatność za subskrypcję nie przeszła. Twój plan działa do {{graceDate}}.",
      body: "Załatw to przed tym dniem i nic się nie zmieni. Na stronie konta zatwierdzisz płatność, jeśli bank ją wstrzymał, zapłacisz inną kartą albo przejdziesz na kryptowaluty. Potrzebujesz kredytów od razu? W okresie przejściowym działa jednorazowy pakiet.",
      cta: "Naprawiam płatność",
      ps: "P.S. Już załatwione? To zignoruj tego maila.",
    },
    customerLikes: {
      subject: "Tydzień z nami. Co działa, a co się sypie?",
      preview:
        "Dwa pytania. Jedna linijka odpowiedzi. Przydatny feedback to {{feedbackCredits}} kredytów.",
      intro:
        "Od tygodnia masz u nas plan. Dzięki, że wspierasz AI, które nie ucieka od trudnych pytań. Dwa pytania:",
      likeTitle: "Co Ci się podoba?",
      likeBody:
        "Model, funkcja, moment, w którym zaskoczyło. Powiedz, czego mamy nie ruszać.",
      missingTitle: "Co nie działa albo czego brakuje?",
      missingBody:
        "Błąd, odmowa, której się nie spodziewałeś, opcja bez sensu. Nie bądź uprzejmy.",
      body: "Kliknij „odpowiedz”, wystarczy jedna linijka. Za przydatny feedback dostajesz {{feedbackCredits}} kredytów.",
      cta: "Wyślij feedback",
    },
    customerBuildNext: {
      subject: "Ty płacisz. Ty wybierasz, co budujemy dalej.",
      preview:
        "Jedno pytanie, jedna linijka. Przydatne pomysły to {{feedbackCredits}} kredytów.",
      intro:
        "Wspierasz nas od ponad miesiąca. Dzięki Twojemu planowi odpowiedzi zostają bez cenzury, więc masz głos w tym, co będzie dalej.",
      body: "Gdybyśmy mieli zbudować dla Ciebie jedną rzecz, co by to było? Model, funkcja, poprawka. Odpisz w jednej linijce. Za przydatne pomysły dostajesz {{feedbackCredits}} kredytów.",
      cta: "Wyślij pomysł",
    },
    lapsedWinback: {
      subject: "Odszedłeś. Powiedz dlaczego, zniesiemy to.",
      preview:
        "Jedna linijka wystarczy. Przydatny feedback to {{feedbackCredits}} kredytów.",
      intro:
        "Zapłaciłeś za unbottled.ai, a potem zapadła cisza. Jeśli Cię zawiedliśmy, chcemy to usłyszeć prosto z mostu.",
      body: "Odpisz: cena, brakujący model, błąd, odmowa, cokolwiek. Wystarczy jedna linijka. Za przydatny feedback dostajesz {{feedbackCredits}} kredytów.",
      cta: "Powiedz nam dlaczego",
      newsPs:
        "P.S. Od Twojego odejścia dodaliśmy {{newModelCount}} {{newModelsPhrase}}, w tym {{modelList}}.",
      newsPsAll: "P.S. Od Twojego odejścia doszły: {{modelList}}.",
    },
    whatsNew: {
      subject: "{{newModelCount}} {{newModelsPhrase}} na Twój powrót",
      subjectOne: "Nowe, odkąd Cię nie było: {{newModelName}}",
      preview:
        "Już są w wyborze modeli. Zmień w trakcie czatu, historia zostaje.",
      intro:
        "Pod Twoją nieobecność dodaliśmy {{newModelCount}} {{newModelsPhrase}}. Najnowsze:",
      introOne: "Pod Twoją nieobecność dodaliśmy jeden model:",
      body: "Otwórz dowolny wątek i zmień model. Historia zostaje.",
      bodyMore:
        "Do tego jeszcze {{moreCount}}. Zmieniasz model w trakcie rozmowy, a historia zostaje.",
      cta: "Wypróbuj nowości",
      introAll:
        "Pod Twoją nieobecność dodaliśmy {{newModelCount}} {{newModelsPhrase}}:",
    },
    whatsNewQuiet: {
      subject: "Zadaj dwóm AI to samo pytanie. Jedno spęka.",
      preview: "Zmieniaj modele w jednym czacie i porównuj odpowiedzi.",
      intro:
        "Szybki eksperyment: zapytaj model mainstreamowy o coś drażliwego, a potem w tym samym wątku przełącz na model bez cenzury.",
      compareTitle: "Ten sam wątek, inny model",
      compareBody:
        "Pytasz raz, zmieniasz model, porównujesz. Od razu widać, kto się wykręca, a kto odpowiada.",
      body: "Twoje wątki są tam, gdzie je zostawiłeś.",
      cta: "Zrób eksperyment",
    },
    winBack: {
      subject: "Miesiąc ciszy. Czego zabrakło?",
      preview:
        "Wystarczy jedna linijka. Przydatny feedback to {{feedbackCredits}} kredytów.",
      intro:
        "Twój ostatni czat był ponad miesiąc temu. Pytamy wprost: czego zabrakło? Odpisz, wystarczy jedna linijka. Czytamy każdą odpowiedź, a za przydatny feedback dostajesz {{feedbackCredits}} kredytów.",
      body: "Twoje konto i wątki wciąż są na miejscu, darmowe kredyty odnawiają się co miesiąc, a kiedy wrócisz, nikt tu nie będzie prawił Ci kazań.",
      cta: "Napisz, czego zabrakło",
      newsPs:
        "P.S. Od Twojej ostatniej wizyty dodaliśmy {{newModelCount}} {{newModelsPhrase}}, w tym {{modelList}}.",
      newsPsAll: "P.S. Od Twojej ostatniej wizyty doszły: {{modelList}}.",
    },
    inviteSignup: {
      subject: "Czytasz o AI bez cenzury. Pora z niego skorzystać.",
      preview:
        "Darmowe konto, do {{freeCreditsMax}} kredytów miesięcznie. Bez karty.",
      intro:
        "Dostajesz nasz newsletter. Aplikacja jest o krok: {{modelCount}} modeli do czatu, od mainstreamu po modele bez cenzury, a o filtrach decydujesz Ty.",
      guestTitle: "Bez konta: {{freeCreditsGuest}} kredytów miesięcznie",
      guestBody: "Wystarczy, żeby przetestować kilka modeli.",
      accountTitle:
        "Darmowe konto: {{freeCreditsSignedIn}} kredytów miesięcznie",
      accountBody: "Twoje wątki zapisane, na każdym urządzeniu.",
      newsletterTitle:
        "Konto + newsletter: {{freeCreditsMax}} kredytów miesięcznie",
      newsletterBody: "Zostaw newsletter włączony na koncie i bonus jest Twój.",
      body: "Bez karty. Darmowe kredyty włączają się po potwierdzeniu adresu e-mail.",
      cta: "Zakładam darmowe konto",
    },
    inviteReminder: {
      subject: "Ostatni raz: {{freeCreditsMax}} darmowych kredytów co miesiąc",
      preview:
        "{{freeCreditsMax}} zamiast {{freeCreditsGuest}} kredytów miesięcznie. Bez karty.",
      intro:
        "Ostatnie przypomnienie. Darmowe konto z włączonym newsletterem dostaje {{freeCreditsMax}} kredytów co miesiąc. Bez konta: {{freeCreditsGuest}}.",
      body: "Minuta roboty. Bez karty. Bez kazań.",
      cta: "Zakładam darmowe konto",
      ps: "P.S. To ostatnie przypomnienie. Newsletter przychodzi dalej jak zwykle.",
    },
  },
  emailTemplates: {
    category: "Journeys lifecycle",
    preview: {
      name: {
        label: "Imię",
        description: "Imię w powitaniu. Puste = ogólne powitanie.",
      },
    },
    firstChatPrompts: {
      name: "Lifecycle: pierwszy czat",
      description:
        "Serwis. 24 h po rejestracji, zweryfikowane konto, jeszcze bez czatu. Trzy gotowe pierwsze wiadomości.",
    },
    firstChatSkills: {
      name: "Lifecycle: pierwszy czat, umiejętności",
      description:
        "Serwis. Dzień 5, wciąż bez czatu. Umiejętności dają czatowi zadanie.",
    },
    outOfCredits: {
      name: "Lifecycle: brak kredytów",
      description:
        "Serwis. Darmowe kredyty na miesiąc zużyte, bez płatności. Data odnowienia i plany.",
    },
    paymentFailed: {
      name: "Lifecycle: płatność nieudana",
      description:
        "Transakcyjny. Subskrypcja zaległa: jeden mail na nieudaną płatność, plan aktywny do końca okresu karencji.",
    },
    customerLikes: {
      name: "Lifecycle: pytanie do klienta",
      description:
        "Serwis. Aktywna subskrypcja, 7 dni planu. Sama prośba o feedback, odpowiedź mailem, kredyty za feedback jak w stopce.",
    },
    customerBuildNext: {
      name: "Lifecycle: co budować dalej",
      description:
        "Serwis. Aktywna subskrypcja, około 5 tygodni. Pyta, co zbudować jako następne.",
    },
    lapsedWinback: {
      name: "Lifecycle: byli klienci",
      description:
        "Marketing. Płacił wcześniej, bez aktywnego planu, 14 dni ciszy. Pyta o powód, pokazuje nowe modele.",
    },
    whatsNew: {
      name: "Lifecycle: co nowego",
      description:
        "Marketing. 7 dni bez czatu. Modele dodane od ostatniego czatu.",
    },
    winBack: {
      name: "Lifecycle: powrót",
      description:
        "Marketing. 30 dni bez czatu. Ostatni mail ścieżki, pyta, czego zabrakło.",
    },
    inviteSignup: {
      name: "Lifecycle: zaproszenie z newslettera",
      description:
        "Potwierdzony subskrybent newslettera bez konta, 48 godz. po potwierdzeniu.",
    },
    inviteReminder: {
      name: "Lifecycle: przypomnienie o zaproszeniu",
      description: "Tydzień po zaproszeniu, nadal bez konta.",
    },
  },
  run: {
    post: {
      title: "Automatyczne kampanie e-mail",
      titleShort: "Uruchom lifecycle",
      description:
        "Dodaje kontakty spełniające warunki do kampanii i wysyła zaplanowane wiadomości. Wyłącznik awaryjny wstrzymuje oba działania.",
      container: {
        title: "Uruchom lifecycle",
        description:
          "Zapis i wysyłka. Obowiązuje wyłącznik awaryjny i limit częstotliwości.",
      },
      fields: {
        dryRun: {
          label: "Próba",
          description: "Nic nie rób, tylko raportuj",
        },
      },
      response: {
        paused: "Wstrzymane",
        enrolled: "Zapisani",
        sent: "Wysłane",
        exited: "Zakończone",
        deferred: "Odroczone",
        failed: "Nieudane",
      },
      success: {
        title: "Uruchomienie lifecycle zakończone",
        description: "Zaległe kroki journey zostały przetworzone",
      },
    },
  },
  settings: {
    post: {
      title: "Ustawienia lifecycle",
      titleShort: "Ustawienia lifecycle",
      description:
        "Wyłącznik awaryjny, limit częstotliwości, ograniczenie wysyłki i tryb zgód dla maili lifecycle.",
      container: {
        title: "Ustawienia lifecycle",
        description: "Puste pole zachowuje bieżącą wartość.",
      },
      fields: {
        paused: {
          label: "Wstrzymaj całą wysyłkę lifecycle",
          description: "Włączone = nic nie jest zapisywane ani wysyłane",
        },
        minHoursBetweenEmails: {
          label: "Min. godzin między mailami",
          description: "Limit na kontakt, łącznie z kampaniami",
        },
        maxSendsPerRun: {
          label: "Maks. maili na uruchomienie",
          description: "Ograniczenie dla każdego zaplanowanego uruchomienia",
        },
        autoEnrollWindowDays: {
          label: "Okno auto-zapisu (dni)",
          description:
            "Zaplanowane uruchomienie zapisuje tylko kontakty ze świeżym wyzwalaczem. Starsze idą przez backfill.",
        },
        requireUserMarketingConsent: {
          label: "Wymagaj zgody marketingowej od użytkowników",
          description:
            "Włączone = zarejestrowani użytkownicy potrzebują zgody marketingowej lub potwierdzonego zapisu do newslettera",
        },
      },
      response: {
        paused: "Wstrzymane",
        minHoursBetweenEmails: "Min. godzin między mailami",
        maxSendsPerRun: "Maks. maili na uruchomienie",
        autoEnrollWindowDays: "Okno auto-zapisu (dni)",
        requireUserMarketingConsent: "Zgoda marketingowa wymagana",
      },
      success: {
        title: "Ustawienia zapisane",
        description: "Ustawienia lifecycle obowiązują",
      },
    },
  },
  backfill: {
    post: {
      title: "Backfill lifecycle",
      titleShort: "Backfill",
      description:
        "Podgląd, potem zapis istniejących kwalifikujących się kontaktów do właściwego journey. Start od kroku 0, rozłożony w oknie wysyłki.",
      container: {
        title: "Zapisz istniejące kontakty",
        description: "Domyślnie próba. Gdy wstrzymane, nic nie jest wysyłane.",
      },
      fields: {
        dryRun: {
          label: "Próba",
          description: "Tylko liczy. Wyłącz, aby zapisać.",
        },
        spreadHours: {
          label: "Rozłóż na (godziny)",
          description: "Okno, na które rozkładamy pierwsze maile",
        },
      },
      response: {
        dryRunResult: "Próba",
        segments: "Segmenty",
        journey: "Journey",
        eligible: "Kwalifikujący się",
        alreadyEnrolled: "Już zapisani",
        enrolled: "Zapisani",
        autoEligible: "Zaplanowane uruchomienie by zapisało",
        heldSuppressed: "Wstrzymani: wypisani / bounce",
        heldPaid: "Wstrzymani: już płacący",
        heldNoConsent: "Wstrzymani: brak zgody marketingowej",
        heldUnverified: "Wstrzymani: niezweryfikowany e-mail",
        heldPendingNewsletter: "Wstrzymani: newsletter niepotwierdzony",
        heldInactiveAccount: "Wstrzymani: zablokowani / nieaktywni",
        heldNothingDue: "Wstrzymani: nic do wysłania (aktywni, mają kredyty)",
        heldMicrosoftDeliveryHold:
          "Wstrzymani: poczta do Microsoftu (Outlook, Hotmail, Live) czeka, aż nasz relay zacznie doręczać",
      },
      success: {
        title: "Backfill zakończony",
        description: "Liczby segmentów są w odpowiedzi",
      },
    },
  },
  overview: {
    get: {
      title: "Journeys lifecycle",
      titleShort: "Lifecycle",
      description:
        "Journeys, zapisy, wysyłki i konwersje. Wyłącznik awaryjny i backfill.",
      response: {
        paused: "Wstrzymane",
        minHoursBetweenEmails: "Min. godzin między mailami",
        maxSendsPerRun: "Maks. maili na uruchomienie",
        autoEnrollWindowDays: "Okno auto-zapisu (dni)",
        requireUserMarketingConsent: "Zgoda marketingowa wymagana",
        journeys: "Journeys",
        steps: "Kroki",
        enrolled: "Zapisani",
        active: "Aktywni",
        completed: "Ukończeni",
        exited: "Zakończeni",
        converted: "Skonwertowani",
        unsubscribed: "Wypisani",
        sent: "Wysłane",
        sent24h: "Wysłane (24h)",
        attributedPaid: "Płacący po zapisie",
      },
      success: {
        title: "Lifecycle wczytany",
        description: "Liczby journey wczytane",
      },
    },
  },
  widget: {
    title: "Journeys lifecycle",
    refresh: "Odśwież",
    pausedTitle: "Wstrzymane",
    pausedBody: "Nic nie jest zapisywane ani wysyłane.",
    liveTitle: "Aktywne",
    liveBody: "Zaległe maile wychodzą przy każdym uruchomieniu.",
    pause: "Wstrzymaj wszystko",
    resume: "Wznów wysyłkę",
    settings: "Ustawienia",
    backfill: "Backfill",
    capLine: "Limit: 1 mail na {{hours}} godz. Maks. {{max}} na uruchomienie.",
    consentOn: "Użytkownicy potrzebują zgody marketingowej.",
    consentOff: "Użytkownicy nie potrzebują zgody marketingowej.",
    noJourneys: "Brak journeys.",
    stepsLine: "{{steps}} kroków",
    enrolled: "Zapisani",
    active: "Aktywni",
    sent: "Wysłane",
    sent24h: "Wysłane (24h)",
    converted: "Skonwertowani",
    paid: "Płacący po",
    unsubscribed: "Wypisani",
  },
};
