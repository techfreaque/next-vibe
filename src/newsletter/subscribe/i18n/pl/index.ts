import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Newsletter",
  enum: {
    preferences: {
      marketing: "Marketing",
      productNews: "Nowości produktowe",
      companyUpdates: "Aktualizacje firmy",
      industryInsights: "Spostrzeżenia branżowe",
      events: "Wydarzenia",
    },
    creditBonus: {
      active: "Bonus aktywny",
      pendingConfirmation: "Potwierdź e-mail, żeby odblokować",
      claimedElsewhere: "Już odebrany przez inne konto",
      accountRequired: "Wymaga darmowego konta",
    },
  },
  tags: {
    newsletter: "Newsletter",
    subscription: "Subskrypcja",
  },
  email: {
    label: "Adres e-mail",
    description: "Twój adres e-mail do subskrypcji newslettera",
    placeholder: "użytkownik@przykład.pl",
    helpText: "Użyjemy tego adresu do wysyłania aktualizacji newslettera",
  },
  name: {
    label: "Imię",
    description: "Twoje imię (opcjonalne)",
    placeholder: "Jan Kowalski",
    helpText: "Pomóż nam spersonalizować Twoje doświadczenie z newsletterem",
  },
  preferences: {
    label: "Preferencje newslettera",
    description: "Wybierz rodzaje newsletterów, które chcesz otrzymywać",
    placeholder: "Wybierz swoje preferencje",
    helpText: "Możesz zmienić te preferencje w dowolnym momencie",
  },
  leadId: {
    label: "ID Lead",
    description: "Opcjonalny identyfikator lead",
    placeholder: "123e4567-e89b-12d3-a456-426614174000",
    helpText: "Tylko do użytku wewnętrznego",
  },
  response: {
    success: "Pomyślnie zasubskrybowano newsletter",
    message: "Wiadomość o sukcesie",
    leadId: "Identyfikator Lead",
    subscriptionId: "ID subskrypcji",
    userId: "ID użytkownika",
    creditBonus: "Bonus darmowych kredytów",
    bonusCredits: "Bonusowe kredyty miesięcznie",
    alreadySubscribed:
      "Ten adres e-mail jest już zapisany do naszego newslettera",
  },
  errors: {
    email_generation_failed: "Nie udało się wygenerować e-maila",
    badRequest: {
      title: "Nieprawidłowe żądanie",
      description: "Podano nieprawidłowe parametry żądania",
    },
    internal: {
      title: "Błąd wewnętrzny",
      description: "Wystąpił błąd podczas przetwarzania Twojej subskrypcji",
      detail: "Nie udało się zapisać do newslettera: {{error}}",
    },
  },
  post: {
    title: "Subskrybuj newsletter",
    titleShort: "Subskrybuj",
    description: "Ustaw subskrypcję newslettera",
    form: {
      title: "Subskrypcja newslettera",
      description: "Skonfiguruj subskrypcję newslettera",
    },
    response: {
      title: "Odpowiedź subskrypcji",
      description: "Dane odpowiedzi subskrypcji newslettera",
    },
    errors: {
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Wymagana autoryzacja",
      },
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry żądania",
      },
      internal: {
        title: "Błąd wewnętrzny",
        description: "Wystąpił błąd podczas przetwarzania Twojej subskrypcji",
      },
      forbidden: {
        title: "Zabronione",
        description: "Dostęp zabroniony",
      },
      conflict: {
        title: "Już zasubskrybowany",
        description:
          "Ten adres e-mail jest już zapisany do naszego newslettera",
      },
      badRequest: {
        title: "Nieprawidłowe żądanie",
        description: "Podano nieprawidłowe parametry żądania",
      },
    },
    success: {
      title: "Pomyślnie zasubskrybowano",
      description: "Zostałeś pomyślnie zapisany do naszego newslettera",
    },
  },
  repository: {
    starting: "Rozpoczynanie subskrypcji newslettera",
    linking_to_lead: "Łączenie subskrypcji newslettera z leadem",
    lead_found: "Znaleziono lead dla subskrypcji newslettera",
    lead_updated: "Zaktualizowano lead z danymi subskrypcji newslettera",
    lead_update_failed:
      "Nie udało się zaktualizować leada z danymi newslettera",
    lead_not_found:
      "Lead nie znaleziony lub nie kwalifikuje się do aktualizacji",
    lead_linking_error: "Błąd podczas łączenia leada z newsletterem",
    missing_lead_id: "Próba subskrypcji newslettera bez leadId",
    already_subscribed: "Użytkownik już zasubskrybował newsletter",
    reactivating: "Reaktywacja subskrypcji newslettera",
    creating_new: "Tworzenie nowej subskrypcji newslettera",
    created_successfully: "Pomyślnie utworzono subskrypcję newslettera",
    subscription_failed: "Subskrypcja newslettera nie powiodła się",
  },
  sms: {
    no_phone_number: "Brak numeru telefonu dla powitalnego SMS newslettera",
    sending_welcome: "Wysyłanie powitalnego SMS do subskrybenta newslettera",
    welcome_error: "Błąd wysyłania powitalnego SMS newslettera",
    no_admin_phone:
      "Brak skonfigurowanego numeru telefonu administratora, pomijanie powiadomienia SMS",
    sending_admin_notification:
      "Wysyłanie powiadomienia SMS administratora dla subskrypcji newslettera",
    admin_notification_error: "Błąd wysyłania powiadomienia SMS administratora",
    welcome: {
      message:
        "Cześć {{name}}! Witamy w naszym newsletterze. Czekaj na aktualizacje!",
    },
    admin_notification: {
      message:
        "Nowa subskrypcja newslettera: {{displayName}} ({{email}}) zasubskrybował",
    },
  },
  route: {
    sms_failed_continuing: "Powiadomienia SMS nie powiodły się, kontynuowanie",
  },
  emailTemplates: {
    welcome: {
      name: "Newsletter Welcome Email",
      description: "Welcome email sent to new newsletter subscribers",
      category: "newsletter",
      preview: {
        email: {
          label: "Adres e-mail",
          description: "Adres e-mail subskrybenta",
        },
        name: {
          label: "Imię subskrybenta",
          description: "Imię subskrybenta (opcjonalne)",
        },
        leadId: {
          label: "ID leada",
          description: "Identyfikator śledzenia leada dla analityki",
        },
        userId: {
          label: "ID użytkownika",
          description: "Identyfikator konta użytkownika (opcjonalne)",
        },
      },
    },
  },
  emailTemplate: {
    welcome: {
      title: "AI bez cenzury, zero kazań. Jesteś na liście.",
      subject: "Jesteś na liście: nowe modele AI bez cenzury jako pierwszy",
      confirm_subject:
        "Potwierdź zapis na newsletter i odbieraj {{bonusCredits}} dodatkowych kredytów miesięcznie",
      preview: "Nowe modele, porównania i nowości o funkcjach.",
      greeting_with_name: "Cześć {{name}},",
      greeting: "Cześć,",
      message:
        "Jakie nowe modele AI są dostępne? Czym się różnią? Które odpowiadają także na kontrowersyjne pytania? Newsletter {{appName}} mówi, co zmienia się na platformie i co z tego masz.",
      what_to_expect: "Co od nas dostajesz:",
      benefit_1: "Nowe modele bez cenzury i open source zaraz po premierze",
      benefit_2:
        "Konkretne porównania: gdzie mainstreamowe AI odmawiają, a nasze odpowiadają",
      benefit_3: "Nowości o modelach i funkcjach",
      benefit_4: "Informacje o nowych funkcjach czatu",
      frequency:
        "Newsletter dostajesz, gdy pojawią się istotne nowości. Wypisać się możesz w każdej chwili jednym kliknięciem.",
      unsubscribe_text: "Nie chcesz już dostawać tych maili?",
      unsubscribe_link: "Wypisz się",
      confirm_title:
        "Twoja korzyść: {{bonusCredits}} darmowych kredytów więcej co miesiąc",
      confirm_text:
        "Z darmowym kontem i aktywnym newsletterem dostajesz co miesiąc {{bonusCredits}} dodatkowych darmowych kredytów, łącznie {{totalCredits}}. Potwierdź teraz zapis na newsletter.",
      confirm_button: "Potwierdź newsletter i odbierz dodatkowe kredyty",
      confirm_ignore:
        "Nie zapisywałeś się na nasz newsletter? Możesz zignorować tę wiadomość.",
    },
    admin_notification: {
      trends: "Porównaj ostatnie zapisy i wypisy",
      confirmation: "Stan potwierdzenia",
      pending: "Oczekuje na potwierdzenie",
      title: "Nowa subskrypcja newslettera",
      subject: "Nowa subskrypcja newslettera",
      preview: "Nowy użytkownik zasubskrybował newsletter",
      message: "Nowy użytkownik zasubskrybował newsletter.",
      subscriber_details: "Szczegóły subskrybenta",
      email: "E-mail",
      name: "Imię",
      preferences: "Preferencje",
      view_in_admin: "Zobacz w Panelu Admina",
    },
  },
};
