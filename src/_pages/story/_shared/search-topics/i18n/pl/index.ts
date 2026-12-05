import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  related: "Powiązane poradniki i porównania",
  topics: {
    home: {
      title: "Czat AI bez cenzury: wybierz model | {{appName}}",
      description:
        "Rozmawiaj z AI bez cenzury prosto w przeglądarce. Wykorzystaj darmowe kredyty dla gości, wybierz model, a historia incognito zostanie na tym urządzeniu.",
      heading: "Jak zacząć rozmowę bez cenzury?",
      answer:
        "Otwórz czat incognito i wybierz model bez cenzury. Potwierdź jednorazowo, że masz co najmniej 18 lat. Z darmowych kredytów dla gości skorzystasz bez zakładania konta.",
      link: "Otwórz czat AI bez cenzury",
    },
    guest: {
      title: "Czat AI bez cenzury i bez konta",
      description:
        "Wypróbuj AI bez cenzury, bez podawania e-maila ani karty. Sprawdź, jak działają kredyty gościa, gdzie zapisuje się czat incognito i kiedy przyda się konto.",
      heading: "Co zrobić, gdy skończą się kredyty gościa?",
      answer:
        "Kredyty dla gości odnawiają się co miesiąc. Możesz poczekać na kolejny pakiet lub założyć darmowe konto, żeby dostać dodatkowe kredyty. Historia incognito zostaje w tej przeglądarce.",
      link: "Zacznij czat bez rejestracji",
    },
    api: {
      title: "API LLM bez cenzury z SDK OpenAI i Anthropic",
      description:
        "Wywołuj modele bez cenzury przez SDK OpenAI lub Anthropic. Sprawdź identyfikatory modeli, ceny za tokeny, przykład zapytania i sposób aktywacji klucza.",
      heading: "Jak wysłać pierwsze zapytanie do API?",
      answer:
        "Po zakupie utwórz klucz API. Wpisz w SDK adres podany niżej i skopiuj identyfikator z tabeli modeli. Przed pierwszym wywołaniem modelu bez cenzury potwierdź, że masz co najmniej 18 lat.",
      link: "Korzystaj z API LLM bez cenzury",
    },
    platforms: {
      title: "Platformy AI bez cenzury: porównaj czat, API i ceny",
      description:
        "Porównaj platformy AI bez cenzury pod kątem czatu dla gości, odgrywania ról i pracy z API. Sprawdź ceny, dostępne modele i zasady zapisywania danych.",
      heading: "Od której platformy zacząć?",
      answer:
        "Do próby w przeglądarce wybierz usługę z czatem dla gości. Jeśli tworzysz aplikację, sprawdź identyfikatory modeli, rozliczenia i warunki dostępu do API. Do pracy lokalnej potrzebujesz modelu z wagami do pobrania.",
      link: "Porównaj platformy AI bez cenzury",
    },
    gpt5: {
      title: "OpenAI GPT-5: dane modelu i jego następca",
      description:
        "Sprawdź parametry oryginalnego GPT-5 od OpenAI. Zobacz, czym zastąpiliśmy go w {{appName}}, i porównaj kontekst, wejścia oraz ceny dostępnego modelu.",
      heading: "Czy nadal mogę wybrać oryginalny GPT-5?",
      answer:
        "Nie. W {{appName}} GPT-5 jest wycofany, a czaty i wywołania API z tym modelem obsługuje następca wskazany wyżej. Dane oryginału zostają tu do wglądu. Jeśli zależy ci na rozmowie bez cenzury, wybierz taki model na liście.",
      link: "Zobacz dane GPT-5 i jego następcy",
    },
    lustify: {
      title: "Lustify v8: generowanie obrazów bez cenzury i cena",
      description:
        "Twórz obrazy bez cenzury z opisu tekstowego w Lustify v8. Sprawdź cenę za obraz, obsługiwane wejścia i zacznij tworzyć portret w przeglądarce.",
      heading: "Co wpisać w Lustify v8?",
      answer:
        "W pole tekstowe wpisz, co ma być na obrazie, jakie ma być światło i kadr. Lustify v8 tworzy jeden obraz na zapytanie. Do zmiany istniejącego zdjęcia wybierz model do edycji obrazów.",
      link: "Zobacz model Lustify v8 i cenę",
    },
    venice: {
      title: "Venice Uncensored 1.2: czat, ID w API i cena",
      description:
        "Wypróbuj Venice Uncensored 1.2 na czacie. Sprawdź cenę, długość kontekstu i ID w API oraz dowiedz się, kiedy wybrać osobną wersję Role Play.",
      heading: "Którą wersję Venice wybrać?",
      answer:
        "Do rozmowy i pisania wybierz Venice Uncensored 1.2. Do dłuższych dialogów w roli postaci lepiej nadaje się osobna wersja Role Play. Gdy wywołujesz model przez API, skopiuj ID z tabeli parametrów.",
      link: "Sprawdź parametry Venice Uncensored 1.2",
    },
    deepseek: {
      title: "DeepSeek R1 czy V4 Pro? Porównaj cenę i kontekst",
      description:
        "Porównaj DeepSeek R1 i V4 Pro pod kątem ceny, kontekstu i rozumowania. Zobacz, co zastąpiło R1 w {{appName}} i gdzie znaleźć DeepSeek bez cenzury.",
      heading: "Czy nadal mogę używać DeepSeek R1?",
      answer:
        "W {{appName}} R1 jest już wycofany: czaty i wywołania API z R1 trafiają teraz do DeepSeek V4.1 Flash. Do długich zadań wymagających rozumowania wybierz V4 Pro z kontekstem 1 mln tokenów zamiast 164 tys. w R1. Odpowiedzi bez cenzury da ci DeepSeek V4.1 Flash Uncensored.",
      link: "Porównaj DeepSeek R1 i V4 Pro",
    },
  },
};
