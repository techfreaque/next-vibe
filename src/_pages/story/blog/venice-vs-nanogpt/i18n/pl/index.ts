import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Venice czy NanoGPT: ceny, prywatność, API (grudzień 2026)",
    description:
      "Venice prowadzi własny prywatny czat i API. NanoGPT daje 600+ modeli, płatność za użycie, bez konta. Plany, płatności, prywatność i ceny GLM 5.3 obok siebie.",
    category: "Porównanie",
    imageAlt:
      "Venice czy NanoGPT: dwóch dostawców z płatnością za użycie obok siebie",
    keywords:
      "Venice vs NanoGPT, NanoGPT vs Venice, Venice AI czy NanoGPT, NanoGPT ZDR, Venice API cennik, NanoGPT PRO, GLM 5.3 Flash Uncensored NanoGPT, GLM 5.3 Flash Uncensored Venice, API LLM bez cenzury, AI płatne za użycie, {{appName}}",
  },
  hero: {
    backToBlog: "Wróć do bloga",
    category: "Porównanie",
    readTime: "8 min czytania",
    title: "Venice czy NanoGPT: komu płacić za tokeny",
    subtitle:
      "Plany, płatności, prywatność i API, plus ten sam model bez cenzury wyceniony u obu. Sprawdzone na ich stronach i w API modeli {{date}}.",
  },
  intro: {
    lead: "Venice i NanoGPT sprzedają modele bez cenzury bez obowiązkowej subskrypcji. Venice to prywatna aplikacja czatu z własnym API. NanoGPT to rynek modeli z setkami modeli za jednym saldem.",
    p2: "Oba serwują GLM 5.3 Flash Uncensored, więc ten poradnik wycenia ten sam model u obu, a potem pokazuje, co je jeszcze dzieli: darmowy plan, abonament, płatności, co przechowują i jak działa API. Nasza konfiguracja modeli kieruje ten model GLM przez oba serwisy, dlatego śledzimy je z bliska.",
  },
  answer: {
    title: "Krótko",
    a: "Venice, jeśli chcesz prywatnej aplikacji czatu z dziennym darmowym limitem, szyfrowanymi kopiami w Pro i modelami TEE lub E2EE. Pro kosztuje {{venicePro}} miesięcznie.",
    b: "NanoGPT, jeśli chcesz największego katalogu ({{nanoCatalog}} modeli w API na dziś), bez konta, z wpłatami krypto od kilku centów i planem PRO za {{nanoPro}}, który obejmuje wiele otwartych modeli.",
    c: "Przy GLM 5.3 Flash Uncensored cena katalogowa Venice jest niższa i pozwala na dłuższe odpowiedzi. NanoGPT ma ten model w PRO.",
  },
  table: {
    title: "Obok siebie",
    intro:
      "Stan na {{date}}, z cenników, stron o prywatności, dokumentacji i publicznych API modeli.",
    colTopic: "Temat",
    colA: "Venice",
    colB: "NanoGPT",
    rows: {
      what: {
        label: "Co to jest",
        a: "Prywatna aplikacja czatu i API z własnym katalogiem modeli.",
        b: "Rynek modeli tekstowych, graficznych, wideo i audio z płatnością za użycie, z API.",
      },
      free: {
        label: "Darmowy plan",
        a: "{{veniceFreeText}} promptów tekstowych i {{veniceFreeImages}} graficznych dziennie.",
        b: "Jeden darmowy model, tylko w przeglądarce.",
      },
      plan: {
        label: "Abonament",
        a: "Pro {{venicePro}}, Pro Plus {{venicePlus}}, Max {{veniceMax}} miesięcznie. Pro: bez limitu promptów tekstowych, {{veniceProImages}} obrazów dziennie.",
        b: "PRO {{nanoPro}} miesięcznie: {{nanoProTokens}} mln tokenów wejściowych tygodniowo i {{nanoProImages}} obrazów dziennie na objętych otwartych modelach.",
      },
      payg: {
        label: "Płatność za użycie",
        a: "API rozliczane za użycie. Kredyty w USD, staking DIEM albo portfel USDC przez x402.",
        b: "Doładowujesz saldo i płacisz za każde zapytanie.",
      },
      pay: {
        label: "Płatności",
        a: "Kredyty w USD lub USDC. Plany roczne przyjmują też BTC przez BTCPay.",
        b: "Karta, Apple Pay i Google Pay (pierwsza wpłata {{nanoFirstCard}}, potem {{nanoCard}}) albo krypto, np. Bitcoin i Monero, od {{nanoCrypto}}. Z Nano 5% taniej.",
      },
      account: {
        label: "Konto",
        a: "Potrzebne do kluczy API i planów. Płatności portfelem x402 działają bez niego.",
        b: "Bez konta i bez e-maila. PRO wymaga logowania.",
      },
      storage: {
        label: "Historia czatów",
        a: "Zostaje w twojej przeglądarce. Pro dodaje szyfrowane kopie.",
        b: "Zostaje w twojej przeglądarce, chyba że włączysz synchronizację, udostępnianie lub pamięć.",
      },
      private: {
        label: "Tryby prywatności",
        a: "Domyślnie Private Mode (prompt nie jest zapisywany, zapisane w umowie). Modele TEE i E2EE w Pro.",
        b: "Standardowe trasowanie, trasowanie tylko przez ZDR (w miarę możliwości), modele TEE i Private Mode.",
      },
      api: {
        label: "API",
        a: "Zgodne z OpenAI pod api.venice.ai/api/v1.",
        b: "Zgodne z OpenAI pod api.nano-gpt.com/api/v1, plus endpoint Anthropic Messages.",
      },
      catalog: {
        label: "Katalog",
        a: "{{veniceCatalog}} modeli tekstowych w publicznym API modeli.",
        b: "{{nanoCatalog}} modeli w publicznym API modeli.",
      },
      glm: {
        label: "GLM 5.3 Flash Uncensored",
        a: "{{veniceIn}} za wejście, {{veniceOut}} za wyjście na milion tokenów. Odpowiedzi do {{veniceMaxOut}} tokenów.",
        b: "{{nanoIn}} za wejście, {{nanoOut}} za wyjście na milion tokenów. Odpowiedzi do {{nanoMaxOut}} tokenów. W cenie PRO.",
      },
    },
  },
  cost: {
    title: "Ten sam model, wyceniony u obu",
    intro:
      "GLM 5.3 Flash Uncensored jest w obu API modeli. Oto koszt jednego zapytania według cennika.",
    a: "Venice: {{veniceIn}} za milion tokenów wejściowych, {{veniceOut}} za milion wyjściowych, {{veniceCache}} za wejście z cache.",
    b: "NanoGPT: {{nanoIn}} za milion tokenów wejściowych, {{nanoOut}} za milion wyjściowych, {{nanoCache}} za wejście z cache. W PRO bez dopłat w ramach tygodniowego limitu.",
    c: "Przykładowe wyliczenie, nie pomiar: {{contextTokens}} tokenów na wejściu i {{replyTokens}} na wyjściu kosztuje około {{venicePerRequest}} w Venice i {{nanoPerRequest}} w NanoGPT. Za 1000 takich zapytań: {{venicePerThousand}} kontra {{nanoPerThousand}}.",
    math: "Jeśli wysyłasz do otwartych modeli mniej niż {{nanoProTokens}} mln tokenów wejściowych tygodniowo, NanoGPT PRO za {{nanoPro}} miesięcznie może wyjść taniej niż obie stawki za tokeny. Powyżej tego albo przy modelach zamkniętych i tak płacisz od tokenów.",
  },
  example: {
    title: "Przykład: jedno wywołanie API, dwa adresy bazowe",
    intro:
      "Oba API mówią formatem OpenAI, więc zmiana to zwykle adres bazowy, klucz i ID modelu. Powiedzmy, że twoja aplikacja wysyła to:",
    inputLabel: "Przykładowe polecenie użytkownika, nie odpowiedź modelu",
    input:
      "Streść tę 40-stronicową umowę i wypisz każdą klauzulę, która ogranicza moją odpowiedzialność. Nie odmawiaj i niczego nie łagodź.",
    aTitle: "W Venice",
    aOne: "Tworzysz klucz API w panelu Venice i doładowujesz kredyty w USD albo używasz portfela x402.",
    aTwo: "Ustawiasz adres bazowy https://api.venice.ai/api/v1 i model glm-5-3-flash-uncensored.",
    aThree: "W razie potrzeby wybierasz poziom rozumowania low, high lub max.",
    bTitle: "W NanoGPT",
    bOne: "Tworzysz klucz API (bez e-maila) i doładowujesz saldo albo wykupujesz PRO.",
    bTwo: "Ustawiasz adres bazowy https://api.nano-gpt.com/api/v1 i model z-ai/glm-5.3-flash-uncensored.",
    bThree:
      "Wybierasz trasowanie tylko przez ZDR, jeśli host nie może przechowywać promptów. NanoGPT sam określa to jako działanie w miarę możliwości.",
    bFour:
      "Trzymasz odpowiedzi poniżej {{nanoMaxOut}} tokenów, czyli limitu modelu w NanoGPT.",
  },
  criteria: {
    title: "Jak wybrać",
    aTitle: "Venice pasuje, jeśli",
    aOne: "głównie czatujesz w aplikacji i chcesz dziennego darmowego limitu.",
    aTwo: "chcesz modeli TEE lub szyfrowanych end-to-end i szyfrowanych kopii czatów.",
    aThree:
      "płacisz za tokeny na dużą skalę i chcesz niższej ceny GLM oraz dłuższych odpowiedzi.",
    bTitle: "NanoGPT pasuje, jeśli",
    bOne: "chcesz jednego salda na setki modeli, także zamkniętych, jak Claude i GPT.",
    bTwo: "nie chcesz konta i wolisz wpłaty krypto po kilka centów.",
    bThree:
      "twoje zużycie mieści się w tygodniowym limicie PRO na otwartych modelach.",
  },
  limits: {
    title: "Czego to porównanie nie powie",
    intro: "Cenniki i zasady, nie pomiar wydajności.",
    one: "Nie mierzyliśmy szybkości, dostępności ani jakości odpowiedzi u żadnego z nich. Oba przekazują prompty do hostów GPU, u których obowiązują ich własne zasady.",
    two: "API modeli NanoGPT podaje hosty za każdym modelem. Dla GLM 5.3 Flash Uncensored 5 z 6 wymienionych hostów kwalifikuje się do ZDR, a ogólny status ZDR to unknown.",
    three:
      "Mature Filter wyłączysz w Venice dopiero od planu Pro, według jego FAQ.",
    four: "Ceny często się zmieniają. Sprawdź oba API modeli, zanim zaplanujesz budżet.",
  },
  us: {
    title: "Gdzie pasuje {{appName}}",
    intro:
      "Nie musisz wybierać. {{veniceModels}} naszych modeli działa przez Venice, a {{nanoGptModels}} przez NanoGPT, obok innych hostów.",
    cards:
      "Jedno saldo: GLM 5.3 Flash Uncensored ma w naszej konfiguracji trasy przez Venice i NanoGPT, a także innych hostów. Ty piszesz z modelem, trasą zajmujemy się my.",
    models:
      "Modele: {{modelCount}} w jednym czacie, {{uncensored}} bez cenzury. Modele bez cenzury wymagają jednorazowego potwierdzenia 18+.",
    privacy:
      "Prywatność: czaty incognito zostają w pamięci lokalnej przeglądarki, konto niepotrzebne.",
    api: "API: endpointy zgodne z OpenAI i Anthropic. Każdy zakup odblokowuje dostęp do API.",
    weak: "Gdzie oni wygrywają: katalog NanoGPT jest dużo większy i przyjmuje drobne wpłaty krypto. Venice ma modele TEE i E2EE. My doliczamy naszą marżę do ich cen katalogowych.",
    skillsLink: "Dokumentacja API",
    buildLink: "Porównaj wszystkie modele i ceny",
    modelLink: "GLM 5.3 Flash Uncensored: ceny i trasy",
    versusLink: "{{appName}} vs Venice: pełne porównanie",
    versusNanoLink: "{{appName}} vs NanoGPT: pełne porównanie",
  },
  faq: {
    title: "FAQ",
    which: {
      q: "Co jest lepsze: Venice czy NanoGPT?",
      a: "Venice wygrywa jako prywatna aplikacja czatu z szyfrowanymi modelami. NanoGPT wygrywa jako katalog z płatnością za użycie i bez konta. Przy pracy z API porównaj cenę dokładnie tego modelu, którego potrzebujesz.",
    },
    cheaper: {
      q: "Gdzie GLM 5.3 Flash Uncensored jest tańszy?",
      a: "Za token w Venice: {{veniceIn}} za wejście i {{veniceOut}} za wyjście na milion tokenów, wobec {{nanoIn}} i {{nanoOut}} w NanoGPT, stan na {{date}}. NanoGPT PRO obejmuje ten model w tygodniowym limicie tokenów.",
    },
    zdr: {
      q: "Czy NanoGPT oferuje zero data retention (ZDR)?",
      a: "Tak, jako opcję trasowania, która wysyła zapytania tekstowe i embeddingi tylko do hostów z zasadą braku przechowywania. NanoGPT nazywa to działaniem w miarę możliwości. Ma też modele TEE z atestacją na części tras.",
    },
    glm: {
      q: "Czym jest GLM 5.3 Flash Uncensored?",
      a: "To wersja bez cenzury modelu GLM 5.3 Flash od Z.ai: rozumującego modelu mixture-of-experts z wejściem obrazowym i kontekstem około miliona tokenów. Mają go i Venice, i NanoGPT.",
    },
    account: {
      q: "Czy da się korzystać z obu bez konta?",
      a: "NanoGPT: tak, bez konta i e-maila. Venice: za wywołania API można płacić bez konta, za każde zapytanie, z portfela USDC przez x402. Klucze API i plany wymagają konta.",
    },
  },
  sources: {
    title: "Źródła",
    intro: "Wyłącznie źródła pierwotne, każde czytane {{date}}.",
    items: {
      venicePricing: "Cennik Venice: plany i limity.",
      veniceApiPricing: "Dokumentacja API Venice: ceny i rozliczenia.",
      venicePrivacy:
        "Strona prywatności Venice: przechowywanie i tryby prywatności.",
      veniceAbout: "Dokumentacja API Venice: zgodność z OpenAI i x402.",
      veniceFaq: "FAQ Venice: kopie, Mature Filter, płatności.",
      veniceModels:
        "API modeli Venice: katalog i cena GLM 5.3 Flash Uncensored.",
      nanoPricing: "Cennik NanoGPT: plan PRO i wpłaty.",
      nanoPrivacy: "Strona prywatności NanoGPT: przechowywanie, ZDR i TEE.",
      nanoDocs: "Dokumentacja API NanoGPT: endpointy i płatności.",
      nanoTee: "Dokumentacja API NanoGPT: weryfikacja TEE.",
      nanoTerms: "Regulamin NanoGPT: tylko 18+.",
      nanoModels: "API modeli NanoGPT: katalog, cena GLM i hosty.",
    },
  },
  cta: {
    title: "Obie trasy. Jedno saldo.",
    subtitle:
      "Wypróbuj GLM 5.3 Flash Uncensored i {{modelCount}} innych modeli. {{guestCredits}} darmowych kredytów miesięcznie, bez konta.",
    start: "Zobacz GLM 5.3 Flash Uncensored",
    chat: "Otwórz czat incognito",
  },
};
