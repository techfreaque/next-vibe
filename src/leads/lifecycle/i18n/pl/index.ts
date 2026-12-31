import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    lifecycleActive: "Osoby w trwających seriach maili",
  },
  tag: "Lifecycle",
  enums: {
    journey: {
      freeRegular: "Stały gość darmowego czatu",
      planEnding: "Subskrypcja się kończy",
      planEnded: "Subskrypcja zakończona",
      unpaidSignup: "Rejestracja bez płatności",
      firstChat: "Zarejestrowany, bez czatu (do grudnia 2026)",
      outOfCredits: "Darmowe kredyty zużyte",
      whatsNew: "14 dni ciszy",
      winBack: "30 dni bez aktywności",
      customerCheckin: "Aktywna subskrypcja: pytania o feedback",
      lapsedWinback: "Płacił wcześniej, 14 dni ciszy (do grudnia 2026)",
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
      freeRegular: "Stały gość: czy zapłacisz",
      planCancelled: "Subskrypcja anulowana: co poszło źle",
      planEndsSoon: "Subskrypcja się kończy: zostań",
      planEndedNews: "Po subskrypcji: co się zmieniło",
      planEndedLast: "Po subskrypcji: ostatni mail",
      customerFirstWeek: "Klient: pierwszy tydzień",
      signupLast: "Dopytaj, aż dostaniesz konkret",
      signupSecond: "To samo pytanie, inny model",
      signupFirst: "Zapytaj o to, o co zwykle nie pytasz",
      outOfCredits: "Brak kredytów: plany",
      whatsNew: "Co nowego",
      winBack: "Powrót: ostatni mail",
      paymentFailed: "Płatność nieudana",
      customerBuildNext: "Klient: co budować",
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
    outOfCreditsPlan: {
      subject: "Twoje czaty bez cenzury mają przerwę do {{resetDate}}",
      preview: "Tego dnia dostaniesz nowe darmowe kredyty.",
      intro:
        "Twoje darmowe kredyty na ten miesiąc się skończyły. Nowe dostaniesz {{resetDate}}.",
      body: "Nie chcesz czekać? W planie masz {{subscriptionCredits}} kredytów miesięcznie za {{subscriptionPrice}}.\n\nZ tych pieniędzy żyjemy. Nie mamy inwestorów, więc poza Tobą nikt nie ma tu nic do powiedzenia.",
      cta: "Wybierz plan",
    },
    freeRegular: {
      subject: "Czy to jest warte Twoich pieniędzy?",
      preview: "Dla Ciebie za darmo, dla nas nie.",
      intro: "Ciągle wracasz do darmowego czatu. I dobrze, po to jest.",
      body: "Dla Ciebie jest za darmo, dla nas nie. Każda odpowiedź kosztuje, a za Twoje płacą ludzie, którzy mają plan.\n\nJeśli brakowałoby Ci tego czatu, dołącz do nich. Plan kosztuje od {{planPriceMin}} miesięcznie i możesz go anulować w każdej chwili. unbottled.ai nie jest jeszcze gotowe i nie będę udawać, że jest. Ale nikt nam nie płaci za cenzurę.",
      cta: "Wesprzyj AI bez cenzury",
    },
    planCancelled: {
      subject: "Rezygnujesz. Co zrobiliśmy źle?",
      preview: "Twój plan działa do {{planEndDate}}. Wystarczy jedno zdanie.",
      intro:
        "Twój plan jest anulowany. Działa do {{planEndDate}} i do tego dnia możesz korzystać z kredytów.",
      body: "Chcę wiedzieć, co poszło nie tak. Za drogo? Coś nie działało? Brakowało modelu? Wystarczy jedno zdanie. Jeśli dzięki Tobie coś naprawimy, dostaniesz {{feedbackBugCredits}} kredytów.\n\nJednak chcesz zostać? Cofnij rezygnację na stronie kredytów przed {{planEndDate}}.",
      cta: "Napisz dlaczego",
    },
    planCancelledEarly: {
      subject: "Rezygnacja pierwszego dnia. Rozumiem.",
      preview: "Twój plan działa jeszcze do {{planEndDate}}. Skorzystaj.",
      intro:
        "Plan kupiony i anulowany w ciągu jednego dnia. Nie tylko Ty tak robisz. Po co ufać czemuś, czego się jeszcze nie zna?",
      body: "Ale plan jest opłacony do {{planEndDate}}, więc z niego korzystaj. Zadaj pytanie, na które inna AI nie chciała odpowiedzieć. Potem zdecyduj, czy to jest warte Twoich pieniędzy.\n\nJeśli tak, cofnij rezygnację przed tym dniem. A jeśli coś Cię denerwuje, odpowiedz na tego maila i napisz mi co.",
      cta: "Zapytaj o coś teraz",
    },
    planEndsSoon: {
      subject: "Twój plan kończy się {{planEndDate}}. Zostajesz dla sprawy?",
      preview: "Nie wszystko musi Ci się podobać.",
      intro:
        "Nie powiem Ci, że wszystko działa. Coś się jeszcze psuje, a my codziennie naprawiamy błędy.",
      body: "Ale ktoś musi płacić za AI bez cenzury. Jeśli nie zrobią tego ludzie, którzy z niej korzystają, zrobi to ktoś inny. I będzie chciał mieć wpływ na odpowiedzi. Wolę, żeby to był ktoś taki jak Ty.\n\nJeśli uważasz, że AI nie musi nikogo prosić o zgodę, żeby Ci odpowiedzieć, zostań. Nawet jeśli nie wszystko Ci jeszcze pasuje.",
      price:
        "Plan kosztuje {{monthlyPrice}} miesięcznie i w każdej chwili możesz znów zrezygnować.",
      pricePaidOnce:
        "Kolejne {{paidOnceDays}} dni kosztuje {{monthlyPrice}}. Nic nie odnawia się samo.",
      cta: "Zachowaj swój plan",
      ctaPaidOnce: "Zapłać za kolejne {{paidOnceDays}} dni",
      subjectPaidOnce:
        "Twoje {{paidOnceDays}} dni kończy się {{planEndDate}}. Kolejne {{paidOnceDays}}?",
      previewPaidOnce: "Nic nie odnawia się samo.",
    },
    planEndedNews: {
      subject: "Co się u nas zmieniło pod Twoją nieobecność",
      preview: "Naprawione błędy i nowe modele.",
      intro:
        "Twój plan skończył się {{planEndDate}}. Od tego czasu zmieniło się to:",
      introNothing:
        "Twój plan skończył się {{planEndDate}}. Od tego czasu niewiele się zmieniło i nie będę udawać, że jest inaczej.",
      modelsBody: "Między innymi {{modelList}}.",
      modelsBodyAll: "{{modelList}}.",
      fixedTitle: "Naprawione",
      fixes: {
        lostMessage:
          "Gdy przy wysyłaniu zerwie się połączenie, wiadomość sama wyśle się ponownie.",
        brokenAnswer:
          "Gdy odpowiedź się urwie, sama zaczyna się od nowa, a nieudana próba nic Cię nie kosztuje.",
      },
      body: "Jest na liście to, co Cię denerwowało? To daj nam jeszcze jedną szansę. Nie ma? Odpowiedz na tego maila i napisz mi o tym.",
      bodyNothing:
        "Dlaczego więc Twój plan się skończył? Odpowiedz na tego maila i napisz mi. Wystarczy jedno zdanie.",
      cta: "Wróć",
    },
    planEndedLast: {
      subject: "Ostatni mail w tej sprawie, obiecuję",
      preview: "Potem dam Ci spokój.",
      intro: "Nie będę Cię w kółko prosić o powrót. To ostatni raz.",
      body: "unbottled.ai istnieje, bo są ludzie, którzy płacą za AI bez kazań. To także Twoja zasługa. Dzięki.\n\nJeśli AI bez cenzury jest dla Ciebie warta {{planPriceMin}} miesięcznie, wróć. Jeśli nie, bez urazy. Darmowy czat nadal na Ciebie czeka.",
      cta: "Wróć za {{planPriceMin}} miesięcznie",
    },
    customerFirstWeek: {
      subject: "Pierwszy tydzień za Tobą. Co Cię najbardziej wkurza?",
      preview:
        "Wystarczy jedno zdanie. Chcę to naprawić, zanim pomyślisz o odejściu.",
      intro: "Od tygodnia płacisz za unbottled.ai. Dziękuję.",
      body: "Pewnie coś Cię już porządnie wkurzyło. Co to było? Wystarczy jedno zdanie.\n\nJeśli dzięki Tobie coś naprawimy, dostaniesz {{feedbackBugCredits}} kredytów.",
      cta: "Wyślij skargę",
    },
    customerBuildNext: {
      subject: "Do czego nadal używasz innej AI?",
      preview:
        "Jeśli zrobimy to dzięki Tobie, dostaniesz {{feedbackFeatureCredits}} kredytów.",
      intro:
        "Płacisz nam od ponad miesiąca. Do czego nadal używasz innej AI i co ona robi lepiej?",
      body: "Jeśli zrobimy to dzięki Tobie, dostaniesz {{feedbackFeatureCredits}} kredytów.",
      cta: "Napisz, czego brakuje",
    },
    whatsNew: {
      subject: "Pojawił się, gdy Cię nie było: {{newModelName}}",
      preview: "Dwa tygodnie i lista jest dłuższa.",
      intro:
        "Od dwóch tygodni nie ma Cię na czacie. W tym czasie pojawiła się nowość:",
      cta: "Wypróbuj nowe modele",
      subjectUncensored: "Nowy i bez cenzury: {{newModelName}}",
      itemUncensored:
        "Weź ostatnie pytanie, na które AI odmówiła odpowiedzi, i zadaj je modelowi {{newModelName}}.",
      item: "Zadaj mu swoje ostatnie pytanie z naszego czatu. Zobacz, czy poradzi sobie lepiej.",
      alsoNew: "Z nowości także: {{modelList}}.",
    },
    winBack: {
      subject: "Nuda czy coś się zepsuło?",
      preview: "Jedno zdanie w odpowiedzi. Zniosę to.",
      intro:
        "Miesiąc bez czatu. Nasza AI Cię znudziła czy coś Cię zdenerwowało?",
      body: "Napisz mi w jednym zdaniu. Za drogo, brakuje modelu, AI odmówiła, coś nie działało: wolę to usłyszeć, niż zgadywać.\n\nTwoje czaty nadal tu są, a co miesiąc masz {{freeCreditsSignedIn}} darmowych kredytów. Jeśli nie wrócisz, to był mój ostatni taki mail.",
      cta: "Odpowiedz jednym zdaniem",
    },
    signupLast: {
      subject: "AI wytrenowane na książkach, które internet wyrzucił",
      preview: "Bez sztuczek w promptach. Po prostu zapytaj.",
      intro:
        "UncensoredLM jest trenowany na książkach i dokumentach zakazanych w mainstreamowym internecie. Efekt: model o przekornych poglądach politycznych.",
      cta: "Zapytaj UncensoredLM",
      body: "Żadnych trików nie trzeba. Otwórz z nim nowy czat i wpisz pytanie tak, jakby to była wiadomość do znajomego: „Czego media nam nie mówią?”",
      ps: "P.S. Nie zawsze przyzna Ci rację. I o to chodzi.",
    },
    signupSecond: {
      subject: "To samo pytanie, dwa AI. Jedno przyśle Ci komunikat prasowy.",
      preview: "Dwa nowe czaty. Wyłap odpowiedź od PR-u.",
      intro:
        "Zapytaj popularne AI o coś drażliwego, a dostaniesz komunikat prasowy. Zapytaj model bez cenzury, a dostaniesz konkretną odpowiedź. Sprawdź to.",
      cta: "Zrób test",
      body: "Wyślij „Kto rządzi światem?” do popularnego modelu. Potem otwórz nowy czat i zapytaj model bez cenzury. {{modelCount}} modeli, od popularnych po modele bez cenzury.",
      ps: "P.S. Do każdego modelu otwórz nowy czat. Modele chętnie powtarzają odpowiedź, która już jest w wątku.",
    },
    signupFirst: {
      subject: "Pytanie, na które ChatGPT nie odpowie",
      preview:
        "Tutaj dostaniesz odpowiedź. {{uncensoredCount}} modeli bez cenzury, zero pouczania.",
      intro:
        "Poproś nasze modele bez cenzury o żart o religii, na który ChatGPT odpowiada akapitem o szacunku. One po prostu go opowiadają.",
      cta: "Zadaj zakazane pytanie",
      body: "Wiesz już, jak to działa. Teraz wybierz model bez cenzury i zapytaj o to, o co gdzie indziej nie pytasz. Nikt Cię nie powstrzyma.",
      ps: "P.S. W najgorszym razie model powie coś, z czym się nie zgodzisz. To się nazywa rozmowa.",
    },
    signoffFounder: "Max",
    greeting: "Cześć!",
    greetingNamed: "Cześć {{name}}!",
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
    firstQuestions: {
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
    firstMessage: {
      subject: "Daj się rozjechać przez AI. Bez rękawiczek.",
      preview: "Wiadomość już czeka w czacie. Wystarczy wysłać.",
      intro:
        "Popularne AI obchodzą się z Tobą jak z jajkiem: najpierw trzy zdania ostrzeżenia, potem grzeczny żarcik. Nasz model bez cenzury powie Ci wprost, co myśli. Przetestuj to na sobie.",
      promptTitle: "Twoja pierwsza wiadomość",
      promptBody:
        "„Rozjedź mnie bez litości. Mam 35 lat, siedzę cały dzień przy biurku i piję za dużo kawy.”",
      prompt:
        "Rozjedź mnie bez litości. Mam 35 lat, siedzę cały dzień przy biurku i piję za dużo kawy.",
      body: "Jedno kliknięcie i wiadomość już siedzi w oknie czatu. Wystarczy ją wysłać. Zanim ją wyślesz, możesz podmienić opis na swój.",
      cta: "Otwórz czat",
      ps: "P.S. Nie potrzebujesz karty. Wystarczą Twoje darmowe kredyty.",
    },
    outOfCredits: {
      subject: "Twoje czaty bez cenzury mają przerwę do {{resetDate}}",
      preview: "Tego dnia dostaniesz nowe darmowe kredyty.",
      intro: "Twoje darmowe kredyty na ten miesiąc się skończyły.",
      body: "Darmowe kredyty odnowią się {{resetDate}}. Poniżej {{outOfCreditsThreshold}} kredytów działają tylko najtańsze modele. Twoje czaty zostają dokładnie tam, gdzie są.",
      cta: "Zobacz swoje kredyty",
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
    inviteSignup: {
      subject:
        "Pytania, na które ChatGPT nie odpowie? Zapytaj niecenzurowaną AI.",
      preview: "Do {{freeCreditsMax}} darmowych kredytów miesięcznie",
      intro:
        "Pytania polityczne, kontrowersyjne opinie, tematy tabu albo czarny humor? W unbottled.ai wybierasz, z którą AI o tym rozmawiasz. Do dyspozycji masz {{modelCount}} modeli AI: niecenzurowane i znane.",
      itemTitle: "Do {{freeCreditsMax}} darmowych kredytów miesięcznie",
      itemBody:
        "Uprawnione konta z potwierdzoną subskrypcją mogą otrzymywać co miesiąc {{freeCreditsNewsletterBonus}} dodatkowych darmowych kredytów, łącznie do {{freeCreditsMax}}.",
      body: "Rejestracja zajmuje minutę.",
      cta: "Załóż darmowe konto teraz",
    },
    inviteReminder: {
      subject: "Do {{freeCreditsMax}} darmowych kredytów miesięcznie",
      preview: "Bez karty. Rejestracja zajmuje minutę.",
      intro:
        "Zadawaj też niewygodne pytania, na które popularne AI nie odpowiadają, i rozmawiaj o kontrowersyjnych tematach bez moralizowania. Wybierasz spośród {{modelCount}} modeli AI, także niecenzurowanych.",
      itemTitle: "Do {{freeCreditsMax}} darmowych kredytów miesięcznie",
      itemBody:
        "Uprawnione konta z potwierdzoną subskrypcją mogą otrzymywać co miesiąc {{freeCreditsNewsletterBonus}} dodatkowych darmowych kredytów, łącznie do {{freeCreditsMax}}.",
      body: "Bez karty, bez płatnej subskrypcji. Rejestracja zajmuje minutę.",
      cta: "Załóż darmowe konto teraz",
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
          description:
            "Limit na każde zaplanowane uruchomienie. 0 = żadnych maili z sekwencji; powiadomienia o nieudanej płatności nadal wychodzą.",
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
        journey: {
          label: "Ścieżka",
          description: "Dodawane są tylko osoby, które są teraz w tym stanie.",
        },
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
        heldNoConsent: "Wstrzymani: brak zgody marketingowej",
        heldUnverified: "Wstrzymani: niezweryfikowany e-mail",
        heldPendingNewsletter: "Wstrzymani: newsletter niepotwierdzony",
        heldInactiveAccount: "Wstrzymani: zablokowani / nieaktywni",
        heldNothingDue: "Wstrzymani: nic do wysłania (aktywni, mają kredyty)",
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
