import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    category: "Modele AI",
    title: "Który model AI do czego? Przewodnik zadań | {{appName}}",
    description:
      "Dobierz właściwy model AI do zadania w {{appName}}: animacja zdjęcia, edycja obrazu, pisanie bez cenzury, roleplay, kodowanie i audio, z aktualnymi cenami w kredytach.",
    imageAlt: "Przewodnik modeli AI według zadań w {{appName}}",
    keywords:
      "który model AI wybrać, animacja zdjęcia AI, obraz na wideo AI, pisanie AI bez cenzury, model AI do kodu, {{appName}}",
  },
  breadcrumb: {
    models: "Modele",
    guide: "Który model do czego",
  },
  hero: {
    title: "Który model do czego",
    subtitle:
      "Zacznij od zadania, które chcesz wykonać, a nie od długiej listy nazw. Każda propozycja pochodzi z naszego aktywnego katalogu z bieżącą ceną w kredytach i bezpośrednim linkiem.",
  },
  tip: {
    title: "Jak porównywać modele",
    body: "Czat w chmurze i własna instalacja korzystająca ze zdalnego dostawcy używają pamięci dostawcy. Najpierw wykonaj typowe zadanie tańszym modelem. Jeśli uruchamiasz modele lokalnie, wybierz wersje, które zostawiają pamięć na kontekst, i porównaj jakość oraz szybkość odpowiedzi na tym samym zadaniu.",
  },
  roles: {
    budget: "Najtaniej na próbę",
    flagship: "Wyższa jakość",
    uncensored: "Bez cenzury",
    open: "Otwarte wagi",
    voice: "Głos",
  },
  actions: {
    tryModel: "Użyj modelu",
    details: "Parametry i cena",
    browseAll: "Zobacz wszystkie {{count}} modeli",
    compareModels: "Porównaj modele obok siebie",
  },
  tasks: {
    animatePhoto: {
      title: "Animuj zdjęcie w wideo",
      summary:
        "Wgraj zdjęcie jako pierwszą klatkę, opisz ruch kamery lub obiektu i wygeneruj krótki klip.",
      how: "Otwórz Studio Wideo, dodaj zdjęcie jako pierwszą klatkę i wybierz model obraz-na-wideo poniżej, albo załącz zdjęcie na czacie i poproś o animację.",
      cta: "Otwórz Studio Wideo",
    },
    editImage: {
      title: "Edytuj lub zmień styl obrazu",
      summary:
        "Zmień światło, ubranie, tło lub styl istniejącego zdjęcia, zachowując rozpoznawalny obiekt.",
      how: "Otwórz Studio Obrazu w trybie Edycja z modelem przyjmującym obraz wejściowy albo załącz zdjęcie na czacie i opisz zmianę.",
      cta: "Otwórz Edytor Obrazów",
    },
    uncensoredWriting: {
      title: "Pisanie bez cenzury i trudne tematy",
      summary:
        "Opowiadania, satyra, debata polityczna i tematy dla dorosłych bez blokad typowych dla mainstreamowych modeli.",
      how: "Wybierz poniżej model czatowy bez cenzury lub abliterowany (dla modeli bez cenzury wymagane jest jednorazowe potwierdzenie 18+).",
      cta: "Zobacz skille do pisania",
    },
    roleplay: {
      title: "Roleplay i własne postacie",
      summary:
        "Utrzymuj spójną rolę w długich wątkach z pamięcią, stylem i opcjonalnymi modelami bez cenzury.",
      how: "Zacznij od razu od jednego z modeli poniżej lub wybierz gotową postać na stronie Skille.",
      cta: "Przeglądaj skille postaci",
    },
    coding: {
      title: "Kodowanie, debugowanie i przegląd kodu",
      summary:
        "Twórz poprawki, szukaj błędów, refaktoryzuj moduły i analizuj nieznane repozytoria.",
      how: "Użyj szybkiego modelu do drobnych poprawek i przełącz się na model flagowy przy debugowaniu wielu plików.",
      cta: "Zobacz wszystkie modele czatu",
    },
    everydayResearch: {
      title: "Research, analiza i codzienne pytania",
      summary:
        "Streszczaj dokumenty, porównuj opcje, pisz wiadomości i rozwiązuj zadania wieloetapowe.",
      how: "Tańszy model sprawdzi się w codziennych pytaniach; wybierz model rozumujący, gdy kluczowa jest dokładność.",
      cta: "Zobacz wszystkie modele czatu",
    },
    musicVoice: {
      title: "Generuj muzykę i mowę",
      summary:
        "Twórz własne podkłady, utwory muzyczne lub naturalne nagrania lektorskie z tekstu.",
      how: "Otwórz Studio Muzyki lub Studio Mowy, sprawdź koszt w kredytach za klip i generuj prosto w przeglądarce.",
      cta: "Otwórz Studio Muzyki",
    },
  },
};
