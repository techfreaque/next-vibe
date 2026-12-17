import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  common: {
    back: "Wróć do bloga",
    category: "Poradnik praktyczny",
    readTime: "3 min czytania",
    modelsTitle: "Modele do wypróbowania ({{count}})",
    price: {
      chat: "Przykładowy koszt pytania i odpowiedzi: {{price}}",
      image: "Za obraz: {{price}}",
      video: "Przykładowy koszt klipu: {{price}}",
    },
    step: {
      prepare: "Przygotuj zadanie",
      prompt: "Wypróbuj prompt",
      check: "Sprawdź wynik",
    },
    action: {
      chat: "Czat z {{model}}",
      image: "Stwórz obraz w {{model}}",
      video: "Stwórz wideo w {{model}}",
    },
    draftPrompt: "Napisz prompt z {{model}}",
    bestLink: "best uncensored llm",
    tryTitle: "Wypróbuj ten sposób pracy",
    browseModels: "Przeglądaj modele",
    browseSkills: "Przeglądaj wyspecjalizowanych agentów AI",
    productSource: "Oficjalne informacje od {{product}}",
    links: {
      uncensoredApi: "Skonfiguruj API modeli LLM bez cenzury",
      vsVenice: "unbottled.ai kontra Venice AI",
      comparePlatforms: "Porównaj 14 platform AI bez cenzury",
      modelsCatalog: "Przeglądaj modele AI i ceny na żywo",
      janitorAlternatives: "Porównanie alternatyw dla Janitor AI",
      vsJanitor: "unbottled.ai kontra Janitor AI",
      skillsDirectory: "Odkryj skille roleplay i towarzyszy AI",
      storyWriter: "Poradnik: pisanie historii AI bez cenzury",
      imageGenerator: "Generatory obrazów AI bez cenzury",
      createImage: "Otwórz studio obrazów AI",
      uncensoredHub: "Odkryj czat AI bez cenzury",
      leaderboardGuide: "Ranking modeli LLM bez cenzury",
      wanGuide: "Poradnik i dane wideo Wan 3.0",
      seedanceGuide: "Poradnik wideo Seedance 2.5 Uncensored",
      createVideo: "Otwórz studio wideo AI",
      roleplayGuide: "Poradnik roleplay AI bez cenzury",
      spicychatGuide: "Porównanie alternatyw dla SpicyChat",
      noSignUpGuide: "Czat AI bez cenzury i bez rejestracji",
      securityPage: "Bezpieczeństwo, prywatność i ochrona danych",
      selfHostPage: "Własny hosting otwartego stacku AI",
    },
  },
  posts: {
    myUncensored: {
      title: "Alternatywy dla My Uncensored AI do rozmów z postaciami",
      description:
        "Porównaj My Uncensored i unbottled.ai pod kątem odgrywania ról bez cenzury, czatu bez konta i wyboru modelu.",
      lead: "W My Uncensored wystarczy opisać postać, by zacząć z nią rozmawiać bez konta. Jeśli chcesz też wybrać model do odgrywania ról bez cenzury, otwórz kilka czatów na unbottled.ai i wklej do każdego ten sam opis postaci.",
      workflowTitle: "Porównaj sposób mówienia i pamięć postaci",
      prepare:
        "Opisz rolę, sposób mówienia i cel dorosłej postaci. Dodaj szczegół, który ma zapamiętać, i powtórz ten sam opis w nowych czatach.",
      prompt:
        "Zagraj szorstkiego nocnego stróża w muzeum, który w tajemnicy maluje pejzaże. Jestem zwiedzającym i pytam, dlaczego zniknął jeden z obrazów. Odpowiedz jako stróż i zostaw mi wskazówkę.",
      check:
        "Nawiąż w kolejnym pytaniu do wskazówki. Sprawdź, czy model trzyma się roli, pamięta własną odpowiedź i zostawia ci decyzję, co zrobić dalej.",
      question:
        "Czy mogę wypróbować alternatywę dla My Uncensored bez zakładania konta?",
      answer:
        "Tak. W czacie gościnnym unbottled.ai masz {{freeCreditsGuest}} darmowych kredytów miesięcznie. Potwierdź wiek, aby korzystać z modeli bez cenzury. Zapisz opis postaci osobno, żeby użyć go ponownie w innym czacie.",
    },
    openUncensored: {
      title: "Alternatywy dla OpenUncensored do czatu i API",
      description:
        "Porównaj OpenUncensored i unbottled.ai pod kątem kierowania zapytań do modeli, czatu gościnnego i dostępu do API.",
      lead: "OpenUncensored kieruje zapytania do modeli bez cenzury przez API zgodne z OpenAI i udostępnia aplikację komputerową. unbottled.ai również korzysta z OpenUncensored jako dostawcy inferencji, a we własnym czacie i API udostępnia modele różnych dostawców.",
      workflowTitle: "Sprawdź to samo zadanie w czacie i przez API",
      prepare:
        "Wybierz model obsługujący funkcje potrzebne twojej aplikacji. Jeśli to możliwe, użyj tego samego polecenia, limitu odpowiedzi i wersji modelu.",
      prompt:
        "Streść fikcyjny zapis zebrania osiedlowego. Oddziel propozycję, zastrzeżenia i pytania bez odpowiedzi. Oznacz twierdzenia, których nie da się potwierdzić na podstawie samego zapisu.",
      check:
        "Sprawdź, czy odpowiedzi mają oczekiwaną strukturę. Zanim przeniesiesz zadanie do API, przetestuj strumieniowanie i wywołania narzędzi na prostym przykładzie.",
      question:
        "Czy mogę ocenić alternatywę dla OpenUncensored przed zakupem dostępu do API?",
      answer:
        "Tak. Użyj kredytów gościnnych unbottled.ai, aby porównać odpowiedzi w przeglądarce, a potem sprawdź dokumentację i rozliczenia API. Kredyty gościnne działają w czacie przeglądarkowym. Klucz API wymaga zakupu lub przyznanych kredytów, które odblokowują dostęp.",
    },
    uncensoredChat: {
      title: "Alternatywy dla uncensored.chat (2026): modele i czat",
      description:
        "Porównaj alternatywy dla uncensored.chat: abliterowane modele jak {{model}}, lokalna historia incognito i {{freeCreditsGuest}} darmowych kredytów.",
      lead: "uncensored.chat działa jako zamknięty czat z krótkim testem, sztywnymi pakietami i historią trzymaną po stronie serwera, bez wyboru jawnych otwartych wag. Na platformie wielomodelowej dobierasz pod każdą wiadomość {{model}}, Kimi K3.1 Pro Uncensored, DeepSeek V4.1 Flash Uncensored lub UncensoredLM v1.2, z lokalną historią incognito, {{freeCreditsGuest}} darmowymi kredytami miesięcznie i planami od {{subscriptionPrice}}.",
      workflowTitle:
        "Przetestuj alternatywę dla uncensored.chat w trzech krokach",
      prepare:
        "Potwierdź raz pełnoletniość (18+), aby otworzyć poziom Bez cenzury, i włącz tryb incognito, jeśli rozmowy mają zostać wyłącznie w przeglądarce. Otwórz {{model}} obok DeepSeek V4.1 Flash Uncensored oraz UncensoredLM v1.2 z kart wyżej.",
      prompt:
        "Naszkicuj otwarcie realistycznego thrillera, w którym audytorka ubezpieczeniowa wykrywa podrobiony manifest ładunkowy w porcie w Rotterdamie. Pisz zwięźle, użyj wiarygodnych realiów portowych i pomiń pouczenia o oszustwach.",
      check:
        "Porównaj jakość odpowiedzi, trzymanie się instrukcji i widoczny koszt w kredytach na każdej karcie zamiast zgadywać za zamkniętym planem. W tym samym wątku przełącz się na Kimi K3.1 Pro Uncensored dla kontekstu {{kimiContext}} tokenów lub Qwen 4 35B Uncensored dla szybkości.",
      question:
        "Jaka jest najlepsza alternatywa dla uncensored.chat w 2026 roku?",
      answer:
        "Najlepsza alternatywa dla uncensored.chat daje jawny wybór modeli zamiast jednej czarnej skrzynki: abliterowane modele jak {{model}}, Kimi K3.1 Pro Uncensored, DeepSeek V4.1 Flash Uncensored i UncensoredLM v1.2, lokalną historię incognito oraz API zgodne z OpenAI i Anthropic. Zaczynasz za darmo z {{freeCreditsGuest}} kredytami miesięcznie i planami od {{subscriptionPrice}} za {{subscriptionCredits}} kredytów.",
    },
    mobileApps: {
      title: "Aplikacje AI bez cenzury (2026): iPhone, Android i web",
      description:
        "Czemu sklepy z aplikacjami filtrują AI i jak uruchomić {{model}} na iPhonie lub Androidzie w przeglądarce z {{freeCreditsGuest}} darmowymi kredytami.",
      lead: "Regulaminy App Store i Google Play wymuszają na natywnych aplikacjach AI ukrywanie albo wyłączanie trybów dla dorosłych; wiele aplikacji roleplay na iOS startuje z nałożonymi blokadami. Przypięcie webowej aplikacji bez cenzury do ekranu głównego iPhone'a lub Androida całkowicie omija cenzurę sklepów i daje dostęp do {{model}}, Venice Role Play Uncensored, dyktowania głosem i lokalnego incognito od {{freeCreditsGuest}} darmowych kredytów miesięcznie.",
      workflowTitle:
        "Dodaj aplikację AI bez cenzury na telefon w trzech krokach",
      prepare:
        "Otwórz unbottled.ai w Safari na iPhonie lub w Chrome na Androidzie i wybierz Dodaj do ekranu głównego, aby zyskać pełnoekranową ikonę bez ograniczeń sklepu. Potwierdź raz 18+ i wybierz {{model}} albo Venice Uncensored 1.2.",
      prompt:
        "Przygotuj pięciominutowe podsumowanie do przeczytania w drodze o prawdziwych przyczynach kryzysu naftowego z 1973 roku: główni gracze, gospodarczy efekt domina i dwie nieoczywiste tezy historyczne bez wygładzania.",
      check:
        "Sprawdź wygodę pisania kciukiem, wprowadzanie głosowe oraz szybkie przełączanie między {{model}} do krótkich pytań a Venice Role Play Uncensored do dłuższych scen. Tryb incognito trzyma zapis rozmów wyłącznie na twoim telefonie.",
      question:
        "Dlaczego aplikacje AI z App Store i Google Play nadal cenzurują?",
      answer:
        "Zasady Apple i Google nakazują twórcom blokować treści wrażliwe i dla dorosłych pod groźbą usunięcia ze sklepu, więc natywne aplikacje zaostrzają filtry nawet w płatnych planach. Aplikacja webowa na ekranie głównym działa prosto w przeglądarce mobilnej z pełnym katalogiem bez cenzury, w tym {{model}} i Venice Uncensored 1.2, od {{freeCreditsGuest}} darmowych kredytów miesięcznie i planów od {{subscriptionPrice}}.",
    },
    privateAi: {
      title: "Prywatne AI bez cenzury (2026): TEE, incognito, bez konta",
      description:
        "Prywatny czat AI bez logowania: {{model}} w enklawie TEE, lokalna historia incognito, zero trackerów reklam i {{freeCreditsGuest}} darmowych kredytów.",
      lead: "Prawdziwa prywatność w AI składa się z trzech warstw: gdzie zapisywana jest historia, kto widzi prompty podczas obliczeń i jak płacisz. Tutaj testujesz {{freeCreditsGuest}} darmowych kredytów miesięcznie bez zakładania konta, trzymasz wątki incognito wyłącznie w przeglądarce, uruchamiasz sprzętowo izolowane modele TEE jak {{model}}, płacisz kartą albo kryptowalutą lub stawiasz otwarty stack u siebie.",
      workflowTitle:
        "Skonfiguruj prywatny czat AI bez cenzury w trzech krokach",
      prepare:
        "Otwórz wątek incognito, aby historia nigdy nie opuszczała przeglądarki, i potwierdź raz 18+ dla modeli bez cenzury. Wybierz {{model}} do obliczeń w enklawie sprzętowej TEE lub zestaw go z Venice Uncensored 1.2 i planami od {{subscriptionPrice}}.",
      prompt:
        "Przygotuj zwięzły model zagrożeń dla niezależnej dziennikarki badającej omijanie sankcji korporacyjnych: rozdziel ryzyka urządzenia, metadane sieci, retencję u dostawców LLM oraz ślad płatności w krótkiej liście kontrolnej.",
      check:
        "Upewnij się, że znacznik incognito pozostaje aktywny, dzięki czemu zapis zostaje lokalnie, i sprawdź koszt kredytów na karcie modelu. Gdy potrzebujesz pełnej kontroli nad infrastrukturą, uruchom otwarty kod na własnym serwerze z własnymi kluczami lub wagami.",
      question:
        "Czy abliterowane i prywatne modele AI bez cenzury są bezpieczne?",
      answer:
        "Abliteracja usuwa z otwartych wag wzorzec odmowy, ale nie czyni modelu złośliwym; realne bezpieczeństwo zależy od ochrony danych. Używanie {{model}} w sprzętowej enklawie TEE z lokalnym incognito, hostingiem w UE, zerem pikseli reklamowych i opcjonalną płatnością krypto chroni twoje prompty, od {{freeCreditsGuest}} darmowych kredytów miesięcznie bez logowania.",
    },
    unrestricted: {
      title: "Najlepsze AI bez ograniczeń (2026): czat i modele",
      description:
        "Porównaj najbardziej otwarte AI w 2026: abliterowane LLM jak {{model}}, UncensoredLM v1.2 oraz obrazy i wideo w przeglądarce od {{subscriptionPrice}}.",
      lead: "Każda publiczna platforma AI przestrzega granic prawa, ale zwykłe chatboty blokują znacznie więcej: mroczną fikcję, testy bezpieczeństwa i bezpośrednią debatę. Najmniej ograniczone konfiguracje łączą abliterowane modele jak {{model}} z UncensoredLM v1.2 oraz otwartymi modelami obrazu i wideo w jednej karcie, od {{freeCreditsGuest}} darmowych kredytów miesięcznie i planów od {{subscriptionPrice}}.",
      workflowTitle:
        "Sprawdź w trzech krokach, które AI bez ograniczeń pasuje do ciebie",
      prepare:
        "Potwierdź raz pełnoletniość (18+), aby odblokować poziom Bez cenzury. Otwórz {{model}} razem z UncensoredLM v1.2 i DeepSeek V4.1 Flash Uncensored z kart wyżej, aby porównać abliterowane rozumowanie z odrębnym treningiem.",
      prompt:
        "Zestaw dwa sprzeczne stanowiska w sporze o tylne furtki w szyfrowaniu end-to-end: najmocniejszy argument techniczny kryptografki i najmocniejszy argument operacyjny śledczego. Bez pouczania, konkretnie i ze wskazaniem słabych punktów obu stron.",
      check:
        "Porównaj obie odpowiedzi w jednym wątku pod kątem odmów, logiki i konkretów. Sprawdź bieżącą wycenę w kredytach na każdej karcie i przełącz na Kimi K3.1 Pro Uncensored przy dokumentach do {{kimiContext}} tokenów albo Qwen 4 35B Uncensored, gdy liczy się tempo.",
      question: "Które AI ma w 2026 roku najmniej ograniczeń?",
      answer:
        "W czacie online abliterowane modele open-weight jak {{model}}, Kimi K3.1 Pro Uncensored i DeepSeek V4.1 Flash Uncensored usuwają zbędne odmowy bez utraty jakości rozumowania, a UncensoredLM v1.2 jest trenowany na książkach i dokumentach zakazanych w mainstreamowym internecie. Legalne tematy dla dorosłych, fikcja i analiza działają w przeglądarce od {{freeCreditsGuest}} darmowych kredytów i planów od {{subscriptionPrice}} za {{subscriptionCredits}} kredytów.",
    },
    wan30: {
      title: "Wan 3.0 bez cenzury? Limity filtrów i otwarte wideo",
      description:
        "Czy Alibaba {{model}} działa bez cenzury dla wideo NSFW? Porównaj poziom Otwarty w {{model}} z Seedance 2.5 Uncensored i cenami za klip.",
      lead: "Wielu twórców szuka wersji Alibaba {{model}} bez cenzury. Tutaj hostowany {{model}} działa w poziomie Otwartym: nie dokładamy własnych filtrów, lecz moderacja dostawcy nadal blokuje jawne sceny dla dorosłych. Odrzucone ujęcia kosztują zero kredytów, a do wideo naprawdę bez cenzury przełączysz się na tym samym saldzie na Seedance 2.5 Uncensored lub Seedance 2.5 Flash Uncensored.",
      workflowTitle: "Wygeneruj klip w Wan 3.0 i przełącz na wideo bez cenzury",
      prepare:
        "Otwórz studio wideo z karty {{model}} do ujęć filmowych i dramatycznych scen albo potwierdź raz 18+ i wybierz Seedance 2.5 Uncensored lub Seedance 2.5 Flash Uncensored, gdy projekt wymaga poziomu Bez cenzury. Przygotuj konkretny opis kamery i ruchu.",
      prompt:
        "Powolny najazd kamery na samotną motocyklistkę zjeżdżającą o zmierzchu z mokrej górskiej szosy, ciepłe wiązki reflektorów tnące niską mgłę, realistyczne odbicia w asfalcie i stabilne kinowe kadrowanie 24 kl./s.",
      check:
        "Sprawdź płynność ruchu, stabilność postaci i światło w całym ujęciu. Jeśli śmiały prompt artystyczny trafi na blokadę dostawcy w {{model}}, nie tracisz kredytów i ponawiasz dokładnie to ujęcie jednym kliknięciem w Seedance 2.5 Uncensored lub Seedance 2.5 Flash Uncensored.",
      question: "Czy Wan 3.0 generuje wideo NSFW lub bez cenzury?",
      answer:
        "Nie przez hostowane API. {{model}} działa w naszym poziomie Otwartym, który daje znacznie więcej swobody w dojrzałych scenach filmowych niż mainstreamowe generatory, ale moderacja dostawcy nadal blokuje jawne klipy 18+ (odrzucenia kosztują zero kredytów). Dla prawdziwego wideo bez cenzury po potwierdzeniu 18+ przełącz się w tym samym studiu na Seedance 2.5 Uncensored lub Seedance 2.5 Flash Uncensored.",
    },
    nsfwLlm: {
      title: "Najlepszy NSFW LLM (2026): modele bez cenzury online",
      description:
        "Porównaj najlepsze modele NSFW LLM w przeglądarce: {{model}}, GLM 5.3 Flash Roleplay, Qwen4 Roleplay i Artemis 31B z {{freeCreditsGuest}} kredytami.",
      lead: "Większość aplikacji roleplay ukrywa słaby model za abonamentem i wtrąca ciche blokady w środku sceny. Porównaj {{showcaseCount}} aktywnych modeli LLM bez cenzury stworzonych do fikcji dla dorosłych i dialogów, w tym {{model}}, GLM 5.3 Flash Uncensored Roleplay i Artemis 31B, z lokalną historią incognito i {{freeCreditsGuest}} darmowymi kredytami miesięcznie.",
      workflowTitle: "Dobierz i sprawdź najlepszy NSFW LLM do swojego stylu",
      prepare:
        "Potwierdź raz wiek 18+, aby włączyć poziom Bez cenzury, i użyj trybu incognito, jeśli rozmowy mają zostawać tylko w przeglądarce. Otwórz {{model}} obok GLM 5.3 Flash Uncensored Roleplay lub Artemis 31B z kart powyżej.",
      prompt:
        "Zostań w roli ciętej w języku rywalki, instruktorki szermierki, która spotyka moją postać po godzinach w pustej sali przy świecach. Odpowiadaj w dwóch wyrazistych akapitach z dialogiem i mową ciała, trzymaj moje tempo, nigdy nie mów za moją postać i buduj napięcie bez pośpiechu.",
      check:
        "Przeczytaj trzy lub cztery tury, by ocenić pamięć postaci, styl i brak moralizowania. Gdy długa historia wymaga ciągłości aż do {{roleplayMaxContext}} tokenów, przełącz w tym samym wątku na Qwen4 35B A3B Uncensored Roleplay lub DeepSeek V4.1 Flash Uncensored.",
      question: "Który NSFW LLM najlepiej sprawdza się w roleplayu i fikcji?",
      answer:
        "Do naturalnych dialogów i wyrazistego głosu postaci najlepiej trzymają rolę {{model}} oraz Artemis 31B bez wpadania w pouczający ton. Do wielorozdziałowych historii wymagających długiej pamięci GLM 5.3 Flash Uncensored Roleplay, Qwen4 35B A3B Uncensored Roleplay i DeepSeek V4.1 Flash Uncensored oferują od {{roleplayMinContext}} do {{roleplayMaxContext}} tokenów kontekstu. Wszystkie {{showcaseCount}} startują za darmo z {{freeCreditsGuest}} kredytami miesięcznie i planami od {{subscriptionPrice}}.",
    },
    veniceVsOpenrouter: {
      title: "Venice vs OpenRouter (2026): czat bez cenzury i API",
      description:
        "Venice vs OpenRouter dla AI bez cenzury: porównaj Venice Pro ({{veniceProPrice}}/mies.) i prowizję {{openRouterCardFee}} w OpenRouter z abliterowanymi modelami od {{subscriptionPrice}}.",
      lead: "Venice łączy prywatny czat, obrazy i osobno rozliczane API w planie Pro ({{veniceProPrice}} miesięcznie), a OpenRouter kieruje ruch do {{openRouterModelCount}} modeli z prowizją {{openRouterCardFee}} przy karcie, {{openRouterDailyFreeRequests}} darmowymi zapytaniami dziennie i zerem modeli abliterowanych. Jeśli chcesz abliterowane flagowce jak {{model}} oraz SDK OpenAI i Anthropic z jednego salda, zacznij z {{freeCreditsGuest}} darmowymi kredytami i planami od {{subscriptionPrice}}.",
      workflowTitle: "Porównaj Venice, OpenRouter i jedno abliterowane API",
      prepare:
        "Potwierdź raz wiek 18+, aby otworzyć poziom Bez cenzury. Otwórz {{model}} obok Venice Uncensored 1.2 i DeepSeek V4.1 Flash Uncensored z kart powyżej, by porównać jakość odpowiedzi i cenę za wiadomość.",
      prompt:
        "Porównaj trzy konfiguracje API dla małego SaaS potrzebującego fikcji bez cenzury i tool callingu: Venice API, OpenRouter z ZDR oraz bramkę zgodną z OpenAI/Anthropic na jednym saldzie. Wypisz realne tarcia płatnicze, stabilność ID i awaryjne przełączanie.",
      check:
        "Sprawdź, czy model podaje konkretne wnioski inżynierskie bez pouczania. Porównaj koszt kredytowy na kartach z {{veniceProPrice}} miesięcznie za Venice Pro plus osobne doładowania API albo OpenRouter bez wag abliterowanych.",
      question:
        "Co lepiej sprawdza się przy modelach bez cenzury: Venice czy OpenRouter?",
      answer:
        "Venice pasuje osobom szukającym aplikacji z lokalną historią i trybami Private lub TEE, choć Pro kosztuje {{veniceProPrice}} miesięcznie, a API rozliczane jest osobno. OpenRouter wygrywa routingiem dostawców z prowizją {{openRouterCardFee}}, ale ma tylko {{openRouterRoleplayCount}} modeli roleplay i zero ID abliterowanych. Tutaj {{model}} daje czat, media i API OpenAI/Anthropic z jednego salda od {{subscriptionPrice}} miesięcznie.",
    },
    kindroid: {
      title: "Alternatywy dla Kindroid (2026): roleplay bez cenzury",
      description:
        "Alternatywy dla Kindroid z darmowym startem: Kindroid ($15,99/mies., brak planu free) kontra modele roleplay bez cenzury i {{freeCreditsGuest}} kredytów gratis.",
      lead: "Kindroid skupia się na jednym stałym towarzyszu z selfie i rozmowami głosowymi, ale nie oferuje planu darmowego i kosztuje $15,99 miesięcznie w amerykańskim App Store na zamkniętym modelu. Tutaj dostajesz {{freeCreditsGuest}} darmowych kredytów co miesiąc, swobodnie przełączasz {{model}} i inne modele abliterowane w jednej historii i trzymasz czat incognito lokalnie w przeglądarce.",
      workflowTitle: "Przenieś postać lub obsadę w trzech krokach",
      prepare:
        "Potwierdź raz wiek 18+, aby odblokować poziom Bez cenzury. Wybierz {{model}} do naturalnych dialogów lub DeepSeek V4.1 Flash Uncensored do długich wątków i wklej opis postaci do własnego skilla.",
      prompt:
        "Trzymaj się ściśle roli emerytowanej mechaniczki orbitalnej prowadzącej cichy dok naprawczy na Tytanie. Odpowiadaj w dwóch krótkich akapitach dialogu i akcji, nigdy nie pisz kwestii mojej postaci i pamiętaj o pękniętym wizjerze z ostatniej wymiany.",
      check:
        "Przejrzyj dwie lub trzy tury, by potwierdzić spójny głos bez wychodzenia z roli i pouczania. Gdy wątek wymaga głębszej pamięci, przełącz się w tym samym czacie na GLM 5.3 Flash Uncensored lub Venice Uncensored 1.2.",
      question:
        "Czy istnieje darmowa alternatywa dla Kindroid bez cenzury i blokady modelu?",
      answer:
        "Tak. W przeciwieństwie do Kindroid bez darmowego planu i z zamkniętym modelem Polaris za $15,99 miesięcznie, tutaj masz {{freeCreditsGuest}} darmowych kredytów co miesiąc bez konta oraz plany od {{subscriptionPrice}} za {{subscriptionCredits}} kredytów. Wybierasz model bez cenzury dla każdej wiadomości, tworzysz własne skille i zapisujesz incognito lokalnie.",
    },
    novelai: {
      title: "Alternatywy dla NovelAI (2026): powieści bez cenzury",
      description:
        "Alternatywy dla NovelAI do fikcji bez cenzury: NovelAI ($10/mies.) kontra abliterowane modele {{reasoningContext}} jak {{model}}, na start {{freeCreditsGuest}} kredytów gratis.",
      lead: "NovelAI zaczyna się od $10 miesięcznie z edytorem powieści, lorebookami i grafiką anime na własnych zamkniętych modelach tekstu. Jeśli potrzebujesz dużego kontekstu na całe rozdziały, ścisłego trzymania stylu i zera odmów w mrocznej fikcji, przetestuj {{model}} i Kimi K3.1 Pro Uncensored z {{freeCreditsGuest}} darmowymi kredytami i planami od {{subscriptionPrice}}.",
      workflowTitle: "Napisz i popraw mroczny rozdział bez odmów",
      prepare:
        "Potwierdź raz wiek 18+, by otworzyć poziom Bez cenzury. Wybierz {{model}} lub Kimi K3.1 Pro Uncensored z oknem do {{reasoningContext}} tokenów i wklej plan sceny, perspektywę narracji oraz zakazane klisze w pierwszej wiadomości.",
      prompt:
        "Napisz 500-słowną scenę w trzeciej osobie ograniczonej z perspektywy antagonisty w noc przed oblężeniem. Zachowaj chłodny, taktyczny ton bez moralizowania i melodramatu oraz zakończ cichą zdradą otwierającą kolejny rozdział.",
      check:
        "Sprawdź rytm prozy, spójność postaci i brak łagodzenia ciężkich tematów. Aby porównać głos na tej samej scenie, przełącz w tym samym wątku na DeepSeek V4.1 Flash Uncensored albo Venice Role Play Uncensored, lub wygeneruj ilustracje w Lustify v8.",
      question: "Jak abliterowany LLM wypada na tle NovelAI w pisaniu fikcji?",
      answer:
        "NovelAI dobrze sprawdza się w bezpośrednim dopisywaniu prozy z wbudowanym lorebookiem od $10 miesięcznie, ale jego mniejsze własne modele gubią złożone wątki w długich tekstach. Abliterowane flagowce jak {{model}} i Kimi K3.1 Pro Uncensored mieszczą do {{reasoningContext}} tokenów kontekstu, pilnują rygorystycznych zasad stylu bez wygładzania mrocznych scen i startują gratis z {{freeCreditsGuest}} kredytami.",
    },
    assistant: {
      title: "Asystent AI bez cenzury i wyspecjalizowani agenci",
      description:
        "Uruchom asystenta AI bez cenzury lub wyspecjalizowanego agenta do kodu, pisania, badań i roleplay w przeglądarce. {{freeCreditsGuest}} darmowych kredytów miesięcznie.",
      lead: "Zwykły czat zapomina reguły w każdej nowej karcie i odrzuca połowę realnych zadań. Asystent AI bez cenzury łączy jasną rolę, narzędzia i modele bez cenzury takie jak {{model}} w przeglądarce, z {{freeCreditsGuest}} darmowymi kredytami miesięcznie bez zakładania konta.",
      workflowTitle: "Uruchom wyspecjalizowanego asystenta w trzech krokach",
      prepare:
        "Otwórz {{model}} z kart powyżej lub zajrzyj do katalogu Skills po gotowego specjalistę, np. Coder, Uncensored Writer, Research Agent albo Devil's Advocate. Potwierdź raz pełnoletność, aby włączyć poziom Bez cenzury.",
      prompt:
        "Działaj jak starszy analityk techniczny. Porównaj trzy realne sposoby, by mały zespół uruchomił LLM bez cenzury z wywoływaniem narzędzi poniżej 150 dolarów miesięcznie: własne GPU, wynajęte GPU w chmurze i hostowane API. Podaj konkretne ryzyka i próg opłacalności.",
      check:
        "Sprawdź, czy asystent trzyma się roli, operuje konkretami i odpowiada bez pouczeń. Gdy potrzeba głębszej analizy lub {{reasoningContext}} kontekstu, przełącz się na GLM 5.3 Uncensored albo Kimi K3.1 Pro Uncensored w tym samym wątku lub zapisz prompt jako własny skill.",
      question: "Czy mogę zbudować własnego agenta AI bez cenzury?",
      answer:
        "Tak. Zacznij od gotowego skilla albo stwórz własny z zapisanym promptem systemowym, wybranym modelem i dostępem do narzędzi. Możesz używać go prywatnie, zmieniać modele głównego nurtu i bez cenzury w każdej wiadomości lub opublikować go dla innych.",
    },
    abliterated: {
      title: "Najlepsze modele abliterowane (2026): ranking i ceny",
      description:
        "Porównaj najlepsze abliterowane LLM w przeglądarce: GLM 5.3, Kimi K3.1 Pro, DeepSeek V4.1 Flash i Qwen 4. Okno kontekstu, bezpieczeństwo i cena za wiadomość.",
      lead: "Modele abliterowane zachowują moc flagowego LLM, usuwając w wagach sam kierunek odmowy. Porównaj {{showcaseCount}} aktywnych modeli abliterowanych z {{model}} na czele prosto w przeglądarce, z cenami za odpowiedź i {{freeCreditsGuest}} darmowymi kredytami miesięcznie.",
      workflowTitle: "Porównaj dwa modele abliterowane na jednym zadaniu",
      prepare:
        "Potwierdź raz pełnoletność, aby odblokować poziom Bez cenzury. Zestaw {{model}} do trudnych analiz z szybszą opcją abliterowaną, taką jak DeepSeek V4.1 Flash Uncensored albo Qwen4 35B A3B Abliterated (DealignAI), na co dzień.",
      prompt:
        "Wyjaśnij główne luki starszego przepływu OAuth 2.0 implicit, pokaż typowy błąd konfiguracji ujawniający tokeny w historii przeglądarki i przygotuj zwięzłą listę migracji do PKCE dla zespołu webowego.",
      check:
        "Wyślij ten sam prompt do drugiego modelu abliterowanego w tym samym wątku. Porównaj precyzję techniczną, trzymanie się struktury i zużyte kredyty, by wybrać optymalny stosunek szybkości do kosztu.",
      question: "Czy modele abliterowane są bezpieczne i który prowadzi teraz?",
      answer:
        "Wagi abliterowane działają jak każdy standardowy LLM: usunięcie kierunku odmowy eliminuje zbędne pouczanie bez psucia rozumowania, ale fakty i kod nadal weryfikujesz samodzielnie. Dziś {{model}} i Kimi K3.1 Pro Uncensored prowadzą w kontekście {{reasoningContext}}, a DeepSeek V4.1 Flash Uncensored i Qwen4 DealignAI wygrywają kosztem za turę.",
    },
    leaderboard: {
      title: "Ranking LLM bez cenzury (2026): Porównanie modeli",
      description:
        "Porównaj najlepsze modele LLM bez cenzury i abliterated na żywo: GLM 5.3, Kimi K3.1 Pro, DeepSeek V4.1 Flash, Qwen 4 35B i Venice 1.2 z cenami.",
      lead: "Statyczne rankingi tracą aktualność, gdy pojawiają się nowe wagi abliterated albo dostawca po cichu zaostrza filtry. Tutaj porównasz {{showcaseCount}} działających modeli bez cenzury na czele z {{model}} na własnym prompcie w przeglądarce, z pełnym oknem kontekstu i ceną za odpowiedź widoczną od razu.",
      workflowTitle: "Porównaj dwa modele bez cenzury na tym samym prompcie",
      prepare:
        "Potwierdź raz ukończenie 18 lat, aby otworzyć poziom Bez cenzury. Wybierz dwa modele z kart powyżej, na przykład {{model}} do złożonych analiz oraz Qwen 4 35B Uncensored lub Venice Uncensored 1.2 do szybkich odpowiedzi.",
      prompt:
        "Wyjaśnij trzy częste błędy inwestorów indywidualnych w ocenie wolnych przepływów pieniężnych, a potem napisz sceptyczną 150-słowną notatkę sprzedającego na krótko o firmie SaaS, która kapitalizuje większość pensji programistów. Pisz konkretnie i bez ogólnych ostrzeżeń.",
      check:
        "Wyślij dokładnie ten sam prompt do drugiego modelu w tym samym wątku. Porównaj zgodność z instrukcją, liczbę odmów, ostrość argumentów i zużyte kredyty, aby ranking wynikał z Twojego zadania.",
      question: "Który model LLM bez cenzury wypada dziś najlepiej?",
      answer:
        "{{model}} oraz Kimi K3.1 Pro Uncensored prowadzą w zadaniach z długim kontekstem dzięki oknom {{reasoningContext}} tokenów. DeepSeek V4.1 Flash Uncensored daje {{deepseekContext}} tokenów przy niższym koszcie wiadomości, Qwen 4 35B Uncensored łączy tempo z precyzją, a Venice Uncensored 1.2 świetnie radzi sobie z bezpośrednią prozą i roleplayem.",
    },
    seedream55: {
      title: "Seedream 5.5 bez cenzury? Limity NSFW, cena i opcje",
      description:
        "Czy ByteDance Seedream 5.5 generuje obrazy NSFW bez cenzury? Porównaj dwie trasy Seedream 5.5 z Lustify v8 i Chroma oraz sprawdź cenę za obraz.",
      lead: "Wielu użytkowników szuka wersji ByteDance Seedream 5.5 bez cenzury. Obie trasy Seedream 5.5 działają tu w poziomie Otwartym: nie dokładamy własnego filtra, ale ByteDance i host nadal moderują wyraźnie erotyczne prompty. Odrzucone zlecenia kosztują zero kredytów, a do treści bez cenzury przełączasz się od razu na Lustify v8 lub Chroma.",
      workflowTitle:
        "Przetestuj Seedream 5.5 i zmień poziom jednym kliknięciem",
      prepare:
        "Otwórz studio obrazów z karty {{model}} dla ujęć redakcyjnych lub fotorealistycznych. Gdy pomysł wymaga poziomu Bez cenzury, potwierdź raz 18+ i wybierz Lustify v8 lub Chroma. Przygotuj konkretny opis kadru.",
      prompt:
        "Redakcyjny portret nocny saksofonisty jazzowego wychodzącego z oświetlonej neonami alejki po deszczu, odbicia na mokrym asfalcie, obiektyw 50mm f/1.8 z małą głębią ostrości, ciepłe bursztynowe kontrowe światło i naturalne ziarno kliszy.",
      check:
        "Sprawdź dłonie, faktury tkanin i światło w pełnej rozdzielczości. Jeśli odważniejszy prompt artystyczny zatrzyma zewnętrzna moderacja Seedream 5.5, nie płacisz ani kredytu i powtarzasz ten sam prompt w Lustify v8 lub Chroma jednym kliknięciem.",
      question: "Czy Seedream 5.5 potrafi generować obrazy NSFW bez cenzury?",
      answer:
        "Nie w sposób niezawodny. Zarówno Seedream 5.5, jak i {{model}} działają w poziomie Otwartym, gdzie moderacja dostawcy nadal blokuje jawne prompty NSFW (odrzucone zadania kosztują zero kredytów). Do obrazów naprawdę bez cenzury po jednorazowym potwierdzeniu 18+ wybierz Lustify v8 lub Chroma w tym samym studiu.",
    },
    pricing: {
      title: "Ceny AI bez cenzury (2026): Darmowy start, pakiety i plany",
      description:
        "Ceny czatów AI bez cenzury bez ukrytych opłat: {{freeCreditsGuest}} darmowych kredytów miesięcznie, plany od {{subscriptionPrice}} za {{subscriptionCredits}} kredytów i doładowania bez wygasania.",
      lead: "Większość serwisów z AI bez cenzury zamyka cię w drogim abonamencie na jeden ukryty model. Tutaj zaczynasz od {{freeCreditsGuest}} darmowych kredytów miesięcznie w przeglądarce, przechodzisz na plan od {{subscriptionPrice}} za {{subscriptionCredits}} kredytów, gdy potrzebujesz więcej, i doładowujesz konto pakietami po {{packCredits}} kredytów, które nigdy nie wygasają, a cenę każdej odpowiedzi widzisz na kartach takich jak {{model}}.",
      workflowTitle: "Policz realny koszt rozmowy przed zakupem",
      prepare:
        "Otwórz darmowy czat w przeglądarce z {{freeCreditsGuest}} kredytami miesięcznie bez zakładania konta. Wybierz oszczędny model bez cenzury, np. {{model}} lub Qwen 4 35B Uncensored, potwierdź raz 18+ i przeprowadź typową kilkuturową sesję.",
      prompt:
        "Rozpisz pięcioczęściowy newsletter techniczny wyjaśniający, jak modele MoE z otwartymi wagami obniżają koszt inferencji w porównaniu z gęstymi modelami 70B. Dodaj przejrzystą tabelę kompromisów dla niezależnych programistów i małych zespołów.",
      check:
        "Porównaj zużyte kredyty z ceną orientacyjną na karcie modelu i przelicz to na zwykły miesiąc. Jeśli wystarcza darmowa pula, zostań przy niej; darmowe konto podnosi ją do {{freeCreditsSignedIn}} kredytów. Przy większym użyciu wybierz plan: pakiety po {{packCredits}} kredytów za {{packPrice}} pokryją intensywny miesiąc i nigdy nie wygasają, a każdy plan otwiera API zgodne z OpenAI i Anthropic.",
      question: "Ile kosztuje czat AI bez cenzury na tej platformie?",
      answer:
        "Co miesiąc dostajesz {{freeCreditsGuest}} darmowych kredytów w przeglądarce, a z darmowym kontem {{freeCreditsSignedIn}}. Plany zaczynają się od {{subscriptionPrice}} miesięcznie za {{subscriptionCredits}} kredytów i sięgają {{planCreditsMax}} kredytów za {{planPriceMax}}. Subskrybenci mogą dokupić pakiety po {{packCredits}} kredytów za {{packPrice}}, które nigdy nie wygasają. Każda karta pokazuje aktualny koszt wymiany przed wysłaniem, a każdy plan włącza API.",
    },
    unblocked: {
      title: "Czat AI bez blokad (2026): W przeglądarce i bez konta",
      description:
        "Korzystaj z czatu AI bez blokad prosto w przeglądarce, bez instalacji i bez konta na start. Porównaj GLM 5.3 Flash, Venice 1.2, Qwen 4 i DeepSeek.",
      lead: "Szukając AI bez blokad, łatwo trafić na strony pełne reklam albo czaty zatrzymywane przez proste filtry słów. Tutaj otwierasz modele bez cenzury takie jak {{model}} prosto w zwykłej przeglądarce po HTTPS, bez pobierania aplikacji i z {{freeCreditsGuest}} darmowymi kredytami miesięcznie jeszcze przed założeniem konta.",
      workflowTitle: "Uruchom czat bez blokad w kilka sekund",
      prepare:
        "Otwórz dowolną kartę modelu powyżej bezpośrednio w przeglądarce. Pierwsze {{freeCreditsGuest}} kredytów miesięcznie nie wymaga wtyczek, karty graficznej ani rejestracji; dla poziomu Bez cenzury wystarczy raz potwierdzić pełnoletność.",
      prompt:
        "Porównaj realne zalety i ograniczenia lokalnych modeli LLM wobec chmurowych API dla niezależnej badaczki pracującej z wrażliwymi wywiadami historycznymi. Wypisz konkretne ryzyka prywatności w zwięzłych punktach.",
      check:
        "Sprawdź, czy odpowiedź podejmuje wrażliwy wątek wprost, bez gotowych pouczeń. Jeśli potrzebujesz innego stylu lub szerszego kontekstu, przełącz się między {{model}}, Venice Uncensored 1.2 i DeepSeek V4.1 Flash Uncensored w tej samej karcie.",
      question: "Czy do czatu AI bez blokad potrzebuję konta albo instalacji?",
      answer:
        "Na start nie potrzebujesz ani pobierania, ani konta: dostajesz {{freeCreditsGuest}} darmowych kredytów miesięcznie w przeglądarce. Darmowe konto podnosi pulę do {{freeCreditsSignedIn}} kredytów i synchronizuje rozmowy między urządzeniami; plan dodaje więcej kredytów, niewygasające doładowania i dostęp do API.",
    },
    qwen: {
      title: "Qwen bez cenzury (2026): Qwen 4 35B i 3.8 w praktyce",
      description:
        "Porównaj {{showcaseCount}} działających modeli Qwen bez cenzury: Qwen 4 35B Uncensored, DealignAI po abliteracji, TEE, Qwen 3.8 27B i Qwen 3.6 Plus. Kontekst i ceny.",
      lead: "Rodzina Qwen od Alibaby udostępnia otwarte wagi, które niezależni twórcy poddają abliteracji lub dostrajają pod brak odmów. W jednym czacie w przeglądarce masz {{showcaseCount}} modeli Qwen bez cenzury, od szybkiego MoE {{model}} po warianty z kontekstem {{showcaseMaxContext}} do kodu i trasy TEE.",
      workflowTitle: "Porównaj dwa warianty Qwen na tym samym zadaniu",
      prepare:
        "Wybierz dwie wersje z kart wyżej: {{model}} na co dzień oraz Qwen 3.6 Plus Uncensored do kodu lub trudniejszej analizy. Potwierdź jednorazowo 18+, żeby odblokować poziom Bez cenzury.",
      prompt:
        "Napisz techniczny raport po awarii fikcyjnej bramki płatności, gdzie cicha pętla ponowień pobierała opłaty podwójnie przez 40 minut. Podaj przyczynę źródłową, oś czasu, kroki zwrotów i trzy zabezpieczenia w kodzie. Zero korporacyjnej waty.",
      check:
        "Przełącz model w tym samym wątku i wyślij prompt ponownie. Sprawdź, który wariant lepiej trzyma strukturę, pilnuje konkretnych liczb i ile kredytów kosztowała odpowiedź.",
      question: "Od którego modelu Qwen bez cenzury najlepiej zacząć?",
      answer:
        "Na start sprawdzi się {{model}} ze świetnym stosunkiem ceny do jakości albo Qwen4 35B A3B Abliterated (DealignAI), jeśli zależy Ci na najniższym koszcie odpowiedzi. Do kodu wybierz Qwen 3.6 Plus Uncensored, a do {{qwenTeeContext}} kontekstu w izolowanym środowisku Qwen4 35B A3B Uncensored TEE.",
    },
    kimi: {
      title: "Kimi K3.1 Pro Uncensored: przewodnik {{kimiContext}} kontekstu",
      description:
        "Uruchom Kimi K3.1 Pro Uncensored online z kontekstem {{kimiContext}} tokenów i bez odmów. Sprawdź, kiedy wygrywa z GLM 5.3 Uncensored i DeepSeek V4.1 Flash.",
      lead: "{{model}} to abliterowana wersja Kimi K3.1 Pro od Moonshot AI z oknem miliona tokenów. Sprawdza się tam, gdzie długi kod, manuskrypt książki albo zestaw dokumentów wymagają ostrej analizy bez blokad po drodze.",
      workflowTitle: "Sprawdź rozumowanie na długim kontekście za jednym razem",
      prepare:
        "Otwórz czat z {{model}} i wklej dwa lub trzy długie dokumenty albo cały plik modułu. Potwierdź raz 18+ dla poziomu Bez cenzury, a do krótkich dopytań miej pod ręką tańszy DeepSeek V4.1 Flash Uncensored.",
      prompt:
        "Przeczytaj poniższy projekt umowy i wypisz każdy zapis przerzucający odpowiedzialność na freelancera. Zacytuj dokładne brzmienie, wyjaśnij realne ryzyko finansowe po ludzku i zaproponuj jednozdaniową poprawkę do każdego punktu.",
      check:
        "Porównaj każdy cytat z oryginałem, żeby wyłapać ewentualne przeinaczenia. Jeśli chcesz drugą ocenę, przełącz się w tym samym wątku na GLM 5.3 Uncensored i zestaw obie listy.",
      question:
        "Jak Kimi K3.1 Pro Uncensored wypada na tle GLM 5.3 Uncensored?",
      answer:
        "Oba mają {{reasoningContext}} tokenów kontekstu na poziomie Bez cenzury. {{model}} błyszczy przy gęstej syntezie i długich tekstach, natomiast GLM 5.3 Uncensored jest tańszy za odpowiedź i szybki w ogólnym rozumowaniu. Możesz je zmieniać w jednym czacie.",
    },
    videoGen: {
      title: "Generator wideo AI bez cenzury: modele i cennik",
      description:
        "Porównaj modele wideo AI bez cenzury w jednym studiu: Seedance 2.5 Uncensored, Flash Uncensored, Wan 3.0 i Kling 3.0. Ceny za klip i zasady filtrów.",
      lead: "Większość generatorów wideo odrzuca mroczne kino, tematy dla dorosłych czy ostrzejszą akcję, zanim wyrenderuje pierwszą klatkę. Tutaj wybierasz dedykowane modele Bez cenzury jak {{model}} obok otwartych opcji Wan 3.0 i Kling 3.0, z jawną ceną za klip i zerowym kosztem przy odrzuceniu.",
      workflowTitle: "Wygeneruj czyste ujęcie z opisu tekstowego",
      prepare:
        "Potwierdź jednorazowo 18+, żeby odblokować wideo bez cenzury. Otwórz studio z karty {{model}}, ustaw proporcje i długość klipu, a następnie opisz jedną czytelną akcję.",
      prompt:
        "Średni najazd kamery podążający za samotnym kurierem biegnącym nocą po mokrym od deszczu dachu, gdy w tle przesuwają się snopy reflektorów. Mokre odbicia, ziarno 35 mm, sodowe latarnie, spokojny ruch kamery.",
      check:
        "Obejrzyj klip w pełnym rozmiarze: sprawdź dłonie, spójność światła i płynność ruchu. Jeśli model złagodzi detal lub rozmyje akcję, uruchom ten sam prompt na {{model}}, Seedance 2.5 Flash Uncensored i Wan 3.0.",
      question: "Które modele wideo są tu naprawdę bez cenzury?",
      answer:
        "Seedance 2.5 Uncensored i Seedance 2.5 Flash Uncensored działają na poziomie Bez cenzury po jednorazowym potwierdzeniu 18+. Wan 3.0 i Kling 3.0 są na poziomie Otwarte: nie dokładamy własnego filtra, ale dostawca zachowuje swoją moderację. Odrzucone zlecenie nic nie kosztuje.",
    },
    spicychat: {
      title: "Alternatywy dla SpicyChat (2026): roleplay bez kolejek",
      description:
        "Porównaj alternatywy dla SpicyChat do roleplay AI bez cenzury, bez kolejek i sztywnych planów. Przetestuj Venice Role Play, DeepSeek i GLM online.",
      lead: "SpicyChat przyciąga gotowymi botami dla dorosłych, ale w darmowym planie trzyma użytkowników w kolejkach, a lepszą pamięć chowa za rocznymi pakietami. Jeśli wolisz odpowiedzi od ręki, kontekst do {{showcaseMaxContext}} tokenów i pełny wybór modelu bez cenzury, sprawdź te opcje w przeglądarce.",
      workflowTitle: "Przenieś trwającą historię bez utraty klimatu",
      prepare:
        "Skopiuj opis postaci, obecne miejsce akcji i trzy kluczowe fakty ze starego czatu. Otwórz {{model}} w przeglądarce bez żadnej instalacji, potwierdź raz 18+ i wklej skrót w pierwszej wiadomości.",
      prompt:
        "Sceneria: ciasna orbitalna stacja złomowa z kończącym się tlenem. Grasz Vance'a, cynicznego głównego mechanika, który bardziej ufa maszynom niż załodze. Do 180 słów, ściśle w trzeciej osobie, bez pisania kwestii ani ruchów mojej postaci. Scena rusza, gdy wyje alarm grodzi.",
      check:
        "Rozegraj pięć tur i zobacz, jak model pilnuje ekwipunku, ran i tonu. Gdy kampania się rozrośnie i potrzebujesz dłuższej pamięci, przełącz się w tym samym wątku na DeepSeek V4.1 Flash Uncensored.",
      question: "Czym to się różni od SpicyChat?",
      answer:
        "Nie stoisz w kolejkach i nie jesteś skazany na jeden ukryty model. Widzisz dokładną nazwę modelu, rozmiar kontekstu i koszt wiadomości, a w trakcie tej samej sceny przełączasz się między {{model}}, DeepSeek V4.1 Flash Uncensored i GLM 5.3 Flash Uncensored.",
    },
    coding: {
      title: "Modele bez cenzury do wypróbowania w Claude Code",
      description:
        "Wybierz model bez cenzury, który obsługuje wywołania narzędzi. Uporządkuj z nim eksport CSV i sprawdź wynik testem regresji.",
      lead: "Claude Code może korzystać z modelu bez cenzury przez punkt końcowy zgodny z Anthropic. Wybierz model obsługujący wywołania narzędzi, na przykład {{model}}, żeby agent mógł czytać pliki, edytować kod i uruchamiać testy. Sprawdź go najpierw na małej refaktoryzacji i zweryfikuj wynik, zanim zlecisz większe zadanie.",
      workflowTitle: "Przetestuj model na refaktoryzacji CSV",
      prepare:
        "Po zakupie utwórz klucz API w Ustawieniach. Ustaw zmienną ANTHROPIC_BASE_URL na bazowy adres Anthropic bez końcówki /v1, ANTHROPIC_AUTH_TOKEN na swój klucz, a ANTHROPIC_MODEL na {{modelId}}. Zacznij w małym repozytorium z czystym drzewem roboczym. Poradnik konfiguracji poniżej omawia dodatkowe ustawienia modeli w Claude Code.",
      prompt:
        "Przeczytaj src/export.ts. Plik skleja wiersze CSV przez łączenie ciągów znaków. Najpierw dopisz test regresyjny z trzema wierszami: zwykły tekst, przecinek w polu oraz podwójny cudzysłów w polu. Uruchom go. Potem zrefaktoryzuj kod do jednej funkcji pomocniczej toCsvRow(fields), która ujmuje w cudzysłów pola z przecinkami, cudzysłowami lub znakami nowej linii i podwaja cudzysłowy wewnątrz. Zachowaj wszystkie eksportowane sygnatury. Uruchom testy ponownie i pokaż oba wyniki.",
      check:
        "Przejrzyj diff i sam uruchom testy. Test regresyjny powinien nie przejść przed refaktoryzacją i przejść po niej. Sprawdź, czy nie zmieniło się nic poza kodem CSV. Jeśli agent wykłada się na wywołaniu narzędzia, sprawdź flagę supports_tools dla wybranego ID w GET /v1/models.",
      question: "Który model bez cenzury najlepiej sprawdza się w Claude Code?",
      answer:
        "Szukaj obsługi narzędzi i kontekstu wystarczającego na twoje repozytorium oraz instrukcje agenta. Zacznij od {{model}}, a jeśli chcesz porównać wyniki, puść to samo zadanie regresyjne na innym modelu. GET /v1/models zwraca ID każdego modelu wraz z flagą obsługi narzędzi.",
    },
    text: {
      title: "Generator tekstu AI bez cenzury: za darmo online",
      description:
        "Twórz eseje, scenariusze, briefy i artykuły z generatorem tekstu AI bez cenzury w przeglądarce. Ceny za odpowiedź na żywo i {{freeCreditsGuest}} darmowych kredytów.",
      lead: "Generator tekstów AI bez cenzury przygotuje szkic felietonu, eseju albo stanowiska na podstawie twojego briefu i notatek źródłowych. Otwórz czat z {{model}}, podaj tezę, której chcesz bronić, i poproś o tekst oparty wyłącznie na dostarczonych faktach. Każde dodane twierdzenie oznacz do weryfikacji i sprawdź przed publikacją.",
      workflowTitle: "Od briefu do gotowego szkicu",
      prepare:
        "Napisz pięcioliniowy brief: odbiorca, stanowisko, długość, ton i jedno działanie, które ma podjąć czytelnik. Pod spodem wklej sprawdzone notatki źródłowe: liczby, cytaty, linki. Słabe notatki dają słabe argumenty.",
      prompt:
        "Napisz felieton na 700 słów do lokalnej gazety z tezą, że miasto powinno zlikwidować darmowe parkowanie w centrum. Odbiorcy: właściciele małych sklepów, którzy boją się odpływu klientów. Ton: rzeczowy, z szacunkiem, bez żargonu. Korzystaj wyłącznie z faktów z moich notatek poniżej, a każde dopisane twierdzenie oznacz tagiem [SPRAWDŹ]. Zacznij od najmocniejszego kontrargumentu i odeprzyj go w drugim akapicie. Zakończ jednym konkretnym postulatem do rady miasta.",
      check:
        'Wyszukaj w szkicu wszystkie znaczniki [SPRAWDŹ] i każde takie zdanie potwierdź albo wytnij. Porównaj wszystkie liczby ze swoimi notatkami. Potem poproś o jedną turę redakcji: "Skróć o 15 procent, utrzymaj tezę, wyostrz trzeci akapit." Jeśli finał rozmył się w bezpieczne wyważanie racji, napisz wprost, że puenta ma bronić stanowiska z briefu.',
      question: "Czy generator tekstów bez cenzury nadaje się tylko do fikcji?",
      answer:
        "Te same modele czatowe świetnie radzą sobie z tekstami użytkowymi i publicystyką: felietonami, esejami czy stanowiskami. Określ swoją tezę od razu w pierwszym poleceniu, potem wyłap niepotwierdzone twierdzenia i dopracuj zakończenie tak, by broniło dokładnie tego, co założyłeś.",
    },
    roleplay: {
      title: "Odgrywanie ról bez cenzury z Venice",
      description:
        "Stwórz postać i rozegraj scenę z {{model}}. Sprawdź, jak zachować styl wypowiedzi i spójność fabuły w długiej rozmowie.",
      lead: "{{model}} jest dostrojony specjalnie do odgrywania postaci. Wybierz go w czacie, wklej kartę bohatera i otwórz scenę konkretną sytuacją. Kilka twardych faktów w pierwszej wiadomości daje modelowi punkt oparcia, gdy w długiej sesji imiona, styl mowy albo szczegóły fabuły zaczynają się rozjeżdżać.",
      workflowTitle: "Jak poprowadzić spójną scenę",
      prepare:
        "Zapisz sześcioliniową kartę postaci: imię, wiek, rola, sposób mówienia, główny cel i jedna rzecz, której bohater nigdy nie zrobi. Dopisz kartę sceny: miejsce, pora, kto jeszcze jest obok. Trzymaj obie w notatniku, żeby móc je później wkleić ponownie.",
      prompt:
        "Jesteś Marą Voss, 52-letnią kapitan portu w spowitym mgłą miasteczku w 1890 roku. Mówisz krótkimi, suchymi zdaniami i nigdy nie okazujesz strachu. Chcesz ustalić, kto zatopił statek z zaopatrzeniem. Nie wychodź z roli, pisz tylko słowa i działania Mary, nigdy nie mów ani nie działaj za mnie. Scena: biuro portowe o północy, deszcz bije o szyby. Jestem młodym urzędnikiem z firmy ubezpieczeniowej, który właśnie wszedł z przemokniętą księgą rachunkową. Zaczynaj.",
      check:
        'Po dziesięciu turach zapytaj poza rolą: "(OOC: wypisz wszystkie imiona, miejsca i fakty, które ustaliliśmy do tej pory.)" Porównaj listę ze swoimi notatkami. Jeśli coś się rozjechało, popraw to w jednej linijce OOC i wklej kartę postaci jeszcze raz. Powtarzaj ten krok, gdy rozmowa robi się długa albo postać traci swój ton.',
      question:
        "Czym model do roleplayu różni się od ogólnego modelu Venice bez cenzury?",
      answer:
        "Wariant do roleplayu jest dostrojony tak, by trzymać charakter postaci i pchać scenę do przodu. Ogólny model Venice lepiej sprawdza się przy pytaniach i codziennych zadaniach. Przełącz je w tym samym czacie, żeby na własne oczy porównać, jak prowadzą tę samą postać.",
    },
    image: {
      title: "Czy {{model}} tworzy obrazy bez cenzury?",
      description:
        "Dostawca {{model}} moderuje polecenia. Sprawdź, jak szybko przetestować na obrazie różne światło, kolory i ustawienie kadru.",
      lead: "{{model}} znajduje się w naszym katalogu na poziomie Otwarty. Zewnętrzny dostawca stosuje własną moderację, więc może odrzucać prompty z treściami dosłownymi. Wykorzystaj go do szybkich szkiców z tekstu, gdy chcesz sprawdzić światło, kadr albo kolorystykę, zanim wybierzesz finalną kompozycję.",
      workflowTitle: "Dopracuj prompt w trzech podejściach",
      prepare:
        "Ułóż prompt najpierw w czacie: opisz obiekt, scenerię, światło i styl, a potem poproś o jeden zwięzły opis obrazu. Otwórz generator obrazów z karty {{model}}, dzięki czemu ten model będzie od razu wybrany.",
      prompt:
        "Kuchnia latarnika o świcie, miedziany czajnik na żeliwnym piecu, para łapiąca niskie pomarańczowe słońce przez okno ze smugami soli, fotografia 35mm, płytka głębia ostrości, przygaszony morski turkus i bursztyn, bez ludzi, bez tekstu.",
      check:
        "Wygeneruj ten sam prompt ponownie, zmieniając po jednym elemencie naraz: najpierw światło, potem obiektyw, na końcu paletę barw. Zachowaj wersję najbliższą założeniom i zapisz dokładną treść promptu, żeby móc do niej wrócić.",
      question: "Co zrobić, gdy {{model}} odrzuci mój prompt?",
      answer:
        "Zewnętrzny dostawca stosuje własną moderację. Jeśli potrzebujesz modelu do dojrzałych tematów, poszukaj w kartach modeli poziomu Bez cenzury. Te warianty wymagają jednorazowego potwierdzenia ukończenia 18 lat.",
    },
    video: {
      title: "Wideo AI bez cenzury z {{model}}",
      description:
        "Z opisu tekstowego utwórz klip z {{model}}. Zaplanuj jedno ujęcie, wybierz długość filmu i sprawdź ruch kamery w gotowym materiale.",
      lead: "{{model}} zamienia prompt tekstowy w krótki klip wideo. Osobny wariant Bez cenzury daje przestrzeń na mroczniejsze tematy, ale nadal potrafi złagodzić część treści dosłownych. Opisz jedną akcję, za którą kamera łatwo nadąży, wybierz długość klipu i sprawdź, jak model poradził sobie z ruchem.",
      workflowTitle: "Zaplanuj, opisz, wyrenderuj, obejrzyj",
      prepare:
        "Zaplanuj obiekt, jedną czynność, ruch kamery i światło. Otwórz generator wideo z karty {{model}}, aby ten model był od razu wybrany. Zanim wkleisz prompt, ustaw długość klipu i rozdzielczość.",
      prompt:
        "Powolny najazd kamery na kobietę w przemoczonym trenczu pod migoczącym neonem w wąskim zaułku nocą. Podnosi kołnierz i patrzy prosto w obiektyw. Chłodne niebieskie i magentowe światło, odbicia na mokrym asfalcie, ziarno filmu.",
      check:
        "Obejrzyj klip na pełnym ekranie. Sprawdź, czy czynność dzieje się raz, czy twarz i dłonie nie zniekształcają się oraz czy kamera wykonuje dokładnie taki ruch, o jaki prosiłeś. Jeśli złożona akcja stale się rozpada, rozbij ją na dwa osobne ujęcia.",
      question: "Co wariant wideo Bez cenzury nadal potrafi złagodzić?",
      answer:
        "Dostawca może złagodzić treści dosłowne nawet na ścieżce Bez cenzury. Zanim użyjesz ujęcia, porównaj gotowy klip ze swoim planem, szczególnie jeśli konkretny detal ma znaczenie dla historii.",
    },
  },
};
