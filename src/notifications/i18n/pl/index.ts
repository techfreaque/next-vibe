import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Powiadomienia",
  tags: {
    notifications: "powiadomienia",
    list: "lista",
    unread: "nieprzeczytane",
    read: "przeczytane",
  },
  enums: {
    type: {
      paymentRunApproval: "Paczka do zatwierdzenia",
      taskComplete: "Zadanie gotowe",
      taskFailed: "Zadanie nieudane",
      earning: "Zarobek",
      dreamerResult: "Wynik Dreamera",
      creditLow: "Mało środków",
      system: "System",
      contractNotice: "Termin wypowiedzenia",
      contractEnding: "Umowa wygasa",
      waitsForApproval: "Czeka na zgodę",
      paymentRunReturned: "Paczka do poprawy",
    },
  },
  templates: {
    paymentRunApproval: {
      body: "Sprawdź kwoty i konta, a potem zatwierdź albo odeślij.",
      title: "Paczka {{name}} czeka na Ciebie",
    },
    taskComplete: {
      title: "{{name}} gotowe",
      body: "Twoje zadanie w tle jest skończone. Otwórz wynik.",
    },
    taskFailed: {
      title: "{{name}} nie wyszło",
      body: "Zadanie w tle trafiło na błąd. Otwórz, żeby zobaczyć powód.",
    },
    earning: {
      title: "Zarabiasz {{amount}} kredytów",
      body: "Prowizja od płatności Twojego polecenia z dnia {{date}}. Możesz ją już wydać.",
    },
    dreamerResult: {
      title: "{{name}} ma wynik",
      body: "Twój przebieg Dreamera się zakończył.",
    },
    creditLow: {
      title: "Kończą się kredyty",
      body: "Zostało {{amount}} kredytów. Doładuj, zanim kolejny przebieg utknie.",
    },
    system: {
      title: "{{name}}",
      body: "",
    },
    contractNotice: {
      title: "{{name}}: zbliża się termin wypowiedzenia",
      body: "Zostało {{amount}} dni, aby wypowiedzieć, renegocjować albo pozwolić umowie się przedłużyć.",
    },
    contractEnding: {
      title: "{{name}} wkrótce wygasa",
      body: "Termin wypowiedzenia minął. Umowa wygasa za {{amount}} dni.",
    },
    waitsForApproval: {
      title: "{{name}} czeka na Twoją zgodę",
      body: "Zadanie w tle chce użyć narzędzia. Otwórz czat i zezwól albo odmów.",
    },
    fallbackTaskName: "Zadanie w tle",
    paymentRunReturned: {
      title: "Paczka {{name}} wróciła do poprawy",
      body: "Popraw, co trzeba, i wyślij ją ponownie. {{note}}",
    },
  },
  list: {
    get: {
      title: "Powiadomienia",
      titleShort: "Powiadomienia",
      description:
        "Powiadomienia o pracy i koncie. Na górze znajdziesz najnowsze nieprzeczytane.",
      emptyTitle: "Brak powiadomień",
      emptyHint: "Tutaj pojawią się nowe powiadomienia.",
      markAllRead: "Oznacz wszystko",
      unread: "Nieprzeczytane",
      search: "Szukaj powiadomień",
      status: "Stan odczytu",
      inboxUnread: "Nieprzeczytane w całej skrzynce",
      group: "Rodzaj powiadomienia",
      teamUnread: "Nieprzeczytane sprawy zespołu",
      team: "Sprawy zespołu",
      technical: "Komunikaty techniczne",
      markAllConfirm:
        "Oznaczyć jako przeczytane wszystkie powiadomienia w skrzynce, także te spoza tego widoku?",
      cancel: "Anuluj",
      markedAll: "Wszystkie powiadomienia oznaczono jako przeczytane",
      response: {
        notifications: {
          id: "ID",
          type: "Typ",
          title: "Tytuł",
          body: "Wiadomość",
          link: "Link",
          read: "Stan przeczytania",
          readState: "Przeczytane",
          createdAt: "Otrzymano",
        },
        unreadCount: "Nieprzeczytane",
      },
    },
  },
  record: {
    title: "Powiadomienie",
    description: "Przeczytaj powiadomienie i otwórz powiązaną sprawę.",
    openResult: "Otwórz powiązaną sprawę",
    openContract: "Otwórz umowę",
  },
  unreadCount: {
    get: {
      title: "Liczba nieprzeczytanych powiadomień",
      titleShort: "Nieprzeczytane",
      description: "Ile powiadomień jeszcze nie otworzyłeś.",
      response: {
        unreadCount: "Nieprzeczytane powiadomienia",
      },
    },
  },
  read: {
    post: {
      title: "Oznacz powiadomienia jako przeczytane",
      titleShort: "Oznacz jako przeczytane",
      description:
        "Oznacz jedno lub wszystkie powiadomienia jako przeczytane. Podaj id albo all=true.",
      id: {
        label: "ID powiadomienia",
        description: "Powiadomienie do oznaczenia jako przeczytane",
      },
      all: {
        label: "Oznacz wszystko jako przeczytane",
        description: "Wyczyść całą listę nieprzeczytanych",
      },
      response: {
        updatedCount: "Oznaczono",
      },
      submit: {
        label: "Oznacz jako przeczytane",
        loading: "Aktualizuję...",
      },
    },
  },
  bell: {
    label: "Powiadomienia",
    empty: "Wszystko ogarnięte.",
    markAllRead: "Oznacz wszystko",
    viewAll: "Zobacz wszystkie",
    loading: "Ładowanie...",
    unreadBadge: "{{count}} nieprzeczytanych powiadomień",
  },
  errors: {
    validation: {
      title: "Błąd walidacji",
      description: "Podaj id powiadomienia albo all=true",
    },
    network: {
      title: "Błąd sieci",
      description: "Błąd połączenia sieciowego",
    },
    unauthorized: {
      title: "Brak autoryzacji",
      description: "Zaloguj się, aby zobaczyć powiadomienia",
    },
    forbidden: {
      title: "Zabronione",
      description: "Dostęp zabroniony",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nie znaleziono powiadomienia",
    },
    serverError: {
      title: "Błąd serwera",
      description: "Wystąpił wewnętrzny błąd serwera",
      detail: "Coś poszło nie tak po naszej stronie: {{error}}",
    },
    unknown: {
      title: "Nieznany błąd",
      description: "Wystąpił nieznany błąd",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Masz niezapisane zmiany",
    },
    conflict: {
      title: "Konflikt",
      description: "Konflikt stanu powiadomienia",
    },
    idOrAllRequired: "Podaj id powiadomienia albo all=true.",
  },
  success: {
    title: "Sukces",
    description: "Operacja zakończona pomyślnie",
  },
};
