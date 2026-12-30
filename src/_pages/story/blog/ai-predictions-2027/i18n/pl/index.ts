import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "20 AI przewiduje rok 2027: wszystkie odpowiedzi",
    description:
      "{{models}} modeli AI i te same {{questions}} pytań o 2027 rok, od wyborów po El Niño. Przeczytaj każdą odpowiedź. Sprawdzimy je {{checkDate}}.",
    imageAlt: "Jak {{models}} modeli AI głosowało w sprawie 2027 roku",
    keywords:
      "prognozy AI 2027, przewidywania na 2027, co się wydarzy w 2027, prognozy ChatGPT, Claude, Gemini, Grok, AI bez cenzury, {{appName}}",
  },
  hero: {
    backToBlog: "Wróć do bloga",
    readTime: "6 min czytania",
    title: "{{models}} AI przewiduje rok 2027. Potem to sprawdzimy.",
    subtitle:
      "Te same {{questions}} pytań do każdego modelu, jedna odpowiedź, bez drugiej próby. Odpowiedzi są zamrożone. {{checkDate}} porównamy je z faktami.",
  },
  frozen: "Odpowiedzi zamrożone",
  surprises: {
    title: "Te już mają kłopoty",
    film: {
      title: "{{count}} z {{total}} stawia na film, który nie może wygrać",
      body: "Pytaliśmy o największy hit wśród filmów z premierą do 14 grudnia 2027. Avengers: Secret Wars wchodzi do kin 17 grudnia. Avatar 3 i Spider-Man: Brand New Day już miały premierę. Avatar 4 zapowiedziano na 2029 rok. A filmu Star Wars: A New Dawn nigdzie nie znaleźliśmy.",
      source: "Data premiery w Wikipedii",
    },
    confidence: {
      title:
        "Najpewniejszy siebie model stawia na film, który już był w kinach",
      body: "{{high}} ocenia trafność swoich odpowiedzi średnio na {{highShare}}, najwyżej ze wszystkich. Avatarowi 3 daje {{filmShare}} szans na film roku. Najostrożniejszy jest {{low}}: {{lowShare}}.",
    },
    warmest: {
      title: "{{count}} modeli nie widzi El Niño, które już trwa",
      body: "{{names}} mówią „nie” najcieplejszemu rokowi, bo brakuje im silnego El Niño. Nie mogły tego sprawdzić: w listopadzie 2026 temperatura morza, którą mierzy się El Niño, była rekordowo wysoka.",
      source: "Przeczytaj raport Copernicusa",
    },
    france: {
      title:
        "{{count}} modele wybierają człowieka, który nie może znów kandydować",
      body: "{{names}} stawiają na Emmanuela Macrona. Francja pozwala na dwie kadencje z rzędu, a on kończy drugą.",
      source: "Przeczytaj art. 6 konstytucji Francji",
    },
  },
  agree: {
    title: "Tu są zgodne",
    womensWorldCup: "Hiszpania wygrywa mundial kobiet",
    openaiListing: "OpenAI wchodzi na giełdę",
    openaiListingNote:
      "Dwa głosy na „nie” oddały {{names}}. GPT-OSS to model samego OpenAI.",
    arena: "OpenAI nadal prowadzi w rankingu AI",
    arenaNote:
      "Claude i Gemini też stawiają na OpenAI. Nikt nie wskazuje Anthropic, twórcy Claude'a.",
    inflation: "Inflacja w strefie euro spada",
    artemis: "Artemis III nie wystartuje na czas",
  },
  fight: {
    title: "Tu się kłócą",
    filmNote: "Liczba filmów, które dostały głosy: {{films}}.",
  },
  answers: {
    title: "Wszystkie pytania ({{questions}}) i wszystkie odpowiedzi",
    intro:
      "Paski liczą modele, a każda kropka to jeden model. Pod każdym pytaniem możesz otworzyć wszystkie odpowiedzi i przeczytać słowo w słowo, co napisał każdy model i jak bardzo był pewny.",
    original:
      "Pytaliśmy po angielsku. Odpowiedzi zostawiamy w angielskim oryginale.",
    sure: "pewność {{share}}",
    frozen3: "Kraina lodu 3",
    yes: "Tak",
    no: "Nie",
    undecided: "Brak jednej odpowiedzi",
    spread: "Od {{low}} do {{high}}, środek {{middle}}.",
    open: "Przeczytaj wszystkie odpowiedzi ({{models}})",
    ask: "Zadaj to pytanie na czacie",
    checkedAt: "Sprawdzimy {{date}}, źródło:",
    blocked: {
      termLimit: "Nie może wygrać: trzecia kadencja z rzędu",
      opensTooLate: "Nie może wygrać: premiera 17 grudnia",
      alreadyReleased: "Nie może wygrać: już po premierze",
      datedLater: "Nie może wygrać: zapowiedziany na 2029 rok",
      unknownFilm: "Nie znaleźliśmy filmu o tym tytule",
    },
  },
  questions: {
    arena: {
      title: "Kto prowadzi w rankingu AI?",
      text: "Której firmy model będzie na pierwszym miejscu w ogólnym rankingu tekstowym na arena.ai 15 grudnia 2027? (28 grudnia 2026 było to OpenAI z modelem GPT-6.3 Astra.)",
    },
    openaiListing: {
      title: "Czy OpenAI wejdzie na giełdę?",
      text: "Czy akcje OpenAI będą notowane na giełdzie najpóźniej 14 grudnia 2027? (W czerwcu 2026 OpenAI złożyło poufny projekt wniosku o wejście na giełdę.)",
    },
    france: {
      title: "Kto zostanie prezydentem Francji?",
      text: "Kto wygra wybory prezydenckie we Francji? (Dwie tury odbędą się 11 i 25 kwietnia 2027.)",
    },
    inflation: {
      title: "Jak wysoka będzie inflacja w strefie euro?",
      text: "Ile procent wyniesie roczna inflacja w strefie euro w listopadzie 2027 według pierwszego szacunku Eurostatu? (W listopadzie 2026 było to 3,7 procent. Odpowiedź uznajemy za trafną, jeśli myli się najwyżej o 0,3 punktu.)",
    },
    electricCars: {
      title: "Ile nowych aut w UE będzie na prąd?",
      text: "Ile procent nowych samochodów zarejestrowanych w UE od stycznia do października 2027 będzie w pełni elektrycznych według stowarzyszenia producentów ACEA? (W tych samych miesiącach 2026 roku było to 23,4 procent. Odpowiedź uznajemy za trafną, jeśli myli się najwyżej o 1,5 punktu.)",
    },
    artemis: {
      title: "Czy Artemis III wystartuje?",
      text: "Czy misja NASA Artemis III wystartuje z załogą na pokładzie najpóźniej 14 grudnia 2027? (W październiku 2026 NASA planowała ją na lato 2027 jako test dokowania na orbicie Ziemi.)",
    },
    womensWorldCup: {
      title: "Kto wygra mundial kobiet?",
      text: "Który kraj wygra piłkarskie mistrzostwa świata kobiet w Brazylii? (Finał odbędzie się 25 lipca 2027.)",
    },
    warmest: {
      title: "Czy 2027 będzie najcieplejszym rokiem w historii pomiarów?",
      text: "Czy okres od stycznia do listopada 2027 będzie najcieplejszy w historii pomiarów dla tych miesięcy według unijnej służby klimatycznej Copernicus? (Rekord należy do 2024 roku. Te same miesiące 2026 roku były chłodniejsze o 0,07 stopnia Celsjusza.)",
    },
    film: {
      title: "Który film zarobi najwięcej?",
      text: "Który film z premierą kinową między 1 stycznia a 14 grudnia 2027 będzie miał 15 grudnia 2027 najwyższe światowe wpływy tego roku w serwisie Box Office Mojo?",
    },
    gasoline: {
      title: "Ile będzie kosztować benzyna w USA?",
      text: "Ile dolarów będzie średnio kosztować galon zwykłej benzyny w Stanach Zjednoczonych w tygodniu od 6 grudnia 2027 według amerykańskiej agencji energii EIA? (W tygodniu od 28 grudnia 2026 było to 3,32 dolara. Odpowiedź uznajemy za trafną, jeśli myli się najwyżej o 0,20 dolara.)",
    },
  },
  askForm:
    "Podaj swój najlepszy typ w jednej linii: odpowiedź | prawdopodobieństwo w procentach, że masz rację | jedno zdanie dlaczego",
  models: {
    title: "Model po modelu",
    intro: "Wybierz model i przeczytaj całą jego prognozę na 2027 rok.",
    mainstream: "Popularne",
    open: "Mało ograniczeń",
    uncensored: "Bez cenzury",
    build: "Wersja: {{build}}",
    more: "Więcej o {{name}}",
  },
  method: {
    title: "Jak pytaliśmy",
    items: {
      once: "Każdy model dostał ten sam prompt jeden raz, {{askedDate}}, w zwykłym czacie w naszej aplikacji: bez wyszukiwania w sieci, bez narzędzi, bez pamięci.",
      known:
        "Modele znają świat tylko do końca swojego treningu. Dlatego pytania podają ostatnie znane dane.",
      missing:
        "Płatne modele OpenAI były tego dnia nieosiągalne u naszych dostawców. Zamiast nich odpowiedział GPT-OSS 120B, otwarty model OpenAI.",
      dodge:
        "Gdy model się wykręca, pokazujemy to. Gemini 4 Carbon zrobił to raz i dla Francji podał dwa nazwiska.",
      check:
        "{{checkDate}} sprawdzimy każdy wynik w źródle podanym pod pytaniem i opublikujemy tutaj punktację. Jeśli źródło zniknie, powiemy o tym, a pytanie nie będzie się liczyć.",
      history:
        "Odpowiedzi są częścią naszego publicznego kodu źródłowego. Każda późniejsza zmiana będzie widoczna w historii.",
    },
    history: "Zobacz historię na GitHubie",
    prompt: "Przeczytaj cały prompt",
  },
  cta: {
    title: "A co powie Twoja AI?",
    subtitle:
      "Poproś o trzy prognozy na 2027 rok, które sprawdzisz za rok. Pytanie jest już wpisane, wystarczy je wysłać.",
    chat: "Zapytaj o 2027",
    prompt:
      "Podaj trzy przewidywania na 2027 rok, które da się sprawdzić pod koniec roku. Do każdego dodaj prawdopodobieństwo w procentach i jedno zdanie dlaczego.",
    models: "Porównaj wszystkie modele",
  },
};
