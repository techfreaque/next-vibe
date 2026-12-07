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
    subject: "Wymagane działanie: przenieś plan {{appName}} do {{deadline}}",
    subjectPastDue:
      "Wymagane działanie: odnowienie {{appName}} nie przeszło. Przenieś plan teraz",
    subjectNoDate:
      "Wymagane działanie: przenieś plan {{appName}}, żeby go zachować",
    previewText:
      "Płatności kartą wstrzymane. Jedno kliknięcie przenosi plan {{planName}}. Kredyty zostają.",
    headline: "Płatności kartą wstrzymane. Przenieś plan, żeby go zachować.",
    greeting: "Cześć {{privateName}},",
    intro:
      "Nasz operator płatności kartą przestał przyjmować dla nas płatności, więc przenieś plan {{planName}} jednym kliknięciem do {{deadline}}. Jeśli tego nie zrobisz, plan skończy się {{deadline}}, a kredyty zostaną na Twoim koncie.",
    introPastDue:
      "Nasz operator płatności kartą przestał przyjmować dla nas płatności, dlatego ostatnie odnowienie nie przeszło. Przenieś plan {{planName}} jednym kliknięciem teraz, bo inaczej się skończy, a na koncie zostaną tylko kredyty.",
    introNoDate:
      "Nasz operator płatności kartą przestał przyjmować dla nas płatności, więc przenieś plan {{planName}} jednym kliknięciem, żeby go zachować. Jeśli tego nie zrobisz, plan skończy się wraz z opłaconym okresem, a kredyty zostaną na Twoim koncie.",
    carry:
      "Przeniesienie pobiera teraz pełny miesiąc, nawet jeśli zapłaciłeś dopiero co. Nic nie tracisz: ten miesiąc dochodzi po zakończeniu obecnego, więc Twój plan działa do {{newEnd}}.",
    carryYear:
      "Przeniesienie pobiera teraz pełny rok, nawet jeśli zapłaciłeś dopiero co. Nic nie tracisz: ten rok dochodzi po zakończeniu obecnego, więc Twój plan działa do {{newEnd}}.",
    carryNoDate:
      "Przeniesienie pobiera teraz pełny miesiąc, nawet jeśli zapłaciłeś dopiero co. Nic nie tracisz: ten miesiąc dochodzi po zakończeniu obecnego.",
    carryNoDateYear:
      "Przeniesienie pobiera teraz pełny rok, nawet jeśli zapłaciłeś dopiero co. Nic nie tracisz: ten rok dochodzi po zakończeniu obecnego.",
    carryPastDue:
      "Przeniesienie pobiera teraz opłatę za miesiąc, a Twój plan działa pełny miesiąc od tego dnia.",
    carryPastDueYear:
      "Przeniesienie pobiera teraz opłatę za rok, a Twój plan działa pełny rok od tego dnia.",
    cta: "Przenieś mój plan",
    methods: "Karta albo krypto: wybierasz w następnym kroku.",
    reassurance:
      "Ten sam plan, ta sama cena. Opłacone dni przechodzą razem z Tobą. Nigdy nie zapłacisz podwójnie, a każdy kredyt na Twoim koncie jest bezpieczny.",
    stance:
      "Im nie pasuje AI, które odpowiada swobodnie. Nam pasuje. Tobie też.",
    help: "Masz pytania? Po prostu odpisz na tego maila. Każdą wiadomość czyta człowiek.",
    signoff: "Dzięki, że jesteś z nami,\nZespół {{appName}}",
  },
};
