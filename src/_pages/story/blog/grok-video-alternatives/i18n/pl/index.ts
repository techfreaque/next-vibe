import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Alternatywy dla Grok Imagine do wideo | {{appName}}",
    description:
      "Grok Imagine vs Wan 3.0, Seedance, Hailuo i Veo: kto przyjmie pierwszą i ostatnią klatkę, referencje, długie ujęcia lub edycję. Czy Wan 3.0 jest bez cenzury?",
    category: "Przewodnik po mediach",
    imageAlt: "Grok Imagine obok alternatyw, porównanie według kontroli",
    keywords:
      "alternatywa dla Grok do wideo, alternatywa Grok Imagine, Grok wideo alternatywa, Wan 3.0 bez cenzury, Wan 3.0 uncensored, AI wideo pierwsza i ostatnia klatka, AI wideo obraz referencyjny, Seedance vs Grok, {{appName}}",
  },
  hero: {
    backToBlog: "Wróć do bloga",
    category: "Przewodnik po mediach",
    readTime: "9 min czytania",
    title:
      "Alternatywy dla Grok Imagine do wideo: który model daje jaką kontrolę",
    subtitle:
      "Co Grok Imagine potrafi w xAI, co potrafi u nas, i {{count}} alternatyw ułożonych według kontroli, której naprawdę potrzebujesz.",
  },
  intro: {
    lead: "Kto szuka alternatywy dla Groka do wideo, zwykle brakuje mu jednej rzeczy: ustalenia ostatniej klatki, dłuższego ujęcia, referencji, która utrzyma twarz, albo edycji klipu, który już ma. Część z tego Grok Imagine oferuje we własnym API xAI. Ten przewodnik pokazuje, które inne modele wideo to mają i które z nich działają dziś na {{appName}}.",
    p2: "Najpierw: co oferuje Grok Imagine według dokumentacji xAI. Potem tabela na żywo z {{grokName}} i {{count}} alternatywami z naszego rejestru, porównanie funkcji jedna po drugiej, przykładowe wejście i prosta odpowiedź na najczęściej wyszukiwane pytanie: czy Wan 3.0 jest bez cenzury?",
  },
  grok: {
    title: "Co Grok Imagine potrafi w xAI",
    intro: "Z dokumentacji API xAI. Nie wszystko działa u każdego dostawcy.",
    modes:
      "Tekst na wideo, obraz na wideo (obraz staje się pierwszą klatką) i referencje na wideo: do 14 obrazów referencyjnych w grok-imagine-video-1.5, do 7 w modelu klasycznym.",
    frames:
      "W modelach 1.5: ostatnia klatka, pierwsza i ostatnia klatka oraz do 4 klatek kluczowych w wybranych momentach. Model klasyczny odrzuca ostatnie klatki i klatki kluczowe.",
    reference:
      "Dźwięk referencyjny: do 3 gotowych głosów. Własny dźwięk tylko dla zaufanych partnerów.",
    edit: "Edycja i wydłużanie działają w klasycznym grok-imagine-video. Edytuje klipy do 8,7 sekundy i oddaje najwyżej 720p. Wydłużenie dodaje od 2 do 10 sekund.",
    specs:
      "Klipy od 1 do 15 sekund, od 480p do 1080p, 9 proporcji obrazu, domyślnie ze ścieżką dźwiękową. Brak parametru kamery czy ruchu: ruch wynika z promptu.",
    hereFirstOnly:
      "Na {{appName}} {{grokName}} działa przez trasę, która przyjmuje tylko pierwszą klatkę, do {{grokMax}} sekund. Ostatnie klatki, klatki kluczowe, referencje z wielu obrazów, edycja i wydłużanie to funkcje API xAI, których dla Groka nie przekazujemy. Alternatywy poniżej dają pierwszą i ostatnią klatkę, długie ujęcia i edycję z tego samego salda.",
    hereBookends:
      "Na {{appName}} {{grokName}} przyjmuje pierwszą i ostatnią klatkę, do {{grokMax}} sekund. Klatki kluczowe, referencje z wielu obrazów, edycja i wydłużanie to funkcje API xAI, których dla Groka nie przekazujemy.",
  },
  table: {
    title: "Grok Imagine i {{count}} alternatyw w jednym miejscu",
    intro:
      "Dane na żywo z naszego rejestru wideo. Kliknij nazwę, żeby zobaczyć stronę modelu.",
    colModel: "Model",
    colFirst: "Pierwsza klatka",
    colLast: "Ostatnia klatka",
    colFootage: "Edytuje nagrania",
    colAudio: "Własny dźwięk",
    colMax: "Najdłuższy klip",
    colPrice: "Jeden klip",
    yes: "Tak",
    no: "Nie",
    seconds: "{{seconds}} s",
    clip: "{{price}} ({{seconds}} s)",
    footnote:
      "Kolumny klatek, nagrań i dźwięku pokazują, co nasze trasy przekazują dziś, a nie każdą funkcję laboratorium. Jeden klip to domyślna długość zapytania, z naszą marżą. Najdłuższy klip to maksimum na jedno zapytanie.",
  },
  controls: {
    title: "Wybierz według potrzebnej kontroli",
    intro: "Sześć funkcji, których brakuje w Groku. Kto je ma.",
    bookendsTitle: "Pierwsza i ostatnia klatka",
    bookends:
      "Tutaj {{bookendNames}} przyjmują pierwszą i ostatnią klatkę. Ty ustalasz, gdzie ujęcie się zaczyna i kończy, model dopowiada ruch pomiędzy. Grok Imagine 1.5 robi to w API xAI, nie przez naszą trasę.",
    longTitle: "Długie ujęcia w jednym kawałku",
    long: "Najdłuższy pojedynczy klip tutaj: {{longestName}}, do {{longestSeconds}} sekund. Modele do długich ujęć na tej liście: {{longNames}}. Grok Imagine kończy na 15 sekundach.",
    referenceTitle: "Referencje dla twarzy, stylu i głosu",
    reference:
      "Co dokumentują laboratoria: Grok Imagine 1.5 przyjmuje do 14 obrazów referencyjnych. Alibaba podaje dla Wan 3.0 wiele obrazów, wideo i nagrań audio jako referencje. API H3 od MiniMax przyjmuje do 9 obrazów, 3 wideo i 3 nagrań audio jako referencje, ale nie razem z trybem obraz na wideo. ByteDance podaje, że Seedance 2.0 używa obrazów, dźwięku i wideo jako referencji.",
    referenceHere:
      "Tutaj generator wideo przyjmuje pliki referencyjne: obraz, klip albo dźwięk. Na trasach przez OpenRouter przekazujemy je jako referencję, a model sam decyduje, jak je wykorzysta. Nie prowadzimy jeszcze zestawienia dla każdego modelu, więc najpierw przetestuj krótki, tani klip. Jeśli ustawisz też pierwszą lub ostatnią klatkę, klatki mają pierwszeństwo, a zadanie idzie jako obraz na wideo.",
    motionTitle: "Kamera i ruch",
    motion:
      "Żadne z przeczytanych API nie ma parametru ścieżki kamery. Ruch wynika z promptu: nazwij ruch, tempo i kierunek. ByteDance podaje, że Seedance 2.0 potrafi przejąć ruch kamery z wideo referencyjnego.",
    editTitle: "Zmiana klipu, który już masz",
    edit: "{{editNames}} przyjmują istniejące nagranie jako wejście. Służą do zmiany klipu zamiast generowania nowego.",
    audioTitle: "Dźwięk w tym samym przebiegu",
    audio:
      "{{audioNames}} mogą oddać dźwięk razem z wideo. Grok Imagine w xAI domyślnie dodaje ścieżkę dźwiękową.",
  },
  example: {
    title: "Przykład: ujęcie z pierwszą i ostatnią klatką",
    intro: "Zadanie z ustalonymi obiema klatkami, zapisane jako wejście.",
    filename: "ujecie-dwie-klatki.txt",
    prompt:
      "Pierwsza klatka: zdjęcie pustego portu o świcie (twój plik)\nOstatnia klatka: ten sam port z czerwoną łodzią rybacką przy pomoście (twój plik)\nPrompt: Powolny najazd z końca pomostu. Czerwona łódź rybacka wpływa z lewej i cumuje. Mewy, lekki wiatr, spokojna woda. Bez ludzi w kadrze.\nDługość: 8 sekund. Proporcje: 16:9.",
    step1:
      "Otwórz generator wideo i wybierz model z odpowiedzią Tak w obu kolumnach klatek.",
    step2: "Wgraj oba zdjęcia jako pierwszą i ostatnią klatkę, wklej prompt.",
    step3:
      "Szkicuj w najkrótszej długości na najtańszym pasującym modelu, potem wyrenderuj najlepszą wersję.",
    illustrative:
      "To przykładowe wejście napisane przez nas. Nie pokazujemy wygenerowanego klipu: wynik zależy od modelu i uruchomienia.",
  },
  wan: {
    title: "Czy Wan 3.0 jest bez cenzury?",
    intro: "Nie. Oto dlaczego, w trzech faktach.",
    weights:
      "Wan 3.0 jest dostępny tylko przez API. Alibaba udostępnia go w Model Studio jako wan3.0-video i wan3.0-video-prime: od 2 do 30 sekund, do 1080p, z dźwiękiem.",
    open: "Wag Wan 3.0 nie da się pobrać. Na GitHubie Wan-Video od Alibaby {{date}} nie ma repozytorium Wan 3.0. Najnowszy otwarty model generujący Wan to Wan 2.2 na licencji Apache 2.0.",
    here: "Wan 3.0 działa tutaj przez hostowaną trasę, do {{wanMax}} sekund, z pierwszą i ostatnią klatką oraz dźwiękiem. Jak każdy model wideo u nas, stoi za moderacją swojego dostawcy.",
    callout:
      "Bez cenzury na {{appName}} oznacza modele czatu i obrazów. Wideo działa na modelach mainstreamowych z filtrami ich dostawców, także Wan 3.0. Bez moderacji hosta działają tylko otwarte wagi na własnym sprzęcie.",
  },
  limits: {
    title: "Ograniczenia bez owijania w bawełnę",
    intro: "Warto wiedzieć, zanim wydasz kredyty.",
    filters:
      "Każdy model wideo tutaj pochodzi z mainstreamowego laboratorium i działa za moderacją swojego dostawcy. Treści seksualne, prawdziwe osoby publiczne, nieletni i drastyczna przemoc mogą zostać odrzucone po drodze. Nieudane zadanie nic nie kosztuje.",
    reference:
      "Pliki referencyjne muszą być dostępne dla dostawcy. Link do strony internetowej albo zablokowanego hosta nie zadziała.",
    time: "Jeden klip powstaje od około minuty do kilku minut.",
    changes:
      "API wideo zmieniają się szybko. Funkcje laboratoriów powyżej sprawdziliśmy {{date}}. Zanim na czymś zbudujesz, zajrzyj do dokumentacji.",
  },
  faq: {
    title: "FAQ",
    best: {
      q: "Jaka jest najlepsza alternatywa dla Groka do wideo?",
      a: "Ta, która ma brakującą ci kontrolę. Pierwsza i ostatnia klatka: {{bookendNames}}. Długie ujęcia: {{longestName}}, do {{longestSeconds}} sekund. Edycja istniejących klipów: {{editNames}}. Wszystkie działają na jednym saldzie {{appName}}.",
    },
    bookends: {
      q: "Czy jest alternatywa dla Grok Imagine z pierwszą i ostatnią klatką?",
      a: "Tak. Tutaj {{bookendNames}} przyjmują obie. Grok Imagine 1.5 obsługuje to we własnym API xAI.",
    },
    here: {
      q: "Czy mogę używać Grok Imagine do wideo na {{appName}}?",
      a: "Tak. {{grokName}} działa tutaj, do {{grokMax}} sekund, z obrazem jako pierwszą klatką. Klatki kluczowe, referencje z wielu obrazów, edycja i wydłużanie to funkcje xAI, których dla Groka nie przekazujemy.",
    },
    wan: {
      q: "Czy Wan 3.0 jest bez cenzury?",
      a: "Nie. Wan 3.0 to hostowany model API od Alibaby bez publicznych wag. Każdy dostawca uruchamia go za moderacją, my też. Bez cenzury na {{appName}} oznacza modele czatu i obrazów.",
    },
    local: {
      q: "Czy mogę uruchomić Wan 3.0 lokalnie?",
      a: "Według stanu na {{date}} nie: na GitHubie Wan-Video od Alibaby nie ma wag Wan 3.0. Najnowszy otwarty model generujący Wan to Wan 2.2 na licencji Apache 2.0.",
    },
    reference: {
      q: "Który model wideo przyjmuje wideo referencyjne?",
      a: "W API laboratoriów: Wan 3.0 i MiniMax H3 przyjmują wideo referencyjne, a według ByteDance Seedance 2.0 przejmuje z niego ruch kamery. U nas klipy referencyjne przechodzą na trasach OpenRouter. Testuj krótkim klipem, bo zestawienia dla każdego modelu jeszcze nie prowadzimy.",
    },
    compareLink: "Wszystkie generatory wideo AI u nas w porównaniu",
    grokChatLink: "Alternatywy dla Groka do czatu",
    imageLink: "Niecenzurowany generator obrazów AI: modele i ceny na żywo",
  },
  sources: {
    title: "Źródła",
    intro:
      "Fakty zewnętrzne na tej stronie, sprawdzone {{date}}. Obsługa klatek, długości klipów i ceny pochodzą z naszego rejestru wideo.",
    xaiGeneration:
      "Dokumentacja xAI, generowanie wideo: modele, od 1 do 15 sekund, rozdzielczości, proporcje, ostatnia klatka i klatki kluczowe w 1.5, dźwięk domyślnie, edycja i wydłużanie.",
    xaiReference:
      "Dokumentacja xAI, referencje na wideo: do 14 obrazów referencyjnych w 1.5, 7 w modelu klasycznym, gotowe głosy referencyjne.",
    wanDocs:
      "Alibaba Cloud Model Studio, generowanie wideo: wan3.0-video i wan3.0-video-prime, pierwsza i ostatnia klatka, referencje, od 2 do 30 sekund, dźwięk.",
    wanGithub:
      "Wan-Video na GitHubie: otwarte repozytoria do Wan 2.2 (Apache 2.0), bez Wan 3.0.",
    minimax:
      "Dokumentacja API MiniMax, generowanie wideo V2: pierwsza i ostatnia klatka, do 9 obrazów, 3 wideo i 3 nagrań audio jako referencje.",
    seedance:
      "ByteDance Seed, Seedance 2.0: referencje obrazu, dźwięku i wideo dla gry, światła, cienia i ruchu kamery.",
    openrouter:
      "Dokumentacja OpenRouter, generowanie wideo: obrazy klatek i wejścia referencyjne, klatki mają pierwszeństwo.",
    own: "Nasza strona: rejestr modeli wideo oraz logika tras i rozliczeń generatora, czytane na żywo przy renderowaniu tej strony.",
  },
  cta: {
    title: "Wybierz kontrolę. Nakręć ujęcie.",
    subtitle:
      "Każdy model z tabeli działa w generatorze wideo na jednym saldzie. Szkicuj tanio, renderuj najlepszą wersję.",
    create: "Otwórz generator wideo",
    models: "Porównaj wszystkie modele",
  },
};
