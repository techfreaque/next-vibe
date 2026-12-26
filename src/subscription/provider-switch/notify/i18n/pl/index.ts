import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Płatności",
  tag: "Powiadomienie o przeniesieniu planu",

  post: {
    title: "Powiadomienie o przeniesieniu planu",
    titleShort: "Przeniesienie planu",
    description:
      "Jednorazowy mail do każdego subskrybenta płacącego kartą: przenieś plan do nowego operatora płatności. Próbny przebieg wypisuje odbiorców i renderuje podgląd. Prawdziwy przebieg wysyła do każdego użytkownika tylko raz i odmawia, dopóki nowy operator nie działa.",
    container: {
      title: "Powiadomienie o przeniesieniu planu",
      description:
        "Subskrybenci kartowi (aktywni, w okresie próbnym, zaległi, kończący z końcem okresu), do których jeszcze nie wysłano maila",
    },
    fields: {
      dryRun: {
        label: "Próbny przebieg",
        description: "Wypisz odbiorców i wyrenderuj podgląd. Nic nie wysyła.",
      },
      reminder: {
        label: "Przypomnienie o odnowieniu",
        description:
          "Wysyła przypomnienie do 72 godzin przed odnowieniem lub w okresie karencji.",
      },
      batchSize: {
        label: "Rozmiar partii",
        description:
          "Maksymalna liczba maili w tym przebiegu (ograniczona też limitem godzinowym)",
      },
      hourlyCap: {
        label: "Limit godzinowy",
        description:
          "Maksymalna liczba maili platformy na godzinę, licząc wszystkie maile (limit skrzynki to 500)",
      },
      previewLocale: {
        label: "Język podglądu",
        description: "Wyrenderuj mail w tym języku",
      },
      testRecipient: {
        label: "Odbiorca testowy",
        description:
          "Wysyła prawdziwego maila tylko na ten adres. Bez sprawdzania, czy dostawca działa, nikt nie zostaje oznaczony jako powiadomiony.",
      },
    },
    response: {
      providerLive: "Nowy operator działa",
      targetProvider: "Nowy operator",
      totalRecipients: "Subskrybenci kartowi",
      alreadyNotified: "Już powiadomieni",
      pending: "Do wysłania",
      planNotSupported: "Plan niedostępny u nowego dostawcy (pominięto)",
      hourlyBudget: "Pozostały limit godzinowy",
      sent: "Wysłane",
      failed: "Nieudane",
      byLocale: "Według języka",
      locale: "Język",
      count: "Liczba",
      recipients: "Odbiorcy w tym przebiegu",
      userId: "Użytkownik",
      email: "E-mail",
      status: "Status",
      deadline: "Termin",
      testSentTo: "Test wysłany do",
      previewSubject: "Podgląd tematu",
      previewHtml: "Podgląd HTML",
    },
    widget: {
      dryRunBadge: "Próbny przebieg",
      liveBadge: "Prawdziwy przebieg",
      notLive:
        "Nowy operator jeszcze nie działa. Prawdziwy przebieg zostanie odrzucony.",
      run: "Uruchom",
      noRecipients: "Nie ma już do kogo wysłać.",
    },
    errors: {
      reminderDisabled:
        "Po sprawdzeniu wiadomości testowej włącz SUBSCRIPTION_SWITCH_REMINDER_EMAIL_ENABLED.",
      notLive: {
        title: "Nowy operator nie działa",
        description:
          "Ustaw SUBSCRIPTION_SWITCH_PROVIDER i SUBSCRIPTION_SWITCH_ENABLED=true i przed wysyłką upewnij się, że operator przyjmuje płatności.",
      },
      validation: {
        title: "Nieprawidłowe żądanie",
        description: "Sprawdź pola i spróbuj ponownie.",
      },
      unauthorized: {
        title: "Wymagane logowanie",
        description: "Tylko dla adminów.",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Tylko dla adminów.",
      },
      server: {
        title: "Przebieg nieudany",
        description: "Przebieg powiadomień się nie udał. Sprawdź logi.",
      },
      unknown: {
        title: "Nieoczekiwany błąd",
        description: "Stało się coś nieoczekiwanego.",
      },
    },
    success: {
      title: "Przebieg zakończony",
      description: "Liczby znajdziesz poniżej.",
    },
  },

  emailTemplate: {
    name: "Powiadomienie o przeniesieniu planu",
    description:
      "Jednorazowy mail z prośbą do subskrybentów kartowych o przeniesienie planu do nowego operatora płatności",
    category: "Subskrypcje",
    preview: {
      privateName: {
        label: "Imię",
        description: "Imię subskrybenta",
      },
      planName: {
        label: "Plan",
        description: "Nazwa planu",
      },
      deadline: {
        label: "Termin",
        description: "Ostatni dzień opłaconego okresu",
      },
    },
  },

  email: {
    subject:
      "Ważne w sprawie Twojego planu {{planName}}: zmień operatora płatności",
    subjectPastDue:
      "Ważne w sprawie Twojego planu {{planName}}: odnowienie się nie udało, zmień operatora płatności",
    subjectNoDate:
      "Ważne w sprawie Twojego planu {{planName}}: zmień operatora płatności",
    previewText:
      "Twój plan {{planName}} zostaje, jeśli zmienisz operatora płatności. Kredyty zostają na Twoim koncie.",
    previewTextPastDue:
      "Zapłać u nowego operatora, a plan {{planName}} od razu znów zadziała.",
    headline: "Zmień operatora płatności i zachowaj plan",
    greeting: "Cześć {{privateName}},",
    intro:
      "Nasz operator płatności kartą nie obsługuje już płatności dla {{appName}}. Aby zachować plan {{planName}}, przejdź do nowego operatora do {{deadline}}. Do tego czasu opłacony okres biegnie normalnie. Bez zmiany plan kończy się {{deadline}}. Kredyty zostają na Twoim koncie.",
    introPastDue:
      "Nasz operator płatności kartą nie obsługuje już płatności dla {{appName}}, dlatego ostatnie odnowienie się nie udało. Zmień operatora teraz, aby zachować plan {{planName}}. W przeciwnym razie się skończy.",
    introNoDate:
      "Nasz operator płatności kartą nie obsługuje już płatności dla {{appName}}. Przejdź do nowego operatora, aby zachować plan {{planName}}. Bez zmiany plan kończy się wraz z opłaconym okresem. Kredyty zostają na Twoim koncie.",
    carry:
      "Przy zmianie dochodzi jeszcze jeden miesiąc planu za {{amount}}, pobrany po potwierdzeniu płatności. Doliczamy go po już opłaconym okresie, więc plan działa do {{newEnd}}. Za ten sam okres nigdy nie płacisz dwa razy.",
    carryYear:
      "Przy zmianie dochodzi jeszcze jeden rok planu za {{amount}}, pobrany po potwierdzeniu płatności. Doliczamy go po już opłaconym okresie, więc plan działa do {{newEnd}}. Za ten sam okres nigdy nie płacisz dwa razy.",
    carryNoDate:
      "Przy zmianie dochodzi jeszcze jeden miesiąc planu za {{amount}}, pobrany po potwierdzeniu płatności. Doliczamy go po już opłaconym okresie. Za ten sam okres nigdy nie płacisz dwa razy.",
    carryNoDateYear:
      "Przy zmianie dochodzi jeszcze jeden rok planu za {{amount}}, pobrany po potwierdzeniu płatności. Doliczamy go po już opłaconym okresie. Za ten sam okres nigdy nie płacisz dwa razy.",
    carryPastDue:
      "Przy zmianie pobieramy {{amount}} za miesiąc, a Twój plan działa pełny miesiąc od tego dnia.",
    carryPastDueYear:
      "Przy zmianie pobieramy {{amount}} za rok, a Twój plan działa pełny rok od tego dnia.",
    cta: "Zmień operatora i zachowaj plan",
    methods: "Możesz wybrać kartę albo krypto.",
    reassurance:
      "Ten sam plan, ta sama cena. Dni, które już opłaciłeś, przechodzą w całości. Kredyty zostają na Twoim koncie.",
    reassurancePastDue:
      "Ten sam plan, ta sama cena. Kredyty na nowy miesiąc dostaniesz zaraz po potwierdzeniu płatności.",
    help: "Pytania? Po prostu odpowiedz na tę wiadomość. Nasz zespół wsparcia pomoże Ci osobiście.",
    signoff:
      "Przepraszamy za dodatkowy wysiłek i dziękujemy za zrozumienie.\nZespół {{appName}}",
  },
};
