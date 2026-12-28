import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Alternatywy dla Chub AI do kart postaci i roleplayu",
    description:
      "Porównaj zamienniki Chub AI do odgrywania ról: czat w przeglądarce, import kart postaci, darmowe opcje i aplikacje do modeli lokalnych.",
    category: "Porównanie",
    imageAlt: "Alternatywy dla Chub AI do roleplayu z postaciami w porównaniu",
    keywords:
      "alternatywy dla Chub AI, alternatywa dla Chub AI, strony jak Chub AI, alternatywa chub.ai, alternatywa Chub Venus, czat z kartami postaci, AI z postaciami bez cenzury, roleplay z lorebookiem, aplikacja jak Chub AI, Janitor AI vs Chub, Chub AI alternatives, {{appName}}",
  },
  hero: {
    backToBlog: "Wróć do bloga",
    category: "Porównanie",
    readTime: "9 min czytania",
    title: "Alternatywy dla Chub AI do roleplayu z postaciami",
    subtitle:
      "{{count}} alternatyw i {{appName}}, sprawdzone {{date}} na ich własnych cennikach, stronach o filtrach i stronach pomocy.",
  },
  intro: {
    lead: "Jeśli chcesz od razu wybrać postać i zacząć rozmowę, sprawdź Janitor AI albo Character Tavern. Jeśli masz karty z Chub w plikach PNG lub JSON, wczytasz je w SillyTavern i RisuAI, a model wybierzesz samodzielnie.",
    p2: "Gdzie więc zabrać swoje postacie? Każdą opcję poniżej sprawdziliśmy {{date}} na jej własnych stronach. Jesteśmy jedną z nich i mówimy też, gdzie Chub nadal wygrywa.",
  },
  subject: {
    title: "Chub AI dziś",
    intro:
      "Co mówi dokumentacja Chub i co niezależni recenzenci piszą o paywallu.",
    plans:
      "Cena: {{plans}} za własne modele Chub z nielimitowanymi wiadomościami, według dokumentacji. Recenzenci piszą, że w 2026 zniknęły płatności kartą, a plan opłacasz w krypto.",
    filter:
      "Filtr: Chub nazywa się nieocenzurowanym i nie ogranicza postaci. Karty mają tagi SFW lub NSFW, a wyszukiwanie NSFW jest zablokowane w niektórych krajach.",
    privacy:
      "Prywatność: według Chub jego modele Mars nie były trenowane na czatach z Chub. Z własnym backendem wszystko, co wysyłasz, podlega polityce tego dostawcy.",
    extra:
      "Darmowa ścieżka: kilka wiadomości na próbę i mały dzienny limit na podstawowym modelu albo własny klucz API lub model lokalny.",
  },
  why: {
    title: "Dlaczego ludzie szukają gdzie indziej",
    intro: "Trzy powody wracają w kółko.",
    paywall:
      "Paywall się przesunął. Tańszy plan Mercury zniknął, darmowy czat ma dzienny limit, który liczy też swipe'y, a płatność przyjmuje już tylko krypto.",
    mobile:
      "Brak oficjalnej aplikacji. Chub zniknął z App Store, a jego nazwy używają dziś aplikacje podróbki.",
    setup:
      "Trudny start. Dobra sesja nadal zakłada, że znasz presety, modele i ustawienia kontekstu.",
  },
  criteria: {
    title: "Co sprawdzić przed przeprowadzką",
    intro: "Pięć pytań decyduje, gdzie trafią twoje postacie.",
    one: "Karty: czy zaimportujesz karty PNG lub JSON z Chub, czy budujesz je od nowa?",
    two: "Pamięć: lorebooki, przypięte fakty albo streszczenia, dzięki którym długa historia trzyma się kupy.",
    three:
      "Filtr: na jakie treści dla dorosłych pozwala każdy plan i czy jest weryfikacja wieku.",
    four: "Cena: darmowy limit, stały plan albo płatność za wiadomość. I jak możesz zapłacić.",
    five: "Urządzenia: przeglądarka, aplikacja na telefon albo lokalna instalacja, którą utrzymujesz sam.",
  },
  table: {
    title: "Wszystkie obok siebie",
  },
  us: {
    title: "{{appName}}: postacie na dowolnym modelu",
    intro:
      "{{modelCount}} modeli do czatu w jednym czacie. Twoja postać zostaje, a model za nią możesz zmienić przy każdej wiadomości.",
    models:
      "W aktualnym katalogu jest {{totalModels}} modeli: {{modelCount}} do czatu ({{uncensored}} bez cenzury, {{mainstream}} głównego nurtu i {{open}} otwartych) oraz {{mediaCount}} do generowania obrazów, wideo i muzyki, syntezy mowy i transkrypcji. {{ownModel}} jest trenowany na książkach i dokumentach zakazanych w mainstreamowym internecie. Efekt to model z przeciwnymi poglądami politycznymi.",
    fit: "Postacie: uruchom skill do roleplayu albo zbuduj własną postać jako skill, a potem udostępnij ją lub zostaw prywatną. Pamięć przenosi fakty między czatami.",
    privacy:
      "Prywatność: czaty incognito zostają w pamięci lokalnej twojej przeglądarki, bez konta.",
    price:
      "Cena: {{guestCredits}} darmowych kredytów miesięcznie bez konta, {{freeCredits}} z kontem, {{maxCredits}} z newsletterem. Plany: {{planList}}, płatne kartą lub w krypto. Pakiety kredytów doładowują aktywny plan.",
    api: "API: te same modele przez endpointy zgodne z OpenAI i Anthropic. Odblokowuje je każdy zakup.",
    weak: "Gdzie Chub wygrywa: jego biblioteka kart jest dużo większa, a lorebooki mają wyzwalacze na słowa kluczowe. Nasz import kart przenosi postać, ale bez lorebooka, więc najważniejszą wiedzę o świecie dopisujesz do opisu sam.",
    ownLink: "Zobacz {{ownModel}}",
    skillLink: "Uruchom skill do roleplayu",
  },
  list: {
    title: "Opisane alternatywy, jedna po drugiej",
    intro:
      "Platformy z pełnym profilem w naszych danych porównawczych, sprawdzone na ich własnych stronach. Reszta jest w tabeli powyżej.",
    heading: "{{number}}. {{name}}: {{kind}}",
    models: "Modele:",
    filter: "Filtr:",
    price: "Cena:",
    priceValue: "Darmowy plan: {{free}}. Płatne: {{plans}}.",
    pro: "Największy plus:",
    con: "Haczyk:",
    forWho: "Wybierz, jeśli:",
    versusLink: "{{appName}} vs {{name}}: pełne porównanie",
    visit: "Odwiedź {{name}}",
  },
  stay: {
    title: "Kiedy Chub to nadal dobry wybór",
    intro: "Czasem oryginał to lepsza oferta.",
    one: "Chcesz największej publicznej biblioteki kart i lorebooków społeczności w jednym miejscu.",
    two: "Masz już własny backend. Chub działa jako darmowy frontend do niego.",
    three:
      "I tak płacisz w krypto i chcesz nielimitowanych wiadomości w jednym stałym planie.",
  },
  faq: {
    title: "FAQ",
    best: {
      q: "Jaka jest najlepsza alternatywa dla Chub AI?",
      a: "Zależy, czego ci brakuje. Duża biblioteka postaci w przeglądarce: Janitor AI albo Character Tavern. Pełna kontrola nad własnymi kartami i lorebookami: SillyTavern albo RisuAI. Towarzysz, który cię pamięta: Kindroid albo Nomi. Postacie na modelach nieocenzurowanych, otwartych i z głównego nurtu z jednego salda: {{appName}}.",
    },
    free: {
      q: "Czy jest darmowa alternatywa dla Chub AI?",
      a: "Tak. Perchance i Character Tavern są darmowe w przeglądarce. SillyTavern, RisuAI i KoboldCpp to darmowe oprogramowanie: płacisz tylko za model albo uruchamiasz go lokalnie. {{appName}} daje {{guestCredits}} darmowych kredytów miesięcznie bez konta i {{freeCredits}} z kontem, {{maxCredits}} z newsletterem.",
    },
    filter: {
      q: "Które alternatywy dla Chub pozwalają na roleplay NSFW?",
      a: "Janitor AI, CrushOn, SpicyChat i Venice pozwalają na tekst dla dorosłych na własnych zasadach, zwykle po weryfikacji wieku. Character.AI nie pozwala. Na {{appName}} modele nieocenzurowane odblokowujesz jednorazowym potwierdzeniem 18+. Każdy serwis nadal zakazuje treści z udziałem nieletnich.",
    },
    privacy: {
      q: "Która alternatywa zachowa mój roleplay w prywatności?",
      a: "Lokalna konfiguracja: SillyTavern albo KoboldCpp z modelem na twoim komputerze nie wysyła na zewnątrz ani słowa. Z opcji hostowanych: czaty incognito w {{appName}} zostają w pamięci lokalnej twojej przeglądarki. Każdy hostowany model i tak widzi wiadomości, na które odpowiada.",
    },
    move: {
      q: "Czy mogę przenieść swoje postacie z Chub?",
      a: "Tak, jeśli masz plik karty (.png lub .json). Dokumentacja Chub nie opisuje pobierania kart, więc szukaj go na stronie postaci. SillyTavern, RisuAI i Agnaistic importują kartę bez zmian. Na {{appName}} zaloguj się, utwórz skill i wybierz Importuj kartę. Karty V1, V2 i V3 przenoszą imię, opis, osobowość, scenariusz, pierwszą wiadomość, przykładowe dialogi i tagi, a obrazek z PNG staje się awatarem. Lorebooki, alternatywne powitania i skrypty zostają w pliku. Każdą postać wyeksportujesz z powrotem jako kartę V2.",
    },
  },
  cta: {
    title: "Twoje postacie. Dowolny model.",
    subtitle:
      "{{guestCredits}} darmowych kredytów miesięcznie, bez konta. Zacznij roleplay i zmieniaj model, kiedy historia tego potrzebuje.",
    start: "Zacznij roleplay",
    chat: "Otwórz czat incognito",
  },
};
