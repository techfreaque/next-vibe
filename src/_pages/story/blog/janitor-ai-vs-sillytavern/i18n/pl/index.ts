import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Janitor AI czy SillyTavern: konfiguracja, koszty, prywatność",
    description:
      "Janitor AI to hostowana strona z postaciami. SillyTavern to darmowa aplikacja na twoim komputerze plus API modelu. Porównujemy start, koszty i eksport.",
    category: "Porównanie",
    imageAlt:
      "Janitor AI czy SillyTavern: hostowany czat z postaciami kontra własny frontend",
    keywords:
      "Janitor AI vs SillyTavern, SillyTavern vs Janitor AI, Janitor AI czy SillyTavern, Janitor AI proxy, SillyTavern koszt, Janitor+ cena, eksport czatów Janitor AI, SillyTavern instalacja, roleplay bez cenzury, {{appName}}",
  },
  hero: {
    backToBlog: "Wróć do bloga",
    category: "Porównanie",
    readTime: "8 min czytania",
    title: "Janitor AI czy SillyTavern: wynająć czy zbudować własne",
    subtitle:
      "Hostowana platforma z postaciami kontra frontend, który uruchamiasz sam. Sprawdzone na stronach obu projektów {{date}}.",
  },
  intro: {
    lead: "W Janitor AI i w SillyTavern rozmawiasz z postacią. Na tym podobieństwa się kończą. Inaczej wygląda hosting, płacenie za model, miejsce, gdzie leżą twoje czaty, i to, co się dzieje, gdy chcesz odejść.",
    p2: "Janitor AI to strona i aplikacja z milionami publicznych botów i własnymi modelami. SillyTavern to darmowe oprogramowanie open source (AGPL-3.0), które działa na twoim komputerze i łączy się z dowolnym API modelu, które podepniesz. Ten poradnik odpowiada na jedno pytanie: co pasuje do twojego stylu roleplayu. Każdy fakt pochodzi ze stron samych projektów, czytanych {{date}}.",
  },
  answer: {
    title: "Krótko",
    a: "Janitor AI, jeśli chcesz otworzyć przeglądarkę i pisać jeszcze dziś. Darmowe konto daje nielimitowane czaty na standardowych modelach z kontekstem około 9k tokenów. Janitor+ kosztuje w App Store {{monthly}} miesięcznie.",
    b: "SillyTavern, jeśli chcesz kontroli i czatów na własnym dysku. Program jest darmowy, ale za model płacisz dostawcy za tokeny albo uruchamiasz go lokalnie na swoim sprzęcie.",
    c: "Oba przyjmą twój własny klucz API. Janitor AI nazywa to proxy, SillyTavern połączeniem API. To ten klucz decyduje, który model pisze i co mu wolno.",
  },
  table: {
    title: "Obok siebie",
    intro: "Stan na {{date}}, ze stron pomocy, dokumentacji i wpisu w sklepie.",
    colTopic: "Temat",
    colA: "Janitor AI",
    colB: "SillyTavern",
    rows: {
      what: {
        label: "Co to jest",
        a: "Hostowana strona i aplikacja mobilna z publiczną biblioteką postaci.",
        b: "Frontend open source (AGPL-3.0), który instalujesz i uruchamiasz sam. Najnowsza wersja 1.19.1.",
      },
      setup: {
        label: "Start",
        a: "Zakładasz konto i piszesz. Własny model: ikona zębatki, API Settings, nazwa modelu, URL proxy i klucz.",
        b: "Instalujesz Node.js i Git, klonujesz gałąź release, uruchamiasz Start.bat lub start.sh, potem podpinasz API modelu.",
      },
      models: {
        label: "Modele",
        a: "Standardowe modele Janitor, w Janitor+ swipe'y na najlepszych modelach, albo twój klucz przez proxy.",
        b: "Każde podpięte API: OpenAI, Claude, Google, Mistral, OpenRouter, DeepSeek i inne, albo lokalnie KoboldCpp, llama.cpp i Ollama.",
      },
      price: {
        label: "Cena",
        a: "Darmowy plan. Janitor+ {{weekly}} tygodniowo, {{monthly}} miesięcznie albo {{yearly}} rocznie (App Store).",
        b: "Program za darmo. Za API modelu płacisz od tokenów, z modelem lokalnym nic więcej.",
      },
      adult: {
        label: "Treści dla dorosłych",
        a: "Boty z wątkami seksualnymi lub romantycznymi muszą mieć oznaczenie Limitless. Aplikacja startuje w Safe Mode, dopóki nie włączysz NSFW na stronie.",
        b: "Brak własnego filtra. Zasady ustala model i dostawca, którego podłączysz.",
      },
      data: {
        label: "Gdzie leżą czaty",
        a: "Na serwerach Janitor, przypisane do twojego konta.",
        b: "W folderze danych twojej instalacji (domyślnie data/default-user).",
      },
      export: {
        label: "Eksport",
        a: "Nie znaleźliśmy artykułu pomocy o eksporcie czatów ani postaci. Usunięcie konta kasuje postacie, persony i posty na zawsze.",
        b: "Czaty eksportujesz jako .jsonl (do ponownego importu) lub .txt. Postacie importujesz z pliku i eksportujesz z listy postaci.",
      },
      phone: {
        label: "Telefon",
        a: "Oficjalna aplikacja na iOS i Androida.",
        b: "Brak aplikacji. Uruchamiasz serwer i otwierasz go w przeglądarce telefonu, dostęp zdalny konfigurujesz sam.",
      },
    },
  },
  cost: {
    title: "Ile to naprawdę kosztuje",
    intro:
      "Ukrytych opłat nie ma po żadnej stronie. Różnica polega na tym, kto wystawia rachunek.",
    a: "Janitor AI: za darmo albo Janitor+ za {{monthly}} miesięcznie, z 5 razy większym kontekstem, szybszymi odpowiedziami i miesięcznymi swipe'ami na najlepszych modelach. Z własnym proxy płacisz też temu dostawcy.",
    b: "SillyTavern: aplikacja nic nie kosztuje. Każda odpowiedź kosztuje tyle, ile dostawca liczy za wysłane i odebrane tokeny. Cała historia trzymana w kontekście leci ponownie z każdą odpowiedzią.",
    math: "Przykładowe wyliczenie, nie pomiar: odpowiedź, która wysyła {{contextTokens}} tokenów historii i dostaje {{replyTokens}} z powrotem, kosztuje około {{perReply}} według cennika Venice dla GLM 5.3 Flash Uncensored ({{inputPrice}} za wejście, {{outputPrice}} za wyjście na milion tokenów). To około {{perThousand}} za 1000 odpowiedzi. Dłuższy kontekst albo droższy model, wyższy rachunek.",
  },
  example: {
    title: "Przykład: jedna postać, dwie drogi",
    intro:
      "Powiedzmy, że chcesz długiej przygody z jedną powracającą postacią. Coś takiego wpisałbyś na start:",
    inputLabel: "Przykładowe polecenie użytkownika, nie odpowiedź modelu",
    input:
      "Kapitan Mara Vell, przemytniczka zadłużona u gildii portowej. Suchy humor, nigdy nie prosi. Scenariusz: jestem nowym nawigatorem i właśnie odkryłem, że ładunek żyje.",
    aTitle: "W Janitor AI",
    aOne: "Tworzysz postać na stronie i wybierasz Limited lub Limitless, zależnie od wątków.",
    aTwo: "Piszesz na domyślnym modelu albo w API Settings dodajesz własny model, URL i klucz.",
    aThree:
      "Postać i czat zostają na twoim koncie Janitor. Zaplanuj wyjście, zanim historia urośnie: eksport nie jest opisany.",
    bTitle: "W SillyTavern",
    bOne: "Instalujesz Node.js i Git, klonujesz gałąź release, uruchamiasz serwer.",
    bTwo: "W API Connections dodajesz klucz dostawcy albo lokalny backend.",
    bThree: "Tworzysz postać albo importujesz plik karty i piszesz.",
    bFour:
      "Robisz kopię folderu danych. Czat eksportujesz jako .jsonl, jeśli ma trafić do innej instalacji.",
  },
  criteria: {
    title: "Jak wybrać",
    aTitle: "Janitor AI pasuje, jeśli",
    aOne: "chcesz zacząć w minutę, także na telefonie, bez instalowania czegokolwiek.",
    aTwo: "lubisz przeglądać wielką publiczną bibliotekę cudzych postaci.",
    aThree: "nie przeszkadza ci, że czaty leżą na cudzym serwerze.",
    bTitle: "SillyTavern pasuje, jeśli",
    bOne: "chcesz mieć czaty i postacie jako pliki na własnym komputerze.",
    bTwo: "chcesz wybrać dowolny model, lokalny lub w chmurze, i stroić prompty oraz presety.",
    bThree: "dasz radę sam utrzymać i aktualizować mały serwer.",
  },
  limits: {
    title: "Czego to porównanie nie powie",
    intro:
      "Piszemy tylko to, co projekty publikują. Części rzeczy nie publikują.",
    one: "Strona polityki prywatności Janitor AI nie wczytała się nam w dniu sprawdzania, więc nie twierdzimy niczego o tym, jak długo przechowuje czaty.",
    two: "Poradnik proxy Janitor AI pokazuje OpenRouter jako przykład. Inni dostawcy zgodni z OpenAI mogą działać, ale poradnik ich nie wymienia.",
    three:
      "Dokumentacja SillyTavern sama ostrzega, że serwer nie jest dość bezpieczny na otwarty internet. Za dostęp zdalny odpowiadasz ty.",
    four: "Jakość tekstu zależy od modelu, nie od frontendu. Żadne z tych narzędzi nie poprawi słabego modelu.",
  },
  us: {
    title: "Gdzie pasuje {{appName}}",
    intro:
      "Trzecia opcja: hostowane jak Janitor AI, przenośne jak SillyTavern. {{modelCount}} modeli w jednym czacie, {{uncensored}} bez cenzury.",
    cards:
      "Karty w obie strony: importujesz Character Card V1, V2 lub V3 jako .json albo .png do własnej postaci, a każdą swoją postać eksportujesz jako PNG i JSON w formacie V2 dla SillyTavern. Lorebooków nie importujemy.",
    models:
      "Modele: te same modele bez cenzury, które podpinają użytkownicy SillyTavern, bez wklejania klucza. {{veniceModels}} naszych modeli działa przez Venice, {{nanoGptModels}} przez NanoGPT. Modele bez cenzury wymagają jednorazowego potwierdzenia 18+.",
    privacy:
      "Prywatność: czaty incognito zostają w pamięci lokalnej przeglądarki, konto niepotrzebne.",
    api: "API: endpointy zgodne z OpenAI, więc SillyTavern może używać naszych modeli jako własnego źródła. Każdy zakup odblokowuje dostęp do API.",
    weak: "Gdzie wygrywają inni: Janitor AI ma dużo większą publiczną bibliotekę postaci. SillyTavern daje rozszerzenia, presety i w pełni lokalne modele. Lorebooków jeszcze nie importujemy.",
    skillsLink: "Przeglądaj postacie i skille",
    buildLink: "Zbuduj własną postać",
    modelLink: "GLM 5.3 Flash Uncensored: ceny i trasy",
    versusLink: "{{appName}} vs Janitor AI: pełne porównanie",
  },
  faq: {
    title: "FAQ",
    which: {
      q: "Co jest lepsze do roleplayu: Janitor AI czy SillyTavern?",
      a: "Odpowiedzi nie pisze ani jedno, ani drugie, tylko model. Janitor AI wygrywa, gdy chcesz zero konfiguracji i publiczną bibliotekę botów. SillyTavern wygrywa, gdy chcesz kontroli, dowolnego modelu i czatów na własnym komputerze.",
    },
    free: {
      q: "Czy SillyTavern jest darmowy?",
      a: "Tak, program jest darmowy i open source na licencji AGPL-3.0. Model już nie, chyba że uruchamiasz go lokalnie na własnym sprzęcie. API w chmurze liczą za tokeny.",
    },
    move: {
      q: "Czy przeniosę postacie z Janitor AI do SillyTavern?",
      a: "Janitor AI nie opisuje eksportu postaci ani czatów. Postać odtworzysz w SillyTavern, kopiując jej publiczny opis do nowej karty. Karty, które masz już jako pliki, zaimportujesz od razu.",
    },
    private: {
      q: "Co jest bardziej prywatne?",
      a: "SillyTavern z lokalnym modelem: nic nie opuszcza twojego komputera. Z API w chmurze twoje prompty widzi dostawca. Janitor AI przechowuje czaty na swoich serwerach, na twoim koncie.",
    },
    phone: {
      q: "Czy SillyTavern działa na telefonie?",
      a: "Aplikacji nie ma. Uruchamiasz SillyTavern na komputerze lub serwerze i otwierasz go w przeglądarce telefonu, co wymaga bezpiecznie ustawionego dostępu zdalnego. Janitor AI ma oficjalne aplikacje na iOS i Androida.",
    },
  },
  sources: {
    title: "Źródła",
    intro: "Wyłącznie źródła pierwotne, każde czytane {{date}}.",
    items: {
      janitorPlus: "Pomoc Janitor AI: co daje Janitor+ i darmowy plan.",
      janitorStore: "Wpis w amerykańskim App Store: ceny Janitor+.",
      janitorProxy: "Pomoc Janitor AI: szybki start z proxy.",
      janitorLimitless: "Pomoc Janitor AI: Limited a Limitless.",
      janitorApp: "Pomoc Janitor AI: moderacja w aplikacji.",
      janitorDelete: "Pomoc Janitor AI: usuwanie konta.",
      stInstall: "Dokumentacja SillyTavern: instalacja na Windows.",
      stApis: "Dokumentacja SillyTavern: połączenia API.",
      stChats: "Dokumentacja SillyTavern: pliki czatów i eksport.",
      stAdmin: "Dokumentacja SillyTavern: administracja i bezpieczeństwo.",
      stReleases: "Wydania SillyTavern: wersja 1.19.1.",
      veniceModels: "API modeli Venice: cena GLM 5.3 Flash Uncensored.",
    },
  },
  cta: {
    title: "Bez instalacji. Karty zabierasz ze sobą.",
    subtitle:
      "{{guestCredits}} darmowych kredytów miesięcznie, bez konta i bez klucza API.",
    start: "Zacznij roleplay",
    chat: "Otwórz czat incognito",
  },
};
