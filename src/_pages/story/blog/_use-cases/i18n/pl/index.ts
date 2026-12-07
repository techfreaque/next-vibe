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
  },
  posts: {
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
      title: "Generator tekstów AI bez cenzury",
      description:
        "Napisz szkic eseju, felietonu albo stanowiska na podstawie własnych źródeł. Przed publikacją sprawdź każde twierdzenie.",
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
