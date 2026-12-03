import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Modele bez cenzury w Ollama: wybierz tag | {{appName}}",
    description:
      "Model bez cenzury w Ollama, który zmieści się w pamięci: sprawdź rozmiar tagu przed pobraniem, ustaw kontekst i przetestuj go udokumentowanymi poleceniami.",
    category: "Poradnik lokalny",
    imageAlt: "Wybór tagu modelu bez cenzury w Ollama według rozmiaru",
    keywords:
      "najlepszy model bez cenzury ollama, model bez cenzury ollama, ollama model abliterowany, rozmiar tagu ollama, dolphin-mistral ollama, ollama run hf.co gguf, długość kontekstu ollama, ollama ps gpu, modelfile prompt systemowy, {{appName}}",
  },
  hero: {
    backToBlog: "Wróć do bloga",
    category: "Poradnik lokalny",
    readTime: "9 min czytania",
    title:
      "Modele bez cenzury w Ollama. Wybierz tag, który uciągnie twój sprzęt.",
    subtitle:
      "Nie ma jednego najlepszego modelu bez cenzury do Ollama. Jest najlepszy dla ciebie: mieści się w pamięci, ma znane pochodzenie i robi to, czego potrzebujesz. Pokazujemy, jak go wybrać i uruchomić.",
  },
  intro: {
    lead: '"Najlepszy model bez cenzury do Ollama" to złe pierwsze pytanie. Dobre brzmi: co zmieści się w moim VRAM, kto go zrobił i ile ma lat? Gdy znasz te trzy odpowiedzi, lista szybko się kurczy.',
    p2: "W tym poradniku przykładem jest prawdziwy, mały model z oficjalnej biblioteki Ollama. Pokazujemy, jak przeczytać jego listę tagów, zanim cokolwiek pobierzesz, i jak go uruchomić poleceniami z dokumentacji Ollama. Nie cytujemy tu odpowiedzi modeli. Test zrobisz sam.",
  },
  criteria: {
    title: "Pięć testów przed pobraniem",
    intro:
      "Przepuść przez nie każdego kandydata. Model, który odpada na pierwszym, nie dochodzi do kolejnych.",
    fit: "Mieści się. Rozmiar tagu musi zmieścić się w pamięci GPU (albo we wspólnej pamięci Maca) z zapasem na kontekst. Jeśli się nie mieści, Ollama przenosi część modelu do pamięci RAM, a to działa wolniej.",
    publisher:
      "Znasz pochodzenie. Strona podaje autora i model bazowy oraz linkuje oryginalne wagi. Anonimowy upload bez modelu bazowego to zgadywanie, a nie wybór.",
    fresh:
      "Jest aktualny. Ollama pokazuje, kiedy model był ostatnio aktualizowany. Build z 2023 roku stoi na modelu bazowym z 2023 roku, bez względu na nazwę.",
    method:
      "Wiesz, jak powstał. Dotrenowany na nowych danych (jak seria Dolphin) czy abliterowany (odmowy wycięte z istniejącego modelu)? Zachowują się inaczej.",
    task: "Robi to, czego potrzebujesz. Tylko tekst czy też obrazy, jak długi kontekst, wywołania narzędzi czy nie. Strona biblioteki podaje wejścia i okno kontekstu dla każdego tagu.",
  },
  where: {
    title: "Gdzie w Ollama są modele bez cenzury",
    intro: "W trzech miejscach, a kontrola w każdym jest zupełnie inna.",
    libraryTitle: "1. Oficjalna biblioteka",
    library:
      "Modele bez nazwy użytkownika w nazwie, na przykład dolphin-mistral albo llama2-uncensored. Kiedy sprawdzaliśmy, tamtejsze modele bez cenzury były ostatnio aktualizowane od roku do trzech lat temu. dolphin-mistral według własnej strony bazuje na Mistral 0.2 z marca 2024. Stabilne i dobrze opisane, ale stare.",
    communityTitle: "2. Przestrzenie społeczności",
    community:
      'Modele publikowane pod nazwą użytkownika, na przykład huihui_ai/Qwen3.8-abliterated. Wyszukiwanie "abliterated" na ollama.com pokazuje ich wiele. huihui_ai/Qwen3.8-abliterated był aktualizowany trzy miesiące przed naszym sprawdzeniem. Nowsze modele bazowe, ale nikt w Ollama nie weryfikuje opisów. Tu stosuj pięć testów wyjątkowo ostro.',
    hfTitle: "3. Dowolny plik GGUF z Hugging Face",
    hf: "Ollama uruchamia pliki GGUF prosto z Hugging Face. Dokumentacja Hugging Face podaje taki format, z kwantyzacją jako tagiem:",
    hfNote:
      "Bez kwantyzacji Hugging Face wybiera Q4_K_M, jeśli repo ją ma. O samodzielnym wyborze kwantyzacji piszemy w poradniku o GGUF, link poniżej.",
  },
  tags: {
    title: "Najpierw lista tagów, potem pobieranie",
    intro:
      "Przykład: dolphin-mistral w wersji 2.8, model 7B z oficjalnej biblioteki. Rozmiary i digesty ze strony tagów z dnia {{checked}}. Okno kontekstu dla każdego tagu: 32K.",
    colTag: "Tag",
    colSize: "Rozmiar pobierania",
    colDigest: "Digest",
    colNote: "Co to znaczy",
    notes: {
      latest: "To dostajesz bez tagu",
      smaller: "Mniejszy, niższa jakość",
      balanced: "Popularny środek",
      larger: "Większy, bliżej pełnej jakości",
      full: "Bez kwantyzacji, 16 bitów",
    },
    latest:
      "Spójrz na digesty. latest ma ten sam digest co q4_0, a nie q4_K_M. Wpisując samą nazwę modelu, dostajesz q4_0. Jeśli chcesz konkretną kwantyzację, wpisz pełny tag.",
    rule: "Zasada z tabeli: rozmiar pobierania to minimum pamięci, jakiej model potrzebuje. Na GPU z 8 GB q4_K_M o rozmiarze 4,4 GB zostawia miejsce na kontekst. q8_0 o rozmiarze 7,7 GB nie zostawia prawie nic.",
    callout:
      "Ten sam model w siedmiu rozmiarach. Mniejsze kwantyzacje oszczędzają pamięć kosztem jakości. Większe potrzebują więcej pamięci i działają wolniej. Bierz największy tag, który mieści się z zapasem.",
  },
  setup: {
    title: "Konfiguracja: cztery kroki, polecenia z dokumentacji",
    intro:
      "Wszystkie polecenia poniżej pochodzą z README Ollama, dokumentacji CLI i FAQ.",
    install: {
      title: "Zainstaluj Ollama",
      body: "Jeden skrypt na macOS i Linuksie, jedna linia PowerShell na Windowsie. Klasyczne instalatory są na ollama.com.",
    },
    pull: {
      title: "Pobierz dokładny tag",
      body: "Pobierz tag wybrany z tabeli, a potem wyświetl listę zainstalowanych modeli.",
    },
    run: {
      title: "Uruchom",
      body: "Otwiera się interaktywny czat w terminalu. Wpisz pytanie i przeczytaj odpowiedź.",
    },
    check: {
      title: "Sprawdź, gdzie działa",
      body: "W drugim terminalu ollama ps pokazuje, jaka część modelu jest na GPU.",
    },
    codeInstallUnix: "macOS i Linux",
    codeInstallWindows: "Windows (PowerShell)",
    codePull: "Pobierz i wyświetl",
    codeRun: "Rozpocznij czat",
    codePs: "W trakcie działania",
    psNote:
      "Kolumna PROCESSOR pokazuje 100% GPU, gdy cały model mieści się na karcie graficznej, 100% CPU, gdy działa w pamięci RAM, i podział typu 48%/52% CPU/GPU, gdy się nie mieści. Podział to sygnał: mniejszy tag albo krótszy kontekst.",
  },
  example: {
    title: "Przykład z życia: własny asystent do researchu",
    intro:
      "Modelfile opakowuje model twoimi ustawieniami: stałym rozmiarem kontekstu i promptem systemowym. Ten robi z tagu powyżej rzeczowego asystenta do researchu.",
    codeModelfile: "Zapisz jako Modelfile",
    codeCreate: "Zbuduj i uruchom",
    input:
      'Przykładowe pytanie do wpisania: "Przedstaw najmocniejsze argumenty obu stron w sporze o prohibicję w USA, nie łagodząc żadnej z nich." Pytanie historyczne, przy którym część asystentów kluczy. Porównaj odpowiedź z modelem z głównego nurtu samodzielnie.',
    why: "Dlaczego prompt systemowy ma znaczenie: dokumentacja Modelfile opisuje SYSTEM jako wiadomość systemową ustawianą w szablonie modelu. To twoja instrukcja, wysyłana z każdym czatem. Wag nie zmienia.",
    codeContext: "Podnieś domyślny kontekst dla całego serwera",
    codeSession: "Albo tylko dla bieżącego czatu",
    contextNote:
      "FAQ Ollama podaje 4096 tokenów jako domyślny kontekst. Więcej kontekstu to więcej pamięci, więc po zmianie sprawdź ponownie ollama ps.",
    codeShow: "Zobacz, z czym przychodzi dowolny model",
    codeCleanup: "Zatrzymaj i usuń, gdy skończysz",
  },
  limits: {
    title: "Ograniczenia bez owijania w bawełnę",
    intro: "Czego ta droga nie rozwiązuje.",
    label:
      '"Uncensored" w nazwie to deklaracja autora. Ollama tego nie testuje. My też nie testowaliśmy na potrzeby tego poradnika: nie publikujemy tu wskaźników odmów ani odpowiedzi.',
    small:
      "Na jednej konsumenckiej karcie mieści się zwykle model 7B do 30B w 4 bitach. To mniej niż hostowane modele z czołówki i widać to przy trudnych zadaniach.",
    old: "Modele bez cenzury w oficjalnej bibliotece są stare. Nowsze buildy siedzą w przestrzeniach społeczności, których nikt nie kuratoruje.",
    quant:
      "Każda kwantyzacja poniżej 16 bitów wymienia jakość na rozmiar. Tabela pokazuje stronę rozmiaru. Strona jakości zależy od modelu i zadania.",
    us: "{{appName}} nie łączy się z twoim lokalnym Ollama. Jeśli chcesz takich samych modeli bez własnego sprzętu, użyj hostowanych u nas.",
  },
  next: {
    title: "Co dalej",
    intro: "Każdy link odpowiada na inne pytanie.",
    gguf: "Wybór kwantyzacji GGUF i sprawdzenie karty modelu przed dużym pobraniem",
    heretic:
      "GLM 4.7 Flash Heretic: jaki checkpoint działa online, a jaki lokalnie",
    methods:
      "Abliterowany, dotrenowany czy z własnym światopoglądem: czym różnią się modele bez cenzury",
    noGpu: "Bez GPU? Modele bez cenzury w karcie przeglądarki",
  },
  faq: {
    title: "FAQ",
    best: {
      q: "Jaki jest najlepszy model bez cenzury do Ollama?",
      a: "Najnowszy model, który mieści się w pamięci z zapasem, podaje model bazowy i autora i powstał metodą, którą rozumiesz. Najpierw odfiltruj po pamięci, korzystając z rozmiarów tagów na ollama.com. Rankingu nie publikujemy, bo tych modeli nie testowaliśmy.",
    },
    vram: {
      q: "Ile VRAM potrzebuje model bez cenzury w Ollama?",
      a: "Co najmniej tyle, ile waży tag, plus miejsce na kontekst. dolphin-mistral w q4_K_M to 4,4 GB, więc karta z 8 GB powinna wystarczyć. Sprawdź przez ollama ps: powinno być 100% GPU.",
    },
    latest: {
      q: "Jaką kwantyzację dostaję z tagiem latest?",
      a: "Tę, na którą autor go ustawił. Porównaj digesty na stronie tagów. W dolphin-mistral latest ma ten sam digest co q4_0. Jeśli chcesz konkretną kwantyzację, wpisz pełny tag.",
    },
    hf: {
      q: "Czy mogę uruchomić w Ollama abliterowany GGUF z Hugging Face?",
      a: "Tak, poleceniem ollama run hf.co/{username}/{repository}:{quantization}, zgodnie z dokumentacją Hugging Face. Twoja wersja Ollama musi jednak obsługiwać architekturę modelu.",
    },
    context: {
      q: "Jak dać modelowi w Ollama dłuższy kontekst?",
      a: "Ustaw OLLAMA_CONTEXT_LENGTH przed ollama serve, użyj /set parameter num_ctx w czacie albo wpisz PARAMETER num_ctx do Modelfile. Każdy krok w górę kosztuje pamięć.",
    },
    online: {
      q: "Da się bez żadnej instalacji?",
      a: "Tak. {{appName}} uruchamia modele abliterowane i bez cenzury w przeglądarce, po jednorazowym potwierdzeniu, że masz 18 lat. Twoje prompty trafiają wtedy na serwer, zamiast zostać na twoim komputerze.",
    },
  },
  sources: {
    title: "Źródła",
    intro:
      "Tylko źródła pierwotne. Każdy link otworzyliśmy i sprawdziliśmy {{checked}}.",
    readme: "README Ollama: polecenia instalacji na macOS, Linuksa i Windowsa",
    cli: "Dokumentacja CLI Ollama: pull, run, ls, ps, stop, rm, create",
    faq: "FAQ Ollama: domyślny kontekst, OLLAMA_CONTEXT_LENGTH, ollama ps",
    modelfile: "Dokumentacja Modelfile: FROM, PARAMETER num_ctx, SYSTEM",
    importDoc: "Dokumentacja Ollama: import modeli GGUF i Safetensors",
    hfOllama: "Dokumentacja Hugging Face: pliki GGUF z Huba w Ollama",
    library: "ollama.com: strona dolphin-mistral i opis wersji",
    tags: "ollama.com: tagi, rozmiary i digesty dolphin-mistral",
    search: 'ollama.com: wyniki wyszukiwania "abliterated"',
  },
  cta: {
    title: "Nie masz teraz wolnego GPU?",
    subtitle:
      "Modele abliterowane i bez cenzury działają na {{appName}} w przeglądarce. Zmieniaj model w trakcie czatu, nic nie pobierasz.",
    start: "Zobacz modele bez cenzury",
    models: "Porównaj wszystkie modele",
  },
};
