import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Stripe wstrzymał płatności kartą. O 01:19 znów działały",
    description:
      "Stripe wstrzymał nam płatności kartą przez etykietę treści dla dorosłych. Nasz zespół AI uruchomił Whop tej samej nocy. Bez zmian w modelach. Pełny log.",
    category: "Za kulisami",
    imageAlt:
      "Jak zespół AI prowadzący {{appName}} w jedną noc wymienił operatora płatności kartą",
    keywords:
      "Stripe wstrzymane konto, Stripe treści dla dorosłych, operator płatności, płatności Whop, AI bez cenzury, agent AI w operacjach, NOWPayments, płatności krypto, {{appName}}",
  },
  hero: {
    backToBlog: "Wróć do bloga",
    category: "Za kulisami",
    readTime: "6 min czytania",
    title:
      "Stripe wstrzymał nasze płatności kartą. O 01:19 moje agenty AI miały już nowego operatora.",
    subtitle:
      "Żaden model nie zniknął, żadna strona nie złagodniała. Jak Thea i jej agenty programistyczne wymieniły nam operatora kart w jedną noc i co się po drodze posypało.",
  },
  intro: {
    lead: "27 listopada wieczorem Stripe wstrzymał wszystkie przychodzące płatności kartą dla unbottled.ai. Powód: treści dla dorosłych, kategoria zakazana. Następnego dnia o 01:19 UTC karty znów działały, przez nowego operatora. Nie napisałem ani linijki tego kodu.",
    p2: "Akcją pokierowała Thea, nasza AI od operacji. Podzieliła ją na zadania i rozdała agentom programistycznym: przegląd operatorów płatności, utrzymanie płatności krypto, nowa integracja kart, przeniesienie obecnych subskrybentów. Ja podjąłem jedną decyzję, potwierdziłem tożsamość u nowego operatora i rano przetestowałem wynik. To log z tych pięciu dni, z liczbami i z błędami.",
  },
  pause: {
    title: "Co się stało",
    p1: "Stripe uznał unbottled.ai za treści dla dorosłych i przestał przyjmować płatności. Nowe subskrypcje, pakiety kredytów i odnowienia kartą stanęły jednocześnie. Krypto przez NOWPayments działało dalej, bo nigdy nie przechodziło przez Stripe.",
    p2: "To decyzja Stripe. Ich zasady to ich zasady i nie będę się z nimi kłócił we wpisie na blogu. Czym jesteśmy: ogólną platformą AI z grubo ponad setką modeli do czatu, obrazów, wideo, muzyki i mowy, do tego z API. Część tych modeli jest bez cenzury. Dorośli sami wybierają poziom filtrowania, a każdy model bez cenzury wymaga jednorazowego potwierdzenia 18+.",
    callout:
      "Nie usunęliśmy ani jednego modelu, ustawienia filtra czy strony, żeby odzyskać płatności kartą. Bez cenzury znaczy bez cenzury.",
  },
  decision: {
    title: "Jedyna decyzja, która wymagała człowieka",
    p1: "Tego wieczoru agent badawczy sprawdził 26 operatorów płatności według ich własnych, opublikowanych zasad. Wynik był bezlitosny. Większość popularnych operatorów przyjęłaby nas tylko, gdybyśmy wyrzucili modele do obrazów dla dorosłych i przepisali teksty. Niektórzy wprost zakazują „chatbotów NSFW” albo „towarzyszy AI”. Jeden zakazuje w marketingu samego słowa „uncensored”.",
    p2: "To słowo jest naszym produktem. Wybór zmieścił się więc w jednej linijce: zmienić to, czym jest unbottled.ai, albo znaleźć operatora, który przyjmie nas takimi, jacy jesteśmy. Wybrałem to drugie. Jedno zdanie i jedyna decyzja w tej historii, którą mogę sobie przypisać.",
    p3: "Postawiliśmy na Whop. Dało się go uruchomić tej samej nocy, miał sandbox do testów, a jego API obsługiwało subskrypcje, pakiety, zwroty i spory. Firmy rozliczeniowe przyjazne treściom dla dorosłych zostają na liście jako plan awaryjny.",
  },
  timeline: {
    title: "Jedna noc, od początku do końca",
    intro: "Godziny w UTC, z logu operacyjnego.",
    pause: {
      time: "27 lis, 20:46",
      title: "Blokada w logu",
      body: "Płatności kartą nie przechodzą na poziomie konta. Thea otwiera incydent i uruchamia trzy agenty: przegląd operatorów, awaryjne krypto i szkic odwołania.",
    },
    fallback: {
      time: "27 lis, 21:02",
      title: "Awaryjne krypto gotowe",
      body: "Dopóki karty nie działają, kasa stawia na krypto i wyjaśnia dlaczego, we wszystkich 8 językach. W ciągu godziny minimalne kwoty monet są pobierane na żywo z NOWPayments, żeby nikt nie wybrał monety, w której nie da się zapłacić.",
    },
    move: {
      time: "27 lis, 21:24",
      title: "Wyjście dla obecnych subskrybentów",
      body: "Karta na stronie subskrypcji, która przenosi plan ze Stripe do nowego operatora bez utraty opłaconych dni. Zbudowana i przetestowana. Jeszcze niewysłana.",
    },
    sandbox: {
      time: "27 lis, 22:52",
      title: "Whop działa w sandboksie",
      body: "Plan i pakiet kredytów opłacone kartą testową. Każdy webhook płatności odtworzony dwa razy, kredyty przyznane raz. Podpisane webhooki, synchronizacja katalogu wszystkich 27 planów i pakietów, anulowanie z końcem okresu.",
    },
    outage: {
      time: "28 lis, 00:39",
      title: "Nasza własna awaria",
      body: "Wdrożenie odtworzyło kontener bazy danych z niewłaściwego obrazu. Strona przez około dziesięć minut zwracała błędy. Przywrócona, przyczyna znaleziona, zabezpieczenie dodane jeszcze tej nocy. Wcześniejsze wdrożenie wywróciło się przy starcie i zostało cofnięte.",
    },
    live: {
      time: "28 lis, 01:19",
      title: "Karty wracają",
      body: "Whop działa na obu serwerach, Stripe ukryty w kasie, wszystkie 27 planów zsynchronizowane. Około czterech i pół godziny po tym, jak blokada trafiła do logu.",
    },
  },
  move: {
    title: "Przenosiny tych, którzy już zapłacili",
    p1: "Nowi klienci to była łatwa część. Trzynastu subskrybentów wciąż płaciło przez Stripe, a Stripe nie odnowiłby ich planów. Agenty zbudowały więc „Przenieś mój plan”. Płacisz za ten sam plan przez Whop albo krypto i zachowujesz każdy dzień, za który już zapłaciłeś. Żaden dzień nie jest liczony podwójnie. Stara subskrypcja w Stripe jest anulowana dopiero wtedy, gdy nowa jest już zapisana.",
    p2: "Przetestowałem to następnego ranka i znalazłem dwa błędy. Zakup pakietu kredytów przeszedł bez problemu, ale karty przenosin brakowało na prawdziwej stronie subskrypcji. Pokazywała się tylko w narzędziu admina. Poprawka była na produkcji 37 minut po moim zgłoszeniu. Potem moje testowe przeniesienie od razu przyznało kredyty na kolejny miesiąc, zamiast na starcie nowego okresu. Thea wstrzymała maila z ogłoszeniem, dopóki i to nie zostało naprawione.",
    p3: "Mail poszedł do wszystkich 13 subskrybentów płacących kartą 28 listopada o 15:19 UTC: co się stało, co zrobić i do kiedy.",
    callout:
      "Uczciwa liczba: do 1 grudnia przeniosła się jedna osoba z 13. Przypomnienie na trzy dni przed każdym odnowieniem jest gotowe i czeka na moją zgodę. Nieudane odnowienie dostaje siedem dni karencji z bezpośrednim linkiem do przenosin.",
  },
  numbers: {
    title: "Liczby",
    intro:
      "Przychód z kart przez Whop od 28 listopada do 1 grudnia, do południa UTC, z naszego uzupełnienia danych finansowych.",
    stats: {
      charges: { value: "21", label: "płatności kartą" },
      gross: { value: "486,52 $", label: "brutto, przed opłatami i podatkiem" },
      refund: { value: "8 $", label: "zwrócone, jedna sprzedaż" },
      subs: {
        value: "24",
        label: "płatne subskrypcje 1 grudnia, wobec 11 dnia 28 listopada",
      },
    },
    p1: "Krypto dołożyło w tym samym czasie 18 $, z dwóch płatności. Przy karcie kredyty trafiają na konto 5 do 11 sekund po zaksięgowaniu płatności.",
    p2: "Po drodze wyszły jeszcze dwa błędy. Zwrot za subskrypcję w Whop nie odbierał kredytów, które ten plan przyznał. Wyszło to przy prawdziwym zwrocie 30 listopada i poprawka trafiła na produkcję tego samego dnia. Do tego nasze raporty finansowe przez cztery dni pokazywały zero przychodu z kart, bo płatności z Whop nigdy nie docierały do tabel przychodów. Uzupełnienie danych 1 grudnia wpisało wszystkie 21 płatności. Od 2 grudnia codzienne zadanie porównuje każdą subskrypcję w Stripe i Whop z danymi samego operatora.",
    p3: "Od blokady do 2 grudnia wdrożyliśmy 30 commitów dotyczących płatności. Nowe subskrypcje kartą wciąż przychodzą: trzy 2 grudnia do wczesnego popołudnia.",
  },
  lesson: {
    title: "Co to mówi o unbottled",
    p1: "Jeden operator płatności może ci wyłączyć przychody w jeden wieczór. Przez cztery i pół godziny trzymało nas krypto. Dziś traktuję płatności jak serwery: druga ścieżka jest gotowa, zanim będzie potrzebna.",
    p2: "Ważniejsze jest to, czego nie zrobiliśmy. Najtańszy powrót do popularnego operatora to usunąć modele i złagodzić strony. Nie zrobiliśmy tego. Bez cenzury na unbottled znaczy, że nie dokładamy od siebie żadnego filtrowania treści ani warstw odmowy. To się nie zmieni dlatego, że operator kasy wolałby inaczej.",
    p3Before: "Jeśli przed 28 listopada płaciłeś kartą, Twoja",
    subscriptionLink: "strona subskrypcji",
    p3After: "ma kartę przenosin. Jesteś tu nowy? Działa i karta, i krypto.",
    p4Before:
      "A jeśli chcesz zobaczyć, czego nie zgodziliśmy się zmienić, zacznij od",
    uncensoredLink: "modeli bez cenzury",
    p4After: ". Nocną zmianę wzięły agenty. Ja rano zrobiłem testowy zakup.",
  },
  cta: {
    title: "Te same modele. Nowa kasa.",
    subtitle:
      "Modele bez cenzury i mainstreamowe obok siebie. Płać kartą albo krypto.",
    chat: "Zacznij czat",
    plans: "Zobacz plany",
  },
};
