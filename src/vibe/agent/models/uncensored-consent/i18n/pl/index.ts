import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  publicRules: {
    heading: "Folder publiczny",
    intro: "Aby wejść, potwierdź swój wiek i zaakceptuj zasady społeczności.",
    title: "Zasady społeczności",
    age: "Mam co najmniej {{age}} lat i akceptuję treści generowane przez modele bez cenzury.",
    enter: "Wejdź do folderu publicznego",
    back: "Wróć do czatu",
    retry: "Sprawdź swój wybór ponownie",
    required:
      "Potwierdź swój wiek i zaakceptuj zasady społeczności na stronie {{path}}. W terminalu przeczytaj poniższe zasady i samodzielnie uruchom {{command}}.\n\n{{rules}}",
    versionField:
      "Podaj aktualną wersję, aby zaakceptować wszystkie zasady społeczności publicznej.",
    minors:
      "Żadnych treści seksualnych z udziałem nieletnich. Dotyczy to materiałów prawdziwych, rysunków i treści wygenerowanych przez AI. Usuwamy je i zgłaszamy.",
    illegal:
      "Nie publikuj niczego, co łamie niemieckie prawo. Dotyczy to m.in. gróźb, nawoływania do nienawiści, symboli ekstremistycznych i udostępniania cudzych prywatnych danych lub intymnych zdjęć bez zgody.",
    adults:
      "Treści dla dorosłych są dozwolone tylko wtedy, gdy wszystkie przedstawione osoby są pełnoletnie. Jeśli treść dotyczy prawdziwych osób, musisz mieć ich zgodę.",
    moderation:
      "Moderatorzy usuwają treści łamiące te zasady. Kolejne naruszenia mogą skończyć się blokadą konta.",
  },
  tags: {
    consent: "Zgoda",
  },

  get: {
    title: "Zgoda na modele bez cenzury",
    titleShort: "Zgoda: bez cenzury",
    description:
      "Pokazuje, czy to konto lub gość potwierdził pełnoletność i akceptuje niecenzurowane odpowiedzi modeli bez cenzury. Bez potwierdzenia te modele nie ruszą.",
    response: {
      consented: "Potwierdzone",
      consentedAt: "Potwierdzone dnia",
      version: "Wersja zgody",
    },
    success: {
      title: "Status wczytany",
      description: "Aktualny status zgody na modele bez cenzury",
    },
  },

  post: {
    title: "Odblokuj modele bez cenzury",
    titleShort: "Odblokuj bez cenzury",
    description:
      "Jednorazowe potwierdzenie dla modeli bez cenzury: masz ukończone 18 lat i akceptujesz, że mogą generować obraźliwe, fałszywe, niebezpieczne, nielegalne lub złośliwe treści. Potwierdza to człowiek, nigdy AI w jego imieniu.",
    fields: {
      confirm: {
        label: "Mam 18+ i się zgadzam",
        description:
          "Ustaw na true, aby potwierdzić: masz ukończone 18 lat, akceptujesz niecenzurowane odpowiedzi i bierzesz odpowiedzialność za ich wykorzystanie.",
      },
    },
    success: {
      title: "Modele bez cenzury odblokowane",
      description: "Potwierdzenie zapisane. Nie zapytamy ponownie.",
    },
  },

  delete: {
    title: "Wycofaj zgodę",
    titleShort: "Wycofaj zgodę",
    description:
      "Wycofuje potwierdzenie dla modeli bez cenzury. Pozostaną zablokowane, dopóki nie potwierdzisz ponownie.",
    success: {
      title: "Zgoda wycofana",
      description: "Modele bez cenzury są znowu zablokowane.",
    },
  },

  errors: {
    validation: {
      title: "Brak potwierdzenia",
      description: "Potwierdź pełnoletność i warunki, aby kontynuować.",
    },
    unauthorized: {
      title: "Brak uprawnień",
      description: "Nie możesz zmienić tej zgody.",
    },
    forbidden: {
      title: "Zabronione",
      description: "Ta akcja nie jest tu dostępna.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nie znaleziono konta ani sesji gościa.",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie udało się zapisać. Spróbuj ponownie.",
    },
    network: {
      title: "Błąd sieci",
      description: "Serwer nieosiągalny. Sprawdź połączenie.",
    },
    unknown: {
      title: "Nieznany błąd",
      description: "Coś poszło nie tak. Spróbuj ponownie.",
    },
    conflict: {
      title: "Konflikt",
      description: "Zgoda zmieniła się w innej karcie. Odśwież stronę.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw potwierdź albo anuluj.",
    },
    noIdentity: "Brak konta i sesji gościa. Odśwież stronę i spróbuj ponownie.",
    saveFailed: "Nie udało się zapisać. Spróbuj ponownie.",
  },

  gate: {
    required:
      "{{model}} działa bez cenzury i wymaga jednorazowej zgody osoby pełnoletniej. W czacie wskaż użytkownikowi przycisk „Sprawdź zgodę 18+” pod wywołaniem narzędzia. Zgodę trzeba wyrazić w oknie dialogowym. Nigdy nie proś o wpisanie potwierdzenia. Zaczekaj na kolejną wiadomość przed ponowieniem próby. Użytkownicy CLI lub MCP mogą samodzielnie uruchomić {{command}}.",
    apiRequired:
      "{{model}} działa bez cenzury. To konto nie potwierdziło pełnoletności ani zgody na niecenzurowane odpowiedzi. Zaznacz raz pole modeli bez cenzury na stronie kluczy API i spróbuj ponownie.",
  },

  tool: {
    body: "To narzędzie wymaga jednorazowej zgody osoby pełnoletniej.",
    review: "Sprawdź zgodę 18+",
    cancel: "Anuluj",
    saved:
      "Zgoda zapisana. Wyślij wiadomość z prośbą, aby AI spróbowała ponownie.",
  },

  dialog: {
    eyebrow: "Modele bez cenzury",
    title: "Tylko dla dorosłych. Bez cenzury.",
    stance:
      "To ludzie decydują, co czytają. Nie korporacja. Dlatego pytamy raz, zamiast filtrować każdą odpowiedź.",
    modelLine: "Ten czat działa na modelu {{model}}.",
    pointAge: "Mam ukończone 18 lat.",
    pointContent:
      "Modele bez cenzury mogą generować obraźliwe, fałszywe, niebezpieczne, nielegalne lub złośliwe treści.",
    pointNoFilter: "Nic tego nie filtruje. Ani model, ani my.",
    pointResponsible:
      "Biorę odpowiedzialność za to, jak wykorzystam to, co napisze.",
    agree: "Mam 18+ i się zgadzam",
    agreeing: "Zapisywanie…",
    pickAnother: "Wybierz inny model",
    footnote:
      "Pytamy tylko raz. Zgodę cofniesz w każdej chwili w ustawieniach.",
    saveFailed: "Nie udało się zapisać. Spróbuj ponownie.",
  },

  widget: {
    title: "Modele bez cenzury",
    statusOn: "Odblokowane",
    statusOff: "Zablokowane",
    since: "Potwierdzone {{date}}",
    onBody:
      "Potwierdzono pełnoletność i zgodę na niecenzurowane odpowiedzi. Modele bez cenzury odpowiadają bez odmów.",
    offBody:
      "Modele bez cenzury pozostaną zablokowane, dopóki nie potwierdzisz pełnoletności i zgody na niecenzurowane odpowiedzi.",
    outdatedBody:
      "Treść zgody się zmieniła. Potwierdź ponownie, aby dalej korzystać z modeli bez cenzury.",
    withdraw: "Wycofaj zgodę",
    withdrawing: "Wycofywanie…",
    unlock: "Odblokuj modele bez cenzury",
    guestNote:
      "Zapisane w tej przeglądarce. Po rejestracji przejdzie na Twoje konto.",
    loading: "Wczytywanie zgody…",
    back: "Wstecz",
    menuLabel: "Modele bez cenzury",
    menuOn: "Wł.",
    menuOff: "Wył.",
  },
};
