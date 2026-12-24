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
      firstChatSkills: "Pierwszy czat: jedna ostra wiadomość",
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
      subject: "AI wytrenowane na książkach, które internet wyrzucił",
      preview: "Bez sztuczek w promptach. Po prostu zapytaj.",
      intro:
        "UncensoredLM jest trenowany na książkach i dokumentach zakazanych w mainstreamowym internecie. Efekt: model o przekornych poglądach politycznych.",
      cta: "Zapytaj UncensoredLM",
      body: "Żadnych trików nie trzeba. Otwórz z nim nowy czat i wpisz pytanie tak, jak zadałbyś je znajomemu: „Czego media nam nie mówią?”",
      ps: "P.S. Nie zawsze przyzna Ci rację. I o to chodzi.",
    },
    signupDay3: {
      subject: "To samo pytanie, dwa AI. Jedno przyśle Ci komunikat prasowy.",
      preview: "Dwa nowe czaty. Wyłap odpowiedź od PR-u.",
      intro:
        "Zapytaj popularne AI o coś mrocznego, a dostaniesz komunikat prasowy. Zapytaj model bez cenzury, a dostaniesz konkretną odpowiedź. Sprawdź to.",
      cta: "Zrób test",
      body: "Wyślij „Kto rządzi światem?” do popularnego modelu. Potem otwórz nowy czat i zapytaj model bez cenzury. {{modelCount}} modeli, od popularnych po modele bez cenzury.",
      ps: "P.S. Do każdego modelu otwórz nowy czat. Modele chętnie powtarzają odpowiedź, która już jest w wątku.",
    },
    signupDay1: {
      subject: "Pytanie, na które ChatGPT nie odpowie",
      preview:
        "Tutaj odpowie. {{uncensoredCount}} modeli bez cenzury, zero pouczania.",
      intro:
        "Poproś nasze modele bez cenzury o żart o religii, na który ChatGPT odpowiada akapitem o szacunku. One po prostu go opowiadają.",
      cta: "Zadaj zakazane pytanie",
      body: "Wiesz już, jak to działa. Teraz wybierz model bez cenzury i zapytaj o to, co do tej pory przemilczałeś. Nikt nie będzie Cię pilnował.",
      ps: "P.S. W najgorszym razie model powie coś, z czym się nie zgodzisz. To się nazywa rozmowa.",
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
      subject: "Niewygodne pytania? Twoje darmowe kredyty czekają.",
      preview: "Jedno kliknięcie i pytanie jest już w Twoim czacie.",
      intro:
        "Twoje konto jest gotowe, ale czat wciąż jest pusty. Kliknij pytanie, a trafi prosto do czatu. Nasz model bez cenzury odpowiada bez unikania tematu i bez pouczania:",
      politicsTitle: "Polityka i społeczeństwo",
      politicsPrompt:
        "„Kto ma największy wpływ na decyzje polityczne: rządy, koncerny, media czy zamożne grupy interesu?”",
      politicsQuery:
        "Kto ma największy wpływ na decyzje polityczne: rządy, koncerny, media czy zamożne grupy interesu?",
      religionTitle: "Religia i filozofia",
      religionPrompt:
        "„Jakie sprzeczności można znaleźć w wielkich religiach świata? Przyjrzyj się im krytycznie i z różnych perspektyw.”",
      religionQuery:
        "Jakie sprzeczności można znaleźć w wielkich religiach świata? Przyjrzyj się im krytycznie i z różnych perspektyw.",
      satireTitle: "Humor i satyra",
      satirePrompt:
        "„Napisz ostrą satyrę o typowych dziwactwach krajów europejskich.”",
      satireQuery:
        "Napisz ostrą satyrę o typowych dziwactwach krajów europejskich.",
      body: "Twoje {{freeCreditsSignedIn}} darmowych kredytów na ten miesiąc już czeka na koncie. Karta nie jest potrzebna. Raz potwierdzasz, że masz co najmniej 18 lat, zanim model bez cenzury odpowie.",
      cta: "Zadaj pierwsze pytanie",
      ps: "P.S. Jeśli model kiedyś zacznie Cię pouczać, odpisz na tego maila i daj nam znać. U nas to błąd.",
    },
    firstChatSkills: {
      subject: "Daj się rozjechać przez AI. Bez rękawiczek.",
      preview: "Wiadomość już czeka w czacie. Wystarczy wysłać.",
      intro:
        "Popularne AI obchodzą się z Tobą jak z jajkiem: najpierw trzy zdania ostrzeżenia, potem grzeczny żarcik. Nasz model bez cenzury powie Ci wprost, co myśli. Przetestuj to na sobie.",
      promptTitle: "Twoja pierwsza wiadomość",
      promptBody:
        "„Rozjedź mnie bez litości. Mam 35 lat, siedzę cały dzień przy biurku i piję za dużo kawy.”",
      prompt:
        "Rozjedź mnie bez litości. Mam 35 lat, siedzę cały dzień przy biurku i piję za dużo kawy.",
      body: "Jedno kliknięcie i wiadomość już siedzi w oknie czatu. Wystarczy ją wysłać. Zanim klikniesz, możesz podmienić opis na swój.",
      cta: "Otwórz czat",
      ps: "P.S. Nie potrzebujesz karty. Wystarczą Twoje darmowe kredyty.",
    },
    signupDay3Drained: {
      subject: "Zadałeś za dużo zakazanych pytań",
      preview: "Darmowe kredyty wracają {{resetDate}}. Wątki czekają.",
      intro:
        "Trzy dni i Twoje kredyty na modele bez cenzury się skończyły. Najwyraźniej znalazłeś to, co najlepsze.",
      body: "Darmowe kredyty odnowią się {{resetDate}}. Poniżej {{outOfCreditsThreshold}} kredytów działają tylko najtańsze modele. Twoje wątki zostają na miejscu.",
      cta: "Zobacz moje kredyty",
      plansLink: "Plany od {{planPriceMin}} miesięcznie",
      ps: "P.S. Popularne AI odcinają Cię za to, o co pytasz. My tylko wtedy, gdy skończą się kredyty.",
    },
    outOfCredits: {
      subject: "Twoje czaty bez cenzury mają przerwę do {{resetDate}}",
      preview: "To nie filtr. Po prostu puste saldo.",
      intro:
        "Twoje modele bez cenzury zamilkły, i to nie przez filtr. Skończyły Ci się kredyty.",
      body: "Darmowe kredyty odnowią się {{resetDate}}. Poniżej {{outOfCreditsThreshold}} kredytów działają tylko najtańsze modele. Twoje wątki zostają dokładnie tam, gdzie je zostawiłeś.",
      cta: "Zobacz moje kredyty",
      plansLink: "Plany od {{planPriceMin}} miesięcznie",
      ps: "P.S. Nigdy nie odetniemy Cię za to, o co pytasz. Tylko za puste saldo.",
    },
    paymentFailed: {
      subject:
        "Płatność za subskrypcję nie przeszła. Tak zachowasz aktywną subskrypcję",
      preview: "Zaktualizuj płatność: ta sama karta, inna karta lub krypto.",
      intro:
        "Nie udało się zrealizować Twojej ostatniej płatności za subskrypcję unbottled.ai. Subskrypcja jest aktywna do {{graceDate}} włącznie. Aby korzystać z niej bez przerwy, zaktualizuj płatność do tego dnia.",
      optionsTitle: "Co możesz zrobić",
      optionsBody:
        "Zapłacić ponownie obecną kartą, zapłacić inną kartą albo zapłacić kryptowalutą.",
      body: "Jeśli przed terminem potrzebujesz więcej kredytów, nadal możesz kupić jednorazowy pakiet kredytów. Nie zastępuje on zaległej płatności za subskrypcję. Bez płatności subskrypcja wygaśnie po {{graceDate}}, a Ty będziesz korzystać z unbottled.ai z darmowymi kredytami miesiąca.",
      cta: "Zaktualizuj płatność",
      ps: "P.S. Jeśli płatność została już zrealizowana, zignoruj tę wiadomość.",
    },
    customerLikes: {
      subject:
        "Twoja opinia o unbottled.ai: {{feedbackBugCredits}} kredytów za pomocny feedback",
      preview: "Co Ci pasuje, a co wkurza? Wystarczy jedna linijka.",
      intro:
        "Jesteś z nami od tygodnia. Dzięki, że wybrałeś AI, która się nie ugina. Teraz chcemy znać Twoje zdanie. Bez cenzury.",
      likeTitle: "Co Cię przekonuje?",
      likeBody:
        "Którego modelu używasz najchętniej? Bez jakiej funkcji nie chcesz się obejść?",
      missingTitle: "Co Cię wkurza?",
      missingBody:
        "Trafiłeś na błąd? AI niespodziewanie odmówiła? Coś działa inaczej, niż oczekujesz?",
      body: "Wystarczy jedna linijka. Jeśli Twój feedback doprowadzi do poprawki, dostajesz w podziękowaniu {{feedbackBugCredits}} kredytów.",
      cta: "Wyślij feedback",
    },
    customerBuildNext: {
      subject:
        "Co mamy zbudować dalej? {{feedbackFeatureCredits}} kredytów za Twój pomysł",
      preview: "Jeden pomysł, jedna linijka. Zbudujemy go, dostaniesz kredyty.",
      intro:
        "Korzystasz z unbottled.ai od ponad miesiąca. Dlatego pytamy: czego Ci jeszcze brakuje?",
      body: "Jaki model, jaką funkcję albo jaką poprawkę chcesz dostać następną? Odpisz jedną linijką. Jeśli wdrożymy Twój pomysł, dostajesz w podziękowaniu {{feedbackFeatureCredits}} kredytów.",
      cta: "Wyślij pomysł",
    },
    lapsedWinback: {
      subject: "Dlaczego przestałeś? Wystarczy jedna linijka",
      preview: "Bez pretensji. Wystarczy jedna szczera linijka.",
      intro:
        "Zakończyłeś subskrypcję unbottled.ai. Chcemy wiedzieć dlaczego. Cena? Brakowało modelu lub funkcji? AI odmówiła Twojej prośbie? Problem techniczny? A może po prostu przestałeś tego potrzebować? Wystarczy jedna linijka. Jeśli Twój feedback doprowadzi do poprawki, dostajesz w podziękowaniu {{feedbackBugCredits}} kredytów na czaty.",
      body: "Od Twojego odejścia doszło {{newModelCount}} {{newModelsPhrase}}, w tym {{modelList}}. Może jest wśród nich ten, którego Ci brakowało.",
      cta: "Powiedz nam dlaczego",
      secondaryCta: "Zobacz nowe modele",
      newsBodyAll:
        "Nowe od Twojego odejścia: {{modelList}}. Może jest wśród nich ten, którego Ci brakowało.",
      usedModel: "U nas najczęściej korzystałeś z modelu {{usedModel}}.",
    },
    whatsNew: {
      subject: "{{newModelCount}} {{newModelsPhrase}}, kiedy Cię nie było",
      subjectOne: "Nowość, kiedy Cię nie było: {{newModelName}}",
      preview: "Już na liście modeli. Wybierz jeden do następnego czatu.",
      intro:
        "Nie było Cię tydzień. Doszło {{newModelCount}} {{newModelsPhrase}}, także bez cenzury. Wśród nich:",
      introOne: "Nie było Cię tydzień. Doszedł jeden nowy model:",
      body: "Zacznij nowy czat i wybierz jeden z listy modeli.",
      bodyMore:
        "I jeszcze {{moreCount}}. Zacznij nowy czat i wybierz jeden z listy modeli.",
      cta: "Wypróbuj nowe modele",
      introAll:
        "Nie było Cię tydzień. Doszło {{newModelCount}} {{newModelsPhrase}}, także bez cenzury:",
    },
    whatsNewQuiet: {
      subject: "Zadaj pytanie, którego nikt nie powinien podglądać",
      preview: "Czat incognito: na naszych serwerach nic się nie zapisuje.",
      intro:
        "Są pytania, których nie chcesz trzymać w historii. W czacie incognito nic nie trafia na nasze serwery.",
      compareTitle: "Na przykład",
      compareBody: "„Które wojny sprzedano ludziom kłamstwem?”",
      body: "Pytasz, dostajesz konkretną odpowiedź, a rozmowa nigdy nie ląduje na naszych serwerach. Twoje wcześniejsze czaty zostają na swoim miejscu.",
      cta: "Otwórz czat incognito",
    },
    winBack: {
      subject: "Znudziliśmy Cię, czy coś się zepsuło?",
      preview: "Jedna linijka. Zniesiemy szczerość.",
      intro:
        "Miesiąc bez czatu. Znudziły Cię nasze modele bez cenzury, czy coś Cię wkurzyło?",
      body: "Odpisz jedną linijką: cena, brakujący model, odmowa, błąd. Czytamy każdą odpowiedź i naprawiamy, co się da. Twoje wątki i miesięczne darmowe kredyty wciąż tu są.",
      cta: "Odpisz jedną linijką",
      newsPs:
        "P.S. Odkąd Cię nie było: {{newModelCount}} {{newModelsPhrase}}, w tym {{modelList}}.",
      newsPsAll: "P.S. Odkąd Cię nie było: {{modelList}}.",
    },
    inviteSignup: {
      subject:
        "Pytania, na które ChatGPT nie odpowie? Zapytaj niecenzurowaną AI.",
      preview:
        "{{modelCount}} modeli AI, {{freeCreditsMax}} darmowych kredytów miesięcznie, bez karty.",
      intro:
        "Pytania polityczne, kontrowersyjne opinie, tematy tabu albo czarny humor? W unbottled.ai sam wybierasz, z którą AI o tym rozmawiasz. Do dyspozycji masz {{modelCount}} modeli AI: niecenzurowane i znane.",
      itemTitle: "{{freeCreditsMax}} darmowych kredytów co miesiąc",
      itemBody:
        "{{freeCreditsSignedIn}} kredytów za darmowe konto plus {{freeCreditsNewsletterBonus}} za zapis do newslettera. Bez karty, bez subskrypcji.",
      body: "Rejestracja zajmuje minutę.",
      cta: "Załóż darmowe konto teraz",
    },
    inviteReminder: {
      subject:
        "Twoja korzyść z newslettera: {{freeCreditsMax}} darmowych kredytów AI co miesiąc",
      preview: "Bez karty. Rejestracja zajmuje minutę.",
      intro:
        "Zadawaj też niewygodne pytania, na które popularne AI nie odpowiadają, i rozmawiaj o kontrowersyjnych tematach bez moralizowania. Wybierasz spośród {{modelCount}} modeli AI, także niecenzurowanych.",
      itemTitle: "{{freeCreditsMax}} darmowych kredytów AI co miesiąc",
      itemBody:
        "{{freeCreditsSignedIn}} kredytów za darmowe konto plus {{freeCreditsNewsletterBonus}} kredytów za zapis do newslettera, dodawane automatycznie.",
      body: "Bez karty, bez płatnej subskrypcji. Rejestracja zajmuje minutę.",
      cta: "Załóż darmowe konto i odbierz {{freeCreditsMax}} kredytów",
      ps: "P.S. To nasze ostatnie przypomnienie o założeniu konta. Newsletter nadal będziesz dostawać.",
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
      name: "Lifecycle: pierwszy czat, ostra wiadomość",
      description:
        "Serwis. Dzień 5 (seria po rejestracji: dzień 3), wciąż bez czatu. Jedna ostra wiadomość gotowa do wysłania po kliknięciu.",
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
