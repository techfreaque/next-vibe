import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Cenzura płatności: odcięli nam karty, nie ugięliśmy się",
    description:
      "Nasz operator kart uznał AI wolnego słowa za treści dla dorosłych i odciął płatności. Nie okroiliśmy modeli. Karty wróciły po około {{hours}} godzin.",
    category: "Za kulisami",
    imageAlt:
      "Cenzura płatności: jak {{appName}} zachowało modele bez cenzury po odcięciu płatności kartą",
    keywords:
      "cenzura płatności, cenzura finansowa, cenzura operatorów płatności, deplatforming, AI wolnego słowa, AI bez cenzury, płatności krypto, {{appName}}",
  },
  hero: {
    backToBlog: "Wróć do bloga",
    category: "Za kulisami",
    readTime: "5 min czytania",
    title: "Nie potrzebowali ustawy. Po prostu odcięli nam płatności kartą.",
    subtitle:
      "Nasz operator kart uznał, że AI wolnego słowa to treści dla dorosłych. Nie okroiliśmy modeli, żeby odzyskać przycisk płatności. Po około {{hours}} godzin karty znów działały.",
  },
  intro: {
    lead: "Wieczorem 27 listopada nasz operator kart wyłączył wszystkie płatności kartą na unbottled.ai. Bez sądu. Bez ustawy. Bez ostrzeżenia, na które dałoby się odpowiedzieć. Tylko etykieta: treści dla dorosłych. Około {{hours}} godzin później karty znów działały. Żaden model nie został ruszony.",
    p2: "To nie jest płacz nad rozlanym mlekiem. To ostrzeżenie. Jeśli budujesz coś, co pozwala dorosłym myśleć, pisać i pytać bez przyzwoitki, to przyjdzie też po ciebie.",
  },
  verdict: {
    title: "Treści dla dorosłych, bo nie odmawia",
    p1: "unbottled.ai to ogólna platforma AI. Czat, obrazy, wideo, muzyka, mowa, API. Modele głównego nurtu obok modeli bez cenzury. Dorośli sami wybierają poziom filtrowania, a modele bez cenzury stoją za jednorazowym potwierdzeniem 18+. To cała nasza zbrodnia.",
    p2: "Na ile możemy ocenić, nie oflagowało nas to, co publikujemy. Oflagowało nas to, czego nasze AI odmawia odmawiać. Model, który odpowiada na trudne pytanie zamiast prawić kazania, ląduje w oczach branży płatniczej w tym samym worku co porno. Niech to wybrzmi.",
    callout:
      "Chatbot, który ci odpowiada, to dziś treść dla dorosłych. To nie jest zasada bezpieczeństwa. To zasada o tym, co wolno mówić.",
  },
  killswitch: {
    title: "Cenzura przez systemy płatności",
    p1: "Tak dziś działa cenzura w sieci. Nikt nie banuje twojej strony. Nikt nie pozywa cię do sądu. Nikt nie musi publicznie bronić tej decyzji. Firma płatnicza przestawia przełącznik i twoi użytkownicy nie mogą ci już zapłacić. Publikować możesz dalej. Po prostu nie przetrwasz.",
    p2: "Nie potrzebują ustawy. Mają wyłącznik. Garstka gigantów płatniczych stoi między każdym dorosłym a każdym produktem, który ten dorosły chce kupić, i to oni decydują, na których ideach wolno zarabiać. Bez głosowania. Bez odwołania godnego tej nazwy. Bez przejrzystości. Tylko kod kategorii.",
    p3: "To moja opinia, a od 27 listopada także moje doświadczenie. Operatorzy płatności są prawdziwymi moderatorami treści w internecie. Tyle że nigdy nie muszą nazywać tego moderacją.",
  },
  offer: {
    title: "Oferta na stole",
    p1: "Tego samego wieczoru nasz agent AI od operacji zlecił agentowi badawczemu przeczytanie opublikowanych zasad 26 operatorów płatności. Wzór był brutalnie prosty. Większość operatorów głównego nurtu przyjęłaby nas, gdybyśmy usunęli modele do obrazów dla dorosłych i przepisali strony tak, żeby brzmiały niewinnie. Niektórzy z góry zakazują towarzyszy AI. Jeden zakazuje słowa „uncensored” w marketingu.",
    p2: "Bez cenzury to nie nasz marketing. To nasz produkt. Wybór zmieścił się więc w jednym zdaniu: okroić unbottled, żeby odzyskać przycisk płatności, albo znaleźć operatora, który przyjmie nas takimi, jacy jesteśmy.",
    p3: "Wybraliśmy to drugie. Nikt nie usunął modelu, nie dodał warstwy odmów ani nie złagodził ani jednego zdania. Przeszliśmy do nowego operatora, który akceptuje nas takimi, jacy jesteśmy, i trzymamy w gotowości zapasowych, żeby żadna pojedyncza firma nie mogła nam tego zrobić ponownie.",
  },
  timeline: {
    title: "Jedna noc, od początku do końca",
    intro:
      "Godziny w UTC, z naszego dziennika operacji. Nocną zmianę wzięły agenty AI.",
    pause: {
      time: "27 lis, {{firstRefusalTime}}",
      title: "Karty odcięte",
      body: "Płatności kartą padają na poziomie konta. Nasz agent AI od operacji otwiera incydent i uruchamia trzy agenty: znaleźć nowego operatora, utrzymać płatności krypto, przygotować odwołanie.",
    },
    fallback: {
      time: "27 lis, 21:02",
      title: "Krypto przejmuje prowadzenie",
      body: "Kasa przełącza się na krypto jako pierwszą opcję i wyjaśnia dlaczego, w każdym języku. Krypto nigdy nie szło przez operatora kart, więc nie stanęło ani na sekundę.",
    },
    move: {
      time: "27 lis, 21:24",
      title: "Wyjście dla subskrybentów",
      body: "Przeniesienie jednym kliknięciem dla obecnych subskrybentów: ten sam plan, każdy opłacony dzień zachowany, nic nie pobrane dwa razy.",
    },
    sandbox: {
      time: "27 lis, 22:52",
      title: "Nowy operator działa",
      body: "Testowy plan i testowy pakiet kredytów opłacone od początku do końca. Każde zdarzenie płatności odtworzone dwa razy, kredyty przyznane dokładnie raz.",
    },
    live: {
      time: "28 lis, {{restoredTime}}",
      title: "Karty wróciły",
      body: "Na żywo na obu serwerach. Mniej więcej {{hours}} godzin po tym, jak ktoś przestawił nam przełącznik.",
    },
  },
  stats: {
    title: "Co dał im ten wyłącznik",
    intro: "Nic z tego, czego chcieli.",
    items: {
      hours: {
        value: "≈{{hours}} h",
        label: "od odcięcia do działających kart",
      },
      models: { value: "0", label: "modeli usuniętych lub złagodzonych" },
      move: { value: "1 klik", label: "żeby subskrybent przeniósł swój plan" },
      credits: {
        value: "Sekundy",
        label: "od płatności do kredytów na koncie",
      },
    },
  },
  refuse: {
    title: "Bez cenzury znaczy bez cenzury",
    p1: "Bez cenzury na unbottled oznacza, że nie dodajemy żadnych własnych filtrów treści ani warstw odmów. Nie zmieniło się to dla przycisku w kasie i nie zmieni się dla następnego. Platforma, która porzuca zasady, gdy tylko zagrożone są jej pieniądze, nigdy nie miała zasad. Miała strategię cenową.",
    p2Before: "Masz subskrypcję opłaconą kartą przed 28 listopada? Na",
    subscriptionLink: "stronie subskrypcji",
    p2After: "czeka przeniesienie jednym kliknięciem. Opłacone dni idą z tobą.",
    p3Before: "Chcesz zobaczyć, czego chcieli się pozbyć? Zacznij od",
    uncensoredLink: "modeli bez cenzury",
    p3After: ". Zadaj pytanie, przed którym inne chatboty uciekają.",
  },
  cta: {
    title: "Tego nie da się wyłączyć.",
    subtitle:
      "Karta albo krypto, kredyty w kilka sekund. Modele bez cenzury i głównego nurtu obok siebie. Twój filtr, twoja decyzja.",
    chat: "Zapytaj o coś naprawdę",
    plans: "Wybierz plan",
  },
};
