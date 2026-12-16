import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Alternatywy dla uncensored.ai (2026): Czat, Modele i API",
    description:
      "Porównaj alternatywy dla uncensored.ai: {{appName}} z UncensoredLM, modelami abliterowanymi, studiem mediów i darmowymi kredytami, Venice, NanoGPT i lokalnie.",
    category: "Porównanie",
    imageAlt: "Porównanie alternatyw dla uncensored.ai obok siebie",
    keywords:
      "alternatywy dla uncensored.ai, uncensored.ai alternatywa, UncensoredLM alternatywa, czat AI bez cenzury, API AI bez cenzury, {{appName}}",
  },
  hero: {
    backToBlog: "Wróć na bloga",
    category: "Porównanie",
    readTime: "8 min czytania",
    title: "Alternatywy dla uncensored.ai z większym wyborem modeli",
    subtitle:
      "{{count}} alternatyw i {{appName}}, porównanych na podstawie oficjalnych stron z cennikiem, API i polityką prywatności.",
  },
  intro: {
    lead: "uncensored.ai daje jeden model bez owijania w bawełnę (UncensoredLM) z oknem kontekstu 32K i stały plan Pro. Gdy potrzebujesz też abliterowanych modeli z rozumowaniem, generowania obrazów lub wideo albo standardowego API dla wielu modeli, jedna aplikacja przestaje wystarczać.",
    p2: "Poniżej znajdziesz realne alternatywy sprawdzone na stronach dostawców. Dane konkurencji z dnia {{date}}, uncensored.ai zweryfikowane {{uaiDate}}. Pełna przejrzystość: udostępniamy UncensoredLM przez API uncensored.ai w {{appName}} obok {{veniceModels}} modeli Venice i topowych modeli mainstreamowych, więc jasno wskazujemy też zalety uncensored.ai.",
  },
  uai: {
    title: "Co oferuje uncensored.ai",
    intro:
      "Na podstawie stron i paczek aplikacji uncensored.ai, stan z dnia {{uaiDate}}.",
    model:
      "Model: jeden model (uncensored-lm) z oknem kontekstu 32 768 tokenów. Brak przełącznika na modele abliterowane lub mainstreamowe.",
    price:
      "Cena: plan darmowy z dziennym limitem odpowiedzi (domyślnie 3 odpowiedzi dziennie). Plan Pro kosztuje {{proPrice}} miesięcznie lub {{annualPrice}} rocznie z gwarancją stałej ceny.",
    api: "API: format zbliżony do OpenAI pod endpointem Supabase w cenie {{apiPrice}} za zapytanie (1 $ = 20 kredytów, minimalne doładowanie 5 $), rozliczane oddzielnie od Pro.",
    media:
      "Media: tryb głosowy oraz analiza obrazów i dokumentów w aplikacji. Brak opublikowanego generatora obrazów ani wideo.",
    privacy:
      "Prywatność: deklaracja, że dane użytkowników nie są sprzedawane ani udostępniane, a zapytania AI zawierają tylko tekst bez imienia i e-maila. Pełne zasady retencji nie były dostępne {{uaiDate}}, ponieważ strony prawne wymagają renderowania po stronie klienta.",
    why: "Dlaczego użytkownicy szukają alternatywy: chcą większego kontekstu, mocniejszych modeli do kodu i wnioskowania, generatora obrazów i wideo albo jednego standardowego API OpenAI i Anthropic.",
  },
  criteria: {
    title: "Co porównać przed zmianą platformy",
    intro: "Pięć konkretnych kryteriów decyduje o wyborze.",
    models:
      "Modele: jeden własny model czy wybór modeli abliterowanych i mainstreamowych w tym samym czacie?",
    context:
      "Kontekst: 32K tokenów wystarcza do krótkich rozmów, ale długie teksty, kod i roleplay wymagają 128K do 1M kontekstu.",
    api: "API: stała stawka za zapytanie czy rozliczenie za tokeny oraz pełna zgodność z SDK OpenAI i Anthropic.",
    media:
      "Media: czy obok czatu potrzebujesz generowania obrazów bez cenzury, wideo, głosu i transkrypcji audio.",
    privacy:
      "Prywatność: historia incognito w przeglądarce, jasne zasady retencji lub uruchamianie modeli lokalnie na własnym GPU.",
  },
  table: {
    title: "Wszystkie platformy obok siebie",
  },
  us: {
    title: "{{appName}}: {{modelCount}} modeli do czatu, w tym UncensoredLM",
    intro:
      "Zachowaj UncensoredLM i dodaj modele abliterowane, czołowe modele mainstreamowe oraz narzędzia do obrazu, wideo i dźwięku z jednego salda.",
    models:
      "W aktualnym katalogu jest {{totalModels}} modeli: {{modelCount}} do czatu ({{uncensored}} bez cenzury, {{mainstream}} głównego nurtu i {{open}} otwartych) oraz {{mediaCount}} do generowania obrazów, wideo i muzyki, syntezy mowy i transkrypcji. {{ownModel}} jest trenowany na książkach i dokumentach zakazanych w mainstreamowym internecie, dlatego ma odmienne poglądy polityczne.",
    switch:
      "Przełączaj modele w trakcie rozmowy: zapytaj {{ownModel}}, a potem zweryfikuj kod lub fakty w Claude, GPT, Gemini albo abliterowanym modelu 1M.",
    media:
      "Wbudowane media: generowanie obrazów bez cenzury, wideo, synteza mowy, muzyka i transkrypcja audio z tego samego salda kredytów.",
    price:
      "Cena: {{guestCredits}} darmowych kredytów miesięcznie bez konta, {{freeCredits}} z darmowym kontem, {{maxCredits}} z newsletterem. Plany od {{subPrice}} miesięcznie.",
    api: "API: OpenAI Chat Completions, Responses oraz Anthropic Messages pod jednym kluczem, odblokowane w każdym planie od {{apiSubPrice}} miesięcznie.",
    weak: "Gdzie wygrywa uncensored.ai: jeśli codziennie wysyłasz dużo wiadomości wyłącznie do UncensoredLM, stały plan Pro za {{proPrice}} i aplikacja mobilna z trybem głosowym mogą wyjść taniej niż rozliczenie za wiadomość.",
    versusLink: "{{appName}} vs uncensored.ai: pełne porównanie",
    ownLink: "Zobacz parametry i ceny {{ownModel}}",
    hubLink: "AI bez cenzury: wszystkie modele, kontekst i ceny",
  },
  list: {
    title: "{{count}} alternatyw, jedna po drugiej",
    intro:
      "Sprawdzone na stronach dostawców, stan z dnia {{date}}. Modele, filtry, zapisy o prywatności i aktualne ceny.",
    heading: "{{number}}. {{name}}: {{kind}}",
    models: "Modele:",
    filter: "Filtr:",
    privacy: "Prywatność:",
    price: "Cena:",
    priceValue: "Plan darmowy: {{free}}. Płatny: {{plans}}.",
    pro: "Największy plus:",
    con: "Haczyk:",
    forWho: "Wybierz, jeśli:",
    versusLink: "{{appName}} vs {{name}}: pełne porównanie",
    visit: "Odwiedź {{name}}",
  },
  privacy: {
    title: "Prywatność: deklaracje w chmurze a pełna kontrola lokalna",
    intro:
      "Sprawdź, gdzie zapisywana jest historia rozmów i kto przetwarza treść promptu.",
    uai: "uncensored.ai usuwa dane konta z zapytań do modelu i oferuje szyfrowanie E2EE między użytkownikami, ale API wymaga konta i opłaconych kredytów.",
    us: "W {{appName}} czaty incognito pozostają lokalnie w przeglądarce bez rejestracji. Wyczyszczenie danych przeglądarki usuwa historię.",
    transit:
      "Każda usługa w chmurze wysyła prompt na serwer uruchamiający model. Wyłącznie lokalne aplikacje jak LM Studio lub Ollama utrzymują całość na Twoim komputerze.",
    callout:
      "Historia w przeglądarce chroni przed zapisem w bazie firmy, ale serwer modelu nadal otrzymuje prompt, aby wygenerować odpowiedź.",
  },
  faq: {
    title: "Najczęstsze pytania",
    best: {
      q: "Jaka jest najlepsza alternatywa dla uncensored.ai?",
      a: "Jeśli chcesz zachować UncensoredLM i zyskać modele abliterowane, topowe AI, obrazy, wideo oraz API OpenAI i Anthropic w jednym miejscu, wybierz {{appName}}. Do prywatnego czatu z własnymi fine-tune'ami pasuje Venice, do płatności krypto za tokeny NanoGPT, a do pracy offline LM Studio.",
    },
    sameModel: {
      q: "Czy mogę nadal korzystać z UncensoredLM na innej platformie?",
      a: "Tak. {{appName}} uruchamia {{ownModel}} bezpośrednio obok {{uncensored}} modeli bez cenzury i {{mainstream}} mainstreamowych, więc zmieniasz model w jednym wątku bez dwóch abonamentów.",
    },
    free: {
      q: "Która alternatywa dla uncensored.ai ma lepszy darmowy limit?",
      a: "uncensored.ai domyślnie daje 3 darmowe odpowiedzi dziennie. {{appName}} oferuje {{guestCredits}} darmowych kredytów miesięcznie bez konta, {{freeCredits}} z kontem i {{maxCredits}} z newsletterem. LM Studio działa za darmo na własnym GPU.",
    },
    api: {
      q: "Która alternatywa ma lepsze API bez cenzury?",
      a: "uncensored.ai pobiera {{apiPrice}} za zapytanie dla jednego modelu 32K pod własnym endpointem. {{appName}}, Venice, NanoGPT i OpenRouter udostępniają standardowe API zgodne z OpenAI dla dziesiątek modeli, a {{appName}} wspiera też format Anthropic Messages.",
    },
    media: {
      q: "Czy alternatywy dla uncensored.ai generują obrazy i wideo?",
      a: "Tak. {{appName}}, Venice i NanoGPT oferują generowanie obrazów, wideo i dźwięku obok czatu bez cenzury, podczas gdy uncensored.ai skupia się na tekście i trybie głosowym.",
    },
    private: {
      q: "Czy mogę wypróbować alternatywę bez zakładania konta?",
      a: "Tak. W {{appName}} uruchomisz czat incognito od razu z {{guestCredits}} darmowymi kredytami dla gości i lokalną historią w przeglądarce. LM Studio i Ollama działają lokalnie bez żadnego konta.",
    },
    kindsLink:
      "Abliterowane, dostrajane czy własna baza wiedzy: trzy rodzaje modeli",
    apiLink: "API AI bez cenzury: zgodne z OpenAI i Anthropic",
  },
  cta: {
    title: "Zachowaj UncensoredLM. Dorzuć Claude'a, GPT i modele abliterowane.",
    subtitle:
      "{{guestCredits}} darmowych kredytów miesięcznie bez rejestracji. Wypróbuj {{ownModel}}, modele abliterowane i czołowe AI w jednej karcie.",
    start: "Rozpocznij czat incognito",
    models: "Zobacz wszystkie modele bez cenzury",
  },
};
