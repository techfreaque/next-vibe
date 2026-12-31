import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  plansPage: {
    other: "Inne metody płatności",
    benefits:
      "Zyskaj więcej kredytów co miesiąc, dokupuj pakiety bez terminu ważności i korzystaj z API. Z jednego salda opłacisz czat, także z modelami bez cenzury, oraz dostępne funkcje obrazu, wideo i głosu.",
    renews: "Odnowi się {{date}} za {{price}}.",
    renewsOn: "Odnowi się {{date}}.",
    ends: "Kończy się {{date}}. Nic więcej nie pobierzemy.",
    chatBack: "Wróć do swojego czatu",
    chatUnsent: "Twoja wiadomość nadal tam czeka. Wystarczy ją wysłać.",
  },
  buyHeading: "Plany i pakiety kredytów",
  subscription: {
    title: "Kredyty i Subskrypcja",
    description: "Zarządzaj swoimi kredytami i miesięczną subskrypcją",
    billingInterval: "Okres rozliczeniowy",
    currentPeriodStart: "Początek bieżącego okresu",
    nextBillingDate: "Następna data rozliczenia",
    endsOn: "Subskrypcja kończy się",
    canceledOn: "Anulowano",
    endedOn: "Zakończono",
    cancellation: {
      title: "Subskrypcja zaplanowana do anulowania",
      description:
        "Twoja subskrypcja zakończy się {{date}}. Zachowasz dostęp do tego czasu.",
    },
    canceled: {
      title: "Subskrypcja anulowana",
    },
    manage: {
      stripe: {
        button: "Zarządzaj subskrypcją",
      },
      nowpayments: {
        button: "Zobacz szczegóły subskrypcji",
        info: "Twoja subskrypcja jest zarządzana przez e-mail. Sprawdź swoją skrzynkę odbiorczą w poszukiwaniu linków do płatności i szczegółów subskrypcji od NOWPayments.",
      },
      portal: {
        error: "Nie udało się otworzyć portalu płatności. Spróbuj ponownie.",
      },
    },
    overview: {
      howItWorks: {
        title: "Jak działają kredyty",
        description:
          "Wszystkie modele korzystają z jednego salda. Zacznij od darmowych kredytów lub wybierz płatny plan.",
        expiring: {
          title: "Plany miesięczne",
          description:
            "Plany od {{minPrice}} do {{maxPrice}} miesięcznie, do {{maxCredits}} kredytów. Dostęp do {{modelCount}} modeli AI.",
        },
        permanent: {
          title: "Pakiety kredytów",
          description:
            "Pakiety kredytów można kupić tylko z aktywną subskrypcją. Każdy pakiet kosztuje {{packPrice}} i dodaje {{packCredits}} kredytów bez daty ważności.",
        },
        free: {
          title: "Darmowe kredyty",
          description:
            "Goście mogą wykorzystać do {{guest}} darmowych kredytów miesięcznie. Do {{signedIn}} darmowych kredytów miesięcznie dla zweryfikowanego konta, a z premią za newsletter do {{max}}. Same darmowe kredyty nie wystarczą do kluczy API ani zakupu pakietów.",
        },
      },
      plans: {
        title: "Plany subskrypcyjne",
        chooseLink: "Porównaj i wybierz plan",
        perMonth: "{{price}} / mies.",
        creditsPerMonth: "{{credits}} kredytów / mies.",
        perYear: "Płatność roczna: {{price}} za rok",
      },
      costs: {
        title: "Ile to kosztuje",
        features: {
          title: "Funkcje",
          braveSearchLabel: "Wyszukiwanie Brave (na wyszukiwanie)",
          mojeekSearchLabel: "Wyszukiwanie Mojeek (na wyszukiwanie)",
          yepSearchLabel: "Wyszukiwanie Yep (na wyszukiwanie)",
          kagiSearchLabel: "Wyszukiwanie Kagi (na wyszukiwanie)",
          fetchUrlLabel:
            "Pobierz stronę internetową jako tekst (na pobieranie)",
        },
      },
    },
    tabs: {
      overview: "Przegląd",
      buy: "Kup kredyty",
      history: "Historia",
      plans: "Plany",
    },
    purchaseSuccess: {
      planHeadline: "Twój plan działa",
      packHeadline: "Kredyty są już na koncie",
      plan: "Plan",
      credits: "Kredyty",
      creditsMonthly: "{{credits}} kredytów co miesiąc",
      creditsAdded: "Na Twoim koncie",
      creditsPending: "Dotrą za kilka sekund",
      renewsOn: "Odnowienie",
      activeUntil: "Aktywny do",
      balance: "Twoje saldo",
      reminder: "Napiszemy do Ciebie {{days}} dni przed każdym odnowieniem.",
      startChatting: "Zacznij czatować",
      manage: "Zarządzaj subskrypcją",
    },
    payment: {
      success: {
        title: "Płatność zakończona sukcesem",
        subscription:
          "Twoja subskrypcja została pomyślnie aktywowana! Twoje kredyty będą dostępne wkrótce.",
        credits:
          "Twój zakup pakietu kredytów zakończył się sukcesem! Twoje kredyty będą dostępne wkrótce.",
      },
    },
  },
  meta: {
    category: "Cennik",
    imageAlt: "Cennik {{appName}}: kredyty na każdy model AI",
    keywords:
      "cennik czatu AI, AI bez cenzury cena, płatność za wiadomość AI, kredyty AI, {{appName}}",
    overview: {
      title: "Subskrypcja i cennik AI bez cenzury | {{appName}}",
      heading: "Subskrypcja i cennik AI bez cenzury",
      description:
        "Do {{freeCredits}} darmowych kredytów miesięcznie, bez karty. Plany od {{subPrice}} ({{subCredits}} do {{maxCredits}} kredytów) na {{modelCount}} modeli AI bez cenzury i topowych.",
    },
    buyCredits: {
      title: "Plany i pakiety kredytów | {{appName}}",
      description:
        "Plany od {{subPrice}} za {{subCredits}} kredytów miesięcznie. Zakup pakietów kredytów wymaga aktywnej subskrypcji.",
    },
    prices: {
      title: "Ceny modeli AI | {{appName}}",
      description:
        "Ile kredytów kosztuje każdy z {{modelCount}} modeli AI: czat, obrazy, wideo, muzyka i głos. {{subCredits}} kredytów miesięcznie od {{subPrice}}.",
    },
    history: {
      title: "Historia kredytów | {{appName}}",
      description:
        "Każdy kredyt na plus i na minus: zakupy, miesięczne przydziały, prowizje z poleceń i koszt każdego czatu.",
    },
  },
};
