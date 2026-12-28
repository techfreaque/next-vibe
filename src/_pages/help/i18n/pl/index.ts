import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  nav: {
    home: "Strona główna",
  },
  breadcrumb: "Pomoc",
  meta: {
    contact: {
      title: "Pomoc {{appName}}: kredyty, czat i API",
      description:
        "Sprawdź, jak wykorzystać kredyty, zacząć czat bez cenzury i znaleźć klucz API. Jeśli utkniesz, skontaktuj się z pomocą techniczną.",
      category: "Wsparcie",
      imageAlt: "Centrum pomocy {{appName}}",
      keywords:
        "{{appName}} pomoc, {{appName}} FAQ, wsparcie czatu AI, AI bez cenzury pomoc, kredyty AI, dostęp do API AI",
      ogTitle: "Centrum pomocy AI bez cenzury | {{appName}}",
      ogDescription:
        "Szybkie odpowiedzi o modelach AI bez cenzury, darmowych kredytach, prywatności, API i self-hostingu plus kontakt.",
      twitterTitle: "Centrum pomocy AI bez cenzury | {{appName}}",
      twitterDescription:
        "Odpowiedzi o modelach AI bez cenzury, kredytach, API i bezpośrednim wsparciu.",
    },
  },
  pages: {
    help: {
      title: "Jak możemy pomóc?",
      subtitle:
        "Najpierw szybkie odpowiedzi. Poradniki, gdy chcesz wejść głębiej. Człowiek, gdy go potrzebujesz.",
      guide: {
        title: "Zapytaj przewodnik po serwisie",
        body: "Otwórz czat z mapą serwisu. Zapytaj, gdzie szukać danej funkcji albo od czego zacząć.",
        open: "Otwórz czat z przewodnikiem",
        apiKeys: "Klucze API",
        prompt:
          "Pomóż mi korzystać z {{appName}}. Najpierw zapytaj, co chcę zrobić. Następnie krótko wyjaśnij kolejny krok i wskaż odpowiednią stronę, korzystając tylko z poniższej listy. Powiedz, kiedy potrzebna jest pomoc obsługi.",
      },
      topics: {
        title: "Znajdź to, czego szukasz",
        models: {
          title: "Modele",
          body: "Porównaj {{modelCount}} modeli czatu według ceny, kontekstu i poziomu cenzury.",
        },
        uncensored: {
          title: "Czat AI bez cenzury",
          body: "Które modele odpowiadają bez cenzury dużych firm i jak zacząć.",
        },
        skills: {
          title: "Umiejętności",
          body: "Gotowi specjaliści i postacie. Albo zbuduj własną.",
        },
        studio: {
          title: "Media Studio",
          body: "Obrazy, wideo, muzyka, mowa i transkrypcja w jednym miejscu.",
        },
        pricing: {
          title: "Plany i kredyty",
          body: "Co zawiera plan, jak działają kredyty i jak je doładować.",
        },
        api: {
          title: "Dokumentacja API",
          body: "Endpointy zgodne z OpenAI i Anthropic, z przykładami do skopiowania.",
        },
        selfHost: {
          title: "Własny hosting",
          body: "Uruchom własną instancję z otwartego kodu.",
        },
        security: {
          title: "Bezpieczeństwo i dane",
          body: "Hosting w Niemczech, szyfrowanie transmisji, status w spoczynku i DPA.",
        },
      },
      directSupport: {
        title: "Bezpośrednie wsparcie",
        footerLabel: "Pomoc i wsparcie",
        note: "Formularz kontaktowy i e-mail trafiają bezpośrednio do naszego zespołu, a na Discordzie działa społeczność. Nie oferujemy czatu na żywo ani wsparcia telefonicznego.",
        formCta: "Wyślij wiadomość",
        statusCta: "Status usług",
      },
      info: {
        title: "Dalej masz pytanie? Napisz do nas",
        intro:
          "Wyślij wiadomość poniżej albo skontaktuj się bezpośrednio. Czytamy każde zgłoszenie.",
        discord: "Discord",
      },
      notAllowed: {
        title: "Czego nie wolno",
        intro:
          "Nie dodajemy własnych filtrów. Treści obraźliwe, ale legalne są w porządku. Poniższe rzeczy są nielegalne bez względu na model i zakazane w {{appName}}:",
        items: {
          csam: "Treści seksualne z udziałem nieletnich w każdej formie, także rysunki, fikcja i obrazy z AI.",
          intimate:
            "Nagie lub seksualne zdjęcia, filmy albo nagrania prawdziwej osoby bez jej zgody, w tym deepfake'i.",
          deepfakes:
            "Fałszywe obrazy lub klony głosu prawdziwych ludzi podawane za prawdziwe, żeby oszukać, zniesławić, nękać albo szantażować.",
          impersonation:
            "Podszywanie się pod prawdziwą osobę, firmę lub urząd, żeby wyłudzić pieniądze albo dane.",
          otherLaw:
            "Wszystko inne, co łamie prawo, na przykład nawoływanie do przemocy.",
        },
        consequences:
          "Jeśli się o tym dowiemy, możemy usunąć treści i bez ostrzeżenia zamknąć konto. Gdy wymaga tego prawo, zwłaszcza przy materiałach przedstawiających seksualne wykorzystywanie dzieci, zgłaszamy sprawę odpowiednim organom.",
        link: "Pełne zasady w Warunkach korzystania z usługi",
      },
      guides: {
        title: "Popularne poradniki",
      },
      faq: {
        title: "Najczęstsze pytania",
        more: "Czytaj dalej",
        questions: {
          q1: {
            question: "Czym jest {{appName}}?",
            answer:
              "{{appName}} to platforma czatu AI z {{modelCount}} modelami: popularnymi, otwartymi i bez cenzury. Ty wybierasz model, a z nim poziom filtrowania. Do tego umiejętności, foldery, generowanie mediów i API.",
          },
          q2: {
            question: "Jakie metody płatności akceptujecie?",
            answer:
              "Karta przez Whop oraz krypto (Bitcoin, Ethereum, stablecoiny) przez NOWPayments. Plany od {{subscriptionPrice}} miesięcznie. Pakiety kredytów to doładowanie dla subskrybentów.",
          },
          q3: {
            question: "Jak działa system kredytów?",
            answer:
              "Każdy model kosztuje kredyty za użycie. Na start dostajesz darmowe kredyty. Przy płatności miesięcznej każdy plan daje nowe kredyty: {{subscriptionPrice}} za {{subscriptionCredits}}, {{plusPrice}} za {{plusCredits}}, {{proPrice}} za {{proCredits}}, {{ultraPrice}} za {{ultraCredits}}. Potrzebujesz więcej? Subskrybenci doładowują pakietami ({{packPrice}} za {{packCredits}} kredytów). Kredyty z pakietów nigdy nie wygasają i działają ze wszystkimi {{modelCount}} modelami AI.",
          },
          q4: {
            question: "Czy moje dane są prywatne i bezpieczne?",
            answer:
              "Prywatne foldery widzisz tylko ty. Tryb incognito nie zapisuje historii czatu na naszych serwerach, ale wygenerowane pliki multimedialne są tam przechowywane. W ustawieniach wyeksportujesz wszystkie dane albo usuniesz konto razem z powiązanymi danymi osobowymi. Nigdy nie sprzedajemy twoich danych.",
          },
          q5: {
            question: "Czy mogę spróbować bez konta?",
            answer:
              "Tak. Goście dostają do {{freeCreditsGuest}} darmowych kredytów miesięcznie. Darmowe, zweryfikowane konto podnosi limit do {{freeCreditsSignedIn}}, a potwierdzona subskrypcja newslettera do {{freeCreditsMax}}.",
          },
          q6: {
            question:
              "Czym różnią się modele abliterowane od modeli bez cenzury?",
            answer:
              "Modele abliterowane to popularne modele z usuniętym odruchem odmowy, więc odpowiadają zamiast się wykręcać. Uncensored LM działa inaczej: został wytrenowany na książkach i dokumentach zakazanych w głównym nurcie internetu, przez co ma przeciwne poglądy polityczne.",
          },
          longChats: {
            question: "Jak zachować długi czat lub kampanię?",
            answer:
              "Zacznij w folderze Prywatny, aby zapisać czat na koncie. Czaty incognito zostają w używanej przeglądarce. Pobierz kopię przed wyczyszczeniem danych witryny lub zmianą przeglądarki. W menu czatu wybierz Eksportuj, a potem Markdown (do czytania) albo JSON (wszystkie dane). Gdy AI streści starsze wiadomości, nadal możesz przeczytać ich oryginały w czacie. Prowadź dziennik kampanii w sekcji Dokumenty w Cortex. Poproś AI, by czytała go na początku każdej sesji, a na końcu dopisywała nowe informacje. W ulubionych lub we własnej umiejętności możesz zwiększyć budżet pamięci kontekstu do granicy obsługiwanej przez model. Dłuższy fragment historii może zwiększyć koszt odpowiedzi.",
          },
          q7: {
            question: "Jak uzyskać dostęp do API?",
            answer:
              "Klucze API odblokowuje pierwszy zakup: plan albo pakiet kredytów. Darmowe kredyty nie odblokowują API. Potem tworzysz klucz na swoim koncie i kierujesz dowolnego klienta OpenAI lub Anthropic na nasz bazowy URL.",
          },
          q8: {
            question: "Czy mogę uruchomić {{appName}} na własnym serwerze?",
            answer:
              "Tak. Kod jest otwarty. Sklonuj repozytorium, uruchom bun i oraz vibe dev, a resztę konfiguracji dokończ w przeglądarce. Swoją instancję możesz połączyć z kontem {{appName}}.",
          },
          q9: {
            question: "Czy AI może pracować samodzielnie, jak Codex?",
            answer:
              "Tak. W czacie wykonuje do {{steps}} kroków z narzędziami na jedną odpowiedź, bez dopytywania: szuka w sieci, czyta strony, zapisuje do twoich wspomnień i dokumentów, generuje obrazy i wideo. Limit ustawisz w ustawieniach czatu, od {{minSteps}} do {{maxSteps}}. Autopilot o ustalonych porach pracuje nad twoimi otwartymi sprawami, kiedy cię nie ma. Przy kodzie instancja hostowana u siebie przekazuje zadania do Claude Code, Codex albo OpenCode na twoim komputerze.",
          },
          q10: {
            question: "Dlaczego odpowiedź czasem trwa długo?",
            answer:
              "Niektóre modele najpierw myślą, potem piszą, a duże modele u obciążonych dostawców odpowiadają wolniej. Gdy model pracuje, czat pokazuje „Trwa analiza…” albo „Odpowiedź napływa…”, więc widzisz, że wszystko idzie dalej. Gdy dostawca jest przeciążony albo wyczerpał limit, sami ponawiamy próbę. Jeśli połączenie z dostawcą zostanie zerwane, od razu dostajesz jasny komunikat i możesz ponowić albo zmienić model. To, co już zrobione, zostaje. Zależy ci na szybkości? Wybierz mniejszy model.",
          },
          q11: {
            question: "Czy jest aplikacja mobilna?",
            answer:
              "{{appName}} działa w każdej przeglądarce mobilnej na iOS i Androidzie z tymi samymi funkcjami czatu, Media Studio i konta. Obecnie nie ma opublikowanej aplikacji w App Store ani Google Play. Otwartoźródłowe repozytorium next-vibe zawiera cel mobilny Expo / React Native w wersji beta, który programiści mogą zbudować ze źródeł.",
          },
        },
      },
    },
  },
};
