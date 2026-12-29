import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Zainwestuj w {{appName}}",
  meta: {
    title: "Zainwestuj w {{appName}}: AI bez cenzury",
    description:
      "W {{appName}} to użytkownik decyduje, na co AI może odpowiedzieć. Kto płaci, jak zarabiamy, co może pójść źle. Inwestycje od {{ticket}}.",
    category: "Inwestuj",
    imageAlt: "Zainwestuj w {{appName}}",
    keywords:
      "inwestycja w {{appName}}, startup AI, AI bez cenzury, anioł biznesu, AI open source",
  },
  hero: {
    eyebrow: "Zainwestuj w {{appName}}",
    title: "Zainwestuj w AI, która odpowiada.",
    subtitle:
      "{{appName}} to czat AI z wieloma modelami na jednym koncie. Do rozmowy jest ich dziś {{catalogChatCount}}, od surowych po te bez cenzury. Do tego dochodzą modele do obrazów, wideo i muzyki. Użytkownik wybiera, kto mu odpowie, a my się nie wtrącamy.",
    cta: "Napisz do nas",
    ticket: "Inwestycje od {{ticket}}",
  },
  choice: {
    title: "Jedno pytanie. Kto ma odpowiedzieć?",
    tiers: {
      mainstream: "Filtry producentów zostają włączone.",
      open: "Producenci udostępnili je wszystkim.",
      uncensored:
        "Nie robią uników. Użytkownik raz potwierdza, że jest pełnoletni.",
    },
    link: "Zobacz wszystkie modele",
  },
  who: {
    title: "Kto z tego korzysta i kto płaci?",
    intro:
      "Ludzie, których inne AI odprawiły z kwitkiem. Wypróbować można za darmo. Komu nie starcza darmowych kredytów ({{freeCredits}} miesięcznie), ten kupuje plan.",
    items: {
      blunt: {
        title: "Ludzie, którzy pytają wprost",
        body: "O zdrowie, prawo, politykę, seks. Chcą odpowiedzi, a nie kazania.",
      },
      writers: {
        title: "Pisarze",
        body: "Czarny charakter musi być czarny. AI, która wycofuje się w połowie sceny, do niczego im się nie przyda.",
      },
      builders: {
        title: "Programiści i firmy",
        body: "Podłączają nasze modele do własnych programów albo uruchamiają całą platformę na swoim serwerze.",
      },
    },
  },
  why: {
    title: "Dlaczego teraz i dlaczego my?",
    items: {
      models: {
        title: "Dobre modele są dostępne dla każdego",
        body: "Mocny model AI można dziś po prostu pobrać, czasem już z usuniętymi odmowami. Nikt nie musi prosić wielkiego laboratorium o zgodę.",
      },
      live: {
        title: "Produkt już działa",
        body: "{{appName}} działa od {{foundedYear}} roku. Wypróbuj go i zajrzyj do kodu, zanim do nas napiszesz.",
      },
      team: {
        title: "Jeden założyciel, wielu agentów AI",
        body: "Nasi agenci piszą kod, odpowiadają na zgłoszenia i naprawiają błędy. O pieniądzach, prawie i wyglądzie decyduje założyciel. Dzięki temu budujemy dużo, a pensji płacimy mało.",
      },
    },
    teamLink: "Jak pracujemy z agentami",
  },
  moat: {
    title: "Dlaczego nie robią tego najwięksi?",
    items: {
      rules: {
        title: "Muszą dogodzić wszystkim",
        body: "Z tej samej AI korzystają szkoły, banki i urzędy. Zasady ustala się więc pod najostrożniejszego klienta.",
      },
      labs: {
        title: "Sprzedają własne modele",
        body: "U nas obok siebie stoją modele różnych laboratoriów, dziś jest ich {{catalogLabCount}}. Żadne z nich nie odsyła chętnie klientów do konkurencji.",
      },
      open: {
        title: "Nie pokazują kodu",
        body: "Nasz jest otwarty. Każdy może sprawdzić, co dzieje się z pytaniem, albo uruchomić platformę bez nas.",
      },
    },
  },
  income: {
    title: "Na czym zarabiamy?",
    intro:
      "Każda odpowiedź kosztuje kredyty. Jeden kredyt jest wart {{creditValue}}. Kupuje się je w miesięcznym planie.",
    items: {
      free: {
        title: "Za darmo",
        body: "Kredyty co miesiąc: {{guestCredits}} bez konta, {{freeCredits}} z kontem, {{maxCredits}} z naszym newsletterem. Bez karty.",
      },
      plans: {
        title: "Plany",
        body: "{{planList}} miesięcznie. Im większy plan, tym więcej kredytów.",
      },
      packs: {
        title: "Doładowania",
        body: "{{packCredits}} dodatkowych kredytów za {{packPrice}} dla osób, które mają już plan.",
      },
      margin: {
        title: "Co zostaje u nas",
        body: "Cena odpowiedzi pokrywa koszt modelu, prowizje od płatności, serwery i darmowe kredyty. Coś zostaje też dla nas.",
      },
      referrals: {
        title: "Czym się dzielimy",
        body: "Do {{totalPct}} płatności trafia do osób, które przyprowadziły klienta.",
      },
    },
  },
  money: {
    title: "Co się stanie z Twoimi pieniędzmi?",
    items: {
      reach: {
        title: "Więcej ludzi nas znajdzie",
        body: "Przez wyszukiwarki, twórców i społeczności, w każdym języku, w którym działamy.",
      },
      product: {
        title: "Więcej z nich zostanie",
        body: "Dzięki umiejętnościom AI, którymi użytkownicy się dzielą, publicznym czatom i narzędziom, które oszczędzają im pracy.",
      },
      terms: {
        title: "Najpierw umowa, potem przelew",
        body: "Ile wkładasz, co za to dostajesz i na co to wydamy: ustalamy to na piśmie, zanim ruszą jakiekolwiek pieniądze.",
      },
    },
  },
  risks: {
    title: "Co może pójść źle?",
    intro: "Sporo. Przeczytaj to, zanim do nas napiszesz.",
    items: {
      loss: {
        title: "Możesz stracić wszystko",
        body: "Jesteśmy młodą firmą. Inwestuj tylko tyle, bez ilu się obejdziesz.",
      },
      founder: {
        title: "Dużo zależy od jednej osoby",
        body: "Jeśli zabraknie założyciela, nasi agenci nie przejmą jego roli.",
      },
      providers: {
        title: "Kupujemy od innych",
        body: "Dostawcy modeli mogą podnieść ceny albo wycofać model. Współpracujemy z kilkoma, ale i tak byśmy to odczuli.",
      },
      law: {
        title: "Prawo się zmienia",
        body: "Kolejne państwa piszą własne przepisy o AI. Tej bez cenzury będą się przyglądać uważniej niż innym.",
      },
      rivals: {
        title: "Inni też to potrafią",
        body: "Nasz kod jest otwarty, a mali konkurenci są szybcy. Musimy pozostać lepsi.",
      },
    },
  },
  start: {
    title: "Od czego zacząć?",
    steps: {
      write: {
        title: "Piszesz do nas",
        body: "Kim jesteś, o jakiej mniej więcej kwocie myślisz i co chcesz wiedzieć.",
      },
      talk: {
        title: "Rozmawiamy",
        body: "Ty pytasz. My pokazujemy też liczby, których nie ma na tej stronie.",
      },
      decide: {
        title: "Decydujesz",
        body: "Nie spiesz się i poradź się kogoś niezależnego. Nic nie jest ustalone, dopóki nie podpiszą obie strony.",
      },
    },
    notice:
      "Ta strona to zaproszenie do rozmowy. Nie jest ofertą sprzedaży udziałów ani innych papierów wartościowych i nie obiecujemy żadnego zysku.",
  },
};
