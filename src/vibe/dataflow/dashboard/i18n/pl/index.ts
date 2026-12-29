import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    dashboard: "pulpit",
  },
  view: {
    period: "Okres",
    periodOwn: "Okresy domyślne",
    periods: {
      today: "Dzisiaj",
      "this-month": "Ten miesiąc",
      "last-month": "Poprzedni miesiąc",
      "this-quarter": "Ten kwartał",
      "this-year": "Ten rok",
      "last-year": "Poprzedni rok",
      "last-30-days": "Ostatnie 30 dni",
      "last-12-months": "Ostatnie 12 miesięcy",
    },
    readAt: "Stan na: {{time}}",
    empty: "Na razie nic tu nie ma",
    failed: "Nie udało się wczytać tych liczb.",
    target: "z {{target}}",
    size: "Start",
    states: {
      ok: "W porządku",
      warning: "Sprawdź to",
      critical: "Działaj teraz",
      unknown: "Nieznany",
    },
    noBlocks: "Ten pulpit jest pusty",
    noBlocksHint: "Dodaj liczby, które chcesz widzieć codziennie.",
  },
  edit: {
    start: "Dostosuj",
    done: "Gotowe",
    add: "Dodaj blok",
    addTitle: "Jaką liczbę chcesz widzieć?",
    search: "Szukaj liczb",
    noFigures: "Żadna liczba nie pasuje do wyszukiwania.",
    undo: "Cofnij",
    reset: "Przywróć",
    resetHint: "Wróć do układu sprzed zmian",
    resetCompany: "Układ standardowy dla całej firmy",
    share: "Ustaw dla całej firmy",
    shared: "Cała firma widzi teraz ten układ.",
    companyLayout: "Widzisz układ swojej firmy.",
    defaultLayout: "Widzisz układ standardowy.",
    ownLayout: "Widzisz swój własny układ.",
    drag: "Przeciągnij, aby przenieść",
    earlier: "Przesuń do przodu: {{name}}",
    later: "Przesuń do tyłu: {{name}}",
    remove: "Usuń: {{name}}",
    settings: "Ustawienia: {{name}}",
    display: "Pokaż jako",
    width: "Szerokość",
    heading: "Nagłówek",
    period: "Okres",
    dashboardPeriod: "Okres pulpitu",
    topRows: "Wiersze",
    allRows: "Wszystkie wiersze",
    limit: "Ostrzeż mnie, gdy wartość jest",
    noLimit: "Nigdy",
    above: "powyżej",
    below: "poniżej",
    limitValue: "Limit",
    smooth: "Oblicz",
    smoothNone: "Bez zmian",
    indicators: {
      average: "Średnia z ostatnich 3",
      sum: "Suma z ostatnich 3",
      trend: "Trend z ostatnich 3",
    },
    widths: {
      "3": "Ćwierć",
      "4": "Jedna trzecia",
      "6": "Połowa",
      "8": "Dwie trzecie",
      "12": "Cała szerokość",
    },
    displays: {
      tile: "Liczba",
      progress: "Pasek postępu",
      alert: "Komunikat",
      bar: "Słupki",
      line: "Linia",
      area: "Obszar",
      stacked: "Słupki skumulowane",
      ranking: "Ranking",
      share: "Udziały",
      funnel: "Lejek",
      heatmap: "Mapa cieplna",
      list: "Lista",
      table: "Tabela",
    },
  },
  save: {
    title: "Zapisz układ pulpitu",
    titleShort: "Zapisz układ",
    description:
      "Wybierz, które liczby pokazuje pulpit, w jakiej kolejności i wielkości. Dla siebie albo dla całej firmy.",
    fields: {
      dashboard: {
        label: "Pulpit",
        description: "Nazwa narzędzia pulpitu, na przykład sales-dashboard.",
      },
      companyId: {
        label: "Firma",
        description: "Firma, do której należy układ.",
      },
      forCompany: {
        label: "Dla całej firmy",
        description: "Widzą go wszyscy bez własnego układu.",
      },
      blocks: {
        label: "Bloki",
        description:
          "Bloki po kolei: źródło, sposób pokazania i szerokość. Zostaw puste, aby wrócić do poprzedniego układu.",
      },
      origin: {
        label: "Używany układ",
      },
    },
    errors: {
      validation: {
        title: "Ten blok nie pasuje",
        description:
          "Blok wskazuje liczbę, której tu nie ma, albo widok, który do niej nie pasuje.",
      },
      unauthorized: {
        title: "Najpierw się zaloguj",
        description: "Zaloguj się, aby zmienić swój pulpit.",
      },
      forbidden: {
        title: "Tylko dla administratorów firmy",
        description:
          "Układ dla wszystkich zmienia tylko właściciel lub administrator firmy.",
      },
      notFound: {
        title: "Nie znaleziono pulpitu",
        description: "Nie ma pulpitu o tej nazwie, który możesz zmienić.",
      },
      conflict: {
        title: "Układ się zmienił",
        description: "Układ zmienił się w międzyczasie. Odśwież stronę.",
      },
      network: {
        title: "Brak połączenia",
        description: "Sprawdź połączenie z internetem i spróbuj ponownie.",
      },
      server: {
        title: "Nie zapisano układu",
        description: "Serwer nie mógł zapisać układu. Spróbuj ponownie.",
      },
      unknown: {
        title: "Coś poszło nie tak",
        description: "Twój układ nie został zapisany. Spróbuj ponownie.",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Najpierw zapisz lub odrzuć zmiany.",
      },
    },
    success: {
      title: "Zapisano układ",
      description: "Pulpit pokazuje Twoje bloki.",
    },
  },
};
